import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Bell,
  Bookmark,
  CheckCircle2,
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingSkeleton rows={4} variant="cards" />
      </div>
    );
  }

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const menuItems: Array<{ id: SeekerTab; label: string; Icon: typeof User; badge?: number }> = [
    { id: 'ringkasan', label: 'Ringkasan', Icon: LayoutDashboard },
    { id: 'profil', label: 'Profil Saya', Icon: User },
    { id: 'edit_profil', label: 'Edit Profil', Icon: UserCog },
    { id: 'upload_cv', label: 'Upload CV', Icon: Upload },
    { id: 'tersimpan', label: 'Lowongan Tersimpan', Icon: Bookmark, badge: savedJobs.length },
    { id: 'riwayat', label: 'Riwayat Lowongan Dilihat', Icon: History },
    { id: 'notifikasi', label: 'Notifikasi', Icon: Bell, badge: unreadCount },
    { id: 'pengaturan', label: 'Pengaturan Akun', Icon: Settings },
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

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <aside className="w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 space-y-4">
            <div className="flex items-center gap-3 p-2.5 border-b border-[#E5EAF1] dark:border-slate-800">
              <img
                src={jobSeekerProfile.photoUrl}
                alt={jobSeekerProfile.fullName}
                className="w-11 h-11 rounded-full object-cover border border-[#E5EAF1] dark:border-slate-700"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#182338] dark:text-white truncate">
                  {jobSeekerProfile.fullName}
                </p>
                <p className="text-xs text-[#687386] dark:text-slate-400 truncate">Pencari Kerja</p>
              </div>
            </div>

            <nav aria-label="Menu Pencari Kerja" className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.Icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => selectTab(item.id)}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                      active
                        ? 'bg-[#082B65] dark:bg-blue-700 text-white font-semibold'
                        : 'text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span
                        className={`text-xs font-bold px-2 py-0.5 rounded tabular-nums ${
                          active
                            ? 'bg-[#FF8A00] text-white'
                            : 'bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setDeleteConfirmOpen(true)}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors text-left"
              >
                <Trash2 className="w-4 h-4 shrink-0" />
                <span>Hapus Akun</span>
              </button>

              <button
                type="button"
                onClick={async () => {
                  await logout();
                  navigate('/beranda', { replace: true });
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors text-left"
              >
                <LogOut className="w-4 h-4 shrink-0" />
                <span>Logout</span>
              </button>
            </nav>
          </aside>

          <main className="flex-1 min-w-0 w-full space-y-6">
            {activeTab === 'ringkasan' && (
              <div className="space-y-6">
                <div className="border-b border-[#E5EAF1] dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h1 className="text-2xl font-bold text-[#082B65] dark:text-white">
                      Selamat Datang, {jobSeekerProfile.fullName}
                    </h1>
                    <p className="text-sm text-[#687386] dark:text-slate-400 mt-0.5">
                      Kelola kesiapan profil Anda sebelum melamar lowongan kerja.
                    </p>
                  </div>
                  <Link
                    to="/lowongan"
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors"
                  >
                    Cari Lowongan Sekarang
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5">
                    <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
                      Kelengkapan Profil
                    </p>
                    <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums">
                      {jobSeekerProfile.completeness}%
                    </p>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                      {jobSeekerProfile.completeness === 100
                        ? 'Profil sudah lengkap'
                        : 'Lengkapi CV & pengalaman'}
                    </p>
                  </div>

                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5">
                    <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
                      Lowongan Tersimpan
                    </p>
                    <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums">
                      {savedJobs.length}
                    </p>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                      Siap dilamar kapan saja
                    </p>
                  </div>

                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5">
                    <p className="text-xs font-medium text-[#687386] dark:text-slate-400">
                      Status Dokumen CV
                    </p>
                    <p className="text-base font-bold text-[#182338] dark:text-white mt-2">
                      {jobSeekerProfile.cvUrl || jobSeekerProfile.cvPublicId
                        ? 'Tersimpan di Profil'
                        : 'Belum Diunggah'}
                    </p>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                      {jobSeekerProfile.cvFileName || 'Unggah PDF/JPG/PNG di menu Upload CV'}
                    </p>
                  </div>
                </div>

                <div
                  className={`border rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
                    isActivePremium
                      ? 'border-[#FDE68A] dark:border-amber-700/80 bg-[#FFFBEB] dark:bg-amber-950/30'
                      : 'border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${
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
                        {isActivePremium ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F0FDF4] dark:bg-emerald-950/60 border border-[#BBF7D0] dark:border-emerald-800 text-[#15803D] dark:text-emerald-300 text-[11px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            PREMIUM AKTIF
                          </span>
                        ) : priorityActiveInvoice?.status === 'WP' ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#FFFBEB] dark:bg-amber-950/60 border border-[#FDE68A] dark:border-amber-700 text-[#B45309] dark:text-amber-300 text-[11px] font-bold">
                            Menunggu Pembayaran QRIS
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F3F6FA] dark:bg-slate-800 text-[#687386] dark:text-slate-300 text-[11px] font-semibold">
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
                    className={`shrink-0 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${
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

                <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                      Riwayat Lowongan Dilihat
                    </h2>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                      {jobViews.length} lowongan terakhir yang pernah Anda buka.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab('riwayat')}
                    className="text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline"
                  >
                    Lihat Semua Riwayat
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'profil' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6">
                <div className="flex items-center justify-between flex-wrap gap-4 pb-5 border-b border-[#E5EAF1] dark:border-slate-800">
                  <div className="flex items-center gap-4">
                    <img
                      src={jobSeekerProfile.photoUrl}
                      alt={jobSeekerProfile.fullName}
                      className="w-20 h-20 rounded-full object-cover border border-[#E5EAF1] dark:border-slate-700"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <h1 className="text-xl font-bold text-[#082B65] dark:text-white">
                        {jobSeekerProfile.fullName}
                      </h1>
                      <p className="text-sm text-[#687386] dark:text-slate-400">{userAccount?.email}</p>
                      <p className="text-xs font-semibold text-[#FF8A00] mt-1">
                        Kelengkapan Profil: {jobSeekerProfile.completeness}%
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => selectTab('edit_profil')}
                    className="px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C]"
                  >
                    Edit Profil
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
                      <span className="text-xs text-[#687386] dark:text-slate-400 block mb-1.5">Keahlian</span>
                      <div className="flex flex-wrap gap-2">
                        {jobSeekerProfile.skills.map((skill) => (
                          <span
                            key={skill}
                            className="px-2.5 py-1 rounded-md bg-[#F3F6FA] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#182338] dark:text-slate-200"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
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
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6">
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white mb-5">
                  Edit Profil Pencari Kerja
                </h1>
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
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5">
                <div>
                  <h1 className="text-xl font-bold text-[#082B65] dark:text-white">Dokumen CV Saya</h1>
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
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-5 h-5 text-[#082B65] dark:text-blue-400" />
                      <div>
                        <p className="text-sm font-semibold text-[#182338] dark:text-white">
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
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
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
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white">Lowongan Tersimpan</h1>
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
                        className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4 flex-wrap"
                      >
                        <div>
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
                            className="px-3.5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
                          >
                            Lihat Detail
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleRemoveSaved(item.id)}
                            className="px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40"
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
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white">
                  Riwayat Lowongan Dilihat
                </h1>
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
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y divide-[#E5EAF1] dark:divide-slate-800">
                    {jobViews.map((v) => (
                      <div key={v.id} className="p-4 flex items-center justify-between gap-4 flex-wrap">
                        <div>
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
                          className="text-xs font-semibold text-[#FF8A00] hover:underline"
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
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white">Notifikasi</h1>
                <NotificationCenter notifications={notifications} onMarkRead={handleMarkRead} />
              </div>
            )}

            {activeTab === 'pengaturan' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6">
                <div>
                  <h1 className="text-xl font-bold text-[#082B65] dark:text-white">Pengaturan Akun</h1>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                    Informasi akun Google dan kontrol penghapusan data pribadi.
                  </p>
                </div>

                <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">Email Google</span>
                    <span className="font-medium text-[#182338] dark:text-white">{userAccount?.email}</span>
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

                <div className="border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 rounded-xl p-5 space-y-3">
                  <h2 className="text-base font-bold text-[#B91C1C] dark:text-red-300">
                    Hapus Akun Permanen
                  </h2>
                  <p className="text-xs text-[#182338] dark:text-slate-200 leading-relaxed">
                    Menghapus akun akan menghapus seluruh data profil pencari kerja Anda dari basis data CariKerjaan.web.id dan tidak dapat dibatalkan.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDeleteConfirmOpen(true)}
                    className="px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]"
                  >
                    Hapus Akun Saya
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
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
