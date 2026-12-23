import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Copy,
  Edit3,
  Eye,
  FilePlus2,
  Fingerprint,
  LayoutDashboard,
  Lock,
  LogOut,
  Settings,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import {
  createOrUpdateJob,
  deleteEmployerJob,
  deleteUserAccountData,
  getActiveCategories,
  getEmployerJobs,
  getUserNotifications,
  markNotificationAsRead,
  registerOrUpdateEmployerProfile,
} from '../services/firestoreService';
import type { CategoryItem, JobPosting, NotificationItem } from '../types/models';
import { formatIndonesianDate } from '../utils/format';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingSkeleton, RealLoadingBar } from '../components/common/LoadingSkeleton';
import { NotificationCenter } from '../components/common/NotificationCenter';
import { SeoHead } from '../components/common/SeoHead';
import { StatusBadge } from '../components/common/StatusBadge';
import { EmployerProfileForm } from '../components/forms/EmployerProfileForm';
import { JobForm } from '../components/jobs/JobForm';
import {
  EmployerPostingPaymentGate,
  type EmployerPostingAccessInfo,
  type EmployerPostingInvoice,
} from '../components/employer/EmployerPostingPaymentGate';

type EmployerTab =
  | 'ringkasan'
  | 'profil'
  | 'id_ckwi'
  | 'verifikasi'
  | 'tambah'
  | 'semua'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'closed'
  | 'expired'
  | 'statistik'
  | 'notifikasi'
  | 'pengaturan';

