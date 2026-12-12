export type UserRole = 'job_seeker' | 'employer' | 'admin';

export type UserStatus = 'active' | 'blocked';

export type GenderOption = 'Laki-laki' | 'Perempuan';

export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'revoked';

export type JobType = 'Full Time' | 'Part Time' | 'Freelance' | 'Kontrak' | 'Magang';

export type WorkSystem = 'WFO' | 'WFH' | 'Hybrid';

export type ApplyMethod = 'whatsapp' | 'email' | 'link';

export type JobStatus =
  | 'draft'
  | 'pending'
  | 'approved'
  | 'rejected'
  | 'suspended'
  | 'closed'
  | 'expired';

export type ReportCategory =
  | 'Lowongan palsu'
  | 'Penipuan biaya administrasi'
  | 'Perusahaan tidak jelas'
  | 'Meminta uang kepada pelamar'
  | 'Informasi pekerjaan tidak sesuai'
  | 'Penyalahgunaan data pribadi'
  | 'Lainnya';

export type ReportStatus =
  | 'baru'
  | 'sedang_diperiksa'
  | 'ditindaklanjuti'
  | 'selesai'
  | 'ditolak';

export type NotificationType = 'info' | 'success' | 'warning' | 'alert';

export type PublishStatus = 'draft' | 'published';

export type AnnouncementPriority = 'normal' | 'tinggi' | 'mendesak';

