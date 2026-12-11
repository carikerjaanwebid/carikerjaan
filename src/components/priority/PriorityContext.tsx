import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import type {
  PriorityEligibilityResult,
  PriorityStatusResponse,
  PrioritySubscription,
  PriorityTransaction,
} from '../../types/models';
import {
  isPrioritySubscriptionActive,
  validateJobSeekerPriorityEligibility,
} from '../../utils/format';

const PRIORITY_POPUP_DISMISSED_KEY = 'ckwi_priority_popup_dismissed_v1';

interface PriorityContextValue {
  isModalOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
  isActivePremium: boolean;
  subscription: PrioritySubscription | null;
  activeInvoice: PriorityTransaction | null;
  eligibility: PriorityEligibilityResult;
  statusLoading: boolean;
  gatewayConfigured: boolean;
  statusError: string | null;
  refreshPriorityStatus: () => Promise<PriorityStatusResponse | null>;
  applyActivationResult: (subscription: PrioritySubscription | null, invoice?: PriorityTransaction | null) => void;
  setActiveInvoiceDirect: (invoice: PriorityTransaction | null) => void;
}

const DEFAULT_ELIGIBILITY: PriorityEligibilityResult = {
  eligible: false,
  code: 'UNAUTHENTICATED',
  reason: 'Silakan login dengan akun Pencari Kerja terlebih dahulu.',
  missingFields: [],
};

const PriorityContext = createContext<PriorityContextValue | null>(null);

function isPopupSuppressedRoute(pathname: string): boolean {
  return (
    pathname.startsWith('/admin') ||
    pathname === '/login' ||
    pathname === '/daftar' ||
    pathname.startsWith('/onboarding')
  );
}

export function PriorityProvider({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const {
    firebaseUser,
    userAccount,
    jobSeekerProfile,
    loading: authLoading,
    getIdToken,
  } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [subscription, setSubscription] = useState<PrioritySubscription | null>(null);
  const [activeInvoice, setActiveInvoice] = useState<PriorityTransaction | null>(null);
  const [backendEligibility, setBackendEligibility] = useState<PriorityEligibilityResult | null>(null);
  const [gatewayConfigured, setGatewayConfigured] = useState(true);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusChecked, setStatusChecked] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const autoOpenedOnceRef = useRef(false);

  const refreshPriorityStatus = useCallback(async (): Promise<PriorityStatusResponse | null> => {
    if (!firebaseUser) {
      setSubscription(null);
      setActiveInvoice(null);
      setBackendEligibility(DEFAULT_ELIGIBILITY);
      setStatusChecked(true);
      setStatusError(null);
      return null;
    }

    setStatusLoading(true);
    setStatusError(null);
    try {
      const token = await getIdToken();
      const resp = await fetch('/api/priority/status', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const data = (await resp.json().catch(() => ({}))) as Partial<PriorityStatusResponse> & {
        error?: string;
      };
      if (!resp.ok) {
        throw new Error(data.error || 'Gagal memeriksa status CariKerjaan PRIORITY.');
      }
      setSubscription(data.subscription || null);
      setActiveInvoice(data.activeInvoice || null);
      if (data.eligibility) {
        setBackendEligibility(data.eligibility);
      }
      if (typeof data.gatewayConfigured === 'boolean') {
        setGatewayConfigured(data.gatewayConfigured);
      }
      setStatusChecked(true);
      return data as PriorityStatusResponse;
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Gagal memeriksa status PRIORITY.');
      setStatusChecked(true);
      return null;
    } finally {
      setStatusLoading(false);
    }
  }, [firebaseUser, getIdToken]);

  useEffect(() => {
    if (authLoading) return;
    if (!firebaseUser) {
      setSubscription(null);
      setActiveInvoice(null);
      setBackendEligibility(DEFAULT_ELIGIBILITY);
      setStatusChecked(true);
      return;
    }
    void refreshPriorityStatus();
  }, [authLoading, firebaseUser, userAccount?.profileCompleted, jobSeekerProfile?.updatedAt, refreshPriorityStatus]);

  const isActivePremium = isPrioritySubscriptionActive(subscription);

  // First-visit popup logic: once per browser/device, no timers, never auto-show for active premium subscribers
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (authLoading || !statusChecked || statusLoading) return;
    if (autoOpenedOnceRef.current) return;
    if (isPopupSuppressedRoute(location.pathname)) return;
    if (isActivePremium) return;

    let dismissed = false;
    try {
      dismissed = window.localStorage.getItem(PRIORITY_POPUP_DISMISSED_KEY) === '1';
    } catch {
      dismissed = false;
    }
    if (dismissed) return;

    autoOpenedOnceRef.current = true;
    setIsModalOpen(true);
  }, [authLoading, statusChecked, statusLoading, isActivePremium, location.pathname]);

  const openModal = useCallback(() => {
    setIsModalOpen(true);
    if (firebaseUser) {
      void refreshPriorityStatus();
    }
  }, [firebaseUser, refreshPriorityStatus]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(PRIORITY_POPUP_DISMISSED_KEY, '1');
      } catch {
        // Ignore storage write restriction
      }
    }
  }, []);

  const applyActivationResult = useCallback(
    (nextSub: PrioritySubscription | null, nextInvoice?: PriorityTransaction | null) => {
      if (nextSub) {
        setSubscription(nextSub);
      }
      if (nextInvoice !== undefined) {
        setActiveInvoice(nextInvoice && nextInvoice.status === 'WP' ? nextInvoice : null);
      }
    },
    []
  );

  const setActiveInvoiceDirect = useCallback((invoice: PriorityTransaction | null) => {
    setActiveInvoice(invoice && invoice.status === 'WP' ? invoice : null);
  }, []);

  const localFallbackEligibility: PriorityEligibilityResult = !firebaseUser
    ? DEFAULT_ELIGIBILITY
    : validateJobSeekerPriorityEligibility(userAccount, jobSeekerProfile);

  const eligibility = firebaseUser
    ? backendEligibility && backendEligibility.code !== 'UNAUTHENTICATED'
      ? backendEligibility
      : localFallbackEligibility
    : DEFAULT_ELIGIBILITY;

  return (
    <PriorityContext.Provider
      value={{
        isModalOpen,
        openModal,
        closeModal,
        isActivePremium,
        subscription,
        activeInvoice,
        eligibility,
        statusLoading,
        gatewayConfigured,
        statusError,
        refreshPriorityStatus,
        applyActivationResult,
        setActiveInvoiceDirect,
      }}
    >
      {children}
    </PriorityContext.Provider>
  );
}

export function usePriority(): PriorityContextValue {
  const ctx = useContext(PriorityContext);
  if (!ctx) {
    throw new Error('usePriority harus digunakan di dalam PriorityProvider.');
  }
  return ctx;
}