export function EmployerDashboard() {
  const navigate = useNavigate();
  const {
    firebaseUser,
    userAccount,
    employerProfile,
    loading,
    refreshProfile,
    logout,
  } = useAuth();

  const [activeTab, setActiveTab] = useState<EmployerTab>('ringkasan');
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [categoryItems, setCategoryItems] = useState<CategoryItem[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [dataLoading, setDataLoading] = useState(true);
  const [editingJob, setEditingJob] = useState<JobPosting | null>(null);
  const [copiedId, setCopiedId] = useState(false);
  const [deleteTargetJob, setDeleteTargetJob] = useState<JobPosting | null>(null);
  const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
  const [busyAction, setBusyAction] = useState(false);
  const [hasPostingAccess, setHasPostingAccess] = useState<boolean>(false);
  const [postingAccess, setPostingAccess] = useState<EmployerPostingAccessInfo | null>(null);
  const [activeBillingInvoice, setActiveBillingInvoice] = useState<EmployerPostingInvoice | null>(null);
  const [gatewayConfigured, setGatewayConfigured] = useState<boolean>(true);
  const [billingLoading, setBillingLoading] = useState<boolean>(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState<boolean>(false);
  const syncedAfterMountRef = useRef(false);

  useEffect(() => {
    if (!paymentModalOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPaymentModalOpen(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [paymentModalOpen]);

  const handleOpenCreateJob = useCallback(() => {
    setEditingJob(null);
    if (!billingLoading && !hasPostingAccess) {
      setPaymentModalOpen(true);
      return;
    }
    setActiveTab('tambah');
  }, [billingLoading, hasPostingAccess]);

  const loadBillingStatus = useCallback(async () => {
    if (!firebaseUser) return;
    setBillingLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const resp = await fetch('/api/employer-billing/status', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!resp.ok) return;
      const data = await resp.json();
      setHasPostingAccess(Boolean(data?.hasAccess));
      setPostingAccess((data?.access as EmployerPostingAccessInfo) || null);
      setActiveBillingInvoice((data?.activeInvoice as EmployerPostingInvoice) || null);
      if (typeof data?.gatewayConfigured === 'boolean') {
        setGatewayConfigured(data.gatewayConfigured);
      }
    } catch {
      // keep previous billing state if network hiccup occurs
    } finally {
      setBillingLoading(false);
    }
  }, [firebaseUser]);

  const loadEmployerData = useCallback(async (uid: string) => {
    setDataLoading(true);
    try {
      const [jobList, catList, notifList] = await Promise.all([
        getEmployerJobs(uid),
        getActiveCategories(),
        getUserNotifications(uid),
      ]);
      setJobs(jobList);
      setCategoryItems(catList);
      setCategories(catList.map((c) => c.name));
      setNotifications(notifList);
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
    if (userAccount?.role === 'job_seeker') {
      navigate('/dashboard/pencari-kerja', { replace: true });
      return;
    }
    if (!userAccount?.profileCompleted || !employerProfile) {
      if (!syncedAfterMountRef.current) {
        syncedAfterMountRef.current = true;
        refreshProfile().then((fresh) => {
          if (!fresh.account?.profileCompleted || !fresh.employerProfile) {
            navigate('/onboarding/penerbit', { replace: true });
          }
        });
        return;
      }
      navigate('/onboarding/penerbit', { replace: true });
      return;
    }
    loadEmployerData(firebaseUser.uid);
    void loadBillingStatus();
  }, [loading, firebaseUser, userAccount, employerProfile, navigate, loadEmployerData, loadBillingStatus, refreshProfile]);

  const counts = useMemo(() => {
    return {
      all: jobs.length,
      pending: jobs.filter((j) => j.status === 'pending').length,
      approved: jobs.filter((j) => j.status === 'approved').length,
      rejected: jobs.filter((j) => j.status === 'rejected').length,
      closed: jobs.filter((j) => j.status === 'closed').length,
      expired: jobs.filter((j) => j.status === 'expired').length,
      totalViews: jobs.reduce((acc, j) => acc + (j.viewsCount || 0), 0),
      totalSaved: jobs.reduce((acc, j) => acc + (j.savedCount || 0), 0),
    };
  }, [jobs]);

  const filteredJobs = useMemo(() => {
    if (activeTab === 'pending') return jobs.filter((j) => j.status === 'pending');
    if (activeTab === 'approved') return jobs.filter((j) => j.status === 'approved');
    if (activeTab === 'rejected') return jobs.filter((j) => j.status === 'rejected');
    if (activeTab === 'closed') return jobs.filter((j) => j.status === 'closed');
    if (activeTab === 'expired') return jobs.filter((j) => j.status === 'expired');
    return jobs;
  }, [jobs, activeTab]);

  const handleCloseJob = async (job: JobPosting) => {
    if (!employerProfile) return;
    setBusyAction(true);
    try {
      await createOrUpdateJob(employerProfile, {
        id: job.id,
        title: job.title,
        position: job.position,
        category: job.category,
        subcategory: job.subcategory,
        description: job.description,
        requirements: job.requirements,
        salaryMin: job.salaryMin,
        salaryMax: job.salaryMax,
        hideSalary: job.hideSalary,
        workAddress: job.workAddress,
        province: job.province,
        city: job.city,
        district: job.district,
        minEducation: job.minEducation,
        minAge: job.minAge,
        maxAge: job.maxAge,
        experience: job.experience,
        headcount: job.headcount,
        jobType: job.jobType,
        workSystem: job.workSystem,
        applyMethod: job.applyMethod || 'whatsapp',
        whatsappNumber: job.whatsappNumber || '',
        applyEmail: job.applyEmail || '',
        applyUrl: job.applyUrl || '',
        deadline: job.deadline,
        targetStatus: 'closed',
      });
      await loadEmployerData(employerProfile.uid);
    } finally {
      setBusyAction(false);
    }
  };

  const handleConfirmDeleteJob = async () => {
    if (!deleteTargetJob || !employerProfile) return;
    setBusyAction(true);
    try {
      await deleteEmployerJob(deleteTargetJob.id);
      setDeleteTargetJob(null);
      await loadEmployerData(employerProfile.uid);
    } finally {
      setBusyAction(false);
    }
  };

  const handleCopyId = async () => {
    if (!employerProfile?.companyId) return;
    await navigator.clipboard.writeText(employerProfile.companyId).catch(() => {});
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleMarkRead = async (id: string) => {
    await markNotificationAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleDeleteAccount = async () => {
    if (!firebaseUser || !userAccount) return;
    setBusyAction(true);
    try {
      await deleteUserAccountData(firebaseUser.uid, userAccount.role);
      await logout();
      navigate('/beranda', { replace: true });
    } finally {
      setBusyAction(false);
      setDeleteAccountOpen(false);
    }
  };

  if (loading || !firebaseUser || !employerProfile) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingSkeleton rows={4} variant="cards" />
      </div>
    );
  }

  const unreadNotifs = notifications.filter((n) => !n.isRead).length;

  const menuItems: Array<{ id: EmployerTab; label: string; Icon: typeof Building2; badge?: number }> = [
    { id: 'ringkasan', label: 'Ringkasan', Icon: LayoutDashboard },
    { id: 'profil', label: 'Profil Perusahaan', Icon: Building2 },
    { id: 'id_ckwi', label: 'ID CKWI', Icon: Fingerprint },
    { id: 'verifikasi', label: 'Status Verifikasi', Icon: ShieldCheck },
    { id: 'tambah', label: 'Tambah Lowongan', Icon: FilePlus2 },
    { id: 'semua', label: 'Semua Lowongan Saya', Icon: Briefcase, badge: counts.all },
    { id: 'pending', label: 'Lowongan Pending', Icon: Clock, badge: counts.pending },
    { id: 'approved', label: 'Lowongan Disetujui', Icon: CheckCircle2, badge: counts.approved },
    { id: 'rejected', label: 'Lowongan Ditolak', Icon: XCircle, badge: counts.rejected },
    { id: 'closed', label: 'Lowongan Ditutup', Icon: Lock, badge: counts.closed },
    { id: 'expired', label: 'Lowongan Kedaluwarsa', Icon: Clock, badge: counts.expired },
    { id: 'statistik', label: 'Statistik Lowongan', Icon: BarChart3 },
    { id: 'notifikasi', label: 'Notifikasi', Icon: Bell, badge: unreadNotifs },
    { id: 'pengaturan', label: 'Pengaturan Akun', Icon: Settings },
  ];

  const isJobListTab =
    activeTab === 'semua' ||
    activeTab === 'pending' ||
    activeTab === 'approved' ||
    activeTab === 'rejected' ||
    activeTab === 'closed' ||
    activeTab === 'expired';

  const tabHeadingMap: Record<string, string> = {
    semua: 'Semua Lowongan Saya',
    pending: 'Lowongan Menunggu Moderasi',
    approved: 'Lowongan Disetujui & Tayang',
    rejected: 'Lowongan Ditolak',
    closed: 'Lowongan Ditutup',
    expired: 'Lowongan Kedaluwarsa',
  };

  return (
    <>
      <SeoHead
        title="Dashboard Penerbit Lowongan — CariKerjaan.web.id"
        description="Kelola profil perusahaan, ID CKWI, verifikasi, dan publikasi lowongan kerja di CariKerjaan.web.id."
        canonicalPath="/dashboard/penerbit"
        noindex
      />

      <RealLoadingBar active={dataLoading || busyAction} />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <aside className="w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 space-y-4">
            <div className="flex items-center gap-3 p-2.5 border-b border-[#E5EAF1] dark:border-slate-800">
              <img
                src={employerProfile.logoUrl}
                alt={employerProfile.companyName}
                className="w-11 h-11 rounded-lg object-contain bg-[#F3F6FA] dark:bg-white border border-[#E5EAF1] dark:border-slate-700 p-1"
                referrerPolicy="no-referrer"
              />
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#182338] dark:text-white truncate">
                  {employerProfile.companyName}
                </p>
                <p className="text-xs font-mono text-[#082B65] dark:text-blue-400 font-semibold">
                  {employerProfile.companyId}
                </p>
              </div>
            </div>

            <nav aria-label="Menu Penerbit Lowongan" className="space-y-1">
              {menuItems.map((item) => {
                const Icon = item.Icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.id === 'tambah') {
                        handleOpenCreateJob();
                        return;
                      }
                      setActiveTab(item.id);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${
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
                onClick={async () => {
                  await logout();
                  navigate('/beranda', { replace: true });
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors text-left"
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
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="text-2xl font-bold text-[#082B65] dark:text-white">
                        {employerProfile.companyName}
                      </h1>
                      <StatusBadge status={employerProfile.verificationStatus} />
                    </div>
                    <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                      ID Perusahaan:{' '}
                      <span className="font-mono font-semibold text-[#182338] dark:text-slate-200">
                        {employerProfile.companyId}
                      </span>{' '}
                      · {employerProfile.city}, {employerProfile.province}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenCreateJob}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors cursor-pointer"
                  >
                    <FilePlus2 className="w-4 h-4" />
                    Pasang Lowongan Baru
                  </button>
                </div>

                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4">
                    <p className="text-xs text-[#687386] dark:text-slate-400">Lowongan Aktif</p>
                    <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums">
                      {counts.approved}
                    </p>
                  </div>
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4">
                    <p className="text-xs text-[#687386] dark:text-slate-400">Menunggu Moderasi</p>
                    <p className="text-2xl font-bold text-[#FF8A00] mt-1 tabular-nums">
                      {counts.pending}
                    </p>
                  </div>
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4">
                    <p className="text-xs text-[#687386] dark:text-slate-400">Total Dilihat</p>
                    <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums">
                      {counts.totalViews}
                    </p>
                  </div>
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4">
                    <p className="text-xs text-[#687386] dark:text-slate-400">Total Disimpan</p>
                    <p className="text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums">
                      {counts.totalSaved}
                    </p>
                  </div>
                </div>

                {hasPostingAccess && (
                  <div className="border border-[#BBF7D0] dark:border-emerald-900 rounded-xl bg-[#F0FDF4] dark:bg-emerald-950/30 p-4 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#15803D] dark:text-emerald-400 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#15803D] dark:text-emerald-300">
                        Akses Pasang Lowongan Aktif Selamanya
                      </p>
                      <p className="text-xs text-[#166534] dark:text-emerald-200/80">
                        Anda bebas membuat dan menerbitkan lowongan tanpa batas waktu
                        {postingAccess?.invoiceId ? ` · Invoice ${postingAccess.invoiceId}` : ''}.
                      </p>
                    </div>
                  </div>
                )}

                <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-bold text-[#082B65] dark:text-white">
                      Halaman Profil Publik Perusahaan
                    </h2>
                    <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                      Pelamar dapat melihat profil resmi dan seluruh lowongan aktif perusahaan Anda melalui tautan publik.
                    </p>
                  </div>
                  <Link
                    to={`/perusahaan/${employerProfile.slug}`}
                    className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 whitespace-nowrap"
                  >
                    Lihat Halaman Publik
                  </Link>
                </div>
              </div>
            )}

            {activeTab === 'profil' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6">
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white mb-5">
                  Profil Perusahaan
                </h1>
                <EmployerProfileForm
                  initialProfile={employerProfile}
                  onSave={async (payload) => {
                    await registerOrUpdateEmployerProfile(firebaseUser.uid, payload);
                    await refreshProfile();
                  }}
                />
              </div>
            )}

            {activeTab === 'id_ckwi' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5">
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white">
                  ID Perusahaan Unik (CKWI)
                </h1>
                <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#687386] dark:text-slate-400">
                      ID Resmi Perusahaan Anda
                    </p>
                    <p className="text-2xl font-mono font-bold text-[#082B65] dark:text-blue-300 mt-1">
                      {employerProfile.companyId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyId}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
                  >
                    <Copy className="w-4 h-4" />
                    <span>{copiedId ? 'ID Disalin' : 'Salin ID CKWI'}</span>
                  </button>
                </div>
                <p className="text-sm text-[#687386] dark:text-slate-300 leading-relaxed">
                  ID CKWI dibuat otomatis secara unik untuk setiap perusahaan yang terdaftar, bersifat permanen, dan digunakan pada setiap lowongan serta sistem pelaporan keamanan untuk menjaga kepercayaan pelamar.
                </p>
              </div>
            )}

            {activeTab === 'verifikasi' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <h1 className="text-xl font-bold text-[#082B65] dark:text-white">
                    Status Verifikasi Perusahaan
                  </h1>
                  <StatusBadge status={employerProfile.verificationStatus} />
                </div>
                <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-5 space-y-2 text-sm">
                  <p className="font-semibold text-[#182338] dark:text-white">
                    {employerProfile.verificationStatus === 'verified'
                      ? 'Perusahaan Anda telah terverifikasi resmi oleh administrator CariKerjaan.web.id.'
                      : employerProfile.verificationStatus === 'pending'
                        ? 'Profil perusahaan Anda sedang dalam peninjauan verifikasi oleh tim administrator.'
                        : 'Status verifikasi membutuhkan perhatian lebih lanjut.'}
                  </p>
                  {employerProfile.verificationReason && (
                    <p className="text-xs text-[#687386] dark:text-slate-400">
                      Catatan Administrator: {employerProfile.verificationReason}
                    </p>
                  )}
                </div>
                <p className="text-xs text-[#687386] dark:text-slate-400 leading-relaxed">
                  Pastikan nama perusahaan, alamat lengkap, nomor telepon kantor, dan deskripsi perusahaan terisi dengan akurat agar proses verifikasi berjalan lancar.
                </p>
              </div>
            )}

            {activeTab === 'tambah' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6">
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white mb-5">
                  {editingJob ? `Edit Lowongan: ${editingJob.title}` : 'Tambah Lowongan Baru'}
                </h1>
                {!editingJob && billingLoading ? (
                  <LoadingSkeleton variant="detail" />
                ) : !editingJob && !hasPostingAccess ? (
                  <EmployerPostingPaymentGate
                    firebaseUser={firebaseUser}
                    companyName={employerProfile.companyName}
                    companyId={employerProfile.companyId}
                    initialInvoice={activeBillingInvoice}
                    gatewayConfigured={gatewayConfigured}
                    onActivated={(access) => {
                      setHasPostingAccess(true);
                      setPostingAccess(access);
                      setActiveBillingInvoice(null);
                    }}
                  />
                ) : (
                  <JobForm
                    employer={employerProfile}
                    initialJob={editingJob}
                    categories={categories}
                    categoryItems={categoryItems}
                    onCancel={editingJob ? () => setEditingJob(null) : undefined}
                    onSubmit={async (payload) => {
                      if (
                        !hasPostingAccess &&
                        (!editingJob ||
                          (editingJob.status === 'draft' && payload.targetStatus === 'pending'))
                      ) {
                        setPaymentModalOpen(true);
                        throw new Error(
                          'Silakan aktifkan akses pasang lowongan terlebih dahulu untuk menerbitkan lowongan.'
                        );
                      }
                      await createOrUpdateJob(employerProfile, payload);
                      setEditingJob(null);
                      await loadEmployerData(employerProfile.uid);
                      setActiveTab(payload.targetStatus === 'draft' ? 'semua' : 'pending');
                    }}
                  />
                )}
              </div>
            )}

            {isJobListTab && (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <h1 className="text-xl font-bold text-[#082B65] dark:text-white">
                    {tabHeadingMap[activeTab]}
                  </h1>
                  <button
                    type="button"
                    onClick={handleOpenCreateJob}
                    className="px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00] cursor-pointer"
                  >
                    Tambah Lowongan
                  </button>
                </div>

                {dataLoading ? (
                  <LoadingSkeleton variant="jobs" label="Memuat daftar lowongan perusahaan..." />
                ) : filteredJobs.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Lowongan di Kategori Ini"
                    description="Buat lowongan baru dan kirim ke antrean moderasi agar dapat dilihat pelamar di seluruh Indonesia."
                    actionLabel="Tambah Lowongan"
                    onAction={handleOpenCreateJob}
                  />
                ) : (
                  <div className="space-y-3">
                    {filteredJobs.map((job) => (
                      <div
                        key={job.id}
                        className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3"
                      >
                        <div className="flex items-start justify-between gap-4 flex-wrap">
                          <div>
                            <div className="flex items-center gap-2.5 flex-wrap">
                              <h2 className="text-base font-bold text-[#182338] dark:text-white">
                                {job.title}
                              </h2>
                              <StatusBadge status={job.status} />
                            </div>
                            <p className="text-xs text-[#687386] dark:text-slate-400 mt-1">
                              {job.position} · {job.city}, {job.province} · Batas lamaran {formatIndonesianDate(job.deadline)}
                            </p>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap">
                            {job.status === 'approved' && (
                              <Link
                                to={`/lowongan/${job.slug}`}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#082B65] dark:text-blue-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                Lihat
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingJob(job);
                                setActiveTab('tambah');
                              }}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              Edit
                            </button>
                            {job.status === 'approved' && (
                              <button
                                type="button"
                                disabled={busyAction}
                                onClick={() => handleCloseJob(job)}
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                              >
                                <Lock className="w-3.5 h-3.5" />
                                Tutup
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setDeleteTargetJob(job)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        </div>

                        {job.rejectionReason && job.status === 'rejected' && (
                          <div className="bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-3.5 py-2.5 text-xs text-[#B91C1C] dark:text-red-300">
                            Alasan Penolakan: {job.rejectionReason}
                          </div>
                        )}

                        <div className="flex items-center gap-5 text-xs text-[#687386] dark:text-slate-400 tabular-nums pt-2 border-t border-[#E5EAF1] dark:border-slate-800">
                          <span>Dilihat: {job.viewsCount || 0}</span>
                          <span>Disimpan: {job.savedCount || 0}</span>
                          <span>
                            {job.jobType} ({job.workSystem})
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'statistik' && (
              <div className="space-y-5">
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white">
                  Statistik Performa Lowongan
                </h1>
                {jobs.length === 0 ? (
                  <EmptyState
                    title="Belum Ada Data Statistik"
                    description="Statistik penayangan dan simpanan akan muncul setelah Anda memasang lowongan."
                  />
                ) : (
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800/70 text-xs font-semibold text-[#687386] dark:text-slate-300">
                          <th className="px-4 py-3">Judul Lowongan</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3 text-right">Dilihat</th>
                          <th className="px-4 py-3 text-right">Disimpan</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#E5EAF1] dark:divide-slate-800 text-sm">
                        {jobs.map((job) => (
                          <tr key={job.id}>
                            <td className="px-4 py-3 font-medium text-[#182338] dark:text-white">
                              {job.title}
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={job.status} />
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-[#182338] dark:text-slate-200">
                              {job.viewsCount || 0}
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-[#182338] dark:text-slate-200">
                              {job.savedCount || 0}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'notifikasi' && (
              <div className="space-y-4">
                <h1 className="text-xl font-bold text-[#082B65] dark:text-white">Notifikasi Perusahaan</h1>
                <NotificationCenter notifications={notifications} onMarkRead={handleMarkRead} />
              </div>
            )}

            {activeTab === 'pengaturan' && (
              <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6">
                <div>
                  <h1 className="text-xl font-bold text-[#082B65] dark:text-white">
                    Pengaturan Akun Perusahaan
                  </h1>
                  <p className="text-sm text-[#687386] dark:text-slate-400 mt-1">
                    Informasi otentikasi dan penghapusan akun Penerbit Lowongan.
                  </p>
                </div>

                <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">
                      Email Google Terdaftar
                    </span>
                    <span className="font-medium text-[#182338] dark:text-white">
                      {userAccount?.email}
                    </span>
                  </div>
                  <div>
                    <span className="text-xs text-[#687386] dark:text-slate-400 block">
                      ID Perusahaan
                    </span>
                    <span className="font-mono font-bold text-[#082B65] dark:text-blue-300">
                      {employerProfile.companyId}
                    </span>
                  </div>
                </div>

                <div className="border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 rounded-xl p-5 space-y-3">
                  <h2 className="text-base font-bold text-[#B91C1C] dark:text-red-300">
                    Hapus Akun Perusahaan
                  </h2>
                  <p className="text-xs text-[#182338] dark:text-slate-200 leading-relaxed">
                    Menghapus akun akan menghapus profil perusahaan Anda dari CariKerjaan.web.id. Pastikan seluruh lowongan aktif sudah ditutup terlebih dahulu.
                  </p>
                  <button
                    type="button"
                    onClick={() => setDeleteAccountOpen(true)}
                    className="px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]"
                  >
                    Hapus Akun Perusahaan
                  </button>
                </div>
              </div>
            )}
          </main>
        </div>
      </section>

      <ConfirmationDialog
        open={Boolean(deleteTargetJob)}
        title="Hapus Lowongan"
        description={`Apakah Anda yakin ingin menghapus lowongan "${deleteTargetJob?.title || ''}"? Data lowongan yang dihapus tidak dapat dipulihkan.`}
        confirmLabel="Ya, Hapus Lowongan"
        destructive
        loading={busyAction}
        onCancel={() => setDeleteTargetJob(null)}
        onConfirm={handleConfirmDeleteJob}
      />

      <ConfirmationDialog
        open={deleteAccountOpen}
        title="Konfirmasi Penghapusan Akun Perusahaan"
        description="Apakah Anda yakin ingin menghapus akun Penerbit Lowongan ini secara permanen?"
        confirmLabel="Ya, Hapus Akun"
        destructive
        loading={busyAction}
        onCancel={() => setDeleteAccountOpen(false)}
        onConfirm={handleDeleteAccount}
      />

      {paymentModalOpen && !hasPostingAccess && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-label="Aktivasi Akses Pasang Lowongan Selamanya"
        >
          <button
            type="button"
            aria-label="Tutup jendela aktivasi"
            onClick={() => setPaymentModalOpen(false)}
            className="fixed inset-0 bg-[#082B65]/55 dark:bg-black/75 backdrop-blur-[2px]"
          />
          <div className="relative w-full max-w-2xl max-h-[90dvh] overflow-y-auto rounded-2xl bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 shadow-2xl p-4 sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-[#E5EAF1] dark:border-slate-800">
              <h2 className="text-base sm:text-lg font-extrabold text-[#082B65] dark:text-white">
                Mulai Pasang Lowongan Kerja
              </h2>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                aria-label="Tutup pop-up"
                className="w-8 h-8 rounded-lg border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 shrink-0 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <EmployerPostingPaymentGate
              firebaseUser={firebaseUser}
              companyName={employerProfile.companyName}
              companyId={employerProfile.companyId}
              initialInvoice={activeBillingInvoice}
              gatewayConfigured={gatewayConfigured}
              onActivated={(access) => {
                setHasPostingAccess(true);
                setPostingAccess(access);
                setActiveBillingInvoice(null);
                setPaymentModalOpen(false);
                setActiveTab('tambah');
              }}
            />
          </div>
        </div>
      )}
    </>
  );
}
