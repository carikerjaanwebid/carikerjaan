import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Crown,
  ExternalLink,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Settings,
  Trash2,
  Upload,
  User,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { usePriority } from '../components/priority/PriorityContext';
import {
  deleteUserAccountData,
  getJobViews,
  getSavedJobs,
  getUserNotifications,
  markNotificationAsRead,
  removeSavedJob,
  saveJobSeekerProfile,
} from '../services/firestoreService';
import type { JobView, NotificationItem, SavedJob } from '../types/models';
import { calculateAge, formatIndonesianDate } from '../utils/format';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { EmptyState } from '../components/common/EmptyState';
import { CvUploadField } from '../components/common/FileUploadField';
import { LoadingSkeleton, RealLoadingBar } from '../components/common/LoadingSkeleton';
import { NotificationCenter } from '../components/common/NotificationCenter';
import { SeoHead } from '../components/common/SeoHead';
import { JobSeekerProfileForm } from '../components/forms/JobSeekerProfileForm';

type SeekerTab =
  | 'ringkasan'
  | 'profil'
  | 'edit_profil'
  | 'upload_cv'
  | 'tersimpan'
  | 'riwayat'
  | 'notifikasi'
  | 'pengaturan';

const VALID_SEEKER_TABS = new Set<SeekerTab>([
  'ringkasan',
  'profil',
  'edit_profil',
  'upload_cv',
  'tersimpan',
  'riwayat',
  'notifikasi',
  'pengaturan',
]);