export interface UserAccount {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  status: UserStatus;
  profileCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JobSeekerProfile {
  uid: string;
  fullName: string;
  birthPlace: string;
  birthDate: string;
  gender: GenderOption;
  education: string;
  address: string;
  whatsapp: string;
  photoUrl: string;
  photoPublicId?: string;
  workExperience?: string;
  internshipExperience?: string;
  skills?: string[];
  bio?: string;
  cvUrl?: string;
  cvPublicId?: string;
  cvFileName?: string;
  cvResourceType?: string;
  cvFormat?: string;
  completeness: number;
  createdAt: string;
  updatedAt: string;
}

export interface EmployerProfile {
  uid: string;
  companyId: string;
  companyName: string;
  slug: string;
  address: string;
  province: string;
  city: string;
  district: string;
  phone: string;
  whatsapp: string;
  website?: string;
  instagram?: string;
  tiktok?: string;
  facebook?: string;
  twitter?: string;
  logoUrl: string;
  logoPublicId?: string;
  description: string;
  verificationStatus: VerificationStatus;
  verificationReason?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface JobPosting {
  id: string;
  slug: string;
  employerUid: string;
  companyId: string;
  companyName: string;
  companySlug: string;
  companyLogoUrl?: string;
  companyVerified: boolean;
  title: string;
  position: string;
  category: string;
  subcategory?: string;
  description: string;
  requirements: string;
  salaryMin?: number;
  salaryMax?: number;
  hideSalary: boolean;
  workAddress: string;
  province: string;
  city: string;
  district: string;
  minEducation: string;
  minAge: number;
  maxAge: number;
  experience?: string;
  headcount?: number;
  jobType: JobType;
  workSystem: WorkSystem;
  applyMethod?: ApplyMethod;
  whatsappNumber?: string;
  applyEmail?: string;
  applyUrl?: string;
  deadline: string;
  status: JobStatus;
  rejectionReason?: string;
  viewsCount: number;
  savedCount: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface SavedJob {
  id: string;
  uid: string;
  jobId: string;
  jobSlug: string;
  jobTitle: string;
  companyName: string;
  companyLogoUrl?: string;
  city: string;
  province: string;
  jobType: string;
  workSystem: string;
  createdAt: string;
}

export interface JobView {
  id: string;
  uid: string;
  jobId: string;
  jobSlug: string;
  jobTitle: string;
  companyName: string;
  city: string;
  province: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReportItem {
  id: string;
  companyId: string;
  jobId?: string;
  reporterUid?: string;
  reporterName: string;
  reporterEmail: string;
  category: ReportCategory;
  description: string;
  evidenceUrl?: string;
  status: ReportStatus;
  adminNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationItem {
  id: string;
  recipientUid: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
  isRead: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleItem {
  id: string;
  title: string;
  slug: string;
  thumbnailUrl?: string;
  summary: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  author: string;
  status: PublishStatus;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementItem {
  id: string;
  title: string;
  slug: string;
  content: string;
  imageUrl?: string;
  priority: AnnouncementPriority;
  status: PublishStatus;
  publishedAt?: string;
  expiresAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  iconName: string;
  subcategories?: string[];
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface NewsCategoryItem {
  id: string;
  name: string;
  slug: string;
  isActive: boolean;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface NewsItem {
  id: string;
  title: string;
  slug: string;
  categoryId: string;
  categoryName: string;
  imageUrl?: string;
  summary: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  author: string;
  status: PublishStatus;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type AdType = 'poster' | 'text' | 'video';

export type AdDeliveryMode =
  | 'inline_top'
  | 'inline_bottom'
  | 'popup_before_nav'
  | 'scroll_display'
  | 'under_header';

export type AdPlacementPage =
  | 'all'
  | 'home'
  | 'jobs'
  | 'job_detail'
  | 'companies'
  | 'carikabar'
  | 'articles'
  | 'announcements';

export interface AdItem {
  id: string;
  title: string;
  adType: AdType;
  imageUrl?: string;
  videoUrl?: string;
  headline?: string;
  bodyText?: string;
  ctaLabel?: string;
  targetUrl?: string;
  backgroundColor?: string;
  placementPages: AdPlacementPage[];
  deliveryMode: AdDeliveryMode;
  priority: number;
  isActive: boolean;
  startAt?: string;
  endAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AdminLogItem {
  id: string;
  adminUid: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface SiteSettings {
  siteName: string;
  slogan: string;
  contactEmail: string;
  contactWhatsapp: string;
  location: string;
  announcementBanner?: string;
  maintenanceMode: boolean;
  googleSearchConsoleVerification?: string;
  updatedAt: string;
}

export interface JobFilterParams {
  query?: string;
  province?: string;
  city?: string;
  education?: string;
  minSalary?: number;
  jobType?: JobType | '';
  workSystem?: WorkSystem | '';
  category?: string;
  subcategory?: string;
  publishedWithinDays?: number;
}

export interface CarishopCategory {
  id: string;
  name: string;
  slug: string;
  sortOrder: number;
  createdAt: string;
  updatedAt?: string;
}

export interface CarishopProduct {
  id: string;
  name: string;
  slug: string;
  affiliateUrl: string;
  imageUrl?: string;
  description?: string;
  price?: number;
  originalPrice?: number;
  categoryId: string;
  categoryName?: string;
  label?: string;
  isFeatured: boolean;
  isPublished: boolean;
  clickCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CarishopClick {
  id: string;
  productId: string;
  createdAt: string;
}

export type PriorityEligibilityCode =
  | 'OK'
  | 'UNAUTHENTICATED'
  | 'ACCOUNT_BLOCKED'
  | 'NOT_JOB_SEEKER'
  | 'PROFILE_INCOMPLETE';

export interface PriorityMissingField {
  key: string;
  label: string;
}

export interface PriorityEligibilityResult {
  eligible: boolean;
  code: PriorityEligibilityCode;
  reason: string;
  missingFields: PriorityMissingField[];
  role?: string;
}

export interface PrioritySubscription {
  uid: string;
  userEmail: string;
  fullName: string;
  whatsapp: string;
  packageName: string;
  status: 'active' | 'expired';
  startDate: string;
  endDate: string;
  durationDays: number;
  invoiceId: string;
  baseAmount: number;
  totalAmount: number;
  activatedAt: string;
  updatedAt: string;
}

export type PriorityTransactionStatus =
  | 'WP'
  | 'PAID'
  | 'CANCELLED'
  | 'EXP'
  | 'SIMULATED_PAID';

export interface PriorityTransaction {
  invoiceId: string;
  uid: string;
  userEmail?: string;
  userName?: string;
  whatsapp?: string;
  packageName: string;
  durationDays: number;
  baseAmount: number;
  totalAmount: number;
  uniqueCode: number;
  fee: number;
  feeMode: string;
  netAmount: number;
  creditedAmount: number;
  qrisImage: string;
  qrisString: string;
  sandbox: boolean;
  qrisMode: 'real' | 'sandbox';
  sandboxPayUrl?: string | null;
  status: PriorityTransactionStatus;
  forcepayStatus: string;
  statusLabel: string;
  expiredAt: string;
  paidAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PriorityStatusResponse {
  packageName: string;
  price: number;
  durationDays: number;
  gatewayConfigured: boolean;
  isActivePremium: boolean;
  subscription: PrioritySubscription | null;
  eligibility: PriorityEligibilityResult;
  activeInvoice: PriorityTransaction | null;
  recentTransactions: PriorityTransaction[];
}

export interface AiSettingsConfig {
  aiName: string;
  identity: string;
  systemInstructions: string;
  languageStyle: string;
  responseRules: string;
  aboutCariKerjaan: string;
  faq: string;
  additionalKnowledge: string;
  modelName: string;
  updatedAt: string;
}

export interface CariAiJobCard {
  id: string;
  slug: string;
  title: string;
  position: string;
  companyName: string;
  companyVerified: boolean;
  city: string;
  district?: string;
  province: string;
  minEducation: string;
  jobType: string;
  workSystem: string;
  deadline?: string;
  salaryMin?: number;
  salaryMax?: number;
  hideSalary: boolean;
  isActive: boolean;
  url: string;
}

export interface CariAiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  jobs?: CariAiJobCard[];
  createdAt: string;
  error?: boolean;
}

export interface CariAiChatResponse {
  ok: boolean;
  reply: string;
  jobs: CariAiJobCard[];
  searchExecuted: boolean;
  dbError: boolean;
  aiName: string;
  error?: string;
}



