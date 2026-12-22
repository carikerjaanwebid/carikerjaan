import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Bell,
  Briefcase,
  Building2,
  CheckCircle2,
  Copy,
  Crown,
  Database,
  Edit3,
  Eye,
  FilePlus2,
  FileText,
  FolderTree,
  LayoutDashboard,
  Link2,
  Lock,
  Mail,
  Megaphone,
  MessageCircle,
  Newspaper,
  Plus,
  RefreshCw,
  Search,
  Send,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  Trash2,
  Tv,
  Users,
} from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  EDUCATION_LEVELS,
  INDONESIAN_PROVINCES,
  JOB_TYPES,
  SITE_CONFIG,
  WORK_SYSTEMS,
  normalizeCategoryKey,
} from '../config/site';
import { useAuth } from '../hooks/useAuth';
import {
  adminBroadcastNotification,
  adminCreateOrUpdateDirectJob,
  adminDeleteAd,
  adminDeleteAnnouncement,
  adminDeleteArticle,
  adminDeleteCategory,
  adminDeleteCompany,
  adminDeleteJob,
  adminDeleteNews,
  adminDeleteNewsCategory,
  adminFetchOverviewData,
  adminModerateJob,
  adminSaveAd,
  adminSaveAnnouncement,
  adminSaveArticle,
  adminSaveCategory,
  adminSaveNews,
  adminSaveNewsCategory,
  adminSaveSiteSettings,
  adminSyncCompaniesFromJobs,
  adminSyncDefaultCategories,
  adminUpdateEmployerVerification,
  adminUpdateReportStatus,
  adminUpdateUserStatus,
} from '../services/firestoreService';
import type {
  AdDeliveryMode,
  AdItem,
  AdPlacementPage,
  AdType,
  AdminLogItem,
  AnnouncementItem,
  AnnouncementPriority,
  ApplyMethod,
  ArticleItem,
  CategoryItem,
  EmployerProfile,
  JobPosting,
  JobSeekerProfile,
  JobStatus,
  JobType,
  NewsCategoryItem,
  NewsItem,
  NotificationType,
  PublishStatus,
  ReportItem,
  ReportStatus,
  SiteSettings,
  UserAccount,
  VerificationStatus,
  WorkSystem,
} from '../types/models';
import {
  isAdWithinSchedule,
  isScrollDisplayMode,
  isValidAdScheduleRange,
  sanitizeAdBackgroundColor,
} from '../utils/adSchedule';
import {
  formatIndonesianDate,
  generateSlug,
  getTodayIsoDate,
  isSafeHttpUrl,
  isValidEmail,
} from '../utils/format';
import {
  AdminHeader,
  AdminSidebar,
  DashboardStatistic,
  DataTable,
  type AdminNavItem,
} from '../components/admin/AdminComponents';
import {
  CariShopAdminPanel,
  type CariShopAdminView,
} from '../components/admin/CariShopAdminPanel';
import { PriorityAdminPanel } from '../components/admin/PriorityAdminPanel';
import { CariAiAdminPanel } from '../components/admin/CariAiAdminPanel';
import { DatabaseMonitoringPanel } from '../components/admin/DatabaseMonitoringPanel';
import { JobSeekerDetailModal } from '../components/admin/JobSeekerDetailModal';
import { ScrollDisplayAdPreview, useAds } from '../components/common/AdManager';
import { ConfirmationDialog } from '../components/common/ConfirmationDialog';
import { ImageUploadField } from '../components/common/FileUploadField';
import { GoogleLogo } from '../components/common/GoogleLogo';
import { LoadingSkeleton, RealLoadingBar } from '../components/common/LoadingSkeleton';
import { RichTextEditor } from '../components/common/RichTextEditor';
import { SeoHead } from '../components/common/SeoHead';
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from '../components/common/CategoryIcon';
import { StatusBadge } from '../components/common/StatusBadge';

type AdminTab =
  | 'dashboard'
  | 'job_seekers'
  | 'employers'
  | 'verifikasi'
  | 'moderasi'
  | 'all_jobs'
  | 'admin_post_job'
  | 'news'
  | 'news_categories'
  | 'carishop_products'
  | 'carishop_add'
  | 'carishop_categories'
  | 'priority'
  | 'cariai'
  | 'ads'
  | 'reports'
  | 'articles'
  | 'announcements'
  | 'categories'
  | 'notifications'
  | 'logs'
  | 'database'
  | 'settings';

const AD_PAGE_OPTIONS: Array<{ value: AdPlacementPage; label: string }> = [
  { value: 'all', label: 'Semua Halaman' },
  { value: 'home', label: 'Beranda' },
  { value: 'jobs', label: 'Daftar Lowongan' },
  { value: 'job_detail', label: 'Detail Lowongan' },
  { value: 'companies', label: 'Daftar Perusahaan' },
  { value: 'carikabar', label: 'CariKabar (Berita)' },
  { value: 'articles', label: 'Artikel Karir' },
  { value: 'announcements', label: 'Pengumuman' },
];

const inputCls =
  'w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400';

const labelCls = 'block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1';