export function JobSeekerDashboard() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    firebaseUser,
    userAccount,
    jobSeekerProfile,
    loading,
    refreshProfile,
    logout,
  } = useAuth();
  const {
    isActivePremium,
    subscription: prioritySubscription,
    activeInvoice: priorityActiveInvoice,
    openModal: openPriorityModal,
  } = usePriority();

  const initialTabParam = searchParams.get('tab') as SeekerTab | null;
  const [activeTab, setActiveTab] = useState<SeekerTab>(
    initialTabParam && VALID_SEEKER_TABS.has(initialTabParam) ? initialTabParam : 'ringkasan'
  );
  const [savedJobs, setSavedJobs] = useState<SavedJob[]>([]);
  const [jobViews, setJobViews] = useState<JobView[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);
  const syncedAfterMountRef = useRef(false);

  const selectTab = useCallback(
    (nextTab: SeekerTab) => {
      setActiveTab(nextTab);
      if (nextTab === 'ringkasan') {
        if (searchParams.has('tab')) {
          const next = new URLSearchParams(searchParams);
          next.delete('tab');
          setSearchParams(next, { replace: true });
        }
      } else if (searchParams.get('tab') !== nextTab) {
        const next = new URLSearchParams(searchParams);
        next.set('tab', nextTab);
        setSearchParams(next, { replace: true });
      }
    },
    [searchParams, setSearchParams]
  );

  useEffect(() => {
    const tabParam = searchParams.get('tab') as SeekerTab | null;
    if (tabParam && VALID_SEEKER_TABS.has(tabParam)) {
      setActiveTab(tabParam);
    } else if (!tabParam) {
      setActiveTab('ringkasan');
    }
  }, [searchParams]);

  const loadDashboardData = useCallback(async (uid: string) => {
    setDataLoading(true);
    try {
      const [saved, views, notifs] = await Promise.all([
        getSavedJobs(uid),
        getJobViews(uid),
        getUserNotifications(uid),
      ]);
      setSavedJobs(saved);
      setJobViews(views);
      setNotifications(notifs);
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (loading) return;
    if (!firebaseUser) {
      navigate('/login', { replace: true });
      return;
    }
    if (userAccount?.role === 'employer') {
      navigate('/dashboard/penerbit', { replace: true });
      return;
    }
    if (!userAccount?.profileCompleted || !jobSeekerProfile) {
      if (!syncedAfterMountRef.current) {
        syncedAfterMountRef.current = true;
        refreshProfile().then((fresh) => {
          if (!fresh.account?.profileCompleted || !fresh.jobSeekerProfile) {
            navigate('/onboarding/pencari-kerja', { replace: true });
          }
        });
        return;
      }
      navigate('/onboarding/pencari-kerja', { replace: true });
      return;
    }
    loadDashboardData(firebaseUser.uid);
  }, [loading, firebaseUser, userAccount, jobSeekerProfile, navigate, loadDashboardData, refreshProfile]);

  const handleRemoveSaved = async (savedId: string) => {
    await removeSavedJob(savedId);
    setSavedJobs((prev) => prev.filter((item) => item.id !== savedId));
  };

  const handleMarkRead = async (notificationId: string) => {
    await markNotificationAsRead(notificationId);
    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, isRead: true } : n))
    );
  };

  const handleDeleteAccount = async () => {
    if (!firebaseUser || !userAccount) return;
    setDeletingAccount(true);
    try {
      await deleteUserAccountData(firebaseUser.uid, userAccount.role);
      await logout();
      navigate('/beranda', { replace: true });
    } finally {
      setDeletingAccount(false);
      setDeleteConfirmOpen(false);
    }
  };

  if (loading || !firebaseUser || !jobSeekerProfile) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingSkeleton rows={4} variant="cards" />
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const completeness = Math.min(100, Math.max(0, jobSeekerProfile.completeness || 0));

  const bottomNavItems: Array<{
    id: SeekerTab;
    label: string;
    Icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: 'ringkasan', label: 'Beranda', Icon: LayoutDashboard },
    { id: 'upload_cv', label: 'Upload CV', Icon: Upload },
    { id: 'tersimpan', label: 'Tersimpan', Icon: Bookmark, badge: savedJobs.length },
    { id: 'riwayat', label: 'Riwayat', Icon: History },
    { id: 'pengaturan', label: 'Pengaturan', Icon: Settings },
  ];

  return (
    <>
      <SeoHead
        title="Dashboard Pencari Kerja — CariKerjaan.web.id"
        description="Kelola profil pencari kerja, unggah CV privat, dan pantau lowongan tersimpan Anda."
        canonicalPath="/dashboard/pencari-kerja"
        noindex
      />

      <RealLoadingBar active={dataLoading} />

      <section className="min-h-[calc(100dvh-4rem)] sm:min-h-[calc(100dvh-5rem)] flex flex-col justify-between bg-[#F8FAFC] dark:bg-[#0B1220] transition-colors">
        <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 sm:pt-6 pb-8 space-y-6">
          {/* Top-right Notifikasi bar */}
          <div className="flex items-center justify-between gap-3">
            <div>
              {activeTab !== 'ringkasan' && (
                <button
                  type="button"
                  onClick={() => selectTab('ringkasan')}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-2.5 rounded-xl text-xs sm:text-sm font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#E5EAF1]/70 dark:hover:bg-slate-800/80 transition-colors whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" />
                  <span>Kembali</span>
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => selectTab('notifikasi')}
              aria-label={
                unreadCount > 0
                  ? `Buka Notifikasi (${unreadCount} belum dibaca)`
                  : 'Buka Notifikasi'
              }
              className={`inline-flex items-center gap-2 min-h-[44px] px-3.5 rounded-xl border text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'notifikasi'
                  ? 'bg-[#082B65] dark:bg-blue-700 border-[#082B65] dark:border-blue-700 text-white'
                  : 'bg-white dark:bg-slate-900 border-[#E5EAF1] dark:border-slate-800 text-[#182338] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-800'
              }`}
            >
              <Bell className="w-4 h-4 shrink-0" />
              <span>Notifikasi</span>
              {unreadCount > 0 && (
                <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#FF8A00] text-white text-[11px] font-bold tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* Centered Profile Header (Wireframe Reference) */}
          <header className="flex flex-col items-center text-center pb-5 border-b border-[#E5EAF1] dark:border-slate-800">
            <button
              type="button"
              onClick={() => selectTab('profil')}
              aria-label="Lihat profil lengkap"
              className="group relative rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#082B65]"
            >
              {jobSeekerProfile.photoUrl && !avatarFailed ? (
                <img
                  src={jobSeekerProfile.photoUrl}
                  alt={jobSeekerProfile.fullName}
                  onError={() => setAvatarFailed(true)}
                  className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-[#082B65]/20 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-sm group-hover:scale-[1.02] transition-transform"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full border-2 border-[#082B65]/20 dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-blue-300 flex items-center justify-center text-2xl font-bold shadow-sm">
                  {jobSeekerProfile.fullName.charAt(0).toUpperCase() || <User className="w-9 h-9" />}
                </div>
              )}
            </button>

            <h1 className="mt-3 text-xl sm:text-2xl font-bold text-[#082B65] dark:text-white tracking-tight max-w-md">
              {jobSeekerProfile.fullName}
            </h1>

            <p className="mt-1 text-sm font-medium text-[#687386] dark:text-slate-300 tabular-nums">
              Kelengkapan Profil{' '}
              <span className="font-bold text-[#182338] dark:text-white">{completeness}%</span>
            </p>

            <div
              className="mt-2 w-48 max-w-full h-1.5 rounded-full bg-[#E5EAF1] dark:bg-slate-800 overflow-hidden"
              role="progressbar"
              aria-valuenow={completeness}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Kelengkapan profil ${completeness} persen`}
            >
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  completeness === 100 ? 'bg-[#15803D]' : 'bg-[#FF8A00]'
                }`}
                style={{ width: `${completeness}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-center flex-wrap gap-x-3 gap-y-1 text-xs font-semibold">
              <button
                type="button"
                onClick={() => selectTab('profil')}
                className={`py-1 hover:underline whitespace-nowrap ${
                  activeTab === 'profil'
                    ? 'text-[#FF8A00]'
                    : 'text-[#082B65] dark:text-blue-400'
                }`}
              >
                Profil Saya
              </button>
              <span className="text-[#CBD5E1] dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <button
                type="button"
                onClick={() => selectTab('edit_profil')}
                className={`py-1 hover:underline whitespace-nowrap ${
                  activeTab === 'edit_profil'
                    ? 'text-[#FF8A00]'
                    : 'text-[#082B65] dark:text-blue-400'
                }`}
              >
                Edit Profil
              </button>
              <span className="text-[#CBD5E1] dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <Link
                to="/lowongan"
                className="py-1 text-[#FF8A00] hover:underline whitespace-nowrap"
              >
                Cari Lowongan
              </Link>
            </div>
          </header>

          {/* Active Workspace Content */}
          <main className="w-full space-y-6">
            {activeTab === 'ringkasan' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <button
                    type="button"
                    onClick={() => selectTab('edit_profil')}
                    className="text-left border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-5 hover:border-[#082B65]/40 dark:hover:border-blue-500/40 transition-colors"
                  >
                    <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
                      Kelengkapan Profil
                    </p>
                    <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums">
                      {completeness}%
                    </p>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                      {completeness === 100
                        ? 'Profil sudah lengkap'
                        : 'Ketuk untuk lengkapi biodata'}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab('tersimpan')}
                    className="text-left border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-5 hover:border-[#082B65]/40 dark:hover:border-blue-500/40 transition-colors"
                  >
                    <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
                      Lowongan Tersimpan
                    </p>
                    <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums">
                      {savedJobs.length}
                    </p>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                      Siap dilamar kapan saja
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab('upload_cv')}
                    className="text-left border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-5 hover:border-[#082B65]/40 dark:hover:border-blue-500/40 transition-colors"
                  >
                    <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
                      Status Dokumen CV
                    </p>
                    <p className="text-base font-bold text-[#182338] dark:text-white mt-2">
                      {jobSeekerProfile.cvUrl || jobSeekerProfile.cvPublicId
                        ? 'Tersimpan di Profil'
                        : 'Belum Diunggah'}
                    </p>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-1 truncate">
                      {jobSeekerProfile.cvFileName || 'Ketuk untuk unggah CV PDF/JPG/PNG'}
                    </p>
                  </button>
                </div>

                <div
                  className={`border rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isActivePremium
                      ? 'border-[#FDE68A] dark:border-amber-700/80 bg-[#FFFBEB] dark:bg-amber-950/30'
                      : 'border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-xl shrink-0 ${
                        isActivePremium
                          ? 'bg-[#082B65] text-[#FCD34D]'
                          : 'bg-[#FEF3C7] dark:bg-amber-950/60 text-[#B45309] dark:text-amber-300'
                      }`}
                    >
                      <Crown className="w-5 h-5" />
                    </span>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                          CariKerjaan PRIORITY
                        </h2>
                        <span className="text-xs text-[#687386] dark:text-slate-400">·</span>
                        {isActivePremium ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-[#15803D] dark:text-emerald-300">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            PREMIUM AKTIF
                          </span>
                        ) : priorityActiveInvoice?.status === 'WP' ? (
                          <span className="text-xs font-bold text-[#B45309] dark:text-amber-300">
                            Menunggu Pembayaran QRIS
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-[#687386] dark:text-slate-400">
                            Belum Aktif
                          </span>
                        )}
                      </div>
                      {isActivePremium && prioritySubscription ? (
                        <p className="text-xs text-[#182338] dark:text-slate-200 mt-1">
                          Masa aktif {formatIndonesianDate(prioritySubscription.startDate)} –{' '}
                          {formatIndonesianDate(prioritySubscription.endDate)} · Notifikasi WhatsApp ke{' '}
                          <span className="font-semibold tabular-nums">
                            {prioritySubscription.whatsapp || jobSeekerProfile.whatsapp}
                          </span>
                        </p>
                      ) : (
                        <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                          {priorityActiveInvoice?.status === 'WP'
                            ? 'Tagihan QRIS Force Pay Anda masih menunggu pembayaran Rp12.700 (berlaku 3 bulan).'
                            : 'Dapatkan info lowongan kerja terbaru langsung via WhatsApp dari admin CariKerjaan selama 3 bulan (Rp12.700).'}
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={openPriorityModal}
                    className={`shrink-0 min-h-[44px] px-4 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                      isActivePremium
                        ? 'bg-[#082B65] text-white hover:bg-[#06204C]'
                        : 'bg-[#D97706] hover:bg-[#B45309] text-white'
                    }`}
                  >
                    {isActivePremium
                      ? 'Lihat Detail Paket'
                      : priorityActiveInvoice?.status === 'WP'
                        ? 'Lanjutkan Pembayaran QRIS'
                        : 'Aktifkan PRIORITY'}
                  </button>
                </div>

                <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                      Riwayat Lowongan Dilihat
                    </h2>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5 tabular-nums">
                      {jobViews.length} lowongan terakhir yang pernah Anda buka.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab('riwayat')}
                    className="inline-flex items-center gap-1 min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 whitespace-nowrap"
                  >
                    <span>Lihat Semua Riwayat</span>
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'profil' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-4 pb-5 border-b border-[#E5EAF1] dark:border-slate-800">
                  <div>
                    <h2 className="text-xl font-bold text-[#082B65] dark:text-white">
                      Biodata Profil Saya
                    </h2>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                      {userAccount?.email} · Pendidikan {jobSeekerProfile.education}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab('edit_profil')}
                    className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] whitespace-nowrap"
                  >
                    <UserCog className="w-4 h-4" />
                    <span>Edit Profil</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">
                      Tempat, Tanggal Lahir
                    </span>
                    <span className="font-medium text-[#182338] dark:text-white">
                      {jobSeekerProfile.birthPlace}, {formatIndonesianDate(jobSeekerProfile.birthDate)} ({calculateAge(jobSeekerProfile.birthDate)} tahun)
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Jenis Kelamin</span>
                    <span className="font-medium text-[#182338] dark:text-white">
                      {jobSeekerProfile.gender}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">
                      Pendidikan Terakhir
                    </span>
                    <span className="font-medium text-[#182338] dark:text-white">
                      {jobSeekerProfile.education}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Nomor WhatsApp</span>
                    <span className="font-medium text-[#182338] dark:text-white tabular-nums">
                      {jobSeekerProfile.whatsapp}
                    </span>
                  </div>
                  <div className="sm:col-span-2">
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Alamat Domisili</span>
                    <span className="font-medium text-[#182338] dark:text-white">
                      {jobSeekerProfile.address}
                    </span>
                  </div>
                  {jobSeekerProfile.skills && jobSeekerProfile.skills.length > 0 && (
                    <div className="sm:col-span-2">
                      <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1">Keahlian</span>
                      <p className="text-sm font-medium text-[#182338] dark:text-slate-200">
                        {jobSeekerProfile.skills.join(' · ')}
                      </p>
                    </div>
                  )}
                  {jobSeekerProfile.workExperience && (
                    <div className="sm:col-span-2">
                      <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1">
                        Pengalaman Kerja
                      </span>
                      <p className="text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line">
                        {jobSeekerProfile.workExperience}
                      </p>
                    </div>
                  )}
                  {jobSeekerProfile.internshipExperience && (
                    <div className="sm:col-span-2">
                      <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1">
                        Pengalaman Magang
                      </span>
                      <p className="text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line">
                        {jobSeekerProfile.internshipExperience}
                      </p>
                    </div>
                  )}
                  {jobSeekerProfile.bio && (
                    <div className="sm:col-span-2">
                      <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1">
                        Tentang Saya
                      </span>
                      <p className="text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line">
                        {jobSeekerProfile.bio}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'edit_profil' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6">
                <h2 className="text-xl font-bold text-[#082B65] dark:text-white mb-5">
                  Edit Profil Pencari Kerja
                </h2>
                <JobSeekerProfileForm
                  initialProfile={jobSeekerProfile}
                  onSave={async (payload) => {
                    await saveJobSeekerProfile(firebaseUser.uid, payload);
                    await refreshProfile();
                  }}
                />
              </div>
            )}

            {activeTab === 'upload_cv' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 space-y-5">
                <div>
                  <h2 className="text-xl font-bold text-[#082B65] dark:text-white">Dokumen CV Saya</h2>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                    CV disimpan di profil pribadi Anda (hanya dapat dilihat oleh Anda sendiri dan administrator resmi).
                  </p>
                </div>

                <CvUploadField
                  currentFileName={jobSeekerProfile.cvFileName}
                  onUploaded={async (res) => {
                    await saveJobSeekerProfile(firebaseUser.uid, {
                      fullName: jobSeekerProfile.fullName,
                      birthPlace: jobSeekerProfile.birthPlace,
                      birthDate: jobSeekerProfile.birthDate,
                      gender: jobSeekerProfile.gender,
                      education: jobSeekerProfile.education,
                      address: jobSeekerProfile.address,
                      whatsapp: jobSeekerProfile.whatsapp,
                      photoUrl: jobSeekerProfile.photoUrl,
                      photoPublicId: jobSeekerProfile.photoPublicId,
                      workExperience: jobSeekerProfile.workExperience,
                      internshipExperience: jobSeekerProfile.internshipExperience,
                      skills: jobSeekerProfile.skills,
                      bio: jobSeekerProfile.bio,
                      cvUrl: res.cvUrl,
                      cvPublicId: res.cvPublicId,
                      cvFileName: res.cvFileName,
                      cvResourceType: res.cvResourceType,
                      cvFormat: res.cvFormat,
                    });
                    await refreshProfile();
                  }}
                />

                {(jobSeekerProfile.cvUrl || jobSeekerProfile.cvPublicId) && (
                  <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 flex items-center justify-between flex-wrap gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-5 h-5 text-[#082B65] dark:text-blue-400 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#182338] dark:text-white truncate">
                          {jobSeekerProfile.cvFileName || 'Dokumen CV'}
                        </p>
                        <p className="text-xs text-[#687386] dark:text-slate-400">
                          Format: {(jobSeekerProfile.cvFormat || 'pdf').toUpperCase()} · Terhubung ke Profil Pribadi
                        </p>
                      </div>
                    </div>
                    {jobSeekerProfile.cvUrl ? (
                      <a
                        href={jobSeekerProfile.cvUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] whitespace-nowrap"
                      >
                        <span>Buka Dokumen CV</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    ) : (
                      <span className="text-xs text-[#687386] dark:text-slate-400">
                        Silakan unggah ulang CV untuk memperbarui tautan dokumen.
                      </span>
                    )}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tersimpan' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-[#082B65] dark:text-white">Lowongan Tersimpan</h2>
                {dataLoading ? (
                  <LoadingSkeleton variant="jobs" label="Memuat lowongan tersimpan..." />
                ) : savedJobs.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Lowongan Tersimpan"
                    description="Simpan lowongan yang menarik perhatian Anda agar mudah dibuka kembali."
                    actionLabel="Telusuri Lowongan"
                    actionTo="/lowongan"
                  />
                ) : (
                  <div className="space-y-3">
                    {savedJobs.map((item) => (
                      <div
                        key={item.id}
                        className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4 flex-wrap"
                      >
                        <div className="min-w-0">
                          <Link
                            to={`/lowongan/${item.jobSlug}`}
                            className="text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300"
                          >
                            {item.jobTitle}
                          </Link>
                          <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                            {item.companyName} · {item.city}, {item.province} · {item.jobType} ({item.workSystem})
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Link
                            to={`/lowongan/${item.jobSlug}`}
                            className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-xl bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] whitespace-nowrap"
                          >
                            Lihat Detail
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemoveSaved(item.id)}
                            className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-xl border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 whitespace-nowrap"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'riwayat' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-[#082B65] dark:text-white">
                  Riwayat Lowongan Dilihat
                </h2>
                {dataLoading ? (
                  <LoadingSkeleton variant="jobs" label="Memuat riwayat lowongan..." />
                ) : jobViews.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Riwayat Penelusuran"
                    description="Lowongan yang Anda buka saat masuk akun akan tercatat otomatis di sini."
                    actionLabel="Cari Lowongan"
                    actionTo="/lowongan"
                  />
                ) : (
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 divide-y divide-[#E5EAF1] dark:divide-slate-800 overflow-hidden">
                    {jobViews.map((v) => (
                      <div key={v.id} className="p-4 flex items-center justify-between gap-4 flex-wrap">
                        <div className="min-w-0">
                          <Link
                            to={`/lowongan/${v.jobSlug}`}
                            className="text-sm font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300"
                          >
                            {v.jobTitle}
                          </Link>
                          <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                            {v.companyName} · {v.city}, {v.province} · Dilihat {formatIndonesianDate(v.updatedAt)}
                          </p>
                        </div>
                        <Link
                          to={`/lowongan/${v.jobSlug}`}
                          className="inline-flex items-center min-h-[44px] px-3 text-xs font-semibold text-[#FF8A00] hover:underline whitespace-nowrap"
                        >
                          Buka Lowongan
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'notifikasi' && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-[#082B65] dark:text-white">Notifikasi</h2>
                <NotificationCenter notifications={notifications} onMarkRead={handleMarkRead} />
              </div>
            )}

            {activeTab === 'pengaturan' && (
              <div className="space-y-5">
                <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 divide-y divide-[#E5EAF1] dark:divide-slate-800 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => selectTab('profil')}
                    className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[#182338] dark:text-white">
                          Lihat Biodata Profil
                        </span>
                        <span className="block text-xs text-[#687386] dark:text-slate-400">
                          Periksa seluruh informasi pribadi, pendidikan, dan pengalaman
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#687386] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => selectTab('edit_profil')}
                    className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 flex items-center justify-center shrink-0">
                        <UserCog className="w-4 h-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[#182338] dark:text-white">
                          Edit Profil & Foto
                        </span>
                        <span className="block text-xs text-[#687386] dark:text-slate-400">
                          Perbarui nama, foto profil, WhatsApp, dan keahlian
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#687386] shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={openPriorityModal}
                    className="w-full min-h-[60px] px-5 py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FAFC] dark:hover:bg-slate-800/70 transition-colors"
                  >
                    <span className="flex items-center gap-3">
                      <span className="w-9 h-9 rounded-xl bg-[#FEF3C7] dark:bg-amber-950/60 text-[#B45309] dark:text-amber-300 flex items-center justify-center shrink-0">
                        <Crown className="w-4 h-4" />
                      </span>
                      <span>
                        <span className="block text-sm font-semibold text-[#182338] dark:text-white">
                          CariKerjaan PRIORITY
                        </span>
                        <span className="block text-xs text-[#687386] dark:text-slate-400">
                          {isActivePremium
                            ? 'Paket Premium Aktif'
                            : 'Info lowongan kerja terbaru langsung via WhatsApp'}
                        </span>
                      </span>
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#687386] shrink-0" />
                  </button>
                </div>

                <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 space-y-5">
                  <div>
                    <h2 className="text-lg font-bold text-[#082B65] dark:text-white">Informasi Akun</h2>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                      Informasi akun Google dan kontrol sesi Anda.
                    </p>
                  </div>

                  <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-xs text-[#687386] dark:text-slate-400 block">Email Google</span>
                      <span className="font-medium text-[#182338] dark:text-white break-all">
                        {userAccount?.email}
                      </span>
                    </div>
                    <div>
                      <span className="text-xs text-[#687386] dark:text-slate-400 block">
                        Jenis Akun (Permanen)
                      </span>
                      <span className="font-semibold text-[#082B65] dark:text-blue-400">
                        Pencari Kerja
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={async () => {
                        await logout();
                        navigate('/beranda', { replace: true });
                      }}
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 whitespace-nowrap"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Keluar dari Akun</span>
                    </button>
                  </div>

                  <div className="border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 rounded-xl p-5 space-y-3">
                    <h3 className="text-base font-bold text-[#B91C1C] dark:text-red-300">
                      Hapus Akun Permanen
                    </h3>
                    <p className="text-xs text-[#182338] dark:text-slate-200 leading-relaxed">
                      Menghapus akun akan menghapus seluruh data profil pencari kerja Anda dari basis data CariKerjaan.web.id dan tidak dapat dibatalkan.
                    </p>
                    <button
                      type="button"
                      onClick={() => setDeleteConfirmOpen(true)}
                      className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B] whitespace-nowrap"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Hapus Akun Saya</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </main>
        </div>

        {/* Bottom Navy Icon Bar (Wireframe Reference) */}
        <nav
          aria-label="Navigasi Dashboard Pencari Kerja"
          className="sticky bottom-0 z-30 w-full bg-[#082B65] dark:bg-slate-900 border-t border-white/10 dark:border-slate-800 text-white shadow-[0_-4px_16px_rgba(8,43,101,0.12)]"
        >
          <div className="max-w-5xl mx-auto px-1 sm:px-6 grid grid-cols-5 items-center h-16">
            {bottomNavItems.map((item) => {
              const Icon = item.Icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative min-h-[48px] min-w-[44px] flex flex-col items-center justify-center gap-1 rounded-lg px-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#FF8A00] ${
                    isActive
                      ? 'text-[#FF8A00]'
                      : 'text-white/80 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute top-0.5 w-7 h-0.5 rounded-full bg-[#FF8A00]"
                    />
                  )}
                  <span className="relative inline-flex items-center justify-center">
                    <Icon className="w-5 h-5 shrink-0" />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-[#FF8A00] text-white text-[10px] font-bold flex items-center justify-center leading-none tabular-nums">
                        {item.badge}
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] sm:text-xs font-medium whitespace-nowrap truncate max-w-full leading-none">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      </section>

      <ConfirmationDialog
        open={deleteConfirmOpen}
        title="Konfirmasi Penghapusan Akun"
        description="Apakah Anda yakin ingin menghapus akun Pencari Kerja dan seluruh profil Anda secara permanen? Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Ya, Hapus Akun"
        destructive
        loading={deletingAccount}
        onCancel={() => setDeleteConfirmOpen(false)}
        onConfirm={handleDeleteAccount}
      />
    </>
  );
}
