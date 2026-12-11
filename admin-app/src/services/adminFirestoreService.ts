import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { DEFAULT_JOB_CATEGORIES, SITE_CONFIG } from '../config/site';
import { generateSlug, isValidCkwiId, sanitizeRichHtml } from '../utils/format';
import type {
  AdDeliveryMode,
  AdItem,
  AdPlacementPage,
  AdType,
  AdminLogItem,
  AnnouncementItem,
  AnnouncementPriority,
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
  UserStatus,
  VerificationStatus,
  WorkSystem,
} from '../types/models';

function toIsoString(val: unknown): string {
  if (!val) return '';
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === 'string') return val;
  if (typeof val === 'object' && val !== null && 'seconds' in val) {
    const seconds = Number((val as { seconds: number }).seconds || 0);
    return new Date(seconds * 1000).toISOString();
  }
  return '';
}

function mapEmployer(raw: Record<string, unknown>, id: string): EmployerProfile {
  return {
    uid: String(raw.uid || id),
    companyId: String(raw.companyId || ''),
    companyName: String(raw.companyName || ''),
    slug: String(raw.slug || ''),
    address: String(raw.address || ''),
    province: String(raw.province || ''),
    city: String(raw.city || ''),
    district: String(raw.district || ''),
    phone: String(raw.phone || ''),
    whatsapp: String(raw.whatsapp || ''),
    website: raw.website ? String(raw.website) : undefined,
    instagram: raw.instagram ? String(raw.instagram) : undefined,
    tiktok: raw.tiktok ? String(raw.tiktok) : undefined,
    facebook: raw.facebook ? String(raw.facebook) : undefined,
    twitter: raw.twitter ? String(raw.twitter) : undefined,
    logoUrl: String(raw.logoUrl || ''),
    logoPublicId: raw.logoPublicId ? String(raw.logoPublicId) : undefined,
    description: String(raw.description || ''),
    verificationStatus: (raw.verificationStatus as VerificationStatus) || 'pending',
    verificationReason: raw.verificationReason ? String(raw.verificationReason) : undefined,
    isActive: raw.isActive !== false,
    createdAt: toIsoString(raw.createdAt),
    updatedAt: toIsoString(raw.updatedAt),
  };
}

function mapJob(raw: Record<string, unknown>, id: string): JobPosting {
  return {
    id,
    slug: String(raw.slug || id),
    employerUid: String(raw.employerUid || ''),
    companyId: String(raw.companyId || ''),
    companyName: String(raw.companyName || ''),
    companySlug: String(raw.companySlug || ''),
    companyLogoUrl: raw.companyLogoUrl ? String(raw.companyLogoUrl) : undefined,
    companyVerified: Boolean(raw.companyVerified),
    title: String(raw.title || ''),
    position: String(raw.position || ''),
    category: String(raw.category || ''),
    subcategory: raw.subcategory ? String(raw.subcategory) : undefined,
    description: String(raw.description || ''),
    requirements: String(raw.requirements || ''),
    salaryMin: typeof raw.salaryMin === 'number' ? raw.salaryMin : undefined,
    salaryMax: typeof raw.salaryMax === 'number' ? raw.salaryMax : undefined,
    hideSalary: Boolean(raw.hideSalary),
    workAddress: String(raw.workAddress || ''),
    province: String(raw.province || ''),
    city: String(raw.city || ''),
    district: String(raw.district || ''),
    minEducation: String(raw.minEducation || ''),
    minAge: Number(raw.minAge || 18),
    maxAge: Number(raw.maxAge || 45),
    experience: raw.experience ? String(raw.experience) : undefined,
    headcount: typeof raw.headcount === 'number' ? raw.headcount : undefined,
    jobType: (raw.jobType as JobType) || 'Full Time',
    workSystem: (raw.workSystem as WorkSystem) || 'WFO',
    whatsappNumber: String(raw.whatsappNumber || ''),
    deadline: String(raw.deadline || ''),
    status: (raw.status as JobStatus) || 'pending',
    rejectionReason: raw.rejectionReason ? String(raw.rejectionReason) : undefined,
    viewsCount: Number(raw.viewsCount || 0),
    savedCount: Number(raw.savedCount || 0),
    publishedAt: toIsoString(raw.publishedAt) || undefined,
    createdAt: toIsoString(raw.createdAt),
    updatedAt: toIsoString(raw.updatedAt),
  };
}

function mapCategory(raw: Record<string, unknown>, id: string): CategoryItem {
  return {
    id,
    name: String(raw.name || ''),
    slug: String(raw.slug || id),
    iconName: String(raw.iconName || 'Briefcase'),
    subcategories: Array.isArray(raw.subcategories)
      ? raw.subcategories.map((item) => String(item).trim()).filter(Boolean)
      : [],
    isActive: raw.isActive !== false,
    order: Number(raw.order || 0),
    createdAt: toIsoString(raw.createdAt),
    updatedAt: toIsoString(raw.updatedAt),
  };
}

