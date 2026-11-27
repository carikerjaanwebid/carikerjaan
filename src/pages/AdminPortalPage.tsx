import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  FileText,
  FolderTree,
  LayoutDashboard,
  Lock,
  LogIn,
  Megaphone,
  Plus,
  RefreshCw,
  Settings,
  ShieldCheck,
  Trash2,
  Users,
} from 'lucide-react';
import { SITE_CONFIG } from '../config/site';
import { useAuth } from '../hooks/useAuth';
import {
  adminBroadcastNotification,
  adminDeleteAnnouncement,
  adminDeleteArticle,
  adminDeleteCategory,
  adminFetchOverviewData,
  adminModerateJob,
  adminSaveAnnouncement,
  adminSaveArticle,
  adminSaveCategory,
  adminSaveSiteSettings,
  adminUpdateEmployerVerification,
  adminUpdateReportStatus,
  adminUpdateUserStatus,
} from '../services/firestoreService';
import type {
  AdminLogItem,
  AnnouncementItem,
  AnnouncementPriority,
  ArticleItem,
  CategoryItem,
  EmployerProfile,
  JobPosting,
  JobSeekerProfile,
  NotificationType,
  PublishStatus,
  ReportItem,
  ReportStatus,
  SiteSettings,
  UserAccount,
  VerificationStatus,
} from '../types/models';
import { formatIndonesianDate } from '../utils/format';
import {
  AdminHeader,
  AdminSidebar,
  DashboardStatistic,
  DataTable,
  type AdminNavItem,
} from '../components/admin/AdminComponents';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { ImageUploadField } from '../components/common/FileUploadField';
import { LoadingSkeleton } from '../components/common/LoadingSkeleton';
import { RichTextEditor } from '../components/common/RichTextEditor';
import { SeoHead } from '../components/common/SeoHead';
import { StatusBadge } from '../components/common/StatusBadge';

type AdminTab =
  | 'dashboard'
  | 'job_seekers'
  | 'employers'
  | 'verifikasi'
  | 'moderasi'
  | 'all_jobs'
  | 'reports'
  | 'articles'
  | 'announcements'
  | 'categories'
  | 'notifications'
  | 'logs'
  | 'settings';