export function AdminPortalPage() {
  const { firebaseUser, isAdmin, loading, signInWithGoogle, logout, authError } = useAuth();
  const adsCtx = useAds();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [signingIn, setSigningIn] = useState(false);
  const [dataLoading, setDataLoading] = useState(false);
  const [savingAction, setSavingAction] = useState(false);
  const [syncingCompanies, setSyncingCompanies] = useState(false);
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
  const [newsCategories, setNewsCategories] = useState<NewsCategoryItem[]>([]);
  const [newsList, setNewsList] = useState<NewsItem[]>([]);
  const [adsList, setAdsList] = useState<AdItem[]>([]);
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

  const [categorySearch, setCategorySearch] = useState('');
  const [categoryInput, setCategoryInput] = useState({
    id: '',
    name: '',
    slug: '',
    iconName: 'Briefcase',
    subcategoriesText: '',
    order: 1,
    isActive: true,
  });

  const [newsCategoryInput, setNewsCategoryInput] = useState({
    id: '',
    name: '',
    slug: '',
    order: 1,
    isActive: true,
  });

  const [newsForm, setNewsForm] = useState<{
    id?: string;
    title: string;
    slug: string;
    categoryId: string;
    categoryName: string;
    imageUrl: string;
    summary: string;
    content: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    author: string;
    status: PublishStatus;
  } | null>(null);

  const [adForm, setAdForm] = useState<{
    id?: string;
    title: string;
    adType: AdType;
    imageUrl: string;
    videoUrl: string;
    headline: string;
    bodyText: string;
    ctaLabel: string;
    targetUrl: string;
    backgroundColor: string;
    placementPages: AdPlacementPage[];
    deliveryMode: AdDeliveryMode;
    priority: number;
    isActive: boolean;
    startAt: string;
    endAt: string;
  } | null>(null);

  const [directJobForm, setDirectJobForm] = useState<{
    id?: string;
    companyName: string;
    companyLogoUrl: string;
    companyId: string;
    companyVerified: boolean;
    title: string;
    position: string;
    category: string;
    subcategory: string;
    description: string;
    requirements: string;
    salaryMin: string;
    salaryMax: string;
    hideSalary: boolean;
    workAddress: string;
    province: string;
    city: string;
    district: string;
    minEducation: string;
    minAge: string;
    maxAge: string;
    experience: string;
    headcount: string;
    jobType: JobType;
    workSystem: WorkSystem;
    applyMethod: ApplyMethod;
    whatsappNumber: string;
    applyEmail: string;
    applyUrl: string;
    deadline: string;
    status: JobStatus;
  }>({
    companyName: '',
    companyLogoUrl: '',
    companyId: '',
    companyVerified: true,
    title: '',
    position: '',
    category: DEFAULT_JOB_CATEGORIES[0].name,
    subcategory: '',
    description: '',
    requirements: '',
    salaryMin: '',
    salaryMax: '',
    hideSalary: false,
    workAddress: '',
    province: INDONESIAN_PROVINCES[11],
    city: '',
    district: '',
    minEducation: EDUCATION_LEVELS[1],
    minAge: '18',
    maxAge: '40',
    experience: '',
    headcount: '1',
    jobType: 'Full Time',
    workSystem: 'WFO',
    applyMethod: 'whatsapp',
    whatsappNumber: '',
    applyEmail: '',
    applyUrl: '',
    deadline: '',
    status: 'approved',
  });

  const [notifForm, setNotifForm] = useState({
    recipientUid: '',
    title: '',
    message: '',
    type: 'info' as NotificationType,
    link: '',
  });

  const [seekerSearch, setSeekerSearch] = useState('');
  const [seekerFilter, setSeekerFilter] = useState<'all' | 'has_cv' | 'complete' | 'incomplete'>('all');
  const [seekerModal, setSeekerModal] = useState<{
    user: UserAccount;
    profile: JobSeekerProfile | null;
    initialTab: 'profile' | 'cv' | 'recommend';
  } | null>(null);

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
      setNewsCategories(overview.newsCategories);
      setNewsList(overview.news);
      setAdsList(overview.ads);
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
    setTimeout(() => setActionMessage(null), 4500);
  };

  const resetDirectJobForm = () => {
    setDirectJobForm({
      companyName: '',
      companyLogoUrl: '',
      companyId: '',
      companyVerified: true,
      title: '',
      position: '',
      category: categories[0]?.name || DEFAULT_JOB_CATEGORIES[0].name,
      subcategory: '',
      description: '',
      requirements: '',
      salaryMin: '',
      salaryMax: '',
      hideSalary: false,
      workAddress: '',
      province: INDONESIAN_PROVINCES[11],
      city: '',
      district: '',
      minEducation: EDUCATION_LEVELS[1],
      minAge: '18',
      maxAge: '40',
      experience: '',
      headcount: '1',
      jobType: 'Full Time',
      workSystem: 'WFO',
      applyMethod: 'whatsapp',
      whatsappNumber: '',
      applyEmail: '',
      applyUrl: '',
      deadline: '',
      status: 'approved',
    });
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
          <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 text-center">
            <div className="w-12 h-12 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h1 className="text-xl font-bold text-[#082B65] dark:text-white">Portal Administrator</h1>
              <p className="text-sm text-[#687386] dark:text-slate-300 leading-relaxed">
                Halaman ini dikunci khusus untuk akun Google administrator resmi{' '}
                <span className="font-semibold text-[#182338] dark:text-white">
                  CariKerjaan.web.id
                </span>
                .
              </p>
            </div>

            {firebaseUser && !isAdmin && (
              <div className="border border-[#FECACA] bg-[#FEF2F2] dark:bg-red-950/40 dark:border-red-900 rounded-lg p-3.5 text-xs text-[#B91C1C] dark:text-red-300 text-left">
                Akun yang sedang masuk ({firebaseUser.email}) bukan akun administrator resmi. Silakan keluar dan masuk dengan akun resmi admin.
              </div>
            )}

            {authError && (
              <div className="border border-[#FECACA] bg-[#FEF2F2] dark:bg-red-950/40 dark:border-red-900 rounded-lg p-3.5 text-xs text-[#B91C1C] dark:text-red-300 text-left">
                {authError}
              </div>
            )}

            <RealLoadingBar active={signingIn} />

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
              className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors disabled:opacity-60"
            >
              <span className="w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0">
                <GoogleLogo className="w-3.5 h-3.5" />
              </span>
              <span>{signingIn ? 'Memverifikasi Akun Google...' : 'Masuk Sebagai Administrator'}</span>
            </button>

            {firebaseUser && !isAdmin && (
              <button
                type="button"
                onClick={() => logout()}
                className="text-xs font-semibold text-[#687386] dark:text-slate-400 hover:text-[#182338] dark:hover:text-white"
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
  const mergedCategoriesCatalog: CategoryItem[] = (() => {
    if (categories.length >= 30) return categories;
    const existingKeys = new Set<string>();
    for (const c of categories) {
      existingKeys.add(c.slug.toLowerCase());
      existingKeys.add(normalizeCategoryKey(c.name));
    }
    const missing = DEFAULT_JOB_CATEGORIES.map((d, idx) => ({
      id: d.slug,
      name: d.name,
      slug: d.slug,
      iconName: d.iconName,
      subcategories: [...d.subcategories],
      isActive: true,
      order: idx + 1,
      createdAt: '',
      updatedAt: '',
    })).filter(
      (d) =>
        !existingKeys.has(d.slug.toLowerCase()) &&
        !existingKeys.has(normalizeCategoryKey(d.name))
    );
    return [...categories, ...missing].sort((a, b) => a.order - b.order);
  })();

  const availableJobCategories = mergedCategoriesCatalog
    .filter((c) => c.isActive)
    .map((c) => c.name);

  const directJobSubcategories =
    mergedCategoriesCatalog.find(
      (c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(directJobForm.category)
    )?.subcategories || [];

  const navItems: AdminNavItem[] = [
    { id: 'dashboard', label: 'Dashboard Admin', Icon: LayoutDashboard },
    { id: 'admin_post_job', label: 'Terbitkan Loker', Icon: FilePlus2 },
    { id: 'job_seekers', label: 'Manajemen Pencari Kerja', Icon: Users },
    { id: 'employers', label: 'Manajemen Penerbit', Icon: Building2 },
    { id: 'verifikasi', label: 'Verifikasi Perusahaan', Icon: ShieldCheck, badgeCount: pendingEmployers.length },
    { id: 'moderasi', label: 'Moderasi Lowongan', Icon: CheckCircle2, badgeCount: pendingJobs.length },
    { id: 'all_jobs', label: 'Semua Lowongan', Icon: Briefcase },
    { id: 'news', label: 'CMS CariKabar', Icon: Newspaper },
    { id: 'news_categories', label: 'Kategori CariKabar', Icon: Tag },
    { id: 'carishop_products', label: 'CariShop · Kelola Produk', Icon: ShoppingBag },
    { id: 'carishop_add', label: 'CariShop · Tambah Produk', Icon: Plus },
    { id: 'carishop_categories', label: 'CariShop · Kategori Produk', Icon: FolderTree },
    { id: 'priority', label: 'CariKerjaan PRIORITY', Icon: Crown },
    { id: 'cariai', label: 'Pengaturan CARI AI', Icon: Sparkles },
    { id: 'ads', label: 'Manajemen Iklan', Icon: Tv },
    { id: 'reports', label: 'Inbox Laporan', Icon: AlertTriangle, badgeCount: openReports.length },
    { id: 'articles', label: 'CMS Artikel', Icon: FileText },
    { id: 'announcements', label: 'CMS Pengumuman', Icon: Megaphone },
    { id: 'categories', label: 'Kategori Pekerjaan', Icon: FolderTree },
    { id: 'notifications', label: 'Kirim Notifikasi', Icon: Bell },
    { id: 'logs', label: 'Riwayat Aktivitas', Icon: Activity },
    { id: 'database', label: 'Status Dual Database', Icon: Database },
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

  const handleSaveDirectJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setDataError(null);
    if (directJobForm.companyName.trim().length < 2) {
      setDataError('Nama perusahaan wajib diisi.');
      return;
    }
    if (directJobForm.title.trim().length < 3 || directJobForm.position.trim().length < 2) {
      setDataError('Judul lowongan dan posisi wajib diisi.');
      return;
    }
    if (directJobForm.description.trim().length < 20 || directJobForm.requirements.trim().length < 10) {
      setDataError('Deskripsi pekerjaan minimal 20 karakter dan persyaratan minimal 10 karakter.');
      return;
    }
    if (
      directJobForm.applyMethod === 'whatsapp' &&
      directJobForm.whatsappNumber.replace(/\D/g, '').length < 8
    ) {
      setDataError('Nomor WhatsApp perusahaan wajib diisi agar pelamar dapat melamar langsung.');
      return;
    }
    if (directJobForm.applyMethod === 'email' && !isValidEmail(directJobForm.applyEmail)) {
      setDataError('Alamat email tujuan lamaran tidak valid.');
      return;
    }
    if (directJobForm.applyMethod === 'link' && !isSafeHttpUrl(directJobForm.applyUrl.trim())) {
      setDataError('Link / URL formulir lamaran harus diawali https:// atau http://.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(directJobForm.deadline)) {
      setDataError('Tanggal batas akhir lamaran wajib dipilih.');
      return;
    }

    setSavingAction(true);
    try {
      await adminCreateOrUpdateDirectJob({
        adminUid,
        adminEmail,
        job: {
          id: directJobForm.id,
          companyName: directJobForm.companyName,
          companyLogoUrl: directJobForm.companyLogoUrl,
          companyId: directJobForm.companyId || undefined,
          companyVerified: directJobForm.companyVerified,
          title: directJobForm.title,
          position: directJobForm.position,
          category: directJobForm.category,
          subcategory: directJobForm.subcategory || undefined,
          description: directJobForm.description,
          requirements: directJobForm.requirements,
          salaryMin: directJobForm.salaryMin ? Number(directJobForm.salaryMin) : undefined,
          salaryMax: directJobForm.salaryMax ? Number(directJobForm.salaryMax) : undefined,
          hideSalary: directJobForm.hideSalary,
          workAddress: directJobForm.workAddress,
          province: directJobForm.province,
          city: directJobForm.city,
          district: directJobForm.district,
          minEducation: directJobForm.minEducation,
          minAge: Number(directJobForm.minAge || 18),
          maxAge: Number(directJobForm.maxAge || 45),
          experience: directJobForm.experience,
          headcount: directJobForm.headcount ? Number(directJobForm.headcount) : undefined,
          jobType: directJobForm.jobType,
          workSystem: directJobForm.workSystem,
          applyMethod: directJobForm.applyMethod,
          whatsappNumber:
            directJobForm.applyMethod === 'whatsapp' ? directJobForm.whatsappNumber.trim() : '',
          applyEmail:
            directJobForm.applyMethod === 'email' ? directJobForm.applyEmail.trim() : '',
          applyUrl: directJobForm.applyMethod === 'link' ? directJobForm.applyUrl.trim() : '',
          deadline: directJobForm.deadline,
          status: directJobForm.status,
        },
      });
      showToast(
        directJobForm.id
          ? 'Lowongan berhasil diperbarui dan perusahaan terverifikasi di Daftar Perusahaan.'
          : 'Lowongan admin berhasil diterbitkan & perusahaan otomatis masuk ke Daftar Perusahaan terverifikasi.'
      );
      resetDirectJobForm();
      await loadAllAdminData();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal menerbitkan lowongan.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleSyncCompaniesFromJobs = async () => {
    setDataError(null);
    setSyncingCompanies(true);
    try {
      const count = await adminSyncCompaniesFromJobs({ adminUid, adminEmail });
      showToast(
        count > 0
          ? `${count} perusahaan dari loker admin berhasil disinkronkan ke Daftar Perusahaan terverifikasi.`
          : 'Semua perusahaan dari loker admin sudah terdaftar dan terverifikasi di Daftar Perusahaan.'
      );
      await loadAllAdminData();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal menyinkronkan data perusahaan.');
    } finally {
      setSyncingCompanies(false);
    }
  };

  const handleSaveNews = async () => {
    if (!newsForm) return;
    setDataError(null);
    if (newsForm.title.trim().length < 3) {
      setDataError('Judul berita CariKabar minimal 3 karakter.');
      return;
    }
    if (!newsForm.categoryId) {
      setDataError('Pilih kategori berita terlebih dahulu (buat kategori di tab Kategori CariKabar jika belum ada).');
      return;
    }
    if (newsForm.summary.trim().length < 10) {
      setDataError('Ringkasan berita minimal 10 karakter.');
      return;
    }
    setSavingAction(true);
    try {
      await adminSaveNews({
        adminUid,
        adminEmail,
        news: {
          ...newsForm,
          slug: generateSlug(newsForm.slug || newsForm.title),
        },
      });
      setNewsForm(null);
      showToast('Berita CariKabar berhasil disimpan & siap diindeks.');
      await loadAllAdminData();
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal menyimpan berita.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleSaveAd = async () => {
    if (!adForm) return;
    setDataError(null);
    if (adForm.title.trim().length < 2) {
      setDataError('Nama/judul kampanye iklan wajib diisi.');
      return;
    }
    if (adForm.adType === 'poster' && !adForm.imageUrl) {
      setDataError('Poster iklan wajib diunggah untuk jenis iklan Poster.');
      return;
    }
    if (adForm.adType === 'video' && !adForm.videoUrl.trim()) {
      setDataError('URL Video (MP4 / YouTube) wajib diisi untuk jenis iklan Video.');
      return;
    }
    if (adForm.adType === 'text' && !adForm.headline.trim() && !adForm.bodyText.trim()) {
      setDataError('Isi judul atau teks promosi untuk iklan Teks.');
      return;
    }
    if (!isValidAdScheduleRange(adForm.startAt, adForm.endAt)) {
      setDataError('Jadwal berakhir iklan tidak boleh lebih awal dari jadwal mulai.');
      return;
    }
    setSavingAction(true);
    try {
      await adminSaveAd({
        adminUid,
        adminEmail,
        ad: adForm,
      });
      setAdForm(null);
      showToast('Iklan berhasil disimpan dan penayangan diperbarui.');
      await Promise.all([loadAllAdminData(), adsCtx?.refreshAds()]);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal menyimpan iklan.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleToggleAdActive = async (ad: AdItem) => {
    setDataError(null);
    setSavingAction(true);
    try {
      await adminSaveAd({
        adminUid,
        adminEmail,
        ad: {
          id: ad.id,
          title: ad.title,
          adType: ad.adType,
          imageUrl: ad.imageUrl || '',
          videoUrl: ad.videoUrl || '',
          headline: ad.headline || '',
          bodyText: ad.bodyText || '',
          ctaLabel: ad.ctaLabel || '',
          targetUrl: ad.targetUrl || '',
          backgroundColor: ad.backgroundColor || '',
          placementPages: ad.placementPages,
          deliveryMode: ad.deliveryMode,
          priority: ad.priority,
          isActive: !ad.isActive,
          startAt: ad.startAt || '',
          endAt: ad.endAt || '',
        },
      });
      showToast(
        !ad.isActive
          ? `Iklan "${ad.title}" diaktifkan.`
          : `Iklan "${ad.title}" dinonaktifkan.`
      );
      await Promise.all([loadAllAdminData(), adsCtx?.refreshAds()]);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal memperbarui status iklan.');
    } finally {
      setSavingAction(false);
    }
  };

  const handleActivateScrollDisplayMaterial = async (selectedAdId: string) => {
    const scrollAds = adsList.filter((item) => isScrollDisplayMode(item.deliveryMode));
    const chosen = scrollAds.find((item) => item.id === selectedAdId);
    if (!chosen) return;
    setDataError(null);
    setSavingAction(true);
    try {
      await adminSaveAd({
        adminUid,
        adminEmail,
        ad: {
          id: chosen.id,
          title: chosen.title,
          adType: chosen.adType,
          imageUrl: chosen.imageUrl || '',
          videoUrl: chosen.videoUrl || '',
          headline: chosen.headline || '',
          bodyText: chosen.bodyText || '',
          ctaLabel: chosen.ctaLabel || '',
          targetUrl: chosen.targetUrl || '',
          backgroundColor: chosen.backgroundColor || '',
          placementPages: chosen.placementPages,
          deliveryMode: 'scroll_display',
          priority: 1,
          isActive: true,
          startAt: chosen.startAt || '',
          endAt: chosen.endAt || '',
        },
      });
      showToast(`Materi Scroll Display "${chosen.title}" dipilih sebagai penayangan aktif utama.`);
      await Promise.all([loadAllAdminData(), adsCtx?.refreshAds()]);
    } catch (err) {
      setDataError(err instanceof Error ? err.message : 'Gagal mengganti materi aktif.');
    } finally {
      setSavingAction(false);
    }
  };

  const directAdminJobs = jobs.filter(
    (j) =>
      j.employerUid === adminUid ||
      j.employerUid.startsWith('resmi-') ||
      j.companySlug.startsWith('resmi-')
  );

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
            onSelect={(id) => {
              setDataError(null);
              setActiveTab(id as AdminTab);
            }}
            onLogout={() => logout()}
          />

          <main className="flex-1 min-w-0 w-full space-y-6">
            <AdminHeader
              title={navItems.find((i) => i.id === activeTab)?.label || 'Portal Admin'}
              subtitle="Kelola pengguna, perusahaan, lowongan admin, berita CariKabar, iklan, laporan, dan SEO."
              adminEmail={adminEmail}
              actions={
                <button
                  type="button"
                  onClick={loadAllAdminData}
                  disabled={dataLoading}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 disabled:opacity-60"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>{dataLoading ? 'Memuat...' : 'Muat Ulang Data'}</span>
                </button>
              }
            />

            <RealLoadingBar active={dataLoading || savingAction} />

            {actionMessage && (
              <div className="border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/40 text-[#15803D] dark:text-emerald-300 rounded-lg px-4 py-3 text-sm font-medium">
                {actionMessage}
              </div>
            )}

            {dataError && (
              <div className="border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300 rounded-lg px-4 py-3 text-sm font-medium">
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
                        label="Berita CariKabar & Iklan"
                        value={newsList.length}
                        subtext={`${adsList.filter((a) => a.isActive).length} iklan aktif · ${openReports.length} aduan`}
                      />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                            Antrean Moderasi Terbaru
                          </h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('moderasi')}
                            className="text-xs font-semibold text-[#FF8A00] hover:underline"
                          >
                            Buka Semua
                          </button>
                        </div>
                        {pendingJobs.length === 0 ? (
                          <p className="text-xs text-[#687386] dark:text-slate-400">
                            Tidak ada lowongan menunggu moderasi.
                          </p>
                        ) : (
                          <div className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
                            {pendingJobs.slice(0, 5).map((job) => (
                              <div key={job.id} className="py-2.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#182338] dark:text-white truncate">
                                    {job.title}
                                  </p>
                                  <p className="text-xs text-[#687386] dark:text-slate-400 truncate">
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

                      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3">
                        <div className="flex items-center justify-between">
                          <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                            Laporan Penipuan Terbaru
                          </h2>
                          <button
                            type="button"
                            onClick={() => setActiveTab('reports')}
                            className="text-xs font-semibold text-[#FF8A00] hover:underline"
                          >
                            Buka Inbox
                          </button>
                        </div>
                        {openReports.length === 0 ? (
                          <p className="text-xs text-[#687386] dark:text-slate-400">Belum ada laporan baru.</p>
                        ) : (
                          <div className="divide-y divide-[#E5EAF1] dark:divide-slate-800">
                            {openReports.slice(0, 5).map((rep) => (
                              <div key={rep.id} className="py-2.5 flex items-center justify-between gap-2">
                                <div className="min-w-0">
                                  <p className="text-sm font-semibold text-[#182338] dark:text-white truncate">
                                    {rep.category} — {rep.companyId}
                                  </p>
                                  <p className="text-xs text-[#687386] dark:text-slate-400 truncate">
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

                {activeTab === 'admin_post_job' && (
                  <div className="space-y-6">
                    <form
                      onSubmit={handleSaveDirectJob}
                      className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5"
                    >
                      <div className="flex items-center justify-between flex-wrap gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-4">
                        <div>
                          <h2 className="text-lg font-bold text-[#082B65] dark:text-white">
                            {directJobForm.id
                              ? 'Edit Lowongan Terbitan Admin'
                              : 'Terbitkan Lowongan Langsung (Admin)'}
                          </h2>
                          <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                            Lowongan ini langsung tayang sejajar dengan lowongan perusahaan lain & perusahaan otomatis terdaftar terverifikasi di Daftar Perusahaan.
                          </p>
                        </div>
                        {directJobForm.id && (
                          <button
                            type="button"
                            onClick={resetDirectJobForm}
                            className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                          >
                            Buat Loker Baru
                          </button>
                        )}
                      </div>

                      <ImageUploadField
                        label="Logo Perusahaan"
                        helperText="Unggah logo perusahaan terkait (wajib crop 1:1 kotak sebelum konfirmasi)."
                        valueUrl={directJobForm.companyLogoUrl}
                        subFolder="logos"
                        enableCrop
                        squareCrop
                        onUploaded={({ secureUrl }) =>
                          setDirectJobForm({ ...directJobForm, companyLogoUrl: secureUrl })
                        }
                      />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className={labelCls}>Nama Perusahaan *</label>
                          <input
                            type="text"
                            required
                            value={directJobForm.companyName}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, companyName: e.target.value })
                            }
                            placeholder="PT Contoh Sejahtera"
                            className={inputCls}
                          />
                        </div>
                        <div className="md:col-span-2 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 space-y-3 bg-[#F3F6FA]/50 dark:bg-slate-800/40">
                          <div>
                            <span className={labelCls}>Tujuan Pengiriman Lamaran *</span>
                            <p className="text-xs text-[#687386] dark:text-slate-400">
                              Pilih saluran lamaran yang digunakan pelamar: WhatsApp, Email, atau Link Formulir eksternal.
                            </p>
                          </div>
                          <div className="grid grid-cols-3 gap-2">
                            {[
                              { id: 'whatsapp' as ApplyMethod, label: 'WhatsApp', Icon: MessageCircle },
                              { id: 'email' as ApplyMethod, label: 'Email', Icon: Mail },
                              { id: 'link' as ApplyMethod, label: 'Link Formulir', Icon: Link2 },
                            ].map((opt) => {
                              const Icon = opt.Icon;
                              const active = directJobForm.applyMethod === opt.id;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() =>
                                    setDirectJobForm({ ...directJobForm, applyMethod: opt.id })
                                  }
                                  className={`flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors ${
                                    active
                                      ? 'border-[#082B65] bg-[#082B65] text-white'
                                      : 'border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700'
                                  }`}
                                >
                                  <Icon className="w-4 h-4 shrink-0" />
                                  <span>{opt.label}</span>
                                </button>
                              );
                            })}
                          </div>

                          {directJobForm.applyMethod === 'whatsapp' && (
                            <div>
                              <label className={labelCls}>Nomor WhatsApp Perusahaan (Tujuan Lamaran) *</label>
                              <input
                                type="tel"
                                required
                                value={directJobForm.whatsappNumber}
                                onChange={(e) =>
                                  setDirectJobForm({
                                    ...directJobForm,
                                    whatsappNumber: e.target.value,
                                  })
                                }
                                placeholder="08xxxxxxxxxx (akan membuka WA otomatis saat dilamar)"
                                className={`${inputCls} tabular-nums`}
                              />
                            </div>
                          )}

                          {directJobForm.applyMethod === 'email' && (
                            <div>
                              <label className={labelCls}>Alamat Email Tujuan Lamaran *</label>
                              <input
                                type="email"
                                required
                                value={directJobForm.applyEmail}
                                onChange={(e) =>
                                  setDirectJobForm({ ...directJobForm, applyEmail: e.target.value })
                                }
                                placeholder="hrd@perusahaan.co.id"
                                className={inputCls}
                              />
                            </div>
                          )}

                          {directJobForm.applyMethod === 'link' && (
                            <div>
                              <label className={labelCls}>Link / URL Formulir Lamaran *</label>
                              <input
                                type="url"
                                required
                                value={directJobForm.applyUrl}
                                onChange={(e) =>
                                  setDirectJobForm({ ...directJobForm, applyUrl: e.target.value })
                                }
                                placeholder="https://forms.gle/... atau https://karir.perusahaan.co.id"
                                className={inputCls}
                              />
                            </div>
                          )}
                        </div>
                        <div>
                          <label className={labelCls}>ID CKWI (Opsional, format CKWI-12345678)</label>
                          <input
                            type="text"
                            value={directJobForm.companyId}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, companyId: e.target.value.toUpperCase() })
                            }
                            placeholder="Kosongkan untuk dibuatkan ID CKWI otomatis"
                            className={`${inputCls} font-mono`}
                          />
                        </div>
                        <div className="flex items-end pb-2">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={directJobForm.companyVerified}
                              onChange={(e) =>
                                setDirectJobForm({
                                  ...directJobForm,
                                  companyVerified: e.target.checked,
                                })
                              }
                              className="w-4 h-4 accent-[#082B65]"
                            />
                            <span>Otomatis Terverifikasi di Daftar Perusahaan</span>
                          </label>
                        </div>

                        <div>
                          <label className={labelCls}>Judul Lowongan *</label>
                          <input
                            type="text"
                            required
                            value={directJobForm.title}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, title: e.target.value })
                            }
                            placeholder="Lowongan Operator Produksi"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Nama Posisi *</label>
                          <input
                            type="text"
                            required
                            value={directJobForm.position}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, position: e.target.value })
                            }
                            placeholder="Operator Produksi"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Kategori Pekerjaan *</label>
                          <select
                            value={directJobForm.category}
                            onChange={(e) =>
                              setDirectJobForm({
                                ...directJobForm,
                                category: e.target.value,
                                subcategory: '',
                              })
                            }
                            className={inputCls}
                          >
                            {availableJobCategories.map((c) => (
                              <option key={c} value={c}>
                                {c}
                              </option>
                            ))}
                          </select>
                        </div>
                        {directJobSubcategories.length > 0 && (
                          <div>
                            <label className={labelCls}>Subkategori Pekerjaan</label>
                            <select
                              value={directJobForm.subcategory}
                              onChange={(e) =>
                                setDirectJobForm({
                                  ...directJobForm,
                                  subcategory: e.target.value,
                                })
                              }
                              className={inputCls}
                            >
                              <option value="">Umum / Sesuai Kategori</option>
                              {directJobSubcategories.map((sub) => (
                                <option key={sub} value={sub}>
                                  {sub}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                        <div>
                          <label className={labelCls}>Pendidikan Minimal *</label>
                          <select
                            value={directJobForm.minEducation}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, minEducation: e.target.value })
                            }
                            className={inputCls}
                          >
                            {EDUCATION_LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className={labelCls}>Deskripsi Pekerjaan *</label>
                          <textarea
                            rows={4}
                            required
                            value={directJobForm.description}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, description: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className={labelCls}>Persyaratan Pelamar *</label>
                          <textarea
                            rows={4}
                            required
                            value={directJobForm.requirements}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, requirements: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Gaji Minimum (IDR)</label>
                          <input
                            type="number"
                            min={0}
                            disabled={directJobForm.hideSalary}
                            value={directJobForm.salaryMin}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, salaryMin: e.target.value })
                            }
                            className={`${inputCls} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Gaji Maksimum (IDR)</label>
                          <input
                            type="number"
                            min={0}
                            disabled={directJobForm.hideSalary}
                            value={directJobForm.salaryMax}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, salaryMax: e.target.value })
                            }
                            className={`${inputCls} tabular-nums`}
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={directJobForm.hideSalary}
                              onChange={(e) =>
                                setDirectJobForm({ ...directJobForm, hideSalary: e.target.checked })
                              }
                              className="w-4 h-4 accent-[#082B65]"
                            />
                            <span>Sembunyikan nominal gaji</span>
                          </label>
                        </div>
                        <div className="md:col-span-2">
                          <label className={labelCls}>Alamat Lengkap Lokasi Kerja *</label>
                          <input
                            type="text"
                            required
                            value={directJobForm.workAddress}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, workAddress: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Provinsi *</label>
                          <select
                            value={directJobForm.province}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, province: e.target.value })
                            }
                            className={inputCls}
                          >
                            {INDONESIAN_PROVINCES.map((p) => (
                              <option key={p} value={p}>
                                {p}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Kabupaten / Kota *</label>
                          <input
                            type="text"
                            required
                            value={directJobForm.city}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, city: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Kecamatan *</label>
                          <input
                            type="text"
                            required
                            value={directJobForm.district}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, district: e.target.value })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className={labelCls}>Umur Min *</label>
                            <input
                              type="number"
                              min={15}
                              max={80}
                              value={directJobForm.minAge}
                              onChange={(e) =>
                                setDirectJobForm({ ...directJobForm, minAge: e.target.value })
                              }
                              className={`${inputCls} tabular-nums`}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Umur Maks *</label>
                            <input
                              type="number"
                              min={15}
                              max={99}
                              value={directJobForm.maxAge}
                              onChange={(e) =>
                                setDirectJobForm({ ...directJobForm, maxAge: e.target.value })
                              }
                              className={`${inputCls} tabular-nums`}
                            />
                          </div>
                        </div>
                        <div>
                          <label className={labelCls}>Jenis Pekerjaan *</label>
                          <select
                            value={directJobForm.jobType}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, jobType: e.target.value as JobType })
                            }
                            className={inputCls}
                          >
                            {JOB_TYPES.map((t) => (
                              <option key={t} value={t}>
                                {t}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Sistem Kerja *</label>
                          <select
                            value={directJobForm.workSystem}
                            onChange={(e) =>
                              setDirectJobForm({
                                ...directJobForm,
                                workSystem: e.target.value as WorkSystem,
                              })
                            }
                            className={inputCls}
                          >
                            {WORK_SYSTEMS.map((ws) => (
                              <option key={ws} value={ws}>
                                {ws}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className={labelCls}>Pengalaman Kerja</label>
                          <input
                            type="text"
                            value={directJobForm.experience}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, experience: e.target.value })
                            }
                            placeholder="Fresh graduate / Min. 1 tahun"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Jumlah Kebutuhan</label>
                          <input
                            type="number"
                            min={1}
                            value={directJobForm.headcount}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, headcount: e.target.value })
                            }
                            className={`${inputCls} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Batas Akhir Lamaran *</label>
                          <input
                            type="date"
                            required
                            min={getTodayIsoDate()}
                            value={directJobForm.deadline}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, deadline: e.target.value })
                            }
                            className={`${inputCls} tabular-nums`}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Status Tayang</label>
                          <select
                            value={directJobForm.status}
                            onChange={(e) =>
                              setDirectJobForm({ ...directJobForm, status: e.target.value as JobStatus })
                            }
                            className={inputCls}
                          >
                            <option value="approved">Langsung Tayang (Approved)</option>
                            <option value="pending">Pending Moderasi</option>
                            <option value="draft">Draf</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800">
                        <button
                          type="submit"
                          disabled={savingAction}
                          className="px-6 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] disabled:opacity-60"
                        >
                          {savingAction
                            ? 'Menyimpan...'
                            : directJobForm.id
                              ? 'Simpan Perubahan Loker'
                              : 'Terbitkan Lowongan Sekarang'}
                        </button>
                      </div>
                    </form>

                    <DataTable
                      keyExtractor={(row) => row.id}
                      emptyText="Belum ada lowongan yang diterbitkan langsung oleh admin."
                      rows={directAdminJobs}
                      columns={[
                        {
                          key: 'job',
                          header: 'Lowongan & Perusahaan',
                          render: (j) => (
                            <div>
                              <p className="font-semibold text-[#182338] dark:text-white">{j.title}</p>
                              <p className="text-xs text-[#687386] dark:text-slate-400 break-all">
                                {j.companyName} ·{' '}
                                {j.applyMethod === 'email'
                                  ? `Email: ${j.applyEmail}`
                                  : j.applyMethod === 'link'
                                    ? `Link: ${j.applyUrl}`
                                    : `WA: ${j.whatsappNumber}`}
                              </p>
                            </div>
                          ),
                        },
                        {
                          key: 'status',
                          header: 'Status',
                          render: (j) => <StatusBadge status={j.status} />,
                        },
                        {
                          key: 'actions',
                          header: 'Kelola',
                          align: 'right',
                          render: (j) => (
                            <div className="inline-flex items-center gap-2">
                              {j.status === 'approved' && (
                                <Link
                                  to={`/lowongan/${j.slug}`}
                                  className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                                >
                                  Lihat
                                </Link>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setDirectJobForm({
                                    id: j.id,
                                    companyName: j.companyName,
                                    companyLogoUrl: j.companyLogoUrl || '',
                                    companyId: j.companyId,
                                    companyVerified: j.companyVerified,
                                    title: j.title,
                                    position: j.position,
                                    category: j.category,
                                    subcategory: j.subcategory || '',
                                    description: j.description,
                                    requirements: j.requirements,
                                    salaryMin: j.salaryMin ? String(j.salaryMin) : '',
                                    salaryMax: j.salaryMax ? String(j.salaryMax) : '',
                                    hideSalary: j.hideSalary,
                                    workAddress: j.workAddress,
                                    province: j.province,
                                    city: j.city,
                                    district: j.district,
                                    minEducation: j.minEducation,
                                    minAge: String(j.minAge),
                                    maxAge: String(j.maxAge),
                                    experience: j.experience || '',
                                    headcount: j.headcount ? String(j.headcount) : '1',
                                    jobType: j.jobType,
                                    workSystem: j.workSystem,
                                    applyMethod: j.applyMethod || 'whatsapp',
                                    whatsappNumber: j.whatsappNumber || '',
                                    applyEmail: j.applyEmail || '',
                                    applyUrl: j.applyUrl || '',
                                    deadline: j.deadline,
                                    status: j.status,
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Hapus Lowongan Secara Permanen',
                                    description: `Apakah Anda yakin ingin menghapus lowongan "${j.title}" dari ${j.companyName}? Data yang dihapus tidak dapat dipulihkan.`,
                                    onConfirm: async () => {
                                      await adminDeleteJob({
                                        adminUid,
                                        adminEmail,
                                        job: j,
                                      });
                                      setConfirmDelete(null);
                                      showToast(`Lowongan "${j.title}" telah dihapus permanen.`);
                                      await loadAllAdminData();
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-xs font-semibold text-[#B91C1C] dark:text-red-300 hover:bg-red-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Hapus
                              </button>
                            </div>
                          ),
                        },
                      ]}
                    />
                  </div>
                )}

                {activeTab === 'job_seekers' && (() => {
                  const allSeekerUsers = users.filter((u) => u.role === 'job_seeker');
                  const totalWithCv = allSeekerUsers.filter((u) => {
                    const seeker = jobSeekers.find((s) => s.uid === u.uid);
                    return Boolean(seeker?.cvUrl);
                  }).length;

                  const needle = seekerSearch.trim().toLowerCase();
                  const filteredSeekers = allSeekerUsers.filter((u) => {
                    const seeker = jobSeekers.find((s) => s.uid === u.uid);
                    if (seekerFilter === 'has_cv' && !seeker?.cvUrl) return false;
                    if (seekerFilter === 'complete' && (!seeker || !u.profileCompleted)) return false;
                    if (seekerFilter === 'incomplete' && seeker && u.profileCompleted) return false;
                    if (!needle) return true;
                    const haystack = `${seeker?.fullName || ''} ${u.displayName} ${u.email} ${seeker?.education || ''} ${seeker?.address || ''} ${seeker?.whatsapp || ''} ${(seeker?.skills || []).join(' ')} ${seeker?.cvFileName || ''}`.toLowerCase();
                    return haystack.includes(needle);
                  });

                  return (
                    <div className="space-y-4">
                      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="relative flex-1 min-w-[220px]">
                          <Search className="w-4 h-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={seekerSearch}
                            onChange={(e) => setSeekerSearch(e.target.value)}
                            placeholder="Cari nama, email, pendidikan, keahlian, atau alamat pelamar..."
                            className={`${inputCls} pl-9`}
                          />
                        </div>
                        <div className="flex items-center gap-3 flex-wrap">
                          <select
                            value={seekerFilter}
                            onChange={(e) =>
                              setSeekerFilter(
                                e.target.value as 'all' | 'has_cv' | 'complete' | 'incomplete'
                              )
                            }
                            aria-label="Filter pencari kerja"
                            className={`${inputCls} sm:w-52`}
                          >
                            <option value="all">Semua Pencari Kerja</option>
                            <option value="has_cv">Sudah Upload CV ({totalWithCv})</option>
                            <option value="complete">Profil Lengkap</option>
                            <option value="incomplete">Belum Lengkapi Profil</option>
                          </select>
                          <span className="text-xs text-[#687386] dark:text-slate-400 tabular-nums whitespace-nowrap">
                            {filteredSeekers.length} dari {allSeekerUsers.length} pelamar
                          </span>
                        </div>
                      </div>

                      <DataTable
                        keyExtractor={(row) => row.uid}
                        emptyText="Tidak ada pencari kerja yang sesuai dengan filter."
                        rows={filteredSeekers}
                        columns={[
                          {
                            key: 'name',
                            header: 'Pencari Kerja',
                            render: (u) => {
                              const seeker = jobSeekers.find((s) => s.uid === u.uid);
                              const avatarSrc = seeker?.photoUrl || u.photoURL;
                              return (
                                <div className="flex items-center gap-3">
                                  {avatarSrc ? (
                                    <img
                                      src={avatarSrc}
                                      alt={seeker?.fullName || u.displayName}
                                      className="w-10 h-10 rounded-full object-cover border border-[#E5EAF1] dark:border-slate-700 shrink-0"
                                      referrerPolicy="no-referrer"
                                    />
                                  ) : (
                                    <div className="w-10 h-10 rounded-full bg-[#F3F6FA] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-xs font-bold text-[#082B65] dark:text-blue-400 shrink-0">
                                      {(seeker?.fullName || u.displayName || 'P').charAt(0).toUpperCase()}
                                    </div>
                                  )}
                                  <div className="min-w-0">
                                    <p className="font-semibold text-[#182338] dark:text-white truncate">
                                      {seeker?.fullName || u.displayName}
                                    </p>
                                    <p className="text-xs text-[#687386] dark:text-slate-400 truncate">
                                      {u.email}
                                    </p>
                                    {seeker?.whatsapp && (
                                      <p className="text-[11px] text-[#687386] dark:text-slate-400 tabular-nums">
                                        WA: {seeker.whatsapp}
                                      </p>
                                    )}
                                  </div>
                                </div>
                              );
                            },
                          },
                          {
                            key: 'detail',
                            header: 'Profil & Keahlian',
                            render: (u) => {
                              const seeker = jobSeekers.find((s) => s.uid === u.uid);
                              return seeker ? (
                                <div className="space-y-0.5 max-w-xs">
                                  <p className="text-xs font-semibold text-[#182338] dark:text-slate-200">
                                    {seeker.education} · {seeker.completeness}% lengkap
                                  </p>
                                  <p className="text-[11px] text-[#687386] dark:text-slate-400 truncate">
                                    {seeker.address}
                                  </p>
                                  {seeker.skills && seeker.skills.length > 0 && (
                                    <p className="text-[11px] text-[#082B65] dark:text-blue-300 truncate">
                                      Keahlian: {seeker.skills.slice(0, 3).join(', ')}
                                    </p>
                                  )}
                                </div>
                              ) : (
                                <span className="text-xs text-[#687386] dark:text-slate-400">
                                  Belum lengkapi profil
                                </span>
                              );
                            },
                          },
                          {
                            key: 'cv',
                            header: 'Dokumen CV',
                            render: (u) => {
                              const seeker = jobSeekers.find((s) => s.uid === u.uid) || null;
                              if (seeker?.cvUrl) {
                                return (
                                  <div className="space-y-1.5">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setSeekerModal({
                                          user: u,
                                          profile: seeker,
                                          initialTab: 'cv',
                                        })
                                      }
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#EFF6FF] dark:bg-blue-950/60 border border-[#BFDBFE] dark:border-blue-800 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#DBEAFE] dark:hover:bg-blue-900/60 transition-colors"
                                    >
                                      <FileText className="w-3.5 h-3.5 shrink-0" />
                                      <span>Preview PDF / CV</span>
                                    </button>
                                    <p className="text-[11px] text-[#687386] dark:text-slate-400 max-w-[170px] truncate">
                                      {seeker.cvFileName || 'Dokumen CV'}
                                    </p>
                                  </div>
                                );
                              }
                              return (
                                <span className="text-xs text-[#687386] dark:text-slate-400">
                                  Belum upload CV
                                </span>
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
                            render: (u) => {
                              const seeker = jobSeekers.find((s) => s.uid === u.uid) || null;
                              return (
                                <div className="inline-flex items-center flex-wrap justify-end gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSeekerModal({
                                        user: u,
                                        profile: seeker,
                                        initialTab: 'profile',
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>Lihat Profil & CV</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setSeekerModal({
                                        user: u,
                                        profile: seeker,
                                        initialTab: 'recommend',
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]"
                                  >
                                    <Send className="w-3.5 h-3.5" />
                                    <span>Rekomendasi</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleToggleUserBlock(u)}
                                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                                      u.status === 'blocked'
                                        ? 'border border-[#082B65] text-[#082B65] dark:border-blue-400 dark:text-blue-300'
                                        : 'border border-[#FECACA] dark:border-red-900 text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40'
                                    }`}
                                  >
                                    {u.status === 'blocked' ? 'Buka Blokir' : 'Blokir'}
                                  </button>
                                </div>
                              );
                            },
                          },
                        ]}
                      />
                    </div>
                  );
                })()}

                {activeTab === 'employers' && (
                  <div className="space-y-4">
                    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-bold text-[#082B65] dark:text-white">
                          Daftar Perusahaan & Penerbit Lowongan
                        </p>
                        <p className="text-xs text-[#687386] dark:text-slate-400">
                          Mencakup perusahaan pendaftar mandiri serta perusahaan dari lowongan yang diterbitkan administrator secara setara dan terverifikasi.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleSyncCompaniesFromJobs}
                        disabled={syncingCompanies}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] disabled:opacity-60 shrink-0"
                      >
                        <RefreshCw className={`w-3.5 h-3.5 ${syncingCompanies ? 'animate-spin' : ''}`} />
                        <span>
                          {syncingCompanies
                            ? 'Menyinkronkan...'
                            : 'Sinkronkan Perusahaan dari Loker Admin'}
                        </span>
                      </button>
                    </div>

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
                            <p className="font-semibold text-[#182338] dark:text-white">
                              {emp.companyName}
                            </p>
                            <p className="text-xs font-mono text-[#082B65] dark:text-blue-400">
                              {emp.companyId}
                            </p>
                          </div>
                        ),
                      },
                      {
                        key: 'location',
                        header: 'Lokasi & Kontak',
                        render: (emp) => (
                          <div className="text-xs text-[#687386] dark:text-slate-400">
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
                            <div className="inline-flex items-center flex-wrap justify-end gap-2">
                              {userObj && (
                                <button
                                  type="button"
                                  onClick={() => handleToggleUserBlock(userObj)}
                                  className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40"
                                >
                                  {userObj.status === 'blocked' ? 'Buka Blokir' : 'Blokir'}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Hapus Perusahaan Secara Permanen',
                                    description: `Hapus perusahaan "${emp.companyName}" (${emp.companyId}) beserta seluruh lowongannya dari CariKerjaan.web.id? Setelah dihapus, profil dan lowongan perusahaan akan langsung hilang dari tampilan publik.`,
                                    onConfirm: async () => {
                                      await adminDeleteCompany({
                                        adminUid,
                                        adminEmail,
                                        employer: emp,
                                      });
                                      setConfirmDelete(null);
                                      showToast(
                                        `Perusahaan "${emp.companyName}" dan seluruh lowongannya telah dihapus permanen.`
                                      );
                                      await loadAllAdminData();
                                    },
                                  })
                                }
                                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-xs font-semibold text-[#B91C1C] dark:text-red-300 hover:bg-red-100"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Hapus
                              </button>
                            </div>
                          );
                        },
                      },
                      ]}
                    />
                  </div>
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
                            <p className="font-semibold text-[#182338] dark:text-white">
                              {emp.companyName}
                            </p>
                            <p className="text-xs font-mono text-[#082B65] dark:text-blue-400">
                              {emp.companyId}
                            </p>
                            <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                              {emp.address}
                            </p>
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
                              className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200"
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
                              className="px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400"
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
                            <p className="font-semibold text-[#182338] dark:text-white">{job.title}</p>
                            <p className="text-xs text-[#687386] dark:text-slate-400">
                              {job.companyName} ({job.companyId}) · {job.city}, {job.province}
                            </p>
                            <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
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
                              className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200"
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
                              className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#B45309] dark:text-amber-400"
                            >
                              Tangguhkan
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setConfirmDelete({
                                  title: 'Hapus Lowongan Secara Permanen',
                                  description: `Apakah Anda yakin ingin menghapus lowongan "${job.title}" (${job.companyName})? Lowongan yang dihapus akan langsung hilang dari website dan tidak dapat dipulihkan.`,
                                  onConfirm: async () => {
                                    await adminDeleteJob({
                                      adminUid,
                                      adminEmail,
                                      job,
                                    });
                                    setConfirmDelete(null);
                                    showToast(`Lowongan "${job.title}" telah dihapus permanen.`);
                                    await loadAllAdminData();
                                  },
                                })
                              }
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-xs font-semibold text-[#B91C1C] dark:text-red-300 hover:bg-red-100"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Hapus
                            </button>
                          </div>
                        ),
                      },
                    ]}
                  />
                )}

                {activeTab === 'news_categories' && (
                  <div className="space-y-6">
                    <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end">
                      <div className="sm:col-span-2">
                        <label className={labelCls}>Nama Kategori Berita *</label>
                        <input
                          type="text"
                          value={newsCategoryInput.name}
                          onChange={(e) =>
                            setNewsCategoryInput({ ...newsCategoryInput, name: e.target.value })
                          }
                          placeholder="Contoh: Ekonomi & Bisnis"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Slug (Opsional)</label>
                        <input
                          type="text"
                          value={newsCategoryInput.slug}
                          onChange={(e) =>
                            setNewsCategoryInput({ ...newsCategoryInput, slug: e.target.value })
                          }
                          placeholder="ekonomi-bisnis"
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Urutan</label>
                        <input
                          type="number"
                          min={0}
                          value={newsCategoryInput.order}
                          onChange={(e) =>
                            setNewsCategoryInput({
                              ...newsCategoryInput,
                              order: Number(e.target.value),
                            })
                          }
                          className={`${inputCls} tabular-nums`}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          if (!newsCategoryInput.name.trim()) return;
                          await adminSaveNewsCategory({
                            adminUid,
                            adminEmail,
                            category: {
                              id: newsCategoryInput.id || undefined,
                              name: newsCategoryInput.name,
                              slug: newsCategoryInput.slug || undefined,
                              isActive: newsCategoryInput.isActive,
                              order: newsCategoryInput.order,
                            },
                          });
                          setNewsCategoryInput({
                            id: '',
                            name: '',
                            slug: '',
                            order: newsCategories.length + 1,
                            isActive: true,
                          });
                          showToast('Kategori berita CariKabar disimpan.');
                          await loadAllAdminData();
                        }}
                        className="px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold"
                      >
                        {newsCategoryInput.id ? 'Perbarui' : 'Tambah'}
                      </button>
                    </div>

                    <DataTable
                      keyExtractor={(row) => row.id}
                      emptyText="Belum ada kategori berita CariKabar."
                      rows={newsCategories}
                      columns={[
                        {
                          key: 'name',
                          header: 'Kategori Berita',
                          render: (cat) => (
                            <div>
                              <p className="font-semibold text-[#182338] dark:text-white">{cat.name}</p>
                              <p className="text-xs font-mono text-[#687386] dark:text-slate-400">
                                /{cat.slug} · Urutan #{cat.order}
                              </p>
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
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setNewsCategoryInput({
                                    id: cat.id,
                                    name: cat.name,
                                    slug: cat.slug,
                                    order: cat.order,
                                    isActive: cat.isActive,
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Hapus Kategori Berita',
                                    description: `Hapus kategori berita "${cat.name}"?`,
                                    onConfirm: async () => {
                                      await adminDeleteNewsCategory(adminUid, adminEmail, cat);
                                      setConfirmDelete(null);
                                      showToast('Kategori berita dihapus.');
                                      await loadAllAdminData();
                                    },
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400"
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

                {activeTab === 'news' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <p className="text-xs text-[#687386] dark:text-slate-400">
                        Berita diterbitkan di <span className="font-mono">/carikabar/&lt;custom-slug&gt;</span> lengkap dengan og:image agar tampil di WhatsApp & Google Search Console.
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          const firstCat = newsCategories[0];
                          setNewsForm({
                            title: '',
                            slug: '',
                            categoryId: firstCat?.id || '',
                            categoryName: firstCat?.name || '',
                            imageUrl: '',
                            summary: '',
                            content: '<p>Tulis isi berita CariKabar di sini...</p>',
                            metaTitle: '',
                            metaDescription: '',
                            keywords: '',
                            author: SITE_CONFIG.creator,
                            status: 'published',
                          });
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]"
                      >
                        <Plus className="w-4 h-4" />
                        Tulis Berita CariKabar
                      </button>
                    </div>

                    {newsForm && (
                      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#082B65] dark:text-white">
                          {newsForm.id ? 'Edit Berita CariKabar' : 'Buat Berita CariKabar Baru'}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Judul Berita *</label>
                            <input
                              type="text"
                              value={newsForm.title}
                              onChange={(e) =>
                                setNewsForm({ ...newsForm, title: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Kategori Berita *</label>
                            <select
                              value={newsForm.categoryId}
                              onChange={(e) => {
                                const selected = newsCategories.find((c) => c.id === e.target.value);
                                setNewsForm({
                                  ...newsForm,
                                  categoryId: e.target.value,
                                  categoryName: selected?.name || '',
                                });
                              }}
                              className={inputCls}
                            >
                              <option value="">-- Pilih Kategori Berita --</option>
                              {newsCategories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div className="md:col-span-2">
                            <div className="flex items-center justify-between mb-1">
                              <label className={labelCls}>Custom Slug URL *</label>
                              <button
                                type="button"
                                onClick={() =>
                                  setNewsForm({
                                    ...newsForm,
                                    slug: generateSlug(newsForm.title),
                                  })
                                }
                                className="text-[11px] font-semibold text-[#FF8A00] hover:underline"
                              >
                                Buat Otomatis dari Judul
                              </button>
                            </div>
                            <input
                              type="text"
                              value={newsForm.slug}
                              onChange={(e) =>
                                setNewsForm({
                                  ...newsForm,
                                  slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'),
                                })
                              }
                              placeholder="contoh-berita-terbaru-hari-ini"
                              className={`${inputCls} font-mono`}
                            />
                            <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-1 font-mono">
                              Pratinjau URL: {SITE_CONFIG.domain}/carikabar/
                              {generateSlug(newsForm.slug || newsForm.title || 'judul-berita')}
                            </p>
                          </div>
                          <div className="md:col-span-2">
                            <ImageUploadField
                              label="Gambar Utama Berita (Muncul di Artikel & Pratinjau WhatsApp) *"
                              helperText="Unggah gambar dengan ukuran asli tanpa terpotong. Otomatis dipakai sebagai og:image saat link dibagikan di WhatsApp."
                              valueUrl={newsForm.imageUrl}
                              subFolder="news"
                              enableCrop={false}
                              onUploaded={({ secureUrl }) =>
                                setNewsForm({ ...newsForm, imageUrl: secureUrl })
                              }
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className={labelCls}>Ringkasan Berita *</label>
                            <textarea
                              rows={2}
                              value={newsForm.summary}
                              onChange={(e) =>
                                setNewsForm({ ...newsForm, summary: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div className="md:col-span-2">
                            <RichTextEditor
                              label="Isi Berita Lengkap *"
                              value={newsForm.content}
                              onChange={(html) => setNewsForm({ ...newsForm, content: html })}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Meta Title SEO (Opsional)</label>
                            <input
                              type="text"
                              value={newsForm.metaTitle}
                              onChange={(e) =>
                                setNewsForm({ ...newsForm, metaTitle: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Meta Description SEO (Opsional)</label>
                            <input
                              type="text"
                              value={newsForm.metaDescription}
                              onChange={(e) =>
                                setNewsForm({ ...newsForm, metaDescription: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Keywords SEO (Opsional)</label>
                            <input
                              type="text"
                              value={newsForm.keywords}
                              onChange={(e) =>
                                setNewsForm({ ...newsForm, keywords: e.target.value })
                              }
                              placeholder="berita kerja, info terkini, karir"
                              className={inputCls}
                            />
                          </div>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className={labelCls}>Penulis</label>
                              <input
                                type="text"
                                value={newsForm.author}
                                onChange={(e) =>
                                  setNewsForm({ ...newsForm, author: e.target.value })
                                }
                                className={inputCls}
                              />
                            </div>
                            <div>
                              <label className={labelCls}>Status Publikasi</label>
                              <select
                                value={newsForm.status}
                                onChange={(e) =>
                                  setNewsForm({
                                    ...newsForm,
                                    status: e.target.value as PublishStatus,
                                  })
                                }
                                className={inputCls}
                              >
                                <option value="published">Diterbitkan</option>
                                <option value="draft">Draf</option>
                              </select>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => setNewsForm(null)}
                            className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={savingAction}
                            onClick={handleSaveNews}
                            className="px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold disabled:opacity-60"
                          >
                            {savingAction ? 'Menyimpan...' : 'Simpan Berita'}
                          </button>
                        </div>
                      </div>
                    )}

                    <DataTable
                      keyExtractor={(row) => row.id}
                      emptyText="Belum ada berita CariKabar."
                      rows={newsList}
                      columns={[
                        {
                          key: 'title',
                          header: 'Judul & URL Berita',
                          render: (item) => (
                            <div>
                              <p className="font-semibold text-[#182338] dark:text-white">{item.title}</p>
                              <p className="text-xs font-mono text-[#687386] dark:text-slate-400">
                                /carikabar/{item.slug} · {item.categoryName}
                              </p>
                            </div>
                          ),
                        },
                        {
                          key: 'status',
                          header: 'Status',
                          render: (item) => <StatusBadge status={item.status} />,
                        },
                        {
                          key: 'actions',
                          header: 'Kelola',
                          align: 'right',
                          render: (item) => (
                            <div className="inline-flex items-center flex-wrap justify-end gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  const url = `${SITE_CONFIG.domain}/carikabar/${item.slug}`;
                                  await navigator.clipboard.writeText(url).catch(() => {});
                                  showToast(`Tautan disalin: ${url}`);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                Salin URL
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setNewsForm({
                                    id: item.id,
                                    title: item.title,
                                    slug: item.slug,
                                    categoryId: item.categoryId,
                                    categoryName: item.categoryName,
                                    imageUrl: item.imageUrl || '',
                                    summary: item.summary,
                                    content: item.content,
                                    metaTitle: item.metaTitle || '',
                                    metaDescription: item.metaDescription || '',
                                    keywords: item.keywords || '',
                                    author: item.author,
                                    status: item.status,
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Hapus Berita CariKabar',
                                    description: `Hapus berita "${item.title}" secara permanen?`,
                                    onConfirm: async () => {
                                      await adminDeleteNews(adminUid, adminEmail, item);
                                      setConfirmDelete(null);
                                      showToast('Berita CariKabar dihapus.');
                                      await loadAllAdminData();
                                    },
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400"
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

                {activeTab === 'ads' && (
                  <div className="space-y-6">
                    <div className="flex items-center justify-between flex-wrap gap-3">
                      <p className="text-xs text-[#687386] dark:text-slate-400">
                        Buat iklan Poster (dengan link tujuan), Iklan Teks, atau Iklan Video (MP4 / YouTube), lalu atur halaman tayang, jadwal, prioritas, serta format (Inline Top, Inline Bottom, Pop-Up, atau Advertisement Scroll Display).
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setAdForm({
                              title: '',
                              adType: 'poster',
                              imageUrl: '',
                              videoUrl: '',
                              headline: '',
                              bodyText: '',
                              ctaLabel: '',
                              targetUrl: '',
                              backgroundColor: '#F3F6FA',
                              placementPages: ['all'],
                              deliveryMode: 'scroll_display',
                              priority: 1,
                              isActive: true,
                              startAt: '',
                              endAt: '',
                            })
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]"
                        >
                          <Plus className="w-4 h-4" />
                          Buat Scroll Display
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setAdForm({
                              title: '',
                              adType: 'poster',
                              imageUrl: '',
                              videoUrl: '',
                              headline: '',
                              bodyText: '',
                              ctaLabel: 'Kunjungi Sekarang',
                              targetUrl: '',
                              backgroundColor: '#F3F6FA',
                              placementPages: ['all'],
                              deliveryMode: 'inline_top',
                              priority: adsList.length + 1,
                              isActive: true,
                              startAt: '',
                              endAt: '',
                            })
                          }
                          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]"
                        >
                          <Plus className="w-4 h-4" />
                          Buat Iklan Baru
                        </button>
                      </div>
                    </div>

                    {(() => {
                      const scrollDisplayAds = adsList
                        .filter((item) => isScrollDisplayMode(item.deliveryMode))
                        .sort((a, b) => a.priority - b.priority);
                      const currentActiveScroll =
                        scrollDisplayAds.find((item) => isAdWithinSchedule(item)) ||
                        scrollDisplayAds[0];

                      return (
                        <div className="rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/70 p-4 sm:p-5 space-y-3">
                          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                            <div>
                              <h3 className="text-sm font-bold text-[#082B65] dark:text-white">
                                Kontrol Cepat Advertisement Scroll Display
                              </h3>
                              <p className="text-xs text-[#687386] dark:text-slate-400 mt-0.5">
                                Kelola materi iklan aktif yang tampil di atas header &amp; di antara paragraf artikel (dengan strip identitas Advertisement #FFFFFF).
                              </p>
                            </div>
                            {scrollDisplayAds.length > 0 && (
                              <div className="flex flex-wrap items-center gap-2">
                                <select
                                  aria-label="Pilih materi Advertisement Scroll Display aktif"
                                  value={currentActiveScroll?.id || ''}
                                  disabled={savingAction}
                                  onChange={(e) => handleActivateScrollDisplayMaterial(e.target.value)}
                                  className="min-h-10 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#182338] dark:text-slate-100"
                                >
                                  {scrollDisplayAds.map((item) => (
                                    <option key={item.id} value={item.id}>
                                      {item.title} ({item.isActive ? 'Aktif' : 'Nonaktif'} · #{item.priority})
                                    </option>
                                  ))}
                                </select>
                                {currentActiveScroll && (
                                  <>
                                    <button
                                      type="button"
                                      disabled={savingAction}
                                      onClick={() => handleToggleAdActive(currentActiveScroll)}
                                      className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${
                                        currentActiveScroll.isActive
                                          ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]'
                                          : 'border-[#15803D] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]'
                                      }`}
                                    >
                                      {currentActiveScroll.isActive
                                        ? 'Nonaktifkan Scroll Display'
                                        : 'Aktifkan Scroll Display'}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setAdForm({
                                          id: currentActiveScroll.id,
                                          title: currentActiveScroll.title,
                                          adType: currentActiveScroll.adType,
                                          imageUrl: currentActiveScroll.imageUrl || '',
                                          videoUrl: currentActiveScroll.videoUrl || '',
                                          headline: currentActiveScroll.headline || '',
                                          bodyText: currentActiveScroll.bodyText || '',
                                          ctaLabel: currentActiveScroll.ctaLabel || '',
                                          targetUrl: currentActiveScroll.targetUrl || '',
                                          backgroundColor: sanitizeAdBackgroundColor(
                                            currentActiveScroll.backgroundColor
                                          ),
                                          placementPages: currentActiveScroll.placementPages,
                                          deliveryMode: 'scroll_display',
                                          priority: currentActiveScroll.priority,
                                          isActive: currentActiveScroll.isActive,
                                          startAt: currentActiveScroll.startAt || '',
                                          endAt: currentActiveScroll.endAt || '',
                                        })
                                      }
                                      className="px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-white"
                                    >
                                      Ganti Materi
                                    </button>
                                  </>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })()}

                    {adForm && (
                      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5">
                        <h2 className="text-lg font-bold text-[#082B65] dark:text-white">
                          {adForm.id ? 'Edit Iklan' : 'Tambah Iklan Baru'}
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Nama Kampanye Iklan *</label>
                            <input
                              type="text"
                              value={adForm.title}
                              onChange={(e) => setAdForm({ ...adForm, title: e.target.value })}
                              placeholder="Contoh: Promo Pelatihan Kerja Mei"
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>Jenis Iklan *</label>
                            <select
                              value={adForm.adType}
                              onChange={(e) =>
                                setAdForm({ ...adForm, adType: e.target.value as AdType })
                              }
                              className={inputCls}
                            >
                              <option value="poster">Iklan Poster / Gambar (+ Link Tujuan)</option>
                              <option value="text">Iklan Teks (+ Tombol Link Tujuan)</option>
                              <option value="video">Iklan Video URL (MP4 / YouTube)</option>
                            </select>
                          </div>

                          {adForm.adType === 'poster' && (
                            <div className="md:col-span-2">
                              <ImageUploadField
                                label="Poster / Materi Gambar Iklan *"
                                helperText={
                                  isScrollDisplayMode(adForm.deliveryMode)
                                    ? 'Untuk Advertisement Scroll Display, unggah gambar iklan beresolusi jelas tanpa terpotong (otomatis responsif untuk Android & desktop).'
                                    : 'Unggah poster/banner iklan tanpa pemotongan otomatis.'
                                }
                                valueUrl={adForm.imageUrl}
                                subFolder="ads"
                                enableCrop={false}
                                onUploaded={({ secureUrl }) =>
                                  setAdForm({ ...adForm, imageUrl: secureUrl })
                                }
                              />
                            </div>
                          )}

                          {adForm.adType === 'video' && (
                            <div className="md:col-span-2">
                              <label className={labelCls}>URL Video (YouTube atau tautan langsung .mp4) *</label>
                              <input
                                type="url"
                                value={adForm.videoUrl}
                                onChange={(e) => setAdForm({ ...adForm, videoUrl: e.target.value })}
                                placeholder="https://www.youtube.com/watch?v=... atau https://.../video.mp4"
                                className={inputCls}
                              />
                            </div>
                          )}

                          <div>
                            <label className={labelCls}>
                              Judul Teks Iklan {adForm.adType === 'text' ? '*' : '(Opsional)'}
                            </label>
                            <input
                              type="text"
                              value={adForm.headline}
                              onChange={(e) => setAdForm({ ...adForm, headline: e.target.value })}
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>Link Tujuan Saat Iklan Diklik (https://...)</label>
                            <input
                              type="url"
                              value={adForm.targetUrl}
                              onChange={(e) => setAdForm({ ...adForm, targetUrl: e.target.value })}
                              placeholder="https://contoh-tujuan.com"
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>Teks Tombol / CTA (Opsional)</label>
                            <input
                              type="text"
                              value={adForm.ctaLabel}
                              onChange={(e) => setAdForm({ ...adForm, ctaLabel: e.target.value })}
                              placeholder="Kunjungi Sekarang"
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>Metode & Posisi Penayangan *</label>
                            <select
                              value={
                                adForm.deliveryMode === 'under_header'
                                  ? 'scroll_display'
                                  : adForm.deliveryMode
                              }
                              onChange={(e) =>
                                setAdForm({
                                  ...adForm,
                                  deliveryMode: e.target.value as AdDeliveryMode,
                                })
                              }
                              className={inputCls}
                            >
                              <option value="inline_top">Banner Atas Halaman (Inline Top)</option>
                              <option value="inline_bottom">Banner Bawah Halaman (Inline Bottom)</option>
                              <option value="popup_before_nav">Pop-Up Sebelum Pindah Halaman</option>
                              <option value="scroll_display">
                                Advertisement Scroll Display (Atas Header &amp; Artikel)
                              </option>
                            </select>
                            {isScrollDisplayMode(adForm.deliveryMode) && (
                              <p className="mt-1.5 text-[11px] text-[#687386] dark:text-slate-400">
                                Tampil dominan di atas header dengan label &quot;Iklan — Scroll ke bawah untuk melanjutkan&quot;, tombol X, identitas logo Advertisement putih (#FFFFFF) di bawah header, serta otomatis tampil di antara paragraf artikel/CariKabar.
                              </p>
                            )}
                          </div>

                          {isScrollDisplayMode(adForm.deliveryMode) && (
                            <div className="md:col-span-2">
                              <label className={labelCls}>
                                Warna Latar Belakang Area Materi Iklan (Menyesuaikan Desain Materi)
                              </label>
                              <div className="flex flex-wrap items-center gap-2.5">
                                {['#F3F6FA', '#FFFFFF', '#082B65', '#182338', '#0B1220', '#FFFBEB'].map(
                                  (preset) => (
                                    <button
                                      key={preset}
                                      type="button"
                                      onClick={() => setAdForm({ ...adForm, backgroundColor: preset })}
                                      className={`px-3 py-1.5 rounded-lg border text-xs font-mono ${
                                        sanitizeAdBackgroundColor(adForm.backgroundColor) === preset
                                          ? 'border-[#082B65] ring-2 ring-[#082B65]/25 font-bold'
                                          : 'border-[#E5EAF1] dark:border-slate-700'
                                      }`}
                                    >
                                      {preset}
                                    </button>
                                  )
                                )}
                                <input
                                  type="color"
                                  aria-label="Pilih warna latar belakang iklan"
                                  value={sanitizeAdBackgroundColor(adForm.backgroundColor)}
                                  onChange={(e) =>
                                    setAdForm({ ...adForm, backgroundColor: e.target.value })
                                  }
                                  className="w-10 h-9 rounded border border-[#E5EAF1] cursor-pointer bg-transparent p-0.5"
                                />
                                <input
                                  type="text"
                                  value={adForm.backgroundColor}
                                  onChange={(e) =>
                                    setAdForm({ ...adForm, backgroundColor: e.target.value })
                                  }
                                  placeholder="#F3F6FA"
                                  maxLength={20}
                                  className="w-28 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
                                />
                              </div>
                            </div>
                          )}

                          <div className="md:col-span-2">
                            <label className={labelCls}>
                              Deskripsi / Isi Pesan Iklan {adForm.adType === 'poster' ? '(Opsional)' : ''}
                            </label>
                            <textarea
                              rows={2}
                              value={adForm.bodyText}
                              onChange={(e) => setAdForm({ ...adForm, bodyText: e.target.value })}
                              placeholder="Tulis keterangan singkat iklan (opsional untuk banner poster)"
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>Jadwal Mulai Tayang (Opsional)</label>
                            <input
                              type="datetime-local"
                              value={adForm.startAt}
                              onChange={(e) => setAdForm({ ...adForm, startAt: e.target.value })}
                              className={inputCls}
                            />
                          </div>

                          <div>
                            <label className={labelCls}>Jadwal Berakhir Tayang (Opsional)</label>
                            <input
                              type="datetime-local"
                              value={adForm.endAt}
                              onChange={(e) => setAdForm({ ...adForm, endAt: e.target.value })}
                              className={inputCls}
                            />
                          </div>

                          <div className="md:col-span-2">
                            <span className={labelCls}>Pilih Halaman Penayangan *</span>
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                              {AD_PAGE_OPTIONS.map((opt) => {
                                const checked = adForm.placementPages.includes(opt.value);
                                return (
                                  <label
                                    key={opt.value}
                                    className="inline-flex items-center gap-2 text-xs text-[#182338] dark:text-slate-200 cursor-pointer border border-[#E5EAF1] dark:border-slate-700 rounded-lg px-2.5 py-2 bg-[#F3F6FA] dark:bg-slate-800/70"
                                  >
                                    <input
                                      type="checkbox"
                                      checked={checked}
                                      onChange={(e) => {
                                        const isOn = e.target.checked;
                                        let next = [...adForm.placementPages];
                                        if (isOn) {
                                          if (opt.value === 'all') {
                                            next = ['all'];
                                          } else {
                                            next = next.filter((p) => p !== 'all');
                                            next.push(opt.value);
                                          }
                                        } else {
                                          next = next.filter((p) => p !== opt.value);
                                        }
                                        setAdForm({
                                          ...adForm,
                                          placementPages: next.length > 0 ? next : ['all'],
                                        });
                                      }}
                                      className="w-4 h-4 accent-[#082B65]"
                                    />
                                    <span>{opt.label}</span>
                                  </label>
                                );
                              })}
                            </div>
                          </div>

                          <div>
                            <label className={labelCls}>Prioritas Urutan (Angka lebih kecil tampil lebih utama)</label>
                            <input
                              type="number"
                              min={1}
                              value={adForm.priority}
                              onChange={(e) =>
                                setAdForm({ ...adForm, priority: Number(e.target.value) })
                              }
                              className={`${inputCls} tabular-nums`}
                            />
                          </div>

                          <div className="flex items-end pb-2">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={adForm.isActive}
                                onChange={(e) =>
                                  setAdForm({ ...adForm, isActive: e.target.checked })
                                }
                                className="w-4 h-4 accent-[#082B65]"
                              />
                              <span>Aktifkan Penayangan Iklan Ini</span>
                            </label>
                          </div>
                        </div>

                        <div className="rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/50 p-4 space-y-3">
                          <div className="flex items-center justify-between flex-wrap gap-2">
                            <span className="text-xs font-bold text-[#082B65] dark:text-white">
                              Pratinjau Iklan Sebelum Dipublikasikan
                            </span>
                            <span className="text-[11px] font-medium text-[#687386] dark:text-slate-400">
                              Format:{' '}
                              {isScrollDisplayMode(adForm.deliveryMode)
                                ? 'Advertisement Scroll Display'
                                : adForm.deliveryMode === 'inline_top'
                                  ? 'Banner Atas Halaman (Inline Top)'
                                  : adForm.deliveryMode === 'inline_bottom'
                                    ? 'Banner Bawah Halaman (Inline Bottom)'
                                    : 'Pop-Up Sebelum Pindah Halaman'}
                            </span>
                          </div>

                          {isScrollDisplayMode(adForm.deliveryMode) ? (
                            <div className="space-y-2">
                              <ScrollDisplayAdPreview ad={adForm} />
                              <p className="text-[11px] text-[#687386] dark:text-slate-400">
                                Urutan tampilan nyata: Area Advertisement besar di atas → Header Website → Area Identitas Advertisement putih murni (#FFFFFF) dengan logo PNG asli → Konten Website.
                              </p>
                            </div>
                          ) : (
                            <div className="rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2">
                              {adForm.adType === 'poster' ? (
                                adForm.imageUrl ? (
                                  <img
                                    src={adForm.imageUrl}
                                    alt={adForm.headline || adForm.title || 'Pratinjau iklan'}
                                    className="max-h-40 w-auto mx-auto object-contain rounded"
                                    referrerPolicy="no-referrer"
                                  />
                                ) : (
                                  <p className="text-xs text-[#687386] text-center py-4">
                                    Unggah poster iklan untuk melihat pratinjau gambar.
                                  </p>
                                )
                              ) : (
                                <div>
                                  <p className="text-sm font-bold text-[#082B65] dark:text-white">
                                    {adForm.headline || adForm.title || 'Judul Iklan'}
                                  </p>
                                  {adForm.bodyText && (
                                    <p className="text-xs text-[#687386] dark:text-slate-300 mt-1">
                                      {adForm.bodyText}
                                    </p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => setAdForm(null)}
                            className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                          >
                            Batal
                          </button>
                          <button
                            type="button"
                            disabled={savingAction}
                            onClick={handleSaveAd}
                            className="px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold disabled:opacity-60"
                          >
                            {savingAction ? 'Menyimpan...' : 'Simpan Iklan'}
                          </button>
                        </div>
                      </div>
                    )}

                    <DataTable
                      keyExtractor={(row) => row.id}
                      emptyText="Belum ada iklan terdaftar."
                      rows={adsList}
                      columns={[
                        {
                          key: 'title',
                          header: 'Kampanye & Jenis',
                          render: (ad) => (
                            <div>
                              <p className="font-semibold text-[#182338] dark:text-white">{ad.title}</p>
                              <p className="text-xs text-[#687386] dark:text-slate-400">
                                {ad.adType.toUpperCase()} ·{' '}
                                {isScrollDisplayMode(ad.deliveryMode)
                                  ? 'Advertisement Scroll Display'
                                  : ad.deliveryMode}{' '}
                                · Prioritas #{ad.priority}
                              </p>
                              {(ad.startAt || ad.endAt) && (
                                <p className="text-[11px] text-[#687386] dark:text-slate-400 mt-0.5">
                                  Jadwal: {ad.startAt ? ad.startAt.replace('T', ' ') : 'Sekarang'} —{' '}
                                  {ad.endAt ? ad.endAt.replace('T', ' ') : 'Tanpa batas'}
                                </p>
                              )}
                            </div>
                          ),
                        },
                        {
                          key: 'pages',
                          header: 'Halaman Tayang',
                          render: (ad) => (
                            <span className="text-xs text-[#687386] dark:text-slate-300">
                              {ad.placementPages.join(', ')}
                            </span>
                          ),
                        },
                        {
                          key: 'status',
                          header: 'Status',
                          render: (ad) => {
                            const scheduledNow = isAdWithinSchedule(ad);
                            return (
                              <div className="space-y-1">
                                <StatusBadge status={ad.isActive ? 'active' : 'closed'} />
                                {ad.isActive && !scheduledNow && (
                                  <p className="text-[10px] font-medium text-[#B45309] dark:text-amber-400">
                                    Di luar jadwal aktif
                                  </p>
                                )}
                              </div>
                            );
                          },
                        },
                        {
                          key: 'actions',
                          header: 'Kelola',
                          align: 'right',
                          render: (ad) => (
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                disabled={savingAction}
                                onClick={() => handleToggleAdActive(ad)}
                                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                              >
                                {ad.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setAdForm({
                                    id: ad.id,
                                    title: ad.title,
                                    adType: ad.adType,
                                    imageUrl: ad.imageUrl || '',
                                    videoUrl: ad.videoUrl || '',
                                    headline: ad.headline || '',
                                    bodyText: ad.bodyText || '',
                                    ctaLabel: ad.ctaLabel || '',
                                    targetUrl: ad.targetUrl || '',
                                    backgroundColor: sanitizeAdBackgroundColor(ad.backgroundColor),
                                    placementPages: ad.placementPages,
                                    deliveryMode:
                                      ad.deliveryMode === 'under_header'
                                        ? 'scroll_display'
                                        : ad.deliveryMode,
                                    priority: ad.priority,
                                    isActive: ad.isActive,
                                    startAt: ad.startAt || '',
                                    endAt: ad.endAt || '',
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmDelete({
                                    title: 'Hapus Iklan',
                                    description: `Hapus iklan "${ad.title}" secara permanen?`,
                                    onConfirm: async () => {
                                      await adminDeleteAd(adminUid, adminEmail, ad);
                                      setConfirmDelete(null);
                                      showToast('Iklan dihapus.');
                                      await Promise.all([loadAllAdminData(), adsCtx?.refreshAds()]);
                                    },
                                  })
                                }
                                className="px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400"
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
                            <p className="font-mono font-bold text-[#082B65] dark:text-blue-400">
                              {rep.companyId}
                            </p>
                            <p className="text-xs font-semibold text-[#182338] dark:text-white mt-0.5">
                              {rep.category}
                            </p>
                            <p className="text-xs text-[#687386] dark:text-slate-400">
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
                            <p className="text-xs text-[#182338] dark:text-slate-200 line-clamp-3">
                              {rep.description}
                            </p>
                            {rep.evidenceUrl && (
                              <a
                                href={rep.evidenceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-xs font-semibold text-[#082B65] dark:text-blue-400 underline"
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
                      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#082B65] dark:text-white">
                          {articleForm.id ? 'Edit Artikel' : 'Buat Artikel Baru'}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Judul Artikel *</label>
                            <input
                              type="text"
                              value={articleForm.title}
                              onChange={(e) =>
                                setArticleForm({ ...articleForm, title: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Slug URL (Opsional)</label>
                            <input
                              type="text"
                              value={articleForm.slug}
                              onChange={(e) =>
                                setArticleForm({ ...articleForm, slug: e.target.value })
                              }
                              placeholder="otomatis-dari-judul"
                              className={inputCls}
                            />
                          </div>
                          <div className="md:col-span-2">
                            <ImageUploadField
                              label="Thumbnail Artikel (Ukuran Penuh Tanpa Potong)"
                              valueUrl={articleForm.thumbnailUrl}
                              subFolder="articles"
                              enableCrop={false}
                              onUploaded={({ secureUrl }) =>
                                setArticleForm({ ...articleForm, thumbnailUrl: secureUrl })
                              }
                            />
                          </div>
                          <div className="md:col-span-2">
                            <label className={labelCls}>Ringkasan Singkat *</label>
                            <textarea
                              rows={2}
                              value={articleForm.summary}
                              onChange={(e) =>
                                setArticleForm({ ...articleForm, summary: e.target.value })
                              }
                              className={inputCls}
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
                            <label className={labelCls}>Meta Title SEO</label>
                            <input
                              type="text"
                              value={articleForm.metaTitle}
                              onChange={(e) =>
                                setArticleForm({ ...articleForm, metaTitle: e.target.value })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Status Publikasi</label>
                            <select
                              value={articleForm.status}
                              onChange={(e) =>
                                setArticleForm({
                                  ...articleForm,
                                  status: e.target.value as PublishStatus,
                                })
                              }
                              className={inputCls}
                            >
                              <option value="published">Diterbitkan</option>
                              <option value="draft">Draf</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => setArticleForm(null)}
                            className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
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
                              <p className="font-semibold text-[#182338] dark:text-white">{art.title}</p>
                              <p className="text-xs text-[#687386] dark:text-slate-400">
                                /artikel/{art.slug}
                              </p>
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
                                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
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
                                className="px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400"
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
                      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4">
                        <h2 className="text-lg font-bold text-[#082B65] dark:text-white">
                          {announcementForm.id ? 'Edit Pengumuman' : 'Buat Pengumuman'}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <label className={labelCls}>Judul Pengumuman *</label>
                            <input
                              type="text"
                              value={announcementForm.title}
                              onChange={(e) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  title: e.target.value,
                                })
                              }
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Prioritas</label>
                            <select
                              value={announcementForm.priority}
                              onChange={(e) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  priority: e.target.value as AnnouncementPriority,
                                })
                              }
                              className={inputCls}
                            >
                              <option value="normal">Normal</option>
                              <option value="tinggi">Tinggi</option>
                              <option value="mendesak">Mendesak</option>
                            </select>
                          </div>
                          <div className="md:col-span-2">
                            <ImageUploadField
                              label="Gambar Pendukung (Opsional, Ukuran Penuh Tanpa Potong)"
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
                            <label className={labelCls}>Status</label>
                            <select
                              value={announcementForm.status}
                              onChange={(e) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  status: e.target.value as PublishStatus,
                                })
                              }
                              className={inputCls}
                            >
                              <option value="published">Diterbitkan</option>
                              <option value="draft">Draf</option>
                            </select>
                          </div>
                          <div>
                            <label className={labelCls}>Tanggal Berakhir (Opsional)</label>
                            <input
                              type="date"
                              value={announcementForm.expiresAt}
                              onChange={(e) =>
                                setAnnouncementForm({
                                  ...announcementForm,
                                  expiresAt: e.target.value,
                                })
                              }
                              className={inputCls}
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800">
                          <button
                            type="button"
                            onClick={() => setAnnouncementForm(null)}
                            className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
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
                              <p className="font-semibold text-[#182338] dark:text-white">{ann.title}</p>
                              <p className="text-xs text-[#687386] dark:text-slate-400">
                                Prioritas: {ann.priority}
                              </p>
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
                                className="px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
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
                                className="px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400"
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

                {activeTab === 'categories' && (() => {
                  const filteredAdminCategories = mergedCategoriesCatalog.filter((cat) => {
                    const q = categorySearch.trim().toLowerCase();
                    if (!q) return true;
                    return (
                      cat.name.toLowerCase().includes(q) ||
                      cat.slug.toLowerCase().includes(q) ||
                      (cat.subcategories || []).some((s) => s.toLowerCase().includes(q))
                    );
                  });

                  const resetCategoryInput = () =>
                    setCategoryInput({
                      id: '',
                      name: '',
                      slug: '',
                      iconName: 'Briefcase',
                      subcategoriesText: '',
                      order: mergedCategoriesCatalog.length + 1,
                      isActive: true,
                    });

                  return (
                    <div className="space-y-6">
                      <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-4">
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <h2 className="text-base font-bold text-[#082B65] dark:text-white">
                            {categoryInput.id
                              ? `Edit Kategori: ${categoryInput.name}`
                              : 'Tambah Kategori & Subkategori Pekerjaan'}
                          </h2>
                          {categories.length < 40 && (
                            <button
                              type="button"
                              disabled={savingAction}
                              onClick={async () => {
                                setSavingAction(true);
                                try {
                                  const added = await adminSyncDefaultCategories({
                                    adminUid,
                                    adminEmail,
                                  });
                                  showToast(
                                    added > 0
                                      ? `${added} kategori standar Indonesia berhasil disinkronkan ke database.`
                                      : 'Seluruh 40 kategori standar sudah tersimpan di database.'
                                  );
                                  await loadAllAdminData();
                                } finally {
                                  setSavingAction(false);
                                }
                              }}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#082B65] text-xs font-semibold text-[#082B65] dark:border-blue-400 dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Sinkronkan 40 Kategori Standar</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                          <div className="lg:col-span-2">
                            <label className={labelCls}>Nama Kategori Pekerjaan *</label>
                            <input
                              type="text"
                              value={categoryInput.name}
                              onChange={(e) =>
                                setCategoryInput({ ...categoryInput, name: e.target.value })
                              }
                              placeholder="Contoh: IT & Software Development"
                              className={inputCls}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Slug URL SEO (Opsional)</label>
                            <input
                              type="text"
                              value={categoryInput.slug}
                              onChange={(e) =>
                                setCategoryInput({ ...categoryInput, slug: e.target.value })
                              }
                              placeholder="Otomatis dari nama"
                              className={`${inputCls} font-mono`}
                            />
                          </div>
                          <div>
                            <label className={labelCls}>Urutan</label>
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
                              className={`${inputCls} tabular-nums`}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end">
                          <div>
                            <label className={labelCls}>Ikon Kategori</label>
                            <div className="flex items-center gap-2">
                              <span className="w-9 h-9 rounded-lg border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0">
                                <CategoryIcon iconName={categoryInput.iconName} className="w-4 h-4" />
                              </span>
                              <select
                                value={categoryInput.iconName}
                                onChange={(e) =>
                                  setCategoryInput({
                                    ...categoryInput,
                                    iconName: e.target.value,
                                  })
                                }
                                className={inputCls}
                              >
                                {CATEGORY_ICON_OPTIONS.map((opt) => (
                                  <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="lg:col-span-2">
                            <label className={labelCls}>
                              Subkategori (pisahkan dengan koma)
                            </label>
                            <input
                              type="text"
                              value={categoryInput.subcategoriesText}
                              onChange={(e) =>
                                setCategoryInput({
                                  ...categoryInput,
                                  subcategoriesText: e.target.value,
                                })
                              }
                              placeholder="Contoh: Frontend Developer, Backend Developer, UI/UX Designer"
                              className={inputCls}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={categoryInput.isActive}
                                onChange={(e) =>
                                  setCategoryInput({
                                    ...categoryInput,
                                    isActive: e.target.checked,
                                  })
                                }
                                className="w-4 h-4 accent-[#082B65]"
                              />
                              <span>Aktif</span>
                            </label>

                            <div className="flex items-center gap-2">
                              {categoryInput.id && (
                                <button
                                  type="button"
                                  onClick={resetCategoryInput}
                                  className="px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300"
                                >
                                  Batal
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={savingAction}
                                onClick={async () => {
                                  if (!categoryInput.name.trim()) return;
                                  setSavingAction(true);
                                  try {
                                    const subcategories = categoryInput.subcategoriesText
                                      .split(',')
                                      .map((s) => s.trim())
                                      .filter(Boolean);
                                    await adminSaveCategory({
                                      adminUid,
                                      adminEmail,
                                      category: {
                                        id: categoryInput.id || undefined,
                                        name: categoryInput.name,
                                        slug: categoryInput.slug || undefined,
                                        iconName: categoryInput.iconName,
                                        subcategories,
                                        isActive: categoryInput.isActive,
                                        order: categoryInput.order,
                                      },
                                    });
                                    resetCategoryInput();
                                    showToast('Kategori & subkategori pekerjaan disimpan.');
                                    await loadAllAdminData();
                                  } finally {
                                    setSavingAction(false);
                                  }
                                }}
                                className="px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold whitespace-nowrap"
                              >
                                {categoryInput.id ? 'Perbarui' : 'Tambah Kategori'}
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between flex-wrap gap-3">
                        <div className="relative w-full sm:w-80">
                          <Search className="w-4 h-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                          <input
                            type="text"
                            value={categorySearch}
                            onChange={(e) => setCategorySearch(e.target.value)}
                            placeholder="Cari kategori atau subkategori..."
                            className={`${inputCls} pl-9`}
                          />
                        </div>
                        <p className="text-xs text-[#687386] dark:text-slate-400 tabular-nums">
                          Menampilkan {filteredAdminCategories.length} dari{' '}
                          {mergedCategoriesCatalog.length} kategori
                        </p>
                      </div>

                      <DataTable
                        keyExtractor={(row) => row.id}
                        emptyText="Tidak ada kategori yang cocok."
                        rows={filteredAdminCategories}
                        columns={[
                          {
                            key: 'name',
                            header: 'Kategori & Slug',
                            render: (cat) => (
                              <div className="flex items-start gap-2.5">
                                <CategoryIcon
                                  iconName={cat.iconName}
                                  className="w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0"
                                />
                                <div>
                                  <p className="font-semibold text-[#182338] dark:text-white">
                                    {cat.name}
                                  </p>
                                  <p className="text-xs font-mono text-[#687386] dark:text-slate-400">
                                    /kategori/{cat.slug} · #{cat.order}
                                  </p>
                                </div>
                              </div>
                            ),
                          },
                          {
                            key: 'subcategories',
                            header: 'Subkategori',
                            render: (cat) => (
                              <p className="text-xs text-[#687386] dark:text-slate-300 max-w-xs line-clamp-2">
                                {(cat.subcategories || []).length > 0
                                  ? (cat.subcategories || []).join(', ')
                                  : 'Belum ada subkategori'}
                              </p>
                            ),
                          },
                          {
                            key: 'jobCount',
                            header: 'Lowongan Aktif',
                            render: (cat) => {
                              const count = jobs.filter(
                                (j) =>
                                  j.status === 'approved' &&
                                  normalizeCategoryKey(j.category) ===
                                    normalizeCategoryKey(cat.name)
                              ).length;
                              return (
                                <span className="text-xs font-semibold tabular-nums text-[#082B65] dark:text-blue-300">
                                  {count} lowongan
                                </span>
                              );
                            },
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
                            render: (cat) => {
                              const isPersistedInDb = categories.some((c) => c.id === cat.id);
                              return (
                                <div className="inline-flex items-center gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setCategoryInput({
                                        id: cat.id,
                                        name: cat.name,
                                        slug: cat.slug,
                                        iconName: cat.iconName || 'Briefcase',
                                        subcategoriesText: (cat.subcategories || []).join(', '),
                                        order: cat.order,
                                        isActive: cat.isActive,
                                      })
                                    }
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300"
                                  >
                                    <Edit3 className="w-3.5 h-3.5" />
                                    Edit
                                  </button>
                                  {isPersistedInDb && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setConfirmDelete({
                                          title: 'Hapus Kategori',
                                          description: `Hapus kategori "${cat.name}" dari database?`,
                                          onConfirm: async () => {
                                            await adminDeleteCategory(adminUid, adminEmail, cat);
                                            setConfirmDelete(null);
                                            showToast('Kategori dihapus.');
                                            await loadAllAdminData();
                                          },
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                      Hapus
                                    </button>
                                  )}
                                </div>
                              );
                            },
                          },
                        ]}
                      />
                    </div>
                  );
                })()}

                {activeTab === 'notifications' && (
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl">
                    <h2 className="text-lg font-bold text-[#082B65] dark:text-white">
                      Kirim Notifikasi ke Pengguna
                    </h2>
                    <div>
                      <label className={labelCls}>Pilih Akun Penerima *</label>
                      <select
                        value={notifForm.recipientUid}
                        onChange={(e) =>
                          setNotifForm({ ...notifForm, recipientUid: e.target.value })
                        }
                        className={inputCls}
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
                      <label className={labelCls}>Judul Notifikasi *</label>
                      <input
                        type="text"
                        value={notifForm.title}
                        onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
                        className={inputCls}
                      />
                    </div>
                    <div>
                      <label className={labelCls}>Isi Pesan *</label>
                      <textarea
                        rows={3}
                        value={notifForm.message}
                        onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
                        className={inputCls}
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
                          <span className="font-mono text-xs font-bold text-[#082B65] dark:text-blue-400">
                            {l.action}
                          </span>
                        ),
                      },
                      {
                        key: 'details',
                        header: 'Rincian',
                        render: (l) => (
                          <span className="text-xs text-[#182338] dark:text-slate-200">{l.details}</span>
                        ),
                      },
                      {
                        key: 'date',
                        header: 'Waktu',
                        align: 'right',
                        render: (l) => (
                          <span className="text-xs text-[#687386] dark:text-slate-400">
                            {formatIndonesianDate(l.createdAt)}
                          </span>
                        ),
                      },
                    ]}
                  />
                )}

                {activeTab === 'settings' && (
                  <div className="border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl">
                    <h2 className="text-lg font-bold text-[#082B65] dark:text-white">
                      Pengaturan Situs Global
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Nama Situs</label>
                        <input
                          type="text"
                          value={settings.siteName}
                          onChange={(e) => setSettings({ ...settings, siteName: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Slogan</label>
                        <input
                          type="text"
                          value={settings.slogan}
                          onChange={(e) => setSettings({ ...settings, slogan: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>Email Resmi</label>
                        <input
                          type="email"
                          value={settings.contactEmail}
                          onChange={(e) =>
                            setSettings({ ...settings, contactEmail: e.target.value })
                          }
                          className={inputCls}
                        />
                      </div>
                      <div>
                        <label className={labelCls}>WhatsApp Resmi</label>
                        <input
                          type="text"
                          value={settings.contactWhatsapp}
                          onChange={(e) =>
                            setSettings({ ...settings, contactWhatsapp: e.target.value })
                          }
                          className={`${inputCls} tabular-nums`}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className={labelCls}>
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
                          className={inputCls}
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

                {(activeTab === 'carishop_products' ||
                  activeTab === 'carishop_add' ||
                  activeTab === 'carishop_categories') && (
                  <CariShopAdminPanel
                    view={
                      activeTab === 'carishop_add'
                        ? 'form'
                        : activeTab === 'carishop_categories'
                          ? 'categories'
                          : 'products'
                    }
                    onChangeView={(nextView: CariShopAdminView) => {
                      if (nextView === 'form') setActiveTab('carishop_add');
                      else if (nextView === 'categories') setActiveTab('carishop_categories');
                      else setActiveTab('carishop_products');
                    }}
                    adminUid={adminUid}
                    adminEmail={adminEmail}
                    onToast={showToast}
                  />
                )}

                {activeTab === 'priority' && <PriorityAdminPanel onToast={showToast} />}

                {activeTab === 'cariai' && (
                  <CariAiAdminPanel
                    adminUid={adminUid}
                    adminEmail={adminEmail}
                    onToast={showToast}
                  />
                )}

                {activeTab === 'database' && (
                  <DatabaseMonitoringPanel onToast={showToast} />
                )}
              </>
            )}
          </main>
        </div>
      </section>

      {reasonModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/70"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#082B65] dark:text-white">
              Masukkan Alasan / Catatan
            </h3>
            <textarea
              rows={3}
              value={reasonModal.reason}
              onChange={(e) => setReasonModal({ ...reasonModal, reason: e.target.value })}
              placeholder="Tuliskan alasan yang jelas untuk penerbit lowongan..."
              className={inputCls}
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReasonModal(null)}
                className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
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
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/70"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#082B65] dark:text-white">
              Tindak Lanjut Laporan ({reportModal.report.companyId})
            </h3>
            <div>
              <label className={labelCls}>Status Laporan</label>
              <select
                value={reportModal.status}
                onChange={(e) =>
                  setReportModal({
                    ...reportModal,
                    status: e.target.value as ReportStatus,
                  })
                }
                className={inputCls}
              >
                <option value="baru">Baru</option>
                <option value="sedang_diperiksa">Sedang Diperiksa</option>
                <option value="ditindaklanjuti">Ditindaklanjuti</option>
                <option value="selesai">Selesai</option>
                <option value="ditolak">Ditolak</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Catatan Admin</label>
              <textarea
                rows={3}
                value={reportModal.adminNote}
                onChange={(e) =>
                  setReportModal({ ...reportModal, adminNote: e.target.value })
                }
                className={inputCls}
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setReportModal(null)}
                className="px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold"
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

      {seekerModal && (
        <JobSeekerDetailModal
          user={seekerModal.user}
          profile={seekerModal.profile}
          jobs={jobs}
          initialTab={seekerModal.initialTab}
          onClose={() => setSeekerModal(null)}
          onSendRecommendation={async ({ recipientUid, title, message, type, link }) => {
            await adminBroadcastNotification({
              adminUid,
              adminEmail,
              recipientUid,
              title,
              message,
              type,
              link,
            });
            showToast('Notifikasi rekomendasi lowongan berhasil dikirim ke pelamar.');
            await loadAllAdminData();
          }}
        />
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