export interface AdminWorkspaceDataset {
  users: UserAccount[];
  employers: EmployerProfile[];
  jobs: JobPosting[];
  reports: ReportItem[];
  articles: ArticleItem[];
  announcements: AnnouncementItem[];
  categories: CategoryItem[];
  newsCategories: NewsCategoryItem[];
  newsList: NewsItem[];
  ads: AdItem[];
  logs: AdminLogItem[];
  settings: SiteSettings;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const path = 'siteSettings/general';
  try {
    const snap = await getDoc(doc(db, 'siteSettings', 'general'));
    if (!snap.exists()) {
      return {
        siteName: SITE_CONFIG.name,
        slogan: SITE_CONFIG.slogan,
        contactEmail: SITE_CONFIG.email,
        contactWhatsapp: SITE_CONFIG.whatsappLocal,
        location: SITE_CONFIG.location,
        announcementBanner: '',
        maintenanceMode: false,
        googleSearchConsoleVerification: '',
        updatedAt: '',
      };
    }
    const raw = snap.data();
    return {
      siteName: String(raw.siteName || SITE_CONFIG.name),
      slogan: String(raw.slogan || SITE_CONFIG.slogan),
      contactEmail: String(raw.contactEmail || SITE_CONFIG.email),
      contactWhatsapp: String(raw.contactWhatsapp || SITE_CONFIG.whatsappLocal),
      location: String(raw.location || SITE_CONFIG.location),
      announcementBanner: raw.announcementBanner ? String(raw.announcementBanner) : '',
      maintenanceMode: Boolean(raw.maintenanceMode),
      googleSearchConsoleVerification: raw.googleSearchConsoleVerification
        ? String(raw.googleSearchConsoleVerification)
        : '',
      updatedAt: toIsoString(raw.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function fetchAllAdminWorkspaceData(): Promise<AdminWorkspaceDataset> {
  try {
    const [
      usersSnap,
      employersSnap,
      jobsSnap,
      reportsSnap,
      articlesSnap,
      announcementsSnap,
      categoriesSnap,
      newsCategoriesSnap,
      newsSnap,
      adsSnap,
      logsSnap,
      settings,
    ] = await Promise.all([
      getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(db, 'employers'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(db, 'jobs'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(db, 'articles'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(db, 'announcements'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(db, 'categories'), orderBy('order', 'asc'))),
      getDocs(query(collection(db, 'newsCategories'), orderBy('order', 'asc'))),
      getDocs(query(collection(db, 'news'), orderBy('createdAt', 'desc'))),
      getDocs(query(collection(db, 'ads'), orderBy('priority', 'asc'))),
      getDocs(query(collection(db, 'adminLogs'), orderBy('createdAt', 'desc'), limit(200))),
      getSiteSettings(),
    ]);

    const users: UserAccount[] = usersSnap.docs.map((d) => {
      const raw = d.data();
      return {
        uid: String(raw.uid || d.id),
        email: String(raw.email || ''),
        displayName: String(raw.displayName || ''),
        photoURL: raw.photoURL ? String(raw.photoURL) : undefined,
        role: (raw.role as UserAccount['role']) || 'job_seeker',
        status: (raw.status as UserStatus) || 'active',
        profileCompleted: Boolean(raw.profileCompleted),
        createdAt: toIsoString(raw.createdAt),
        updatedAt: toIsoString(raw.updatedAt),
      };
    });

    const employers = employersSnap.docs.map((d) => mapEmployer(d.data(), d.id));
    const jobs = jobsSnap.docs.map((d) => mapJob(d.data(), d.id));

    const reports: ReportItem[] = reportsSnap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        companyId: String(raw.companyId || ''),
        jobId: raw.jobId ? String(raw.jobId) : undefined,
        reporterUid: raw.reporterUid ? String(raw.reporterUid) : undefined,
        reporterName: String(raw.reporterName || ''),
        reporterEmail: String(raw.reporterEmail || ''),
        category: (raw.category as ReportItem['category']) || 'Lainnya',
        description: String(raw.description || ''),
        evidenceUrl: raw.evidenceUrl ? String(raw.evidenceUrl) : undefined,
        status: (raw.status as ReportStatus) || 'baru',
        adminNote: raw.adminNote ? String(raw.adminNote) : undefined,
        createdAt: toIsoString(raw.createdAt),
        updatedAt: toIsoString(raw.updatedAt),
      };
    });

    const articles: ArticleItem[] = articlesSnap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        title: String(raw.title || ''),
        slug: String(raw.slug || d.id),
        thumbnailUrl: raw.thumbnailUrl ? String(raw.thumbnailUrl) : undefined,
        summary: String(raw.summary || ''),
        content: String(raw.content || ''),
        metaTitle: raw.metaTitle ? String(raw.metaTitle) : undefined,
        metaDescription: raw.metaDescription ? String(raw.metaDescription) : undefined,
        keywords: raw.keywords ? String(raw.keywords) : undefined,
        author: String(raw.author || SITE_CONFIG.creator),
        status: (raw.status as PublishStatus) || 'published',
        publishedAt: toIsoString(raw.publishedAt) || undefined,
        createdAt: toIsoString(raw.createdAt),
        updatedAt: toIsoString(raw.updatedAt),
      };
    });

    const announcements: AnnouncementItem[] = announcementsSnap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        title: String(raw.title || ''),
        slug: String(raw.slug || d.id),
        content: String(raw.content || ''),
        imageUrl: raw.imageUrl ? String(raw.imageUrl) : undefined,
        priority: (raw.priority as AnnouncementPriority) || 'normal',
        status: (raw.status as PublishStatus) || 'published',
        publishedAt: toIsoString(raw.publishedAt) || undefined,
        expiresAt: raw.expiresAt ? String(raw.expiresAt) : undefined,
        createdAt: toIsoString(raw.createdAt),
        updatedAt: toIsoString(raw.updatedAt),
      };
    });

    const categories = categoriesSnap.docs.map((d) => mapCategory(d.data(), d.id));

    const newsCategories: NewsCategoryItem[] = newsCategoriesSnap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        name: String(raw.name || ''),
        slug: String(raw.slug || d.id),
        isActive: raw.isActive !== false,
        order: Number(raw.order || 0),
        createdAt: toIsoString(raw.createdAt),
        updatedAt: toIsoString(raw.updatedAt),
      };
    });

    const newsList: NewsItem[] = newsSnap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        title: String(raw.title || ''),
        slug: String(raw.slug || d.id),
        categoryId: String(raw.categoryId || ''),
        categoryName: String(raw.categoryName || ''),
        imageUrl: raw.imageUrl ? String(raw.imageUrl) : undefined,
        summary: String(raw.summary || ''),
        content: String(raw.content || ''),
        metaTitle: raw.metaTitle ? String(raw.metaTitle) : undefined,
        metaDescription: raw.metaDescription ? String(raw.metaDescription) : undefined,
        keywords: raw.keywords ? String(raw.keywords) : undefined,
        author: String(raw.author || SITE_CONFIG.creator),
        status: (raw.status as PublishStatus) || 'published',
        publishedAt: toIsoString(raw.publishedAt) || undefined,
        createdAt: toIsoString(raw.createdAt),
        updatedAt: toIsoString(raw.updatedAt),
      };
    });

    const ads: AdItem[] = adsSnap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        title: String(raw.title || ''),
        adType: (raw.adType as AdType) || 'poster',
        imageUrl: raw.imageUrl ? String(raw.imageUrl) : undefined,
        videoUrl: raw.videoUrl ? String(raw.videoUrl) : undefined,
        headline: raw.headline ? String(raw.headline) : undefined,
        bodyText: raw.bodyText ? String(raw.bodyText) : undefined,
        ctaLabel: raw.ctaLabel ? String(raw.ctaLabel) : undefined,
        targetUrl: raw.targetUrl ? String(raw.targetUrl) : undefined,
        backgroundColor: raw.backgroundColor ? String(raw.backgroundColor) : '',
        placementPages: Array.isArray(raw.placementPages)
          ? (raw.placementPages as AdPlacementPage[])
          : ['all'],
        deliveryMode: (raw.deliveryMode as AdDeliveryMode) || 'inline_top',
        priority: Number(raw.priority || 1),
        isActive: raw.isActive !== false,
        startAt: raw.startAt ? String(raw.startAt) : '',
        endAt: raw.endAt ? String(raw.endAt) : '',
        createdAt: toIsoString(raw.createdAt),
        updatedAt: toIsoString(raw.updatedAt),
      };
    });

    const logs: AdminLogItem[] = logsSnap.docs.map((d) => {
      const raw = d.data();
      return {
        id: d.id,
        adminUid: String(raw.adminUid || ''),
        adminEmail: String(raw.adminEmail || ''),
        action: String(raw.action || ''),
        targetType: String(raw.targetType || ''),
        targetId: String(raw.targetId || ''),
        details: String(raw.details || ''),
        createdAt: toIsoString(raw.createdAt),
      };
    });

    return {
      users,
      employers,
      jobs,
      reports,
      articles,
      announcements,
      categories,
      newsCategories,
      newsList,
      ads,
      logs,
      settings,
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'admin_workspace');
  }
}