export function AdminPortalPage() {
  const { firebaseUser, isAdmin, loading, signInWithGoogle, logout, authError } = useAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [signingIn, setSigningIn] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [dataError, setDataError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  const [users, setUsers] = useState<UserAccount[]>([]);
  const [jobSeekers, setJobSeekers] = useState<JobSeekerProfile[]>([]);
  const [employers, setEmployers] = useState<EmployerProfile[]>([]);
  const [jobs, setJobs] = useState<JobPosting[]>([]);
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [logs, setLogs] = useState<AdminLogItem[]>([]);
  const [settings, setSettings] = useState<SiteSettings>({
    siteName: SITE_CONFIG.name,
    slogan: SITE_CONFIG.slogan,
    contactEmail: SITE_CONFIG.email,
    contactWhatsapp: SITE_CONFIG.whatsappLocal,
    location: SITE_CONFIG.location,
    announcementBanner: '',
    maintenanceMode: false,
    googleSearchConsoleVerification: '',
    updatedAt: '',
  });

  const [reasonModal, setReasonModal] = useState<{
    type: 'job_reject' | 'job_suspend' | 'employer_revoke' | 'employer_reject';
    targetJob?: JobPosting;
    targetEmployer?: EmployerProfile;
    reason: string;
  } | null>(null);

  const [reportModal, setReportModal] = useState<{
    report: ReportItem;
    status: ReportStatus;
    adminNote: string;
  } | null>(null);

  const [articleForm, setArticleForm] = useState<{
    id?: string;
    title: string;
    slug: string;
    thumbnailUrl: string;
    summary: string;
    content: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    author: string;
    status: PublishStatus;
  } | null>(null);

  const [announcementForm, setAnnouncementForm] = useState<{
    id?: string;
    title: string;
    slug: string;
    content: string;
    imageUrl: string;
    priority: AnnouncementPriority;
    status: PublishStatus;
    expiresAt: string;
  } | null>(null);

  const [categoryInput, setCategoryInput] = useState({
    id: '',
    name: '',
    iconName: 'Briefcase',
    order: 1,
    isActive: true,
  });

  const [notifForm, setNotifForm] = useState({
    recipientUid: '',
    title: '',
    message: '',
    type: 'info' as NotificationType,
    link: '',
  });

  const [confirmDelete, setConfirmDelete] = useState<{
    title: string;
    description: string;
    onConfirm: () => Promise<void>;
  } | null>(null);

  const loadAllAdminData = useCallback(async () => {
    setDataLoading(true);
    setDataError(null);
    try {
      const overview = await adminFetchOverviewData();
      setUsers(overview.users);
      setJobSeekers(overview.jobSeekers);
      setEmployers(overview.employers);
      setJobs(overview.jobs);
      setReports(overview.reports);
      setArticles(overview.articles);
      setAnnouncements(overview.announcements);
      setCategories(overview.categories);
      setLogs(overview.logs);
      setSettings(overview.settings);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal memuat data administrator.');
    } finally {
      setDataLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin && firebaseUser) {
      loadAllAdminData();
    }
  }, [isAdmin, firebaseUser, loadAllAdminData]);

  const adminUid = firebaseUser?.uid || '';
  const adminEmail = firebaseUser?.email || SITE_CONFIG.adminEmail;

  const showToast = (msg: string) => {
    setActionMessage(msg);
    setTimeout(() => setActionMessage(null), 4000);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <LoadingSkeleton rows={4} />
      </div>
    );
  }

  if (!firebaseUser || !isAdmin) {
    return (
      <>
        <SeoHead
          title="Portal Administrator — CariKerjaan.web.id"
          description="Akses terbatas hanya untuk administrator resmi CariKerjaan.web.id."
          canonicalPath="/admin"
          noindex
        />
        <section className="max-w-md mx-auto px-4 sm:px-6 py-16">
          <div className="border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8 space-y-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#F3F6FA] text-[#082B65] flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-[#082B65]">Portal Administrator</h1>
              <p className="text-sm text-[#687386] leading-relaxed">
                Halaman ini dikunci khusus untuk akun Google administrator resmi{' '}
                <span className="font-mono font-semibold text-[#182338]">
                  {SITE_CONFIG.adminEmail}
                </span>
                .
              </p>
            </div>

            {firebaseUser && !isAdmin && (
              <div className="border border-[#FECACA] bg-[#FEF2F2] rounded-lg p-3.5 text-xs text-[#B91C1C] text-left">
                Akun yang sedang masuk ({firebaseUser.email}) bukan akun administrator resmi. Silakan keluar dan masuk dengan akun resmi admin.
              </div>
            )}

            {authError && (
              <div className="border border-[#FECACA] bg-[#FEF2F2] rounded-lg p-3.5 text-xs text-[#B91C1C] text-left">
                {authError}
              </div>
            )}

            <button
              type="button"
              disabled={signingIn}
              onClick={async () => {
                setSigningIn(true);
                try {
                  await signInWithGoogle({ adminMode: true });
                } catch {
                  return;
                } finally {
                  setSigningIn(false);
                }
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors"
            >
              <LogIn className="w-4 h-4" />
              <span>{signingIn ? 'Memverifikasi...' : 'Masuk Sebagai Administrator'}</span>
            </button>

            {firebaseUser && !isAdmin && (
              <button
                type="button"
                onClick={() => logout()}
                className="text-xs font-semibold text-[#687386] hover:text-[#182338]"
              >
                Keluar dari Akun Saat Ini
              </button>
            )}
          </div>
        </section>
      </>
    );
  }

  const pendingJobs = jobs.filter((j) => j.status === 'pending');
  const openReports = reports.filter((r) => r.status === 'baru' || r.status === 'sedang_diperiksa');
  const pendingEmployers = employers.filter((e) => e.verificationStatus === 'pending');

  const navItems: AdminNavItem[] = [
    { id: 'dashboard', label: 'Dashboard Admin', Icon: LayoutDashboard },
    { id: 'job_seekers', label: 'Manajemen Pencari Kerja', Icon: Users },
    { id: 'employers', label: 'Manajemen Penerbit', Icon: Building2 },
    { id: 'verifikasi', label: 'Verifikasi Perusahaan', Icon: ShieldCheck, badgeCount: pendingEmployers.length },
    { id: 'moderasi', label: 'Moderasi Lowongan', Icon: CheckCircle2, badgeCount: pendingJobs.length },
    { id: 'all_jobs', label: 'Semua Lowongan', Icon: Briefcase },
    { id: 'reports', label: 'Inbox Laporan', Icon: AlertTriangle, badgeCount: openReports.length },
    { id: 'articles', label: 'CMS Artikel', Icon: FileText },
    { id: 'announcements', label: 'CMS Pengumuman', Icon: Megaphone },
    { id: 'categories', label: 'Kategori Pekerjaan', Icon: FolderTree },
    { id: 'notifications', label: 'Kirim Notifikasi', Icon: Bell },
    { id: 'logs', label: 'Riwayat Aktivitas', Icon: Activity },
    { id: 'settings', label: 'Pengaturan Website', Icon: Settings },
  ];

  const handleToggleUserBlock = async (user: UserAccount) => {
    const nextStatus = user.status === 'blocked' ? 'active' : 'blocked';
    await adminUpdateUserStatus({
      adminUid,
      adminEmail,
      targetUser: user,
      status: nextStatus,
    });
    showToast(`Status akun ${user.email} diubah menjadi ${nextStatus}.`);
    await loadAllAdminData();
  };

  const handleApproveJob = async (job: JobPosting) => {
    await adminModerateJob({
      adminUid,
      adminEmail,
      job,
      status: 'approved',
    });
    showToast(`Lowongan "${job.title}" disetujui dan tayang.`);
    await loadAllAdminData();
  };

  const handleSubmitReasonModal = async () => {
    if (!reasonModal) return;
    if (reasonModal.type === 'job_reject' && reasonModal.targetJob) {
      await adminModerateJob({
        adminUid,
        adminEmail,
        job: reasonModal.targetJob,
        status: 'rejected',
        reason: reasonModal.reason,
      });
      showToast(`Lowongan "${reasonModal.targetJob.title}" ditolak.`);
    } else if (reasonModal.type === 'job_suspend' && reasonModal.targetJob) {
      await adminModerateJob({
        adminUid,
        adminEmail,
        job: reasonModal.targetJob,
        status: 'suspended',
        reason: reasonModal.reason,
      });
      showToast(`Lowongan "${reasonModal.targetJob.title}" ditangguhkan.`);
    } else if (
      (reasonModal.type === 'employer_reject' || reasonModal.type === 'employer_revoke') &&
      reasonModal.targetEmployer
    ) {
      const nextStatus: VerificationStatus =
        reasonModal.type === 'employer_reject' ? 'rejected' : 'revoked';
      await adminUpdateEmployerVerification({
        adminUid,
        adminEmail,
        employer: reasonModal.targetEmployer,
        verificationStatus: nextStatus,
        reason: reasonModal.reason,
      });
      showToast(`Status verifikasi ${reasonModal.targetEmployer.companyName} diperbarui.`);
    }
    setReasonModal(null);
    await loadAllAdminData();
  };

  return (
    <>
      <SeoHead
        title="Portal Administrator — CariKerjaan.web.id"
        description="Panel kendali administrator CariKerjaan.web.id."
        canonicalPath="/admin"
        noindex
      />

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8 items-start">
          <AdminSidebar
            items={navItems}
            activeId={activeTab}
            onSelect={(id) => setActiveTab(id as AdminTab)}
            onLogout={() => logout()}
          />

          <main className="flex-1 min-w-0 w-full space-y-6">
            <AdminHeader
              title={navItems.find((i) => i.id === activeTab)?.label || 'Portal Admin'}
              subtitle="Kelola pengguna, verifikasi perusahaan, moderasi lowongan, laporan, dan konten publik."
              adminEmail={adminEmail}
              actions={
                <button
                  type="button"
                  onClick={loadAllAdminData}
                  disabled={dataLoading}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-xs font-semibold text-[#082B65] hover:bg-[#F3F6FA]"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${dataLoading ? 'animate-spin' : ''}`} />
                  Muat Ulang Data
                </button>
              }
            />

            {actionMessage && (
              <div className="border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] rounded-lg px-4 py-3 text-sm font-medium">
                {actionMessage}
              </div>
            )}

            {dataError && (
              <div className="border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] rounded-lg px-4 py-3 text-sm font-medium">
                {dataError}
              </div>
            )}

            {dataLoading && users.length === 0 ? (
              <LoadingSkeleton rows={5} />
            ) : (
              <>
                {activeTab === 'dashboard' && (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <DashboardStatistic
                        label="Total Pencari Kerja"
                        value={jobSeekers.length}
                      />
                      <DashboardStatistic
                        label="Total Perusahaan"
                        value={employers.length}
                        subtext={`${employers.filter((e) => e.verificationStatus === 'verified').length} terverifikasi`}
                      />
                      <DashboardStatistic
                        label="Lowongan Pending"
                        value={pendingJobs.length}
                        subtext={`${jobs.filter((j) => j.status === 'approved').length} sedang tayang`}
                      />
                      <DashboardStatistic
                        label="Laporan Masuk"
                        value={openReports.length}
                        subtext={`${reports.length} total aduan`}
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="border border-[#E5EAF1] rounded-xl bg-white p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="text-base font-bold text-[#082B65]">Antrean Moderasi Terbaru</h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('moderasi')}
                            className="text-xs font-semibold text-[#FF8A00] hover:underline"
                          >
                            Buka Semua
                          </button>
                        </div>
                        {pendingJobs.length === 0 ? (
                          <p className="text-xs text-[#687386]">Tidak ada lowongan menunggu moderasi.</p>
                        ) : (
                          <div className="divide-y divide-[#E5EAF1]">
                            {pendingJobs.slice(0, 5).map((job) => (
                              <div key={job.id} className="py-2.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#182338] truncate">
                                    {job.title}
                                  </p>
                                  <p className="text-xs text-[#687386] truncate">
                                    {job.companyName} ({job.companyId})
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleApproveJob(job)}
                                  className="px-3 py-1 rounded-md bg-[#082B65] text-white text-xs font-semibold shrink-0"
                                >
                                  Setujui
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="border border-[#E5EAF1] rounded-xl bg-white p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="text-base font-bold text-[#082B65]">Laporan Penipuan Terbaru</h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('reports')}
                            className="text-xs font-semibold text-[#FF8A00] hover:underline"
                          >
                            Buka Inbox
                          </button>
                        </div>
                        {openReports.length === 0 ? (
                          <p className="text-xs text-[#687386]">Belum ada laporan baru.</p>
                        ) : (
                          <div className="divide-y divide-[#E5EAF1]">
                            {openReports.slice(0, 5).map((rep) => (
                              <div key={rep.id} className="py-2.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#182338] truncate">
                                    {rep.category} — {rep.companyId}
                                  </p>
                                  <p className="text-xs text-[#687386] truncate">
                                    Pelapor: {rep.reporterName}
                                  </p>
                                </div>
                                <StatusBadge status={rep.status} />
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'job_seekers' && (
                  <DataTable
                    keyExtractor={(row) => row.uid}
                    emptyText="Belum ada pencari kerja terdaftar."
                    rows={users.filter((u) => u.role === 'job_seeker')}
                    columns={[
                      {
                        key: 'name',
                        header: 'Nama & Email',
                        render: (u) => {
                          const seeker = jobSeekers.find((s) => s.uid === u.uid);
                          return (
                            <div>
                              <p className="font-semibold text-[#182338]">
                                {seeker?.fullName || u.displayName}
                              </p>
                              <p className="text-xs text-[#687386]">{u.email}</p>
                            </div>
                          );
                        },
                      },
                      {
                        key: 'detail',
                        header: 'Pendidikan & Kelengkapan',
                        render: (u) => {
                          const seeker = jobSeekers.find((s) => s.uid === u.uid);
                          return seeker ? (
                            <span className="text-xs text-[#687386]">
                              {seeker.education} · {seeker.completeness}%
                            </span>
                          ) : (
                            <span className="text-xs text-[#687386]">Belum lengkapi profil</span>
                          );
                        },
                      },
                      {
                        key: 'status',
                        header: 'Status Akun',
                        render: (u) => <StatusBadge status={u.status} />,
                      },
                      {
                        key: 'action',
                        header: 'Tindakan',
                        align: 'right',
                        render: (u) => (
                          <button
                            type="button"
                            onClick={() => handleToggleUserBlock(u)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                              u.status === 'blocked'
                                ? 'bg-[#082B65] text-white'
                                : 'border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2]'
                            }`}
                          >
                            {u.status === 'blocked' ? 'Buka Blokir' : 'Blokir Akun'}
                          </button>
                        ),
                      },
                    ]}
                  />
                )}

                {activeTab === 'employers' && (
                  <DataTable
                    keyExtractor={(row) => row.uid}
                    emptyText="Belum ada perusahaan penerbit lowongan."
                    rows={employers}
                    columns={[
                      {
                        key: 'company',
                        header: 'Perusahaan & ID CKWI',
                        render: (emp) => (
                          <div>
                            <p className="font-semibold text-[#182338]">{emp.companyName}</p>
                            <p className="text-xs font-mono text-[#082B65]">{emp.companyId}</p>
                          </div>
                        ),
                      },
                      {
                        key: 'location',
                        header: 'Lokasi & Kontak',
                        render: (emp) => (
                          <div className="text-xs text-[#687386]">
                            <p>
                              {emp.city}, {emp.province}
                            </p>
                            <p className="tabular-nums">WA: {emp.whatsapp}</p>
                          </div>
                        ),
                      },
                      {
                        key: 'verif',
                        header: 'Verifikasi',
                        render: (emp) => <StatusBadge status={emp.verificationStatus} />,
                      },
                      {
                        key: 'action',
                        header: 'Tindakan Akun',
                        align: 'right',
                        render: (emp) => {
                          const userObj = users.find((u) => u.uid === emp.uid);
                          return (
                            <div className="inline-flex items-center gap-2">
                              {userObj && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserBlock(userObj)}
                                  className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]"
                                >
                                  {userObj.status === 'blocked' ? 'Buka Blokir' : 'Blokir'}
                                </button>
                              )}
                            </div>
                          );
                        },
                      },
                    ]}
                  />
                )}

                {activeTab === 'verifikasi' && (
                  <DataTable
                    keyExtractor={(row) => row.uid}
                    emptyText="Belum ada perusahaan untuk diverifikasi."
                    rows={employers}
                    columns={[
                      {
                        key: 'company',
                        header: 'Perusahaan',
                        render: (emp) => (
                          <div>
                            <p className="font-semibold text-[#182338]">{emp.companyName}</p>
                            <p className="text-xs font-mono text-[#082B65]">{emp.companyId}</p>
                            <p className="text-xs text-[#687386] mt-0.5">{emp.address}</p>
                          </div>
                        ),
                      },
                      {
                        key: 'status',
                        header: 'Status Saat Ini',
                        render: (emp) => <StatusBadge status={emp.verificationStatus} />,
                      },
                      {
                        key: 'actions',
                        header: 'Keputusan Verifikasi',
                        align: 'right',
                        render: (emp) => (
                          <div className="inline-flex items-center flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                await adminUpdateEmployerVerification({
                                  adminUid,
                                  adminEmail,
                                  employer: emp,
                                  verificationStatus: 'verified',
                                  reason: 'Dokumen & profil perusahaan terverifikasi.',
                                });
                                showToast(`${emp.companyName} resmi terverifikasi.`);
                                await loadAllAdminData();
                              }}
                              className="px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                            >
                              Verifikasi
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setReasonModal({
                                  type: 'employer_reject',
                                  targetEmployer: emp,
                                  reason: '',
                                })
                              }
                              className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#182338]"
                            >
                              Tolak
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setReasonModal({
                                  type: 'employer_revoke',
                                  targetEmployer: emp,
                                  reason: '',
                                })
                              }
                              className="px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                            >
                              Cabut
                            </button>
                          </div>
                        ),
                      },
                    ]}
                  />
                )}

                {(activeTab === 'moderasi' || activeTab === 'all_jobs') && (
                  <DataTable
                    keyExtractor={(row) => row.id}
                    emptyText={
                      activeTab === 'moderasi'
                        ? 'Antrean moderasi kosong.'
                        : 'Belum ada lowongan tercatat.'
                    }
                    rows={activeTab === 'moderasi' ? pendingJobs : jobs}
                    columns={[
                      {
                        key: 'title',
                        header: 'Lowongan & Perusahaan',
                        render: (job) => (
                          <div>
                            <p className="font-semibold text-[#182338]">{job.title}</p>
                            <p className="text-xs text-[#687386]">
                              {job.companyName} ({job.companyId}) · {job.city}, {job.province}
                            </p>
                            <p className="text-xs text-[#687386] mt-0.5">
                              Batas lamaran: {formatIndonesianDate(job.deadline)}
                            </p>
                          </div>
                        ),
                      },
                      {
                        key: 'status',
                        header: 'Status',
                        render: (job) => <StatusBadge status={job.status} />,
                      },
                      {
                        key: 'actions',
                        header: 'Moderasi',
                        align: 'right',
                        render: (job) => (
                          <div className="inline-flex items-center flex-wrap justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => handleApproveJob(job)}
                              className="px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                            >
                              Setujui
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setReasonModal({
                                  type: 'job_reject',
                                  targetJob: job,
                                  reason: '',
                                })
                              }
                              className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#182338]"
                            >
                              Tolak
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setReasonModal({
                                  type: 'job_suspend',
                                  targetJob: job,
                                  reason: '',
                                })
                              }
                              className="px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                            >
                              Tangguhkan
                            </button>
                          </div>
                        ),
                      },
                    ]}
                  />
                )}

                {activeTab === 'reports' && (
                  <DataTable
                    keyExtractor={(row) => row.id}
                    emptyText="Belum ada laporan pelanggaran masuk."
                    rows={reports}
                    columns={[
                      {
                        key: 'target',
                        header: 'Target & Pelapor',
                        render: (rep) => (
                          <div>
                            <p className="font-mono font-bold text-[#082B65]">{rep.companyId}</p>
                            <p className="text-xs font-semibold text-[#182338] mt-0.5">
                              {rep.category}
                            </p>
                            <p className="text-xs text-[#687386]">
                              {rep.reporterName} ({rep.reporterEmail})
                            </p>
                          </div>
                        ),
                      },
                      {
                        key: 'desc',
                        header: 'Kronologi',
                        render: (rep) => (
                          <div className="max-w-sm space-y-1">
                            <p className="text-xs text-[#182338] line-clamp-3">{rep.description}</p>
                            {rep.evidenceUrl && (
                              <a
                                href={rep.evidenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-semibold text-[#082B65] underline"
                              >
                                Lihat Bukti Gambar
                              </a>
                            )}
                          </div>
                        ),
                      },
                      {
                        key: 'status',
                        header: 'Status',
                        render: (rep) => <StatusBadge status={rep.status} />,
                      },
                      {
                        key: 'action',
                        header: 'Tindak Lanjut',
                        align: 'right',
                        render: (rep) => (
                          <button
                            type="button"
                            onClick={() =>
                              setReportModal({
                                report: rep,
                                status: rep.status,
                                adminNote: rep.adminNote || '',
                              })
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                          >
                            Proses Aduan
                          </button>
                        ),
                      },
                    ]}
                  />
                )}

                {activeTab === 'articles' && (
                  <div className="space-y-6">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setArticleForm({
                            title: '',
                            slug: '',
                            thumbnailUrl: '',
                            summary: '',
                            content: '<p>Tulis artikel panduan karir di sini...</p>',
                            metaTitle: '',
                            metaDescription: '',
                            keywords: '',
                            author: SITE_CONFIG.creator,
                            status: 'published',
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]"
                      >
                        <Plus className="w-4 h-4" />
                        Tulis Artikel Baru
                      </button>
                    </div>

                    {articleForm && (
                      <div className="border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#082B65]">
                          {articleForm.id ? 'Edit Artikel' : 'Buat Artikel Baru'}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Judul Artikel *
                            </label>
                            <input
                              type="text"
                              value={articleForm.title}
                              onChange={(e) =>
                                setArticleForm({ ...articleForm, title: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Slug URL (Opsional)
                            </label>
                            <input
                              type="text"
                              value={articleForm.slug}
                              onChange={(e) =>
                                setArticleForm({ ...articleForm, slug: e.target.value })
                              }
                              placeholder="otomatis-dari-judul"
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <ImageUploadField
                              label="Thumbnail Artikel"
                              valueUrl={articleForm.thumbnailUrl}
                              subFolder="articles"
                              enableCrop={false}
                              onUploaded={({ secureUrl }) =>
                                setArticleForm({ ...articleForm, thumbnailUrl: secureUrl })
                              }
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Ringkasan Singkat *
                            </label>
                            <textarea
                              rows={2}
                              value={articleForm.summary}
                              onChange={(e) =>
                                setArticleForm({ ...articleForm, summary: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                            />
                          </div>
                          <div className="md:col-span-2">
                            <RichTextEditor
                              label="Konten Artikel *"
                              value={articleForm.content}
                              onChange={(html) =>
                                setArticleForm({ ...articleForm, content: html })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Meta Title SEO
                            </label>
                            <input
                              type="text"
                              value={articleForm.metaTitle}
                              onChange={(e) =>
                                setArticleForm({ ...articleForm, metaTitle: e.target.value })
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Status Publikasi
                            </label>
                            <select
                              value={articleForm.status}
                              onChange={(e) =>
                                setArticleForm({
                                  ...articleForm,
                                  status: e.target.value as PublishStatus,
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white"
                            >
                              <option value="published">Diterbitkan</option>
                              <option value="draft">Draf</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-3 border-t border-[#E5EAF1]">
                          <button
                            type="button"
                            onClick={() => setArticleForm(null)}
                            className="px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminSaveArticle({
                                adminUid,
                                adminEmail,
                                article: articleForm,
                              });
                              setArticleForm(null);
                              showToast('Artikel berhasil disimpan.');
                              await loadAllAdminData();
                            }}
                            className="px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                          >
                            Simpan Artikel
                          </button>
                        </div>
                      </div>
                    )}

                    <DataTable
                      keyExtractor={(row) => row.id}
                      emptyText="Belum ada artikel karir."
                      rows={articles}
                      columns={[
                        {
                          key: 'title',
                          header: 'Judul Artikel',
                          render: (art) => (
                            <div>
                              <p className="font-semibold text-[#182338]">{art.title}</p>
                              <p className="text-xs text-[#687386]">/artikel/{art.slug}</p>
                            </div>
                          ),
                        },
                        {
                          key: 'status',
                          header: 'Status',
                          render: (art) => <StatusBadge status={art.status} />,
                        },
                        {
                          key: 'actions',
                          header: 'Kelola',
                          align: 'right',
                          render: (art) => (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setArticleForm({
                                    id: art.id,
                                    title: art.title,
                                    slug: art.slug,
                                    thumbnailUrl: art.thumbnailUrl || '',
                                    summary: art.summary,
                                    content: art.content,
                                    metaTitle: art.metaTitle || '',
                                    metaDescription: art.metaDescription || '',
                                    keywords: art.keywords || '',
                                    author: art.author,
                                    status: art.status,
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Hapus Artikel',
                                    description: `Hapus artikel "${art.title}" secara permanen?`,
                                    onConfirm: async () => {
                                      await adminDeleteArticle(adminUid, adminEmail, art);
                                      setConfirmDelete(null);
                                      showToast('Artikel dihapus.');
                                      await loadAllAdminData();
                                    },
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                              >
                                Hapus
                              </button>
                            </div>
                          ),
                        },
                      ]}
                    />
                  </div>
                )}

                {activeTab === 'announcements' && (
                  <div className="space-y-6">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setAnnouncementForm({
                            title: '',
                            slug: '',
                            content: '<p>Tulis informasi pengumuman resmi di sini...</p>',
                            imageUrl: '',
                            priority: 'normal',
                            status: 'published',
                            expiresAt: '',
                          })
                        }
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold"
                      >
                        <Plus className="w-4 h-4" />
                        Buat Pengumuman Baru
                      </button>
                    </div>

                    {announcementForm && (
                      <div className="border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#082B65]">
                          {announcementForm.id ? 'Edit Pengumuman' : 'Buat Pengumuman'}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Judul Pengumuman *
                            </label>
                            <input
                              type="text"
                              value={announcementForm.title}
                              onChange={(e) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  title: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Prioritas
                            </label>
                            <select
                              value={announcementForm.priority}
                              onChange={(e) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  priority: e.target.value as AnnouncementPriority,
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white"
                            >
                              <option value="normal">Normal</option>
                              <option value="tinggi">Tinggi</option>
                              <option value="mendesak">Mendesak</option>
                            </select>
                          </div>
                          <div className="md:col-span-2">
                            <ImageUploadField
                              label="Gambar Pendukung (Opsional)"
                              valueUrl={announcementForm.imageUrl}
                              subFolder="announcements"
                              enableCrop={false}
                              onUploaded={({ secureUrl }) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  imageUrl: secureUrl,
                                })
                              }
                            />
                          </div>
                          <div className="md:col-span-2">
                            <RichTextEditor
                              label="Isi Pengumuman *"
                              value={announcementForm.content}
                              onChange={(html) =>
                                setAnnouncementForm({ ...announcementForm, content: html })
                              }
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Status
                            </label>
                            <select
                              value={announcementForm.status}
                              onChange={(e) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  status: e.target.value as PublishStatus,
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white"
                            >
                              <option value="published">Diterbitkan</option>
                              <option value="draft">Draf</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#182338] mb-1">
                              Tanggal Berakhir (Opsional)
                            </label>
                            <input
                              type="date"
                              value={announcementForm.expiresAt}
                              onChange={(e) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  expiresAt: e.target.value,
                                })
                              }
                              className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-3 border-t border-[#E5EAF1]">
                          <button
                            type="button"
                            onClick={() => setAnnouncementForm(null)}
                            className="px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await adminSaveAnnouncement({
                                adminUid,
                                adminEmail,
                                announcement: announcementForm,
                              });
                              setAnnouncementForm(null);
                              showToast('Pengumuman berhasil disimpan.');
                              await loadAllAdminData();
                            }}
                            className="px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                          >
                            Simpan Pengumuman
                          </button>
                        </div>
                      </div>
                    )}

                    <DataTable
                      keyExtractor={(row) => row.id}
                      emptyText="Belum ada pengumuman."
                      rows={announcements}
                      columns={[
                        {
                          key: 'title',
                          header: 'Judul Pengumuman',
                          render: (ann) => (
                            <div>
                              <p className="font-semibold text-[#182338]">{ann.title}</p>
                              <p className="text-xs text-[#687386]">Prioritas: {ann.priority}</p>
                            </div>
                          ),
                        },
                        {
                          key: 'status',
                          header: 'Status',
                          render: (ann) => <StatusBadge status={ann.status} />,
                        },
                        {
                          key: 'actions',
                          header: 'Kelola',
                          align: 'right',
                          render: (ann) => (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setAnnouncementForm({
                                    id: ann.id,
                                    title: ann.title,
                                    slug: ann.slug,
                                    content: ann.content,
                                    imageUrl: ann.imageUrl || '',
                                    priority: ann.priority,
                                    status: ann.status,
                                    expiresAt: ann.expiresAt || '',
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Hapus Pengumuman',
                                    description: `Hapus pengumuman "${ann.title}"?`,
                                    onConfirm: async () => {
                                      await adminDeleteAnnouncement(adminUid, adminEmail, ann);
                                      setConfirmDelete(null);
                                      showToast('Pengumuman dihapus.');
                                      await loadAllAdminData();
                                    },
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                              >
                                Hapus
                              </button>
                            </div>
                          ),
                        },
                      ]}
                    />
                  </div>
                )}

                {activeTab === 'categories' && (
                  <div className="space-y-6">
                    <div className="border border-[#E5EAF1] rounded-xl bg-white p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#182338] mb-1">
                          Nama Kategori Pekerjaan
                        </label>
                        <input
                          type="text"
                          value={categoryInput.name}
                          onChange={(e) =>
                            setCategoryInput({ ...categoryInput, name: e.target.value })
                          }
                          placeholder="Contoh: Teknologi Informasi"
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#182338] mb-1">
                          Urutan
                        </label>
                        <input
                          type="number"
                          min={0}
                          value={categoryInput.order}
                          onChange={(e) =>
                            setCategoryInput({
                              ...categoryInput,
                              order: Number(e.target.value),
                            })
                          }
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!categoryInput.name.trim()) return;
                          await adminSaveCategory({
                            adminUid,
                            adminEmail,
                            category: {
                              id: categoryInput.id || undefined,
                              name: categoryInput.name,
                              iconName: categoryInput.iconName,
                              isActive: categoryInput.isActive,
                              order: categoryInput.order,
                            },
                          });
                          setCategoryInput({
                            id: '',
                            name: '',
                            iconName: 'Briefcase',
                            order: categories.length + 1,
                            isActive: true,
                          });
                          showToast('Kategori pekerjaan disimpan.');
                          await loadAllAdminData();
                        }}
                        className="px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold"
                      >
                        {categoryInput.id ? 'Perbarui' : 'Tambah Kategori'}
                      </button>
                    </div>

                    <DataTable
                      keyExtractor={(row) => row.id}
                      emptyText="Belum ada kategori kustom tersimpan (sedang memakai daftar bawaan)."
                      rows={categories}
                      columns={[
                        {
                          key: 'name',
                          header: 'Nama Kategori',
                          render: (cat) => (
                            <div>
                              <p className="font-semibold text-[#182338]">{cat.name}</p>
                              <p className="text-xs text-[#687386]">Urutan #{cat.order}</p>
                            </div>
                          ),
                        },
                        {
                          key: 'status',
                          header: 'Status',
                          render: (cat) => (
                            <StatusBadge status={cat.isActive ? 'active' : 'closed'} />
                          ),
                        },
                        {
                          key: 'actions',
                          header: 'Kelola',
                          align: 'right',
                          render: (cat) => (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  title: 'Hapus Kategori',
                                  description: `Hapus kategori "${cat.name}"?`,
                                  onConfirm: async () => {
                                    await adminDeleteCategory(adminUid, adminEmail, cat);
                                    setConfirmDelete(null);
                                    showToast('Kategori dihapus.');
                                    await loadAllAdminData();
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          ),
                        },
                      ]}
                    />
                  </div>
                )}

                {activeTab === 'notifications' && (
                  <div className="border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4 max-w-2xl">
                    <h2 className="text-lg font-bold text-[#082B65]">Kirim Notifikasi ke Pengguna</h2>
                    <div>
                      <label className="block text-xs font-semibold text-[#182338] mb-1">
                        Pilih Akun Penerima *
                      </label>
                      <select
                        value={notifForm.recipientUid}
                        onChange={(e) =>
                          setNotifForm({ ...notifForm, recipientUid: e.target.value })
                        }
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white"
                      >
                        <option value="">-- Pilih Pengguna --</option>
                        {users.map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.displayName} ({u.email}) — {u.role}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#182338] mb-1">
                        Judul Notifikasi *
                      </label>
                      <input
                        type="text"
                        value={notifForm.title}
                        onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#182338] mb-1">
                        Isi Pesan *
                      </label>
                      <textarea
                        rows={3}
                        value={notifForm.message}
                        onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
                        className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        if (!notifForm.recipientUid || !notifForm.title || !notifForm.message) return;
                        await adminBroadcastNotification({
                          adminUid,
                          adminEmail,
                          recipientUid: notifForm.recipientUid,
                          title: notifForm.title,
                          message: notifForm.message,
                          type: notifForm.type,
                          link: notifForm.link,
                        });
                        setNotifForm({
                          recipientUid: '',
                          title: '',
                          message: '',
                          type: 'info',
                          link: '',
                        });
                        showToast('Notifikasi berhasil dikirim.');
                        await loadAllAdminData();
                      }}
                      className="px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold"
                    >
                      Kirim Notifikasi
                    </button>
                  </div>
                )}

                {activeTab === 'logs' && (
                  <DataTable
                    keyExtractor={(row) => row.id}
                    emptyText="Belum ada catatan aktivitas administrator."
                    rows={logs}
                    columns={[
                      {
                        key: 'action',
                        header: 'Aksi',
                        render: (l) => (
                          <span className="font-mono text-xs font-bold text-[#082B65]">
                            {l.action}
                          </span>
                        ),
                      },
                      {
                        key: 'details',
                        header: 'Rincian',
                        render: (l) => <span className="text-xs text-[#182338]">{l.details}</span>,
                      },
                      {
                        key: 'date',
                        header: 'Waktu',
                        align: 'right',
                        render: (l) => (
                          <span className="text-xs text-[#687386]">
                            {formatIndonesianDate(l.createdAt)}
                          </span>
                        ),
                      },
                    ]}
                  />
                )}

                {activeTab === 'settings' && (
                  <div className="border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4 max-w-2xl">
                    <h2 className="text-lg font-bold text-[#082B65]">Pengaturan Situs Global</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-[#182338] mb-1">
                          Nama Situs
                        </label>
                        <input
                          type="text"
                          value={settings.siteName}
                          onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#182338] mb-1">
                          Slogan
                        </label>
                        <input
                          type="text"
                          value={settings.slogan}
                          onChange={(e) => setSettings({ ...settings, slogan: e.target.value })}
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#182338] mb-1">
                          Email Resmi
                        </label>
                        <input
                          type="email"
                          value={settings.contactEmail}
                          onChange={(e) =>
                            setSettings({ ...settings, contactEmail: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#182338] mb-1">
                          WhatsApp Resmi
                        </label>
                        <input
                          type="text"
                          value={settings.contactWhatsapp}
                          onChange={(e) =>
                            setSettings({ ...settings, contactWhatsapp: e.target.value })
                          }
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-semibold text-[#182338] mb-1">
                          Kode Verifikasi Google Search Console (Opsional)
                        </label>
                        <input
                          type="text"
                          value={settings.googleSearchConsoleVerification || ''}
                          onChange={(e) =>
                            setSettings({
                              ...settings,
                              googleSearchConsoleVerification: e.target.value,
                            })
                          }
                          className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
                        />
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await adminSaveSiteSettings({
                          adminUid,
                          adminEmail,
                          settings,
                        });
                        showToast('Pengaturan website berhasil disimpan.');
                        await loadAllAdminData();
                      }}
                      className="px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold"
                    >
                      Simpan Pengaturan
                    </button>
                  </div>
                )}
              </>
            )}
          </main>
        </div>
      </section>

      {reasonModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5EAF1] rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#082B65]">Masukkan Alasan / Catatan</h3>
            <textarea
              rows={3}
              value={reasonModal.reason}
              onChange={(e) => setReasonModal({ ...reasonModal, reason: e.target.value })}
              placeholder="Tuliskan alasan yang jelas untuk penerbit lowongan..."
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReasonModal(null)}
                className="px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmitReasonModal}
                className="px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
              >
                Simpan Keputusan
              </button>
            </div>
          </div>
        </div>
      )}

      {reportModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5EAF1] rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#082B65]">
              Tindak Lanjut Laporan ({reportModal.report.companyId})
            </h3>
            <div>
              <label className="block text-xs font-semibold text-[#182338] mb-1">Status Laporan</label>
              <select
                value={reportModal.status}
                onChange={(e) =>
                  setReportModal({
                    ...reportModal,
                    status: e.target.value as ReportStatus,
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white"
              >
                <option value="baru">Baru</option>
                <option value="sedang_diperiksa">Sedang Diperiksa</option>
                <option value="ditindaklanjuti">Ditindaklanjuti</option>
                <option value="selesai">Selesai</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#182338] mb-1">Catatan Admin</label>
              <textarea
                rows={3}
                value={reportModal.adminNote}
                onChange={(e) =>
                  setReportModal({ ...reportModal, adminNote: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModal(null)}
                className="px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  await adminUpdateReportStatus({
                    adminUid,
                    adminEmail,
                    report: reportModal.report,
                    status: reportModal.status,
                    adminNote: reportModal.adminNote,
                  });
                  setReportModal(null);
                  showToast('Status laporan berhasil diperbarui.');
                  await loadAllAdminData();
                }}
                className="px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
              >
                Simpan Status
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmationDialog
        open={Boolean(confirmDelete)}
        title={confirmDelete?.title || ''}
        description={confirmDelete?.description || ''}
        confirmLabel="Ya, Hapus"
        destructive
        onCancel={() => setConfirmDelete(null)}
        onConfirm={() => {
          confirmDelete?.onConfirm();
        }}
      />
    </>
  );
}
