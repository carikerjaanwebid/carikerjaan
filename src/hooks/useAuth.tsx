import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User as FirebaseUser,
} from 'firebase/auth';
import { auth, googleProvider, testConnection } from '../lib/firebase';
import { isOfficialAdminEmail } from '../config/site';
import {
  createUserAccount,
  getEmployerProfile,
  getJobSeekerProfile,
  getUserAccount,
} from '../services/firestoreService';
import type {
  EmployerProfile,
  JobSeekerProfile,
  UserAccount,
} from '../types/models';

export type AuthProcessStage =
  | 'idle'
  | 'google_popup'
  | 'verifying_account'
  | 'creating_account'
  | 'loading_profile'
  | 'redirecting';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  userAccount: UserAccount | null;
  jobSeekerProfile: JobSeekerProfile | null;
  employerProfile: EmployerProfile | null;
  isAdmin: boolean;
  loading: boolean;
  authStage: AuthProcessStage;
  authError: string | null;
  clearAuthError: () => void;
  clearAuthStage: () => void;
  signInWithGoogle: (options?: {
    selectedRole?: 'job_seeker' | 'employer';
    adminMode?: boolean;
  }) => Promise<{
    account: UserAccount | null;
    isAdmin: boolean;
    needsOnboarding: boolean;
    role: 'job_seeker' | 'employer' | 'admin' | null;
  }>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<{
    account: UserAccount | null;
    jobSeekerProfile: JobSeekerProfile | null;
    employerProfile: EmployerProfile | null;
  }>;
  getIdToken: () => Promise<string>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [userAccount, setUserAccount] = useState<UserAccount | null>(null);
  const [jobSeekerProfile, setJobSeekerProfile] = useState<JobSeekerProfile | null>(null);
  const [employerProfile, setEmployerProfile] = useState<EmployerProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authStage, setAuthStage] = useState<AuthProcessStage>('idle');
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserContext = useCallback(async (user: FirebaseUser | null) => {
    if (!user) {
      setUserAccount(null);
      setJobSeekerProfile(null);
      setEmployerProfile(null);
      setIsAdmin(false);
      setLoading(false);
      return {
        account: null,
        jobSeekerProfile: null,
        employerProfile: null,
      };
    }

    try {
      const tokenResult = await user.getIdTokenResult();
      const emailVerified = Boolean(user.emailVerified);
      const isOfficialAdmin =
        emailVerified && isOfficialAdminEmail(user.email);
      const hasAdminClaim = Boolean(tokenResult.claims.admin === true);

      if (isOfficialAdmin) {
        setIsAdmin(true);
        if (!hasAdminClaim) {
          const idToken = await user.getIdToken();
          fetch('/api/admin/sync-claims', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${idToken}`,
            },
          })
            .then(async (res) => {
              if (res.ok) {
                await user.getIdToken(true);
              }
            })
            .catch(() => {});
        }
      } else {
        setIsAdmin(false);
      }

      const account = await getUserAccount(user.uid);
      let seeker: JobSeekerProfile | null = null;
      let employer: EmployerProfile | null = null;

      if (account?.role === 'job_seeker') {
        seeker = await getJobSeekerProfile(user.uid);
      } else if (account?.role === 'employer') {
        employer = await getEmployerProfile(user.uid);
      }

      setUserAccount(account);
      setJobSeekerProfile(seeker);
      setEmployerProfile(employer);

      return {
        account,
        jobSeekerProfile: seeker,
        employerProfile: employer,
      };
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal memuat profil pengguna.');
      return {
        account: null,
        jobSeekerProfile: null,
        employerProfile: null,
      };
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setFirebaseUser(user);
      loadUserContext(user);
    });
    return () => unsubscribe();
  }, [loadUserContext]);

  const refreshProfile = useCallback(async () => {
    return loadUserContext(auth.currentUser);
  }, [loadUserContext]);

  const signInWithGoogle = useCallback(
    async (options?: {
      selectedRole?: 'job_seeker' | 'employer';
      adminMode?: boolean;
    }) => {
      setAuthError(null);
      setAuthStage('google_popup');
      try {
        const credential = await signInWithPopup(auth, googleProvider);
        const user = credential.user;
        setAuthStage('verifying_account');

        if (options?.adminMode) {
          const isOfficialAdmin =
            Boolean(user.emailVerified) && isOfficialAdminEmail(user.email);
          if (!isOfficialAdmin) {
            await signOut(auth);
            setAuthStage('idle');
            const msg = 'Akses ditolak. Portal administrator hanya dapat diakses oleh akun resmi CariKerjaan.web.id.';
            setAuthError(msg);
            throw new Error(msg);
          }
          setAuthStage('loading_profile');
          const idToken = await user.getIdToken();
          await fetch('/api/admin/sync-claims', {
            method: 'POST',
            headers: { Authorization: `Bearer ${idToken}` },
          }).catch(() => {});
          await user.getIdToken(true);
          await loadUserContext(user);
          setAuthStage('idle');
          return {
            account: null,
            isAdmin: true,
            needsOnboarding: false,
            role: 'admin' as const,
          };
        }

        const existingAccount = await getUserAccount(user.uid);
        if (existingAccount) {
          if (existingAccount.status === 'blocked') {
            await signOut(auth);
            setAuthStage('idle');
            const blockedMsg = 'Akun Anda sedang diblokir oleh administrator. Hubungi layanan bantuan untuk informasi lebih lanjut.';
            setAuthError(blockedMsg);
            throw new Error(blockedMsg);
          }
          if (
            options?.selectedRole &&
            existingAccount.role !== options.selectedRole &&
            existingAccount.role !== 'admin'
          ) {
            const roleLabel =
              existingAccount.role === 'job_seeker' ? 'Pencari Kerja' : 'Penerbit Lowongan';
            const mismatchMsg = `Email Google ini sudah terdaftar sebagai ${roleLabel}. Satu akun hanya dapat memiliki satu peran.`;
            setAuthError(mismatchMsg);
          }
          setAuthStage('loading_profile');
          await loadUserContext(user);
          setAuthStage('redirecting');
          return {
            account: existingAccount,
            isAdmin:
              Boolean(user.emailVerified) && isOfficialAdminEmail(user.email),
            needsOnboarding: !existingAccount.profileCompleted,
            role: existingAccount.role,
          };
        }

        const isOfficialAdmin =
          Boolean(user.emailVerified) && isOfficialAdminEmail(user.email);
        if (isOfficialAdmin && !options?.selectedRole) {
          setAuthStage('loading_profile');
          await loadUserContext(user);
          setAuthStage('redirecting');
          return {
            account: null,
            isAdmin: true,
            needsOnboarding: false,
            role: 'admin' as const,
          };
        }

        if (!options?.selectedRole) {
          await signOut(auth);
          setAuthStage('idle');
          const needRoleMsg = 'Akun Google ini belum terdaftar. Silakan pilih jenis akun (Pencari Kerja atau Penerbit Lowongan) di halaman Daftar terlebih dahulu.';
          setAuthError(needRoleMsg);
          throw new Error(needRoleMsg);
        }

        setAuthStage('creating_account');
        const newAccount = await createUserAccount({
          uid: user.uid,
          email: user.email || '',
          displayName: user.displayName || 'Pengguna Baru',
          photoURL: user.photoURL || '',
          role: options.selectedRole,
        });

        setAuthStage('loading_profile');
        await loadUserContext(user);
        setAuthStage('redirecting');
        return {
          account: newAccount,
          isAdmin: false,
          needsOnboarding: true,
          role: newAccount.role,
        };
      } catch (err) {
        setAuthStage('idle');
        if (err instanceof Error && err.message.includes('auth/popup-closed-by-user')) {
          const cancelledMsg = 'Proses masuk dengan Google dibatalkan.';
          setAuthError(cancelledMsg);
          throw new Error(cancelledMsg);
        }
        if (err instanceof Error && err.message.includes('auth/cancelled-popup-request')) {
          const cancelledMsg = 'Permintaan popup Google dibatalkan.';
          setAuthError(cancelledMsg);
          throw new Error(cancelledMsg);
        }
        const message = err instanceof Error ? err.message : 'Gagal masuk dengan Google.';
        setAuthError(message);
        throw err;
      }
    },
    [loadUserContext]
  );

  const logout = useCallback(async () => {
    await signOut(auth);
    setUserAccount(null);
    setJobSeekerProfile(null);
    setEmployerProfile(null);
    setIsAdmin(false);
    setAuthStage('idle');
    setAuthError(null);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) {
      throw new Error('Pengguna belum masuk.');
    }
    return auth.currentUser.getIdToken();
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);
  const clearAuthStage = useCallback(() => setAuthStage('idle'), []);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        userAccount,
        jobSeekerProfile,
        employerProfile,
        isAdmin,
        loading,
        authStage,
        authError,
        clearAuthError,
        clearAuthStage,
        signInWithGoogle,
        logout,
        refreshProfile,
        getIdToken,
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