export interface LiveAdminPulse {
  pendingJobsCount: number;
  pendingEmployersCount: number;
  openReportsCount: number;
  recentLogs: AdminLogItem[];
}

export function subscribeLiveAdminPulse(
  onUpdate: (pulse: Partial<LiveAdminPulse>) => void
): () => void {
  const unsubscribers: Unsubscribe[] = [];

  try {
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'jobs'), where('status', '==', 'pending')),
        (snap) => onUpdate({ pendingJobsCount: snap.size }),
        () => {}
      )
    );
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'employers'), where('verificationStatus', '==', 'pending')),
        (snap) => onUpdate({ pendingEmployersCount: snap.size }),
        () => {}
      )
    );
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'reports'), where('status', 'in', ['baru', 'sedang_diperiksa'])),
        (snap) => onUpdate({ openReportsCount: snap.size }),
        () => {}
      )
    );
    unsubscribers.push(
      onSnapshot(
        query(collection(db, 'adminLogs'), orderBy('createdAt', 'desc'), limit(15)),
        (snap) => {
          const recentLogs: AdminLogItem[] = snap.docs.map((d) => {
            const raw = d.data();
            return {
              id: d.id,
              adminUid: String(raw.adminUid || ''),
              adminEmail: String(raw.adminEmail || ''),
              action: String(raw.action || ''),
              targetType: String(raw.targetType || ''),
              targetId: String(raw.targetId || ''),
              details: String(raw.details || ''),
              createdAt: toIsoString(raw.createdAt),
            };
          });
          onUpdate({ recentLogs });
        },
        () => {}
      )
    );
  } catch {
    // Live listener fallback handled gracefully
  }

  return () => {
    unsubscribers.forEach((unsub) => unsub());
  };
}

