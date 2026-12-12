import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import { SITE_CONFIG } from '../config/site';
import { isOfficialAdminCandidate } from '../utils/adminAuthGuard';

export interface AdminIdentity {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  emailVerified: boolean;
  hasAdminClaim: boolean;
}

export interface AccessDeniedState {
  attemptedEmail: string;
  reason: string;
}

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  adminIdentity: AdminIdentity | null;
  isAuthorizedAdmin: boolean;
  loading: boolean;
  signingIn: boolean;
  authError: string | null;
  accessDenied: AccessDeniedState | null;
  sessionExpired: boolean;
  signInAsOfficialAdmin: () => Promise<void>;
  logout: () => Promise<void>;
  clearAuthNotices: () => void;
  verifyActiveSession: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [adminIdentity, setAdminIdentity] = useState<AdminIdentity | null>(null);
  const [loading, setLoading] = useState(true);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [accessDenied, setAccessDenied] = useState<AccessDeniedState | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const syncAndVerifyAdminSession = useCallback(async (user: FirebaseUser | null) => {
    if (!user) {
      setFirebaseUser(null);
      setAdminIdentity(null);
      setLoading(false);
      return;
    }

    if (!isOfficialAdminCandidate(user)) {
      const attemptedEmail = user.email || '(tanpa alamat email)';
      const reason = !user.emailVerified
        ? 'Email Google Anda belum terverifikasi oleh Google Auth.'
        : 'Hanya akun administrator resmi CariKerjaan.web.id yang memiliki izin akses.';
      await signOut(auth).catch(() => {});
      setFirebaseUser(null);
      setAdminIdentity(null);
      setAccessDenied({ attemptedEmail, reason });
      setLoading(false);
      return;
    }

    try {
      let tokenResult = await user.getIdTokenResult();
      let hasAdminClaim = Boolean(tokenResult.claims.admin === true);

      if (!hasAdminClaim) {
        try {
          const idToken = await user.getIdToken();
          const res = await fetch('/api/admin/sync-claims', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          });
          if (res.ok) {
            await user.getIdToken(true);
            tokenResult = await user.getIdTokenResult();
            hasAdminClaim = Boolean(tokenResult.claims.admin === true);
          }
        } catch {
          // Server claim sync optional fallback; Firestore rules also enforce verified admin email.
        }
      }

      setFirebaseUser(user);
      setAdminIdentity({
        uid: user.uid,
        email: (user.email || SITE_CONFIG.adminEmail).trim().toLowerCase(),
        displayName: user.displayName || 'Administrator Resmi',
        photoURL: user.photoURL || '',
        emailVerified: Boolean(user.emailVerified),
        hasAdminClaim,
      });
      setAccessDenied(null);
      setSessionExpired(false);
      setAuthError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sesi autentikasi tidak valid.';
      if (message.includes('token-expired') || message.includes('user-token-expired')) {
        setSessionExpired(true);
      }
      setAuthError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      syncAndVerifyAdminSession(user);
    });
    return () => unsubscribe();
  }, [syncAndVerifyAdminSession]);

  const signInAsOfficialAdmin = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    setAccessDenied(null);
    setSessionExpired(false);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const user = credential.user;

      if (!isOfficialAdminCandidate(user)) {
        const attemptedEmail = user.email || '(tanpa email)';
        const reason = !user.emailVerified
          ? 'Email akun Google belum terverifikasi.'
          : `Akun "${attemptedEmail}" tidak terdaftar sebagai administrator resmi CariKerjaan.web.id.`;
        await signOut(auth).catch(() => {});
        setAccessDenied({ attemptedEmail, reason });
        setAuthError(reason);
        return;
      }

      const idToken = await user.getIdToken();
      await fetch('/api/admin/sync-claims', {
        method: 'POST',
        headers: { Authorization: `Bearer ${idToken}` },
      }).catch(() => {});
      await user.getIdToken(true);
      await syncAndVerifyAdminSession(user);
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
      if (raw.includes('auth/popup-closed-by-user')) {
        setAuthError('Login Google dibatalkan sebelum selesai.');
      } else if (raw.includes('auth/cancelled-popup-request')) {
        setAuthError('Permintaan popup login Google dibatalkan.');
      } else if (raw.includes('auth/unauthorized-domain')) {
        setAuthError(
          'Domain aplikasi ini belum ditambahkan ke Authorized Domains pada Firebase Authentication Console.'
        );
      } else {
        setAuthError(raw);
      }
    } finally {
      setSigningIn(false);
    }
  }, [syncAndVerifyAdminSession]);

  const verifyActiveSession = useCallback(async () => {
    const current = auth.currentUser;
    if (!current || !isOfficialAdminCandidate(current)) {
      setSessionExpired(true);
      return false;
    }
    try {
      await current.getIdToken(true);
      setSessionExpired(false);
      return true;
    } catch {
      setSessionExpired(true);
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setFirebaseUser(null);
    setAdminIdentity(null);
    setAccessDenied(null);
    setAuthError(null);
    setSessionExpired(false);
  }, []);

  const clearAuthNotices = useCallback(() => {
    setAuthError(null);
    setAccessDenied(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        adminIdentity,
        isAuthorizedAdmin: Boolean(firebaseUser && adminIdentity),
        loading,
        signingIn,
        authError,
        accessDenied,
        sessionExpired,
        signInAsOfficialAdmin,
        logout,
        clearAuthNotices,
        verifyActiveSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return ctx;
}