export async function getJobSeekerProfileByUid(uid: string): Promise<JobSeekerProfile | null> {
  const path = `jobSeekers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'jobSeekers', uid));
    if (!snap.exists()) return null;
    const raw = snap.data();
    return {
      uid: String(raw.uid || uid),
      fullName: String(raw.fullName || ''),
      birthPlace: String(raw.birthPlace || ''),
      birthDate: String(raw.birthDate || ''),
      gender: (raw.gender as JobSeekerProfile['gender']) || 'Laki-laki',
      education: String(raw.education || ''),
      address: String(raw.address || ''),
      whatsapp: String(raw.whatsapp || ''),
      photoUrl: String(raw.photoUrl || ''),
      photoPublicId: raw.photoPublicId ? String(raw.photoPublicId) : undefined,
      workExperience: raw.workExperience ? String(raw.workExperience) : undefined,
      internshipExperience: raw.internshipExperience ? String(raw.internshipExperience) : undefined,
      skills: Array.isArray(raw.skills) ? raw.skills.map(String) : undefined,
      bio: raw.bio ? String(raw.bio) : undefined,
      cvUrl: raw.cvUrl ? String(raw.cvUrl) : undefined,
      cvPublicId: raw.cvPublicId ? String(raw.cvPublicId) : undefined,
      cvFileName: raw.cvFileName ? String(raw.cvFileName) : undefined,
      cvResourceType: raw.cvResourceType ? String(raw.cvResourceType) : undefined,
      cvFormat: raw.cvFormat ? String(raw.cvFormat) : undefined,
      completeness: Number(raw.completeness || 0),
      createdAt: toIsoString(raw.createdAt),
      updatedAt: toIsoString(raw.updatedAt),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, path);
  }
}

export async function writeAdminLog(input: {
  adminUid: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
}): Promise<void> {
  const ref = doc(collection(db, 'adminLogs'));
  try {
    await setDoc(ref, {
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: input.action.slice(0, 100),
      targetType: input.targetType.slice(0, 60),
      targetId: input.targetId.slice(0, 128),
      details: input.details.slice(0, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `adminLogs/${ref.id}`);
  }
}

export async function sendNotificationFromAdmin(input: {
  adminUid: string;
  adminEmail: string;
  recipientUid: string;
  title: string;
  message: string;
  type: NotificationType;
  link?: string;
}): Promise<void> {
  const ref = doc(collection(db, 'notifications'));
  try {
    const payload: Record<string, unknown> = {
      recipientUid: input.recipientUid,
      title: input.title.trim().slice(0, 160),
      message: input.message.trim().slice(0, 1000),
      type: input.type,
      isRead: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    if (input.link?.trim()) {
      payload.link = input.link.trim().slice(0, 300);
    }
    await setDoc(ref, payload);

    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Kirim Notifikasi',
      targetType: 'notification',
      targetId: input.recipientUid,
      details: `${input.title}: ${input.message.slice(0, 140)}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `notifications/${ref.id}`);
  }
}

export async function adminToggleUserStatus(input: {
  adminUid: string;
  adminEmail: string;
  targetUser: UserAccount;
  newStatus: UserStatus;
}): Promise<void> {
  const path = `users/${input.targetUser.uid}`;
  try {
    await updateDoc(doc(db, 'users', input.targetUser.uid), {
      status: input.newStatus,
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: input.newStatus === 'blocked' ? 'Blokir Akun Pengguna' : 'Aktifkan Akun Pengguna',
      targetType: 'user',
      targetId: input.targetUser.uid,
      details: `${input.targetUser.displayName} (${input.targetUser.email}) -> ${input.newStatus}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminToggleEmployerActive(input: {
  adminUid: string;
  adminEmail: string;
  employer: EmployerProfile;
  isActive: boolean;
}): Promise<void> {
  const path = `employers/${input.employer.uid}`;
  try {
    await updateDoc(doc(db, 'employers', input.employer.uid), {
      isActive: input.isActive,
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: input.isActive ? 'Aktifkan Penerbit' : 'Nonaktifkan Penerbit',
      targetType: 'employer',
      targetId: input.employer.uid,
      details: `${input.employer.companyName} (${input.employer.companyId}) -> active=${input.isActive}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminVerifyEmployer(input: {
  adminUid: string;
  adminEmail: string;
  employer: EmployerProfile;
  status: VerificationStatus;
  reason?: string;
}): Promise<void> {
  const path = `employers/${input.employer.uid}`;
  try {
    await updateDoc(doc(db, 'employers', input.employer.uid), {
      verificationStatus: input.status,
      verificationReason: input.reason?.trim() || '',
      updatedAt: serverTimestamp(),
    });

    const jobsSnap = await getDocs(
      query(collection(db, 'jobs'), where('employerUid', '==', input.employer.uid))
    );
    await Promise.all(
      jobsSnap.docs.map((jobDoc) =>
        updateDoc(jobDoc.ref, {
          companyVerified: input.status === 'verified',
          updatedAt: serverTimestamp(),
        })
      )
    );

    const statusLabelMap: Record<VerificationStatus, { title: string; type: NotificationType }> = {
      verified: { title: 'Perusahaan Terverifikasi Resmi', type: 'success' },
      rejected: { title: 'Verifikasi Perusahaan Ditolak', type: 'warning' },
      revoked: { title: 'Status Verifikasi Dicabut', type: 'alert' },
      pending: { title: 'Verifikasi Dalam Tinjauan', type: 'info' },
    };
    const meta = statusLabelMap[input.status];

    await sendNotificationFromAdmin({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      recipientUid: input.employer.uid,
      title: meta.title,
      message: input.reason
        ? `${meta.title} untuk ${input.employer.companyName}. Catatan: ${input.reason}`
        : `${meta.title} untuk perusahaan ${input.employer.companyName} (${input.employer.companyId}).`,
      type: meta.type,
      link: '/dashboard/penerbit',
    });

    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: `Verifikasi Perusahaan -> ${input.status}`,
      targetType: 'employer',
      targetId: input.employer.uid,
      details: `${input.employer.companyName} (${input.employer.companyId}). ${input.reason || ''}`.trim(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminDeleteEmployerAccount(input: {
  adminUid: string;
  adminEmail: string;
  employer: EmployerProfile;
}): Promise<void> {
  try {
    const jobsSnap = await getDocs(
      query(collection(db, 'jobs'), where('employerUid', '==', input.employer.uid))
    );
    await Promise.all(jobsSnap.docs.map((j) => deleteDoc(j.ref)));

    if (input.employer.companyId && isValidCkwiId(input.employer.companyId)) {
      await deleteDoc(doc(db, 'companyIds', input.employer.companyId)).catch(() => {});
    }

    await deleteDoc(doc(db, 'employers', input.employer.uid));
    await deleteDoc(doc(db, 'users', input.employer.uid)).catch(() => {});

    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Hapus Akun Perusahaan',
      targetType: 'employer',
      targetId: input.employer.uid,
      details: `Akun ${input.employer.companyName} (${input.employer.companyId}) dan ${jobsSnap.size} lowongan terkait dihapus permanen.`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `employers/${input.employer.uid}`);
  }
}

export async function adminModerateJob(input: {
  adminUid: string;
  adminEmail: string;
  job: JobPosting;
  status: JobStatus;
  reason?: string;
}): Promise<void> {
  const path = `jobs/${input.job.id}`;
  try {
    const updatePayload: Record<string, unknown> = {
      status: input.status,
      rejectionReason: input.reason?.trim() || '',
      updatedAt: serverTimestamp(),
    };
    if (input.status === 'approved' && !input.job.publishedAt) {
      updatePayload.publishedAt = serverTimestamp();
    }
    await updateDoc(doc(db, 'jobs', input.job.id), updatePayload);

    const statusLabel =
      input.status === 'approved'
        ? 'Lowongan Disetujui & Dipublikasikan'
        : input.status === 'rejected'
          ? 'Lowongan Ditolak'
          : input.status === 'suspended'
            ? 'Lowongan Ditangguhkan'
            : `Status Lowongan: ${input.status}`;

    if (input.job.employerUid && input.job.employerUid !== input.adminUid) {
      await sendNotificationFromAdmin({
        adminUid: input.adminUid,
        adminEmail: input.adminEmail,
        recipientUid: input.job.employerUid,
        title: statusLabel,
        message: input.reason
          ? `"${input.job.title}": ${statusLabel}. Alasan: ${input.reason}`
          : `Lowongan "${input.job.title}" kini berstatus ${input.status}.`,
        type: input.status === 'approved' ? 'success' : 'warning',
        link: input.status === 'approved' ? `/lowongan/${input.job.slug}` : '/dashboard/penerbit',
      });
    }

    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: `Moderasi Lowongan -> ${input.status}`,
      targetType: 'job',
      targetId: input.job.id,
      details: `"${input.job.title}" (${input.job.companyName}). ${input.reason || ''}`.trim(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminDeleteJob(input: {
  adminUid: string;
  adminEmail: string;
  job: JobPosting;
}): Promise<void> {
  const path = `jobs/${input.job.id}`;
  try {
    await deleteDoc(doc(db, 'jobs', input.job.id));
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Hapus Lowongan',
      targetType: 'job',
      targetId: input.job.id,
      details: `Hapus lowongan "${input.job.title}" (${input.job.companyName})`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, path);
  }
}

export interface AdminJobFormPayload {
  id?: string;
  employerUid?: string;
  companyId: string;
  companyName: string;
  companyLogoUrl?: string;
  companyVerified?: boolean;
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
  whatsappNumber: string;
  deadline: string;
  status?: JobStatus;
}

export async function adminDirectSaveJob(input: {
  adminUid: string;
  adminEmail: string;
  payload: AdminJobFormPayload;
}): Promise<string> {
  const { payload } = input;
  const cleanTitle = payload.title.trim();
  const cleanCompany = payload.companyName.trim();
  const cleanCompanyId = isValidCkwiId(payload.companyId)
    ? payload.companyId.trim()
    : 'CKWI-00000001';

  const baseData: Record<string, unknown> = {
    companyId: cleanCompanyId,
    companyName: cleanCompany,
    companySlug: generateSlug(cleanCompany),
    companyVerified: payload.companyVerified ?? true,
    title: cleanTitle,
    position: payload.position.trim(),
    category: payload.category,
    description: payload.description.trim(),
    requirements: payload.requirements.trim(),
    hideSalary: Boolean(payload.hideSalary),
    workAddress: payload.workAddress.trim(),
    province: payload.province,
    city: payload.city.trim(),
    district: payload.district.trim(),
    minEducation: payload.minEducation,
    minAge: Number(payload.minAge) || 18,
    maxAge: Number(payload.maxAge) || 45,
    jobType: payload.jobType,
    workSystem: payload.workSystem,
    whatsappNumber: payload.whatsappNumber.trim(),
    deadline: payload.deadline,
    status: payload.status || 'approved',
    updatedAt: serverTimestamp(),
  };

  if (payload.subcategory?.trim()) baseData.subcategory = payload.subcategory.trim();
  if (payload.companyLogoUrl?.trim()) baseData.companyLogoUrl = payload.companyLogoUrl.trim();
  if (!payload.hideSalary) {
    if (typeof payload.salaryMin === 'number' && payload.salaryMin > 0) {
      baseData.salaryMin = payload.salaryMin;
    }
    if (typeof payload.salaryMax === 'number' && payload.salaryMax > 0) {
      baseData.salaryMax = payload.salaryMax;
    }
  }
  if (payload.experience?.trim()) baseData.experience = payload.experience.trim();
  if (typeof payload.headcount === 'number' && payload.headcount > 0) {
    baseData.headcount = payload.headcount;
  }

  if (payload.id) {
    const path = `jobs/${payload.id}`;
    try {
      await updateDoc(doc(db, 'jobs', payload.id), baseData);
      await writeAdminLog({
        adminUid: input.adminUid,
        adminEmail: input.adminEmail,
        action: 'Edit Lowongan (Admin)',
        targetType: 'job',
        targetId: payload.id,
        details: `Memperbarui "${cleanTitle}" (${cleanCompany})`,
      });
      return payload.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  }

  const ref = doc(collection(db, 'jobs'));
  const uniqueSlug = `${generateSlug(`${cleanTitle}-${cleanCompany}`)}-${ref.id.slice(0, 6).toLowerCase()}`;
  try {
    await setDoc(ref, {
      ...baseData,
      slug: uniqueSlug,
      employerUid: input.adminUid,
      viewsCount: 0,
      savedCount: 0,
      publishedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Terbitkan Lowongan Langsung',
      targetType: 'job',
      targetId: ref.id,
      details: `Lowongan "${cleanTitle}" (${cleanCompany}) langsung diterbitkan oleh admin.`,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `jobs/${ref.id}`);
  }
}

export async function adminUpdateReportStatus(input: {
  adminUid: string;
  adminEmail: string;
  report: ReportItem;
  status: ReportStatus;
  adminNote: string;
}): Promise<void> {
  const path = `reports/${input.report.id}`;
  try {
    await updateDoc(doc(db, 'reports', input.report.id), {
      status: input.status,
      adminNote: input.adminNote.trim(),
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: `Update Status Laporan -> ${input.status}`,
      targetType: 'report',
      targetId: input.report.id,
      details: `ID Perusahaan: ${input.report.companyId}. Catatan: ${input.adminNote}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function adminSaveArticle(input: {
  adminUid: string;
  adminEmail: string;
  id?: string;
  title: string;
  slug?: string;
  thumbnailUrl?: string;
  summary: string;
  content: string;
  metaTitle?: string;
  metaDescription?: string;
  keywords?: string;
  author: string;
  status: PublishStatus;
}): Promise<string> {
  const cleanTitle = input.title.trim();
  const slug = generateSlug(input.slug?.trim() || cleanTitle);
  const safeContent = sanitizeRichHtml(input.content);

  const payload: Record<string, unknown> = {
    title: cleanTitle,
    slug,
    summary: input.summary.trim(),
    content: safeContent,
    author: input.author.trim() || SITE_CONFIG.creator,
    status: input.status,
    updatedAt: serverTimestamp(),
  };
  if (input.thumbnailUrl?.trim()) payload.thumbnailUrl = input.thumbnailUrl.trim();
  if (input.metaTitle?.trim()) payload.metaTitle = input.metaTitle.trim();
  if (input.metaDescription?.trim()) payload.metaDescription = input.metaDescription.trim();
  if (input.keywords?.trim()) payload.keywords = input.keywords.trim();
  if (input.status === 'published') payload.publishedAt = serverTimestamp();

  if (input.id) {
    try {
      await updateDoc(doc(db, 'articles', input.id), payload);
      await writeAdminLog({
        adminUid: input.adminUid,
        adminEmail: input.adminEmail,
        action: 'Perbarui Artikel',
        targetType: 'article',
        targetId: input.id,
        details: `${cleanTitle} (${input.status})`,
      });
      return input.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `articles/${input.id}`);
    }
  }

  const ref = doc(collection(db, 'articles'));
  try {
    await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Buat Artikel Baru',
      targetType: 'article',
      targetId: ref.id,
      details: `${cleanTitle} (${input.status})`,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `articles/${ref.id}`);
  }
}

export async function adminDeleteArticle(
  adminUid: string,
  adminEmail: string,
  article: ArticleItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', article.id));
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'Hapus Artikel',
      targetType: 'article',
      targetId: article.id,
      details: article.title,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `articles/${article.id}`);
  }
}

export async function adminSaveAnnouncement(input: {
  adminUid: string;
  adminEmail: string;
  id?: string;
  title: string;
  slug?: string;
  content: string;
  imageUrl?: string;
  priority: AnnouncementPriority;
  status: PublishStatus;
  expiresAt?: string;
}): Promise<string> {
  const cleanTitle = input.title.trim();
  const slug = generateSlug(input.slug?.trim() || cleanTitle);
  const safeContent = sanitizeRichHtml(input.content);

  const payload: Record<string, unknown> = {
    title: cleanTitle,
    slug,
    content: safeContent,
    priority: input.priority,
    status: input.status,
    updatedAt: serverTimestamp(),
  };
  if (input.imageUrl?.trim()) payload.imageUrl = input.imageUrl.trim();
  if (input.expiresAt?.trim()) payload.expiresAt = input.expiresAt.trim();
  if (input.status === 'published') payload.publishedAt = serverTimestamp();

  if (input.id) {
    try {
      await updateDoc(doc(db, 'announcements', input.id), payload);
      await writeAdminLog({
        adminUid: input.adminUid,
        adminEmail: input.adminEmail,
        action: 'Perbarui Pengumuman',
        targetType: 'announcement',
        targetId: input.id,
        details: `${cleanTitle} (${input.priority})`,
      });
      return input.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `announcements/${input.id}`);
    }
  }

  const ref = doc(collection(db, 'announcements'));
  try {
    await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Buat Pengumuman Baru',
      targetType: 'announcement',
      targetId: ref.id,
      details: `${cleanTitle} (${input.priority})`,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `announcements/${ref.id}`);
  }
}

export async function adminDeleteAnnouncement(
  adminUid: string,
  adminEmail: string,
  announcement: AnnouncementItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'announcements', announcement.id));
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'Hapus Pengumuman',
      targetType: 'announcement',
      targetId: announcement.id,
      details: announcement.title,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `announcements/${announcement.id}`);
  }
}

export async function adminSaveCategory(input: {
  adminUid: string;
  adminEmail: string;
  id?: string;
  name: string;
  slug?: string;
  iconName: string;
  subcategories?: string[];
  isActive: boolean;
  order: number;
}): Promise<string> {
  const cleanName = input.name.trim();
  const slug = generateSlug(input.slug?.trim() || cleanName);
  const cleanSubcategories = Array.from(
    new Set(
      (input.subcategories || [])
        .map((s) => s.trim())
        .filter((s) => s.length >= 2 && s.length <= 80)
    )
  ).slice(0, 30);

  const payload: Record<string, unknown> = {
    name: cleanName,
    slug,
    iconName: input.iconName.trim() || 'Briefcase',
    subcategories: cleanSubcategories,
    isActive: input.isActive,
    order: Number(input.order) || 0,
    updatedAt: serverTimestamp(),
  };

  if (input.id) {
    try {
      await updateDoc(doc(db, 'categories', input.id), payload);
      await writeAdminLog({
        adminUid: input.adminUid,
        adminEmail: input.adminEmail,
        action: 'Perbarui Kategori Pekerjaan',
        targetType: 'category',
        targetId: input.id,
        details: `${cleanName} (${cleanSubcategories.length} subkategori)`,
      });
      return input.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `categories/${input.id}`);
    }
  }

  const ref = doc(collection(db, 'categories'));
  try {
    await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Tambah Kategori Pekerjaan',
      targetType: 'category',
      targetId: ref.id,
      details: `${cleanName} (${cleanSubcategories.length} subkategori)`,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `categories/${ref.id}`);
  }
}

export async function adminDeleteCategory(
  adminUid: string,
  adminEmail: string,
  category: CategoryItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'categories', category.id));
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'Hapus Kategori Pekerjaan',
      targetType: 'category',
      targetId: category.id,
      details: category.name,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `categories/${category.id}`);
  }
}

export async function syncDefaultJobCategoriesToFirestore(
  adminUid: string,
  adminEmail: string
): Promise<{ created: number; updated: number }> {
  let created = 0;
  let updated = 0;
  try {
    const snap = await getDocs(collection(db, 'categories'));
    const existingBySlug = new Map<string, { id: string; subcategories: string[] }>();
    snap.docs.forEach((d) => {
      const data = d.data();
      const slug = String(data.slug || generateSlug(String(data.name || d.id)));
      existingBySlug.set(slug, {
        id: d.id,
        subcategories: Array.isArray(data.subcategories) ? data.subcategories.map(String) : [],
      });
    });

    for (let i = 0; i < DEFAULT_JOB_CATEGORIES.length; i += 1) {
      const seed = DEFAULT_JOB_CATEGORIES[i];
      const existing = existingBySlug.get(seed.slug);
      if (existing) {
        await updateDoc(doc(db, 'categories', existing.id), {
          name: seed.name,
          slug: seed.slug,
          iconName: seed.iconName,
          subcategories:
            existing.subcategories.length > 0 ? existing.subcategories : seed.subcategories,
          order: i + 1,
          updatedAt: serverTimestamp(),
        });
        updated += 1;
      } else {
        await setDoc(doc(db, 'categories', seed.slug), {
          name: seed.name,
          slug: seed.slug,
          iconName: seed.iconName,
          subcategories: seed.subcategories,
          isActive: true,
          order: i + 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        created += 1;
      }
    }

    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'Sinkronisasi 40 Kategori Pekerjaan',
      targetType: 'category',
      targetId: 'all',
      details: `Berhasil sinkronisasi kategori (${created} baru, ${updated} diperbarui).`,
    });

    return { created, updated };
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'categories');
  }
}

export async function adminSaveNewsCategory(input: {
  adminUid: string;
  adminEmail: string;
  id?: string;
  name: string;
  slug?: string;
  isActive: boolean;
  order: number;
}): Promise<string> {
  const cleanName = input.name.trim();
  const slug = generateSlug(input.slug?.trim() || cleanName);
  const payload = {
    name: cleanName,
    slug,
    isActive: input.isActive,
    order: Number(input.order) || 0,
    updatedAt: serverTimestamp(),
  };

  if (input.id) {
    try {
      await updateDoc(doc(db, 'newsCategories', input.id), payload);
      await writeAdminLog({
        adminUid: input.adminUid,
        adminEmail: input.adminEmail,
        action: 'Perbarui Kategori CariKabar',
        targetType: 'news_category',
        targetId: input.id,
        details: cleanName,
      });
      return input.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `newsCategories/${input.id}`);
    }
  }

  const ref = doc(collection(db, 'newsCategories'));
  try {
    await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Tambah Kategori CariKabar',
      targetType: 'news_category',
      targetId: ref.id,
      details: cleanName,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `newsCategories/${ref.id}`);
  }
}

export async function adminDeleteNewsCategory(
  adminUid: string,
  adminEmail: string,
  category: NewsCategoryItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'newsCategories', category.id));
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'Hapus Kategori CariKabar',
      targetType: 'news_category',
      targetId: category.id,
      details: category.name,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `newsCategories/${category.id}`);
  }
}

export async function adminSaveNews(input: {
  adminUid: string;
  adminEmail: string;
  id?: string;
  title: string;
  slug?: string;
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
}): Promise<string> {
  const cleanTitle = input.title.trim();
  const slug = generateSlug(input.slug?.trim() || cleanTitle);
  const safeContent = sanitizeRichHtml(input.content);

  const payload: Record<string, unknown> = {
    title: cleanTitle,
    slug,
    categoryId: input.categoryId.trim(),
    categoryName: input.categoryName.trim(),
    summary: input.summary.trim(),
    content: safeContent,
    author: input.author.trim() || SITE_CONFIG.creator,
    status: input.status,
    updatedAt: serverTimestamp(),
  };
  if (input.imageUrl?.trim()) payload.imageUrl = input.imageUrl.trim();
  if (input.metaTitle?.trim()) payload.metaTitle = input.metaTitle.trim();
  if (input.metaDescription?.trim()) payload.metaDescription = input.metaDescription.trim();
  if (input.keywords?.trim()) payload.keywords = input.keywords.trim();
  if (input.status === 'published') payload.publishedAt = serverTimestamp();

  if (input.id) {
    try {
      await updateDoc(doc(db, 'news', input.id), payload);
      await writeAdminLog({
        adminUid: input.adminUid,
        adminEmail: input.adminEmail,
        action: 'Perbarui Berita CariKabar',
        targetType: 'news',
        targetId: input.id,
        details: `${cleanTitle} (/carikabar/${slug})`,
      });
      return input.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `news/${input.id}`);
    }
  }

  const ref = doc(collection(db, 'news'));
  try {
    await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Publikasi Berita CariKabar',
      targetType: 'news',
      targetId: ref.id,
      details: `${cleanTitle} (/carikabar/${slug})`,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `news/${ref.id}`);
  }
}

export async function adminDeleteNews(
  adminUid: string,
  adminEmail: string,
  item: NewsItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'news', item.id));
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'Hapus Berita CariKabar',
      targetType: 'news',
      targetId: item.id,
      details: item.title,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `news/${item.id}`);
  }
}

export async function adminSaveAd(input: {
  adminUid: string;
  adminEmail: string;
  id?: string;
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
}): Promise<string> {
  const cleanTitle = input.title.trim();
  const pages = input.placementPages.length > 0 ? input.placementPages : (['all'] as AdPlacementPage[]);
  const payload: Record<string, unknown> = {
    title: cleanTitle,
    adType: input.adType,
    placementPages: pages,
    deliveryMode: input.deliveryMode,
    priority: Number(input.priority) || 1,
    isActive: input.isActive,
    backgroundColor: (input.backgroundColor || '').trim().slice(0, 20),
    startAt: (input.startAt || '').trim().slice(0, 40),
    endAt: (input.endAt || '').trim().slice(0, 40),
    updatedAt: serverTimestamp(),
  };
  if (input.imageUrl?.trim()) payload.imageUrl = input.imageUrl.trim();
  if (input.videoUrl?.trim()) payload.videoUrl = input.videoUrl.trim();
  if (input.headline?.trim()) payload.headline = input.headline.trim();
  if (input.bodyText?.trim()) payload.bodyText = input.bodyText.trim();
  if (input.ctaLabel?.trim()) payload.ctaLabel = input.ctaLabel.trim();
  if (input.targetUrl?.trim()) payload.targetUrl = input.targetUrl.trim();

  if (input.id) {
    try {
      await updateDoc(doc(db, 'ads', input.id), payload);
      await writeAdminLog({
        adminUid: input.adminUid,
        adminEmail: input.adminEmail,
        action: 'Perbarui Iklan',
        targetType: 'ad',
        targetId: input.id,
        details: `${cleanTitle} (${input.adType}, ${input.deliveryMode})`,
      });
      return input.id;
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `ads/${input.id}`);
    }
  }

  const ref = doc(collection(db, 'ads'));
  try {
    await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Tambah Iklan Baru',
      targetType: 'ad',
      targetId: ref.id,
      details: `${cleanTitle} (${input.adType}, ${input.deliveryMode})`,
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `ads/${ref.id}`);
  }
}

export async function adminDeleteAd(
  adminUid: string,
  adminEmail: string,
  ad: AdItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'ads', ad.id));
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'Hapus Iklan',
      targetType: 'ad',
      targetId: ad.id,
      details: ad.title,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `ads/${ad.id}`);
  }
}

export async function adminUpdateSiteSettings(input: {
  adminUid: string;
  adminEmail: string;
  settings: Omit<SiteSettings, 'updatedAt'>;
}): Promise<void> {
  const path = 'siteSettings/general';
  try {
    const payload: Record<string, unknown> = {
      siteName: input.settings.siteName.trim(),
      slogan: input.settings.slogan.trim(),
      contactEmail: input.settings.contactEmail.trim(),
      contactWhatsapp: input.settings.contactWhatsapp.trim(),
      location: input.settings.location.trim(),
      maintenanceMode: Boolean(input.settings.maintenanceMode),
      updatedAt: serverTimestamp(),
    };
    if (input.settings.announcementBanner !== undefined) {
      payload.announcementBanner = input.settings.announcementBanner.trim();
    }
    if (input.settings.googleSearchConsoleVerification !== undefined) {
      payload.googleSearchConsoleVerification = input.settings.googleSearchConsoleVerification.trim();
    }
    await setDoc(doc(db, 'siteSettings', 'general'), payload, { merge: false });
    await writeAdminLog({
      adminUid: input.adminUid,
      adminEmail: input.adminEmail,
      action: 'Perbarui Pengaturan Website',
      targetType: 'site_settings',
      targetId: 'general',
      details: `Maintenance mode: ${Boolean(input.settings.maintenanceMode)}`,
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}
