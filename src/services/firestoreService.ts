import {
  collection,
  deleteDoc,
  deleteField,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  startAfter,
  type DocumentData,
  type QueryDocumentSnapshot,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_JOB_CATEGORIES,
  SITE_CONFIG,
  doesClientJobMatchLocation,
  findClientLocationBySlug,
  normalizeCategoryKey,
  normalizeClientLocationBase,
} from '../config/site';
import type {
  AdDeliveryMode,
  AdItem,
  AdPlacementPage,
  AdType,
  AdminLogItem,
  AiSettingsConfig,
  AnnouncementItem,
  ApplyMethod,
  ArticleItem,
  CarishopCategory,
  CarishopProduct,
  CategoryItem,
  EmployerProfile,
  JobFilterParams,
  JobPosting,
  JobSeekerProfile,
  JobStatus,
  JobView,
  NewsCategoryItem,
  NewsItem,
  NotificationItem,
  PrioritySubscription,
  PriorityTransaction,
  ReportItem,
  ReportStatus,
  SavedJob,
  SiteSettings,
  UserAccount,
  UserRole,
  VerificationStatus,
} from '../types/models';
import {
  calculateProfileCompleteness,
  generateCandidateCkwiId,
  generateSlug,
  isJobExpired,
  isSafeHttpUrl,
  mergeCompaniesWithAdminJobs,
  sanitizeRichHtml,
} from '../utils/format';
import {
  executeClientPublicReadWithFallback,
  notifyServerSync,
} from './dualDbClient';

export { mergeCompaniesWithAdminJobs };

function toBackupSnap(item: Record<string, unknown>): { id: string; data: () => DocumentData } {
  return {
    id: String(item.id || ''),
    data: () => item as DocumentData,
  };
}

function filterActiveJobsByParams(activeOnly: JobPosting[], f?: JobFilterParams): JobPosting[] {
  const matchedProvinceFilter = f?.province
    ? findClientLocationBySlug(generateSlug(f.province))
    : null;
  const matchedCityFilter = f?.city ? findClientLocationBySlug(generateSlug(f.city)) : null;

  return activeOnly.filter((job) => {
    if (f?.query) {
      const needle = f.query.toLowerCase();
      const hay = `${job.title} ${job.position} ${job.companyName} ${job.city} ${job.province} ${job.category} ${job.subcategory || ''}`.toLowerCase();
      if (!hay.includes(needle)) return false;
    }
    if (f?.province) {
      if (matchedProvinceFilter) {
        if (!doesClientJobMatchLocation(job, matchedProvinceFilter)) return false;
      } else if (job.province.toLowerCase() !== f.province.toLowerCase()) {
        return false;
      }
    }
    if (f?.city) {
      if (matchedCityFilter) {
        if (!doesClientJobMatchLocation(job, matchedCityFilter)) return false;
      } else {
        const normJobCity = normalizeClientLocationBase(job.city);
        const normFilterCity = normalizeClientLocationBase(f.city);
        if (
          !job.city.toLowerCase().includes(f.city.toLowerCase()) &&
          (!normFilterCity || !normJobCity.includes(normFilterCity))
        ) {
          return false;
        }
      }
    }
    if (f?.education && job.minEducation !== f.education) return false;
    if (f?.jobType && job.jobType !== f.jobType) return false;
    if (f?.workSystem && job.workSystem !== f.workSystem) return false;
    if (f?.category) {
      const targetNorm = normalizeCategoryKey(f.category);
      const jobNorm = normalizeCategoryKey(job.category);
      const targetSlug = generateSlug(f.category);
      const jobSlug = generateSlug(jobNorm);
      if (jobNorm !== targetNorm && jobSlug !== targetSlug && job.category.toLowerCase() !== f.category.toLowerCase()) {
        return false;
      }
    }
    if (f?.subcategory) {
      const subNeedle = f.subcategory.trim().toLowerCase();
      if (job.subcategory) {
        if (job.subcategory.trim().toLowerCase() !== subNeedle) return false;
      } else {
        const textHay = `${job.title} ${job.position} ${job.description}`.toLowerCase();
        if (!textHay.includes(subNeedle)) return false;
      }
    }
    if (f?.minSalary && f.minSalary > 0) {
      const jobTop = job.salaryMax || job.salaryMin || 0;
      if (job.hideSalary || jobTop < f.minSalary) return false;
    }
    if (f?.publishedWithinDays && f.publishedWithinDays > 0) {
      const refDate = new Date(job.publishedAt || job.createdAt);
      const cutoff = Date.now() - f.publishedWithinDays * 86400000;
      if (refDate.getTime() < cutoff) return false;
    }
    return true;
  });
}

function toIsoString(value: unknown): string {
  if (!value) return '';
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string') return value;
  return '';
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const result: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(obj)) {
    if (val !== undefined) {
      result[key] = val;
    }
  }
  return result as T;
}

function mapJobDoc(snap: QueryDocumentSnapshot<DocumentData> | { id: string; data: () => DocumentData }): JobPosting {
  const data = snap.data();
  return {
    id: snap.id,
    slug: String(data.slug || ''),
    employerUid: String(data.employerUid || ''),
    companyId: String(data.companyId || ''),
    companyName: String(data.companyName || ''),
    companySlug: String(data.companySlug || ''),
    companyLogoUrl: data.companyLogoUrl ? String(data.companyLogoUrl) : '',
    companyVerified: Boolean(data.companyVerified),
    title: String(data.title || ''),
    position: String(data.position || ''),
    category: String(data.category || ''),
    subcategory: data.subcategory ? String(data.subcategory) : '',
    description: String(data.description || ''),
    requirements: String(data.requirements || ''),
    salaryMin: typeof data.salaryMin === 'number' ? data.salaryMin : undefined,
    salaryMax: typeof data.salaryMax === 'number' ? data.salaryMax : undefined,
    hideSalary: Boolean(data.hideSalary),
    workAddress: String(data.workAddress || ''),
    province: String(data.province || ''),
    city: String(data.city || ''),
    district: String(data.district || ''),
    minEducation: String(data.minEducation || ''),
    minAge: Number(data.minAge || 18),
    maxAge: Number(data.maxAge || 45),
    experience: data.experience ? String(data.experience) : '',
    headcount: typeof data.headcount === 'number' ? data.headcount : undefined,
    jobType: data.jobType,
    workSystem: data.workSystem,
    applyMethod:
      data.applyMethod === 'email' || data.applyMethod === 'link'
        ? (data.applyMethod as ApplyMethod)
        : 'whatsapp',
    whatsappNumber: data.whatsappNumber ? String(data.whatsappNumber) : '',
    applyEmail: data.applyEmail ? String(data.applyEmail) : '',
    applyUrl: data.applyUrl ? String(data.applyUrl) : '',
    deadline: String(data.deadline || ''),
    status: data.status as JobStatus,
    rejectionReason: data.rejectionReason ? String(data.rejectionReason) : '',
    viewsCount: Number(data.viewsCount || 0),
    savedCount: Number(data.savedCount || 0),
    publishedAt: toIsoString(data.publishedAt),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapEmployerDoc(id: string, data: DocumentData): EmployerProfile {
  return {
    uid: String(data.uid || id),
    companyId: String(data.companyId || ''),
    companyName: String(data.companyName || ''),
    slug: String(data.slug || ''),
    address: String(data.address || ''),
    province: String(data.province || ''),
    city: String(data.city || ''),
    district: String(data.district || ''),
    phone: String(data.phone || ''),
    whatsapp: String(data.whatsapp || ''),
    website: data.website ? String(data.website) : '',
    instagram: data.instagram ? String(data.instagram) : '',
    tiktok: data.tiktok ? String(data.tiktok) : '',
    facebook: data.facebook ? String(data.facebook) : '',
    twitter: data.twitter ? String(data.twitter) : '',
    logoUrl: String(data.logoUrl || ''),
    logoPublicId: data.logoPublicId ? String(data.logoPublicId) : '',
    description: String(data.description || ''),
    verificationStatus: (data.verificationStatus || 'pending') as VerificationStatus,
    verificationReason: data.verificationReason ? String(data.verificationReason) : '',
    isActive: data.isActive !== false,
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function getUserAccount(uid: string): Promise<UserAccount | null> {
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      uid: String(data.uid || uid),
      email: String(data.email || ''),
      displayName: String(data.displayName || ''),
      photoURL: data.photoURL ? String(data.photoURL) : '',
      role: data.role as UserRole,
      status: (data.status || 'active') as 'active' | 'blocked',
      profileCompleted: Boolean(data.profileCompleted),
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function createUserAccount(input: {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: 'job_seeker' | 'employer';
}): Promise<UserAccount> {
  const path = `users/${input.uid}`;
  try {
    const ref = doc(db, 'users', input.uid);
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const data = existing.data();
      return {
        uid: String(data.uid),
        email: String(data.email),
        displayName: String(data.displayName),
        photoURL: data.photoURL ? String(data.photoURL) : '',
        role: data.role as UserRole,
        status: (data.status || 'active') as 'active' | 'blocked',
        profileCompleted: Boolean(data.profileCompleted),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    }

    const payload = stripUndefined({
      uid: input.uid,
      email: input.email.slice(0, 200),
      displayName: input.displayName.slice(0, 120) || 'Pengguna',
      photoURL: input.photoURL ? input.photoURL.slice(0, 500) : '',
      role: input.role,
      status: 'active',
      profileCompleted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(ref, payload);
    const created = await getUserAccount(input.uid);
    if (!created) {
      throw new Error('Gagal membuat dokumen pengguna.');
    }
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function getJobSeekerProfile(uid: string): Promise<JobSeekerProfile | null> {
  const path = `jobSeekers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'jobSeekers', uid));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      uid: String(d.uid || uid),
      fullName: String(d.fullName || ''),
      birthPlace: String(d.birthPlace || ''),
      birthDate: String(d.birthDate || ''),
      gender: d.gender,
      education: String(d.education || ''),
      address: String(d.address || ''),
      whatsapp: String(d.whatsapp || ''),
      photoUrl: String(d.photoUrl || ''),
      photoPublicId: d.photoPublicId ? String(d.photoPublicId) : '',
      workExperience: d.workExperience ? String(d.workExperience) : '',
      internshipExperience: d.internshipExperience ? String(d.internshipExperience) : '',
      skills: Array.isArray(d.skills) ? d.skills.map(String) : [],
      bio: d.bio ? String(d.bio) : '',
      cvUrl: d.cvUrl ? String(d.cvUrl) : '',
      cvPublicId: d.cvPublicId ? String(d.cvPublicId) : '',
      cvFileName: d.cvFileName ? String(d.cvFileName) : '',
      cvResourceType: d.cvResourceType ? String(d.cvResourceType) : '',
      cvFormat: d.cvFormat ? String(d.cvFormat) : '',
      completeness: Number(d.completeness || 0),
      createdAt: toIsoString(d.createdAt),
      updatedAt: toIsoString(d.updatedAt),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveJobSeekerProfile(
  uid: string,
  input: Omit<JobSeekerProfile, 'uid' | 'completeness' | 'createdAt' | 'updatedAt'>
): Promise<JobSeekerProfile> {
  const path = `jobSeekers/${uid}`;
  try {
    const ref = doc(db, 'jobSeekers', uid);
    const existing = await getDoc(ref);
    const skills = (input.skills || [])
      .map((s) => s.trim().slice(0, 60))
      .filter(Boolean)
      .slice(0, 20);
    const completeness = calculateProfileCompleteness({ ...input, skills });

    const baseData = stripUndefined({
      fullName: input.fullName.trim().slice(0, 120),
      birthPlace: input.birthPlace.trim().slice(0, 100),
      birthDate: input.birthDate.trim(),
      gender: input.gender,
      education: input.education.trim().slice(0, 60),
      address: input.address.trim().slice(0, 300),
      whatsapp: input.whatsapp.trim().slice(0, 20),
      photoUrl: input.photoUrl.trim().slice(0, 500),
      photoPublicId: (input.photoPublicId || '').slice(0, 250),
      workExperience: (input.workExperience || '').trim().slice(0, 2000),
      internshipExperience: (input.internshipExperience || '').trim().slice(0, 2000),
      skills,
      bio: (input.bio || '').trim().slice(0, 1000),
      cvUrl: (input.cvUrl || '').trim().slice(0, 500),
      cvPublicId: (input.cvPublicId || '').slice(0, 300),
      cvFileName: (input.cvFileName || '').slice(0, 200),
      cvResourceType: (input.cvResourceType || '').slice(0, 30),
      cvFormat: (input.cvFormat || '').slice(0, 20),
      completeness,
      updatedAt: serverTimestamp(),
    });

    if (existing.exists()) {
      await updateDoc(ref, baseData);
    } else {
      await setDoc(ref, {
        ...baseData,
        uid,
        createdAt: serverTimestamp(),
      });
    }

    const userRef = doc(db, 'users', uid);
    const userSnap = await getDoc(userRef);
    if (userSnap.exists()) {
      await updateDoc(userRef, {
        displayName: input.fullName.trim().slice(0, 120),
        profileCompleted: true,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(userRef, {
        uid,
        email: (auth.currentUser?.email || '').slice(0, 200),
        displayName: input.fullName.trim().slice(0, 120),
        photoURL: (auth.currentUser?.photoURL || '').slice(0, 500),
        role: 'job_seeker',
        status: 'active',
        profileCompleted: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    const saved = await getJobSeekerProfile(uid);
    if (!saved) {
      throw new Error('Gagal menyimpan profil pencari kerja.');
    }
    return saved;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getEmployerProfile(uid: string): Promise<EmployerProfile | null> {
  const path = `employers/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'employers', uid));
    if (!snap.exists()) return null;
    return mapEmployerDoc(snap.id, snap.data());
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function registerOrUpdateEmployerProfile(
  uid: string,
  input: Omit<
    EmployerProfile,
    'uid' | 'companyId' | 'slug' | 'verificationStatus' | 'verificationReason' | 'isActive' | 'createdAt' | 'updatedAt'
  >
): Promise<EmployerProfile> {
  const path = `employers/${uid}`;
  try {
    const employerRef = doc(db, 'employers', uid);
    const existingSnap = await getDoc(employerRef);

    if (existingSnap.exists()) {
      const slug = `${generateSlug(input.companyName)}-${existingSnap.data().companyId.toLowerCase()}`;
      await updateDoc(employerRef, {
        companyName: input.companyName.trim().slice(0, 150),
        slug,
        address: input.address.trim().slice(0, 300),
        province: input.province.trim().slice(0, 100),
        city: input.city.trim().slice(0, 100),
        district: input.district.trim().slice(0, 100),
        phone: input.phone.trim().slice(0, 25),
        whatsapp: input.whatsapp.trim().slice(0, 20),
        website: (input.website || '').trim().slice(0, 300),
        instagram: (input.instagram || '').trim().slice(0, 200),
        tiktok: (input.tiktok || '').trim().slice(0, 200),
        facebook: (input.facebook || '').trim().slice(0, 200),
        twitter: (input.twitter || '').trim().slice(0, 200),
        logoUrl: input.logoUrl.trim().slice(0, 500),
        logoPublicId: (input.logoPublicId || '').slice(0, 250),
        description: input.description.trim().slice(0, 4000),
        updatedAt: serverTimestamp(),
      });
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        await updateDoc(userRef, {
          displayName: input.companyName.trim().slice(0, 120),
          profileCompleted: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(userRef, {
          uid,
          email: (auth.currentUser?.email || '').slice(0, 200),
          displayName: input.companyName.trim().slice(0, 120),
          photoURL: (auth.currentUser?.photoURL || '').slice(0, 500),
          role: 'employer',
          status: 'active',
          profileCompleted: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      const updated = await getEmployerProfile(uid);
      if (!updated) throw new Error('Profil perusahaan tidak ditemukan.');
      return updated;
    }

    let createdCompanyId = '';
    for (let attempt = 0; attempt < 6; attempt += 1) {
      const candidateId = generateCandidateCkwiId();
      const candidateRef = doc(db, 'companyIds', candidateId);
      try {
        await runTransaction(db, async (tx) => {
          const idDoc = await tx.get(candidateRef);
          if (idDoc.exists()) {
            throw new Error('COLLISION');
          }
          const slug = `${generateSlug(input.companyName)}-${candidateId.toLowerCase()}`;
          tx.set(candidateRef, {
            companyId: candidateId,
            employerUid: uid,
            createdAt: serverTimestamp(),
          });
          tx.set(employerRef, {
            uid,
            companyId: candidateId,
            companyName: input.companyName.trim().slice(0, 150),
            slug,
            address: input.address.trim().slice(0, 300),
            province: input.province.trim().slice(0, 100),
            city: input.city.trim().slice(0, 100),
            district: input.district.trim().slice(0, 100),
            phone: input.phone.trim().slice(0, 25),
            whatsapp: input.whatsapp.trim().slice(0, 20),
            website: (input.website || '').trim().slice(0, 300),
            instagram: (input.instagram || '').trim().slice(0, 200),
            tiktok: (input.tiktok || '').trim().slice(0, 200),
            facebook: (input.facebook || '').trim().slice(0, 200),
            twitter: (input.twitter || '').trim().slice(0, 200),
            logoUrl: input.logoUrl.trim().slice(0, 500),
            logoPublicId: (input.logoPublicId || '').slice(0, 250),
            description: input.description.trim().slice(0, 4000),
            verificationStatus: 'pending',
            verificationReason: '',
            isActive: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          tx.update(doc(db, 'users', uid), {
            displayName: input.companyName.trim().slice(0, 120),
            profileCompleted: true,
            updatedAt: serverTimestamp(),
          });
        });
        createdCompanyId = candidateId;
        break;
      } catch (err) {
        if (err instanceof Error && err.message === 'COLLISION') {
          continue;
        }
        throw err;
      }
    }

    if (!createdCompanyId) {
      throw new Error('Gagal menghasilkan ID perusahaan unik. Silakan coba lagi.');
    }

    const created = await getEmployerProfile(uid);
    if (!created) throw new Error('Gagal membaca profil perusahaan.');
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createOrUpdateJob(
  employer: EmployerProfile,
  input: {
    id?: string;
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
    jobType: JobPosting['jobType'];
    workSystem: JobPosting['workSystem'];
    applyMethod?: ApplyMethod;
    whatsappNumber?: string;
    applyEmail?: string;
    applyUrl?: string;
    deadline: string;
    targetStatus: 'draft' | 'pending' | 'closed';
  }
): Promise<JobPosting> {
  const path = input.id ? `jobs/${input.id}` : 'jobs';
  try {
    const resolvedMethod: ApplyMethod = input.applyMethod || 'whatsapp';
    const cleanPayload: Record<string, unknown> = {
      companyName: employer.companyName,
      companySlug: employer.slug,
      companyLogoUrl: employer.logoUrl,
      title: input.title.trim().slice(0, 160),
      position: input.position.trim().slice(0, 120),
      category: input.category.trim().slice(0, 80),
      subcategory: (input.subcategory || '').trim().slice(0, 80),
      description: input.description.trim().slice(0, 10000),
      requirements: input.requirements.trim().slice(0, 6000),
      hideSalary: Boolean(input.hideSalary),
      workAddress: input.workAddress.trim().slice(0, 300),
      province: input.province.trim().slice(0, 100),
      city: input.city.trim().slice(0, 100),
      district: input.district.trim().slice(0, 100),
      minEducation: input.minEducation.trim().slice(0, 60),
      minAge: Math.max(15, Math.min(80, Number(input.minAge || 18))),
      maxAge: Math.max(15, Math.min(99, Number(input.maxAge || 45))),
      experience: (input.experience || '').trim().slice(0, 200),
      jobType: input.jobType,
      workSystem: input.workSystem,
      applyMethod: resolvedMethod,
      whatsappNumber:
        resolvedMethod === 'whatsapp'
          ? (input.whatsappNumber || '').trim().slice(0, 20)
          : (input.whatsappNumber || '').trim().slice(0, 20),
      applyEmail: (input.applyEmail || '').trim().slice(0, 200),
      applyUrl: (input.applyUrl || '').trim().slice(0, 500),
      deadline: input.deadline.trim(),
      status: input.targetStatus,
      rejectionReason: '',
      updatedAt: serverTimestamp(),
    };

    if (typeof input.salaryMin === 'number' && input.salaryMin > 0) {
      cleanPayload.salaryMin = input.salaryMin;
    }
    if (typeof input.salaryMax === 'number' && input.salaryMax > 0) {
      cleanPayload.salaryMax = input.salaryMax;
    }
    if (typeof input.headcount === 'number' && input.headcount >= 1) {
      cleanPayload.headcount = input.headcount;
    }

    if (input.id) {
      const ref = doc(db, 'jobs', input.id);
      const snap = await getDoc(ref);
      if (!snap.exists()) {
        throw new Error('Lowongan tidak ditemukan.');
      }
      const existingData = snap.data();
      cleanPayload.slug =
        existingData.slug ||
        `${generateSlug(`${input.title}-${input.city}`)}-${input.id.slice(0, 6).toLowerCase()}`;
      await updateDoc(ref, cleanPayload);
      const updated = await getDoc(ref);
      return mapJobDoc({ id: updated.id, data: () => updated.data() || {} });
    }

    const newRef = doc(collection(db, 'jobs'));
    const uniqueSuffix = newRef.id.slice(0, 6).toLowerCase();
    const slug = `${generateSlug(`${input.title}-${input.city}`)}-${uniqueSuffix}`;
    await setDoc(newRef, {
      ...cleanPayload,
      slug,
      employerUid: employer.uid,
      companyId: employer.companyId,
      companyVerified: employer.verificationStatus === 'verified',
      viewsCount: 0,
      savedCount: 0,
      createdAt: serverTimestamp(),
    });
    const created = await getDoc(newRef);
    return mapJobDoc({ id: created.id, data: () => created.data() || {} });
  } catch (error) {
    handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function getEmployerJobs(employerUid: string): Promise<JobPosting[]> {
  const path = 'jobs';
  try {
    const q = query(
      collection(db, 'jobs'),
      where('employerUid', '==', employerUid),
      orderBy('createdAt', 'desc'),
      limit(100)
    );
    const snap = await getDocs(q);
    const jobs = snap.docs.map(mapJobDoc);

    const expiredJobs = jobs.filter(
      (job) => job.status === 'approved' && isJobExpired(job.deadline)
    );
    for (const job of expiredJobs) {
      await updateDoc(doc(db, 'jobs', job.id), {
        status: 'expired',
        updatedAt: serverTimestamp(),
      }).catch(() => {});
      job.status = 'expired';
    }
    return jobs;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteEmployerJob(jobId: string): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await deleteDoc(doc(db, 'jobs', jobId));
    notifyServerSync('jobs', jobId, 'delete');
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function getPublicJobs(options?: {
  pageSize?: number;
  cursor?: QueryDocumentSnapshot<DocumentData> | null;
  filters?: JobFilterParams;
}): Promise<{
  jobs: JobPosting[];
  lastCursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}> {
  const path = 'jobs';
  const pageSize = options?.pageSize || 12;
  const hasNarrowFilter = Boolean(
    options?.filters?.category ||
      options?.filters?.subcategory ||
      options?.filters?.query ||
      options?.filters?.province ||
      options?.filters?.city
  );
  const fetchLimit = hasNarrowFilter ? Math.min(Math.max(pageSize * 8, 120), 250) : Math.min(pageSize * 3, 45);
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'jobs',
      limit: Math.max(fetchLimit, 120),
      primaryFn: async () => {
        const constraints = [
          where('status', '==', 'approved'),
          orderBy('createdAt', 'desc'),
          ...(options?.cursor ? [startAfter(options.cursor)] : []),
          limit(fetchLimit),
        ];
        const q = query(collection(db, 'jobs'), ...constraints);
        const snap = await getDocs(q);
        const activeOnly = snap.docs.map(mapJobDoc).filter((job) => !isJobExpired(job.deadline));
        const filtered = filterActiveJobsByParams(activeOnly, options?.filters);
        return {
          jobs: filtered.slice(0, pageSize),
          lastCursor: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null,
          hasMore: snap.docs.length === fetchLimit || filtered.length > pageSize,
        };
      },
      mapBackupItems: (items) => {
        const activeOnly = items
          .map((item) => mapJobDoc(toBackupSnap(item)))
          .filter((job) => !isJobExpired(job.deadline))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        const filtered = filterActiveJobsByParams(activeOnly, options?.filters);
        return {
          jobs: filtered.slice(0, pageSize),
          lastCursor: null,
          hasMore: filtered.length > pageSize,
        };
      },
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getJobBySlug(slug: string): Promise<JobPosting | null> {
  const path = `jobs?slug=${slug}`;
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'jobs',
      filters: { slug },
      limit: 5,
      primaryFn: async () => {
        const q = query(
          collection(db, 'jobs'),
          where('status', '==', 'approved'),
          where('slug', '==', slug),
          limit(1)
        );
        const snap = await getDocs(q);
        if (snap.empty) return null;
        const job = mapJobDoc(snap.docs[0]);
        if (isJobExpired(job.deadline)) return null;
        return job;
      },
      mapBackupItems: (items) => {
        const matched = items.map((item) => mapJobDoc(toBackupSnap(item))).find((j) => !isJobExpired(j.deadline));
        return matched || null;
      },
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getRelatedJobs(category: string, excludeJobId: string): Promise<JobPosting[]> {
  const path = 'jobs';
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'jobs',
      filters: { category },
      limit: 12,
      primaryFn: async () => {
        const q = query(
          collection(db, 'jobs'),
          where('status', '==', 'approved'),
          where('category', '==', category),
          orderBy('createdAt', 'desc'),
          limit(5)
        );
        const snap = await getDocs(q);
        return snap.docs
          .map(mapJobDoc)
          .filter((job) => job.id !== excludeJobId && !isJobExpired(job.deadline))
          .slice(0, 3);
      },
      mapBackupItems: (items) =>
        items
          .map((item) => mapJobDoc(toBackupSnap(item)))
          .filter((job) => job.id !== excludeJobId && !isJobExpired(job.deadline))
          .slice(0, 3),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getPublicCompanies(options?: {
  province?: string;
  queryText?: string;
  verifiedOnly?: boolean;
  pageLimit?: number;
}): Promise<EmployerProfile[]> {
  const path = 'employers';
  const filterAndSliceCompanies = (companies: EmployerProfile[]) => {
    let result = companies;
    if (options?.verifiedOnly) {
      result = result.filter((c) => c.verificationStatus === 'verified');
    }
    if (options?.province) {
      result = result.filter(
        (c) => c.province.toLowerCase() === options.province?.toLowerCase()
      );
    }
    if (options?.queryText) {
      const needle = options.queryText.toLowerCase();
      result = result.filter((c) =>
        `${c.companyName} ${c.companyId} ${c.city} ${c.province}`.toLowerCase().includes(needle)
      );
    }
    return result.slice(0, options?.pageLimit || 60);
  };

  try {
    return await executeClientPublicReadWithFallback({
      collection: 'employers',
      limit: 100,
      primaryFn: async () => {
        const [empSnap, jobsSnap] = await Promise.all([
          getDocs(
            query(
              collection(db, 'employers'),
              where('isActive', '==', true),
              limit(100)
            )
          ),
          getDocs(
            query(
              collection(db, 'jobs'),
              where('status', '==', 'approved'),
              limit(150)
            )
          ),
        ]);
        const employerRows = empSnap.docs.map((d) => mapEmployerDoc(d.id, d.data()));
        const approvedJobs = jobsSnap.docs
          .map(mapJobDoc)
          .filter((job) => !isJobExpired(job.deadline));
        return filterAndSliceCompanies(mergeCompaniesWithAdminJobs(employerRows, approvedJobs));
      },
      mapBackupItems: (items) => {
        const employerRows = items.map((item) => mapEmployerDoc(String(item.id || ''), item as DocumentData));
        return filterAndSliceCompanies(employerRows);
      },
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getCompanyBySlug(slug: string): Promise<{
  company: EmployerProfile;
  jobs: JobPosting[];
} | null> {
  const path = `employers?slug=${slug}`;
  try {
    const q = query(
      collection(db, 'employers'),
      where('isActive', '==', true),
      where('slug', '==', slug),
      limit(1)
    );
    const snap = await getDocs(q);
    if (!snap.empty) {
      const company = mapEmployerDoc(snap.docs[0].id, snap.docs[0].data());
      const [jobsByUidSnap, jobsBySlugSnap] = await Promise.all([
        getDocs(
          query(
            collection(db, 'jobs'),
            where('status', '==', 'approved'),
            where('employerUid', '==', company.uid),
            limit(30)
          )
        ),
        getDocs(
          query(
            collection(db, 'jobs'),
            where('status', '==', 'approved'),
            where('companySlug', '==', company.slug),
            limit(30)
          )
        ),
      ]);
      const seenJobIds = new Set<string>();
      const combinedJobs: JobPosting[] = [];
      for (const docSnap of [...jobsByUidSnap.docs, ...jobsBySlugSnap.docs]) {
        if (seenJobIds.has(docSnap.id)) continue;
        seenJobIds.add(docSnap.id);
        const mapped = mapJobDoc(docSnap);
        if (!isJobExpired(mapped.deadline)) {
          combinedJobs.push(mapped);
        }
      }
      combinedJobs.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
      return { company, jobs: combinedJobs };
    }

    // Fallback for admin-published direct jobs referencing a standalone companySlug
    // Use equality-only filters + in-memory sort so no extra composite index is required
    const fallbackJobsQ = query(
      collection(db, 'jobs'),
      where('status', '==', 'approved'),
      where('companySlug', '==', slug),
      limit(30)
    );
    const fallbackSnap = await getDocs(fallbackJobsQ);
    const jobs = fallbackSnap.docs
      .map(mapJobDoc)
      .filter((job) => !isJobExpired(job.deadline))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    if (jobs.length === 0) return null;

    const first = jobs[0];
    return {
      company: {
        uid: first.companySlug || first.employerUid,
        companyId: first.companyId,
        companyName: first.companyName,
        slug: first.companySlug,
        address: first.workAddress,
        province: first.province,
        city: first.city,
        district: first.district,
        phone: first.whatsappNumber || '',
        whatsapp: first.whatsappNumber || '',
        logoUrl: first.companyLogoUrl || '',
        description: `Perusahaan resmi penerbit lowongan kerja ${first.companyName} di ${first.city}, ${first.province} yang terverifikasi dan terkurasi melalui CariKerjaan.web.id.`,
        verificationStatus:
          first.companyVerified || first.companySlug.startsWith('resmi-') ? 'verified' : 'pending',
        isActive: true,
        createdAt: first.createdAt,
        updatedAt: first.updatedAt,
      },
      jobs,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function getSavedJobs(uid: string): Promise<SavedJob[]> {
  const path = 'savedJobs';
  try {
    const q = query(
      collection(db, 'savedJobs'),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: String(data.uid),
        jobId: String(data.jobId),
        jobSlug: String(data.jobSlug),
        jobTitle: String(data.jobTitle),
        companyName: String(data.companyName),
        companyLogoUrl: data.companyLogoUrl ? String(data.companyLogoUrl) : '',
        city: String(data.city),
        province: String(data.province),
        jobType: String(data.jobType),
        workSystem: String(data.workSystem),
        createdAt: toIsoString(data.createdAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function isJobSavedByUser(uid: string, jobId: string): Promise<boolean> {
  const savedId = `${uid}_${jobId}`;
  try {
    const snap = await getDoc(doc(db, 'savedJobs', savedId));
    return snap.exists();
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `savedJobs/${savedId}`);
  }
}

export async function toggleSaveJob(uid: string, job: JobPosting): Promise<boolean> {
  const savedId = `${uid}_${job.id}`;
  const ref = doc(db, 'savedJobs', savedId);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(ref, {
      uid,
      jobId: job.id,
      jobSlug: job.slug.trim().slice(0, 200),
      jobTitle: job.title.trim().slice(0, 160),
      companyName: job.companyName.trim().slice(0, 150),
      companyLogoUrl: (job.companyLogoUrl || '').trim().slice(0, 500),
      city: job.city.trim().slice(0, 100),
      province: job.province.trim().slice(0, 100),
      jobType: job.jobType.trim().slice(0, 40),
      workSystem: job.workSystem.trim().slice(0, 40),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `savedJobs/${savedId}`);
  }
}

export async function removeSavedJob(savedId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'savedJobs', savedId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `savedJobs/${savedId}`);
  }
}

export async function recordJobView(uid: string, job: JobPosting): Promise<void> {
  const viewId = `${uid}_${job.id}`;
  const ref = doc(db, 'jobViews', viewId);
  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      await updateDoc(ref, {
        jobSlug: job.slug,
        jobTitle: job.title,
        companyName: job.companyName,
        city: job.city,
        province: job.province,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        uid,
        jobId: job.id,
        jobSlug: job.slug,
        jobTitle: job.title,
        companyName: job.companyName,
        city: job.city,
        province: job.province,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `jobViews/${viewId}`);
  }
}

export async function getJobViews(uid: string): Promise<JobView[]> {
  try {
    const q = query(
      collection(db, 'jobViews'),
      where('uid', '==', uid),
      orderBy('updatedAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        uid: String(data.uid),
        jobId: String(data.jobId),
        jobSlug: String(data.jobSlug),
        jobTitle: String(data.jobTitle),
        companyName: String(data.companyName),
        city: String(data.city),
        province: String(data.province),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'jobViews');
  }
}

export async function submitReport(input: {
  companyId: string;
  jobId?: string;
  reporterUid?: string;
  reporterName: string;
  reporterEmail: string;
  category: ReportItem['category'];
  description: string;
  evidenceUrl?: string;
}): Promise<string> {
  const ref = doc(collection(db, 'reports'));
  try {
    await setDoc(ref, {
      companyId: input.companyId.trim().toUpperCase(),
      jobId: (input.jobId || '').trim().slice(0, 128),
      reporterUid: input.reporterUid || '',
      reporterName: input.reporterName.trim().slice(0, 120),
      reporterEmail: input.reporterEmail.trim().slice(0, 200),
      category: input.category,
      description: input.description.trim().slice(0, 3000),
      evidenceUrl: (input.evidenceUrl || '').trim().slice(0, 500),
      status: 'baru',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `reports/${ref.id}`);
  }
}

export async function getUserNotifications(uid: string): Promise<NotificationItem[]> {
  try {
    const q = query(
      collection(db, 'notifications'),
      where('recipientUid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        recipientUid: String(data.recipientUid),
        title: String(data.title),
        message: String(data.message),
        type: data.type || 'info',
        link: data.link ? String(data.link) : '',
        isRead: Boolean(data.isRead),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'notifications');
  }
}

export async function markNotificationAsRead(notificationId: string): Promise<void> {
  try {
    await updateDoc(doc(db, 'notifications', notificationId), {
      isRead: true,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
  }
}

export async function getPublishedArticles(pageLimit = 20): Promise<ArticleItem[]> {
  const mapArticle = (id: string, data: DocumentData): ArticleItem => ({
    id,
    title: String(data.title || ''),
    slug: String(data.slug || ''),
    thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : '',
    summary: String(data.summary || ''),
    content: String(data.content || ''),
    metaTitle: data.metaTitle ? String(data.metaTitle) : '',
    metaDescription: data.metaDescription ? String(data.metaDescription) : '',
    keywords: data.keywords ? String(data.keywords) : '',
    author: String(data.author || 'Denis'),
    status: data.status,
    publishedAt: toIsoString(data.publishedAt),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  });
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'articles',
      limit: pageLimit,
      primaryFn: async () => {
        const q = query(
          collection(db, 'articles'),
          where('status', '==', 'published'),
          orderBy('publishedAt', 'desc'),
          limit(pageLimit)
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => mapArticle(d.id, d.data()));
      },
      mapBackupItems: (items) =>
        items
          .map((item) => mapArticle(String(item.id || ''), item as DocumentData))
          .sort((a, b) => (b.publishedAt || b.createdAt || '').localeCompare(a.publishedAt || a.createdAt || ''))
          .slice(0, pageLimit),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'articles');
  }
}

export async function getArticleBySlug(slug: string): Promise<ArticleItem | null> {
  const mapArticle = (id: string, data: DocumentData): ArticleItem => ({
    id,
    title: String(data.title || ''),
    slug: String(data.slug || ''),
    thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : '',
    summary: String(data.summary || ''),
    content: String(data.content || ''),
    metaTitle: data.metaTitle ? String(data.metaTitle) : '',
    metaDescription: data.metaDescription ? String(data.metaDescription) : '',
    keywords: data.keywords ? String(data.keywords) : '',
    author: String(data.author || 'Denis'),
    status: data.status,
    publishedAt: toIsoString(data.publishedAt),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  });
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'articles',
      filters: { slug },
      limit: 3,
      primaryFn: async () => {
        const q = query(
          collection(db, 'articles'),
          where('status', '==', 'published'),
          where('slug', '==', slug),
          limit(1)
        );
        const snap = await getDocs(q);
        if (snap.empty) return null;
        return mapArticle(snap.docs[0].id, snap.docs[0].data());
      },
      mapBackupItems: (items) =>
        items.length > 0 ? mapArticle(String(items[0].id || ''), items[0] as DocumentData) : null,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `articles?slug=${slug}`);
  }
}

export async function getPublishedAnnouncements(pageLimit = 10): Promise<AnnouncementItem[]> {
  const mapAnn = (id: string, data: DocumentData): AnnouncementItem => ({
    id,
    title: String(data.title || ''),
    slug: String(data.slug || ''),
    content: String(data.content || ''),
    imageUrl: data.imageUrl ? String(data.imageUrl) : '',
    priority: data.priority || 'normal',
    status: data.status,
    publishedAt: toIsoString(data.publishedAt),
    expiresAt: data.expiresAt ? String(data.expiresAt) : '',
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  });
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'announcements',
      limit: pageLimit,
      primaryFn: async () => {
        const q = query(
          collection(db, 'announcements'),
          where('status', '==', 'published'),
          orderBy('publishedAt', 'desc'),
          limit(pageLimit)
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => mapAnn(d.id, d.data()));
      },
      mapBackupItems: (items) =>
        items
          .map((item) => mapAnn(String(item.id || ''), item as DocumentData))
          .sort((a, b) => (b.publishedAt || b.createdAt || '').localeCompare(a.publishedAt || a.createdAt || ''))
          .slice(0, pageLimit),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'announcements');
  }
}

export async function getAnnouncementBySlug(slug: string): Promise<AnnouncementItem | null> {
  const mapAnn = (id: string, data: DocumentData): AnnouncementItem => ({
    id,
    title: String(data.title || ''),
    slug: String(data.slug || ''),
    content: String(data.content || ''),
    imageUrl: data.imageUrl ? String(data.imageUrl) : '',
    priority: data.priority || 'normal',
    status: data.status,
    publishedAt: toIsoString(data.publishedAt),
    expiresAt: data.expiresAt ? String(data.expiresAt) : '',
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  });
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'announcements',
      filters: { slug },
      limit: 3,
      primaryFn: async () => {
        const q = query(
          collection(db, 'announcements'),
          where('status', '==', 'published'),
          where('slug', '==', slug),
          limit(1)
        );
        const snap = await getDocs(q);
        if (snap.empty) return null;
        return mapAnn(snap.docs[0].id, snap.docs[0].data());
      },
      mapBackupItems: (items) =>
        items.length > 0 ? mapAnn(String(items[0].id || ''), items[0] as DocumentData) : null,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `announcements?slug=${slug}`);
  }
}

function mapDefaultCategoryItem(
  c: (typeof DEFAULT_JOB_CATEGORIES)[number],
  idx: number
): CategoryItem {
  return {
    id: c.slug,
    name: c.name,
    slug: c.slug,
    iconName: c.iconName,
    subcategories: [...c.subcategories],
    isActive: true,
    order: idx + 1,
    createdAt: '',
    updatedAt: '',
  };
}

function resolveDefaultSubcategories(name: string, slug: string): string[] {
  const match = DEFAULT_JOB_CATEGORIES.find(
    (d) => d.slug === slug || d.name.toLowerCase() === name.toLowerCase()
  );
  return match ? [...match.subcategories] : [];
}

export async function getActiveCategories(): Promise<CategoryItem[]> {
  const mergeWithDefaults = (rawItems: Array<{ id: string; data: DocumentData }>): CategoryItem[] => {
    if (rawItems.length === 0) {
      return DEFAULT_JOB_CATEGORIES.map(mapDefaultCategoryItem);
    }
    const dbItems: CategoryItem[] = rawItems
      .map((d) => {
        const data = d.data;
        const name = String(data.name || '');
        const slug = String(data.slug || generateSlug(name));
        const rawSubs = Array.isArray(data.subcategories)
          ? data.subcategories.map((s) => String(s).trim()).filter(Boolean)
          : resolveDefaultSubcategories(name, slug);
        return {
          id: d.id,
          name,
          slug,
          iconName: String(data.iconName || 'Briefcase'),
          subcategories: rawSubs,
          isActive: Boolean(data.isActive),
          order: Number(data.order || 0),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => a.order - b.order);

    if (dbItems.length < 30) {
      const existingKeys = new Set<string>();
      for (const item of dbItems) {
        existingKeys.add(item.slug.toLowerCase());
        existingKeys.add(normalizeCategoryKey(item.name));
      }
      const missingDefaults = DEFAULT_JOB_CATEGORIES.map(mapDefaultCategoryItem).filter(
        (def) =>
          !existingKeys.has(def.slug.toLowerCase()) &&
          !existingKeys.has(normalizeCategoryKey(def.name))
      );
      return [...dbItems, ...missingDefaults].sort((a, b) => a.order - b.order);
    }
    return dbItems;
  };

  try {
    return await executeClientPublicReadWithFallback({
      collection: 'categories',
      limit: 150,
      primaryFn: async () => {
        const q = query(
          collection(db, 'categories'),
          where('isActive', '==', true),
          limit(150)
        );
        const snap = await getDocs(q);
        return mergeWithDefaults(snap.docs.map((d) => ({ id: d.id, data: d.data() })));
      },
      mapBackupItems: (items) =>
        mergeWithDefaults(items.map((item) => ({ id: String(item.id || ''), data: item as DocumentData }))),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function getCategoryBySlug(slug: string): Promise<CategoryItem | null> {
  const cleanSlug = decodeURIComponent(slug).trim().toLowerCase();
  if (!cleanSlug) return null;
  const list = await getActiveCategories();
  return (
    list.find((c) => c.slug.toLowerCase() === cleanSlug) ||
    list.find((c) => generateSlug(c.name) === cleanSlug) ||
    null
  );
}

export async function getCategoryJobCounts(): Promise<{
  counts: Record<string, number>;
  totalActiveJobs: number;
}> {
  try {
    const q = query(
      collection(db, 'jobs'),
      where('status', '==', 'approved'),
      limit(500)
    );
    const snap = await getDocs(q);
    const counts: Record<string, number> = {};
    let totalActiveJobs = 0;

    for (const d of snap.docs) {
      const data = d.data();
      const deadline = String(data.deadline || '');
      if (deadline && isJobExpired(deadline)) continue;
      totalActiveJobs += 1;
      const rawCat = String(data.category || '').trim();
      if (!rawCat) continue;
      const normKey = normalizeCategoryKey(rawCat);
      const slugKey = generateSlug(normKey);
      const rawLower = rawCat.toLowerCase();
      counts[normKey] = (counts[normKey] || 0) + 1;
      if (slugKey && slugKey !== normKey) {
        counts[slugKey] = (counts[slugKey] || 0) + 1;
      }
      if (rawLower !== normKey) {
        counts[rawLower] = (counts[rawLower] || 0) + 1;
      }
    }

    return { counts, totalActiveJobs };
  } catch {
    return { counts: {}, totalActiveJobs: 0 };
  }
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const defaultSettings: SiteSettings = {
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
  const mapSettings = (d: DocumentData): SiteSettings => ({
    siteName: String(d.siteName || SITE_CONFIG.name),
    slogan: String(d.slogan || SITE_CONFIG.slogan),
    contactEmail: String(d.contactEmail || SITE_CONFIG.email),
    contactWhatsapp: String(d.contactWhatsapp || SITE_CONFIG.whatsappLocal),
    location: String(d.location || SITE_CONFIG.location),
    announcementBanner: d.announcementBanner ? String(d.announcementBanner) : '',
    maintenanceMode: Boolean(d.maintenanceMode),
    googleSearchConsoleVerification: d.googleSearchConsoleVerification
      ? String(d.googleSearchConsoleVerification)
      : '',
    updatedAt: toIsoString(d.updatedAt),
  });
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'siteSettings',
      limit: 1,
      primaryFn: async () => {
        const snap = await getDoc(doc(db, 'siteSettings', 'general'));
        return snap.exists() ? mapSettings(snap.data()) : defaultSettings;
      },
      mapBackupItems: (items) => {
        const found = items.find((item) => item.id === 'general') || items[0];
        return found ? mapSettings(found as DocumentData) : defaultSettings;
      },
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'siteSettings/general');
  }
}

export async function deleteUserAccountData(uid: string, role: UserRole): Promise<void> {
  try {
    if (role === 'job_seeker') {
      await deleteDoc(doc(db, 'jobSeekers', uid)).catch(() => {});
    } else if (role === 'employer') {
      await deleteDoc(doc(db, 'employers', uid)).catch(() => {});
    }
    await deleteDoc(doc(db, 'users', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
  }
}

async function writeAdminLog(input: {
  adminUid: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
}): Promise<void> {
  const ref = doc(collection(db, 'adminLogs'));
  await setDoc(ref, {
    adminUid: input.adminUid,
    adminEmail: input.adminEmail,
    action: input.action.slice(0, 100),
    targetType: input.targetType.slice(0, 60),
    targetId: input.targetId.slice(0, 128),
    details: input.details.slice(0, 1000),
    createdAt: serverTimestamp(),
  });
}

async function sendNotificationFromAdmin(input: {
  recipientUid: string;
  title: string;
  message: string;
  type: NotificationItem['type'];
  link?: string;
}): Promise<void> {
  const ref = doc(collection(db, 'notifications'));
  await setDoc(ref, {
    recipientUid: input.recipientUid,
    title: input.title.slice(0, 160),
    message: input.message.slice(0, 1000),
    type: input.type,
    link: (input.link || '').slice(0, 300),
    isRead: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function adminFetchOverviewData(): Promise<{
  users: UserAccount[];
  jobSeekers: JobSeekerProfile[];
  employers: EmployerProfile[];
  jobs: JobPosting[];
  reports: ReportItem[];
  articles: ArticleItem[];
  announcements: AnnouncementItem[];
  categories: CategoryItem[];
  newsCategories: NewsCategoryItem[];
  news: NewsItem[];
  ads: AdItem[];
  logs: AdminLogItem[];
  settings: SiteSettings;
}> {
  try {
    const [
      usersSnap,
      seekersSnap,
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
      getDocs(query(collection(db, 'users'), limit(200))),
      getDocs(query(collection(db, 'jobSeekers'), limit(200))),
      getDocs(query(collection(db, 'employers'), limit(200))),
      getDocs(query(collection(db, 'jobs'), orderBy('createdAt', 'desc'), limit(250))),
      getDocs(query(collection(db, 'reports'), orderBy('createdAt', 'desc'), limit(200))),
      getDocs(query(collection(db, 'articles'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'announcements'), orderBy('createdAt', 'desc'), limit(100))),
      getDocs(query(collection(db, 'categories'), orderBy('order', 'asc'), limit(150))),
      getDocs(query(collection(db, 'newsCategories'), orderBy('order', 'asc'), limit(50))),
      getDocs(query(collection(db, 'news'), orderBy('createdAt', 'desc'), limit(150))),
      getDocs(query(collection(db, 'ads'), orderBy('priority', 'asc'), limit(100))),
      getDocs(query(collection(db, 'adminLogs'), orderBy('createdAt', 'desc'), limit(150))),
      getSiteSettings(),
    ]);

    const users: UserAccount[] = usersSnap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        email: String(data.email || ''),
        displayName: String(data.displayName || ''),
        photoURL: data.photoURL ? String(data.photoURL) : '',
        role: data.role as UserRole,
        status: (data.status || 'active') as 'active' | 'blocked',
        profileCompleted: Boolean(data.profileCompleted),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const jobSeekers: JobSeekerProfile[] = seekersSnap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        fullName: String(data.fullName || ''),
        birthPlace: String(data.birthPlace || ''),
        birthDate: String(data.birthDate || ''),
        gender: data.gender,
        education: String(data.education || ''),
        address: String(data.address || ''),
        whatsapp: String(data.whatsapp || ''),
        photoUrl: String(data.photoUrl || ''),
        photoPublicId: data.photoPublicId ? String(data.photoPublicId) : '',
        workExperience: data.workExperience ? String(data.workExperience) : '',
        internshipExperience: data.internshipExperience ? String(data.internshipExperience) : '',
        skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
        bio: data.bio ? String(data.bio) : '',
        cvUrl: data.cvUrl ? String(data.cvUrl) : '',
        cvPublicId: data.cvPublicId ? String(data.cvPublicId) : '',
        cvFileName: data.cvFileName ? String(data.cvFileName) : '',
        cvResourceType: data.cvResourceType ? String(data.cvResourceType) : '',
        cvFormat: data.cvFormat ? String(data.cvFormat) : '',
        completeness: Number(data.completeness || 0),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const employers = employersSnap.docs.map((d) => mapEmployerDoc(d.id, d.data()));
    const jobs = jobsSnap.docs.map(mapJobDoc);

    const reports: ReportItem[] = reportsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        companyId: String(data.companyId || ''),
        jobId: data.jobId ? String(data.jobId) : '',
        reporterUid: data.reporterUid ? String(data.reporterUid) : '',
        reporterName: String(data.reporterName || ''),
        reporterEmail: String(data.reporterEmail || ''),
        category: data.category,
        description: String(data.description || ''),
        evidenceUrl: data.evidenceUrl ? String(data.evidenceUrl) : '',
        status: data.status as ReportStatus,
        adminNote: data.adminNote ? String(data.adminNote) : '',
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const articles: ArticleItem[] = articlesSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title),
        slug: String(data.slug),
        thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : '',
        summary: String(data.summary),
        content: String(data.content),
        metaTitle: data.metaTitle ? String(data.metaTitle) : '',
        metaDescription: data.metaDescription ? String(data.metaDescription) : '',
        keywords: data.keywords ? String(data.keywords) : '',
        author: String(data.author),
        status: data.status,
        publishedAt: toIsoString(data.publishedAt),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const announcements: AnnouncementItem[] = announcementsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title),
        slug: String(data.slug),
        content: String(data.content),
        imageUrl: data.imageUrl ? String(data.imageUrl) : '',
        priority: data.priority || 'normal',
        status: data.status,
        publishedAt: toIsoString(data.publishedAt),
        expiresAt: data.expiresAt ? String(data.expiresAt) : '',
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const categories: CategoryItem[] = categoriesSnap.docs.map((d) => {
      const data = d.data();
      const name = String(data.name || '');
      const slug = String(data.slug || generateSlug(name));
      return {
        id: d.id,
        name,
        slug,
        iconName: String(data.iconName || 'Briefcase'),
        subcategories: Array.isArray(data.subcategories)
          ? data.subcategories.map((s) => String(s).trim()).filter(Boolean)
          : resolveDefaultSubcategories(name, slug),
        isActive: Boolean(data.isActive),
        order: Number(data.order || 0),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const logs: AdminLogItem[] = logsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        adminUid: String(data.adminUid),
        adminEmail: String(data.adminEmail),
        action: String(data.action),
        targetType: String(data.targetType),
        targetId: String(data.targetId),
        details: String(data.details),
        createdAt: toIsoString(data.createdAt),
      };
    });

    const newsCategories: NewsCategoryItem[] = newsCategoriesSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        slug: String(data.slug || ''),
        isActive: Boolean(data.isActive),
        order: Number(data.order || 0),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const news: NewsItem[] = newsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        slug: String(data.slug || ''),
        categoryId: String(data.categoryId || ''),
        categoryName: String(data.categoryName || ''),
        imageUrl: data.imageUrl ? String(data.imageUrl) : '',
        summary: String(data.summary || ''),
        content: String(data.content || ''),
        metaTitle: data.metaTitle ? String(data.metaTitle) : '',
        metaDescription: data.metaDescription ? String(data.metaDescription) : '',
        keywords: data.keywords ? String(data.keywords) : '',
        author: String(data.author || 'Redaksi CariKerjaan'),
        status: data.status || 'draft',
        publishedAt: toIsoString(data.publishedAt),
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    const ads: AdItem[] = adsSnap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        adType: (data.adType || 'poster') as AdType,
        imageUrl: data.imageUrl ? String(data.imageUrl) : '',
        videoUrl: data.videoUrl ? String(data.videoUrl) : '',
        headline: data.headline ? String(data.headline) : '',
        bodyText: data.bodyText ? String(data.bodyText) : '',
        ctaLabel: data.ctaLabel ? String(data.ctaLabel) : '',
        targetUrl: data.targetUrl ? String(data.targetUrl) : '',
        backgroundColor: data.backgroundColor ? String(data.backgroundColor) : '',
        placementPages: Array.isArray(data.placementPages)
          ? (data.placementPages.map(String) as AdPlacementPage[])
          : ['all'],
        deliveryMode: (data.deliveryMode || 'inline_top') as AdDeliveryMode,
        priority: Number(data.priority || 1),
        isActive: data.isActive !== false,
        startAt: data.startAt ? String(data.startAt) : '',
        endAt: data.endAt ? String(data.endAt) : '',
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt),
      };
    });

    return {
      users,
      jobSeekers,
      employers,
      jobs,
      reports,
      articles,
      announcements,
      categories,
      newsCategories,
      news,
      ads,
      logs,
      settings,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'admin_overview');
  }
}

export async function adminModerateJob(params: {
  adminUid: string;
  adminEmail: string;
  job: JobPosting;
  status: 'approved' | 'rejected' | 'suspended';
  reason?: string;
}): Promise<void> {
  const path = `jobs/${params.job.id}`;
  try {
    const employerSnap = await getDoc(doc(db, 'employers', params.job.employerUid));
    const isVerified =
      employerSnap.exists() && employerSnap.data().verificationStatus === 'verified';
    const updatePayload: Record<string, unknown> = {
      status: params.status,
      rejectionReason: (params.reason || '').slice(0, 500),
      companyVerified: isVerified,
      updatedAt: serverTimestamp(),
    };
    if (params.status === 'approved') {
      updatePayload.publishedAt = serverTimestamp();
    }
    await updateDoc(doc(db, 'jobs', params.job.id), updatePayload);
    notifyServerSync('jobs', params.job.id, 'upsert');
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: `MODERASI_LOWONGAN_${params.status.toUpperCase()}`,
      targetType: 'job',
      targetId: params.job.id,
      details: `Lowongan "${params.job.title}" (${params.job.companyId}) diubah ke status ${params.status}${params.reason ? ` dengan alasan: ${params.reason}` : ''}.`,
    });
    const statusLabel =
      params.status === 'approved'
        ? 'disetujui dan telah tayang di CariKerjaan.web.id'
        : params.status === 'rejected'
          ? 'ditolak oleh tim moderasi'
          : 'ditangguhkan sementara';
    await sendNotificationFromAdmin({
      recipientUid: params.job.employerUid,
      title: `Status Lowongan: ${params.job.title}`,
      message: `Lowongan "${params.job.title}" ${statusLabel}.${params.reason ? ` Catatan: ${params.reason}` : ''}`,
      type: params.status === 'approved' ? 'success' : 'warning',
      link: '/dashboard/penerbit',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminDeleteJob(params: {
  adminUid: string;
  adminEmail: string;
  job: JobPosting;
}): Promise<void> {
  const { adminUid, adminEmail, job } = params;
  const path = `jobs/${job.id}`;
  try {
    await deleteDoc(doc(db, 'jobs', job.id));
    notifyServerSync('jobs', job.id, 'delete');
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'HAPUS_LOWONGAN',
      targetType: 'job',
      targetId: job.id,
      details: `Lowongan "${job.title}" (${job.companyName} / ${job.companyId}) dihapus permanen oleh admin.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function adminUpdateEmployerVerification(params: {
  adminUid: string;
  adminEmail: string;
  employer: EmployerProfile;
  verificationStatus: VerificationStatus;
  reason?: string;
  isActive?: boolean;
}): Promise<void> {
  const path = `employers/${params.employer.uid}`;
  try {
    await updateDoc(doc(db, 'employers', params.employer.uid), {
      verificationStatus: params.verificationStatus,
      verificationReason: (params.reason || '').slice(0, 500),
      isActive: params.isActive !== undefined ? params.isActive : params.employer.isActive,
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: `VERIFIKASI_PERUSAHAAN_${params.verificationStatus.toUpperCase()}`,
      targetType: 'employer',
      targetId: params.employer.companyId,
      details: `Perusahaan ${params.employer.companyName} (${params.employer.companyId}) diubah status verifikasi ke ${params.verificationStatus}${params.reason ? `. Alasan: ${params.reason}` : ''}.`,
    });
    await sendNotificationFromAdmin({
      recipientUid: params.employer.uid,
      title: 'Pembaruan Verifikasi Perusahaan',
      message: `Status verifikasi ${params.employer.companyName} (${params.employer.companyId}) kini: ${params.verificationStatus}.${params.reason ? ` Catatan: ${params.reason}` : ''}`,
      type: params.verificationStatus === 'verified' ? 'success' : 'warning',
      link: '/dashboard/penerbit',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateUserStatus(params: {
  adminUid: string;
  adminEmail: string;
  targetUser: UserAccount;
  status: 'active' | 'blocked';
}): Promise<void> {
  const path = `users/${params.targetUser.uid}`;
  try {
    await updateDoc(doc(db, 'users', params.targetUser.uid), {
      status: params.status,
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: params.status === 'blocked' ? 'BLOKIR_PENGGUNA' : 'BUKA_BLOKIR_PENGGUNA',
      targetType: 'user',
      targetId: params.targetUser.uid,
      details: `Akun ${params.targetUser.email} (${params.targetUser.role}) diubah statusnya menjadi ${params.status}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminUpdateReportStatus(params: {
  adminUid: string;
  adminEmail: string;
  report: ReportItem;
  status: ReportStatus;
  adminNote: string;
}): Promise<void> {
  const path = `reports/${params.report.id}`;
  try {
    await updateDoc(doc(db, 'reports', params.report.id), {
      status: params.status,
      adminNote: params.adminNote.slice(0, 1000),
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: `TINDAK_LANJUT_LAPORAN_${params.status.toUpperCase()}`,
      targetType: 'report',
      targetId: params.report.id,
      details: `Laporan terhadap ${params.report.companyId} diperbarui ke status ${params.status}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function adminSaveArticle(params: {
  adminUid: string;
  adminEmail: string;
  article: Omit<ArticleItem, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt'> & { id?: string };
}): Promise<void> {
  const a = params.article;
  const path = a.id ? `articles/${a.id}` : 'articles';
  try {
    const cleanHtml = sanitizeRichHtml(a.content);
    const payload: Record<string, unknown> = {
      title: a.title.trim().slice(0, 180),
      slug: generateSlug(a.slug || a.title),
      thumbnailUrl: (a.thumbnailUrl || '').trim().slice(0, 500),
      summary: a.summary.trim().slice(0, 500),
      content: cleanHtml.slice(0, 30000),
      metaTitle: (a.metaTitle || a.title).trim().slice(0, 180),
      metaDescription: (a.metaDescription || a.summary).trim().slice(0, 320),
      keywords: (a.keywords || '').trim().slice(0, 300),
      author: a.author.trim().slice(0, 100),
      status: a.status,
      updatedAt: serverTimestamp(),
    };
    if (a.status === 'published') {
      payload.publishedAt = serverTimestamp();
    }
    if (a.id) {
      await updateDoc(doc(db, 'articles', a.id), payload);
      notifyServerSync('articles', a.id, 'upsert');
    } else {
      const ref = doc(collection(db, 'articles'));
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      notifyServerSync('articles', ref.id, 'upsert');
    }
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: a.id ? 'PERBARUI_ARTIKEL' : 'TERBITKAN_ARTIKEL',
      targetType: 'article',
      targetId: String(payload.slug),
      details: `Artikel "${a.title}" disimpan dengan status ${a.status}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteArticle(
  adminUid: string,
  adminEmail: string,
  article: ArticleItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', article.id));
    notifyServerSync('articles', article.id, 'delete');
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'HAPUS_ARTIKEL',
      targetType: 'article',
      targetId: article.id,
      details: `Artikel "${article.title}" dihapus.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${article.id}`);
  }
}

export async function adminSaveAnnouncement(params: {
  adminUid: string;
  adminEmail: string;
  announcement: Omit<AnnouncementItem, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt'> & {
    id?: string;
  };
}): Promise<void> {
  const item = params.announcement;
  const path = item.id ? `announcements/${item.id}` : 'announcements';
  try {
    const cleanHtml = sanitizeRichHtml(item.content);
    const payload: Record<string, unknown> = {
      title: item.title.trim().slice(0, 180),
      slug: generateSlug(item.slug || item.title),
      content: cleanHtml.slice(0, 15000),
      imageUrl: (item.imageUrl || '').trim().slice(0, 500),
      priority: item.priority,
      status: item.status,
      expiresAt: (item.expiresAt || '').trim().slice(0, 20),
      updatedAt: serverTimestamp(),
    };
    if (item.status === 'published') {
      payload.publishedAt = serverTimestamp();
    }
    if (item.id) {
      await updateDoc(doc(db, 'announcements', item.id), payload);
      notifyServerSync('announcements', item.id, 'upsert');
    } else {
      const ref = doc(collection(db, 'announcements'));
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      notifyServerSync('announcements', ref.id, 'upsert');
    }
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: item.id ? 'PERBARUI_PENGUMUMAN' : 'TERBITKAN_PENGUMUMAN',
      targetType: 'announcement',
      targetId: String(payload.slug),
      details: `Pengumuman "${item.title}" disimpan (${item.status}).`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteAnnouncement(
  adminUid: string,
  adminEmail: string,
  announcement: AnnouncementItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'announcements', announcement.id));
    notifyServerSync('announcements', announcement.id, 'delete');
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'HAPUS_PENGUMUMAN',
      targetType: 'announcement',
      targetId: announcement.id,
      details: `Pengumuman "${announcement.title}" dihapus.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `announcements/${announcement.id}`);
  }
}

export async function adminSaveCategory(params: {
  adminUid: string;
  adminEmail: string;
  category: {
    id?: string;
    name: string;
    slug?: string;
    iconName: string;
    subcategories?: string[];
    isActive: boolean;
    order: number;
  };
}): Promise<void> {
  const c = params.category;
  try {
    const cleanName = c.name.trim().slice(0, 80);
    const baseSlug = (generateSlug(c.slug?.trim() || cleanName) || 'kategori').slice(0, 90);
    const existingSnap = await getDocs(query(collection(db, 'categories'), limit(200)));
    const takenSlugs = new Set(
      existingSnap.docs
        .filter((d) => d.id !== c.id)
        .map((d) => String(d.data().slug || '').toLowerCase())
    );
    let uniqueSlug = baseSlug;
    let counter = 2;
    while (takenSlugs.has(uniqueSlug.toLowerCase())) {
      uniqueSlug = `${baseSlug.slice(0, 88)}-${counter}`;
      counter += 1;
    }

    const cleanSubcategories = Array.from(
      new Set(
        (c.subcategories || [])
          .map((item) => item.trim().slice(0, 80))
          .filter(Boolean)
      )
    ).slice(0, 30);

    const payload = {
      name: cleanName,
      slug: uniqueSlug,
      iconName: c.iconName.trim().slice(0, 60) || 'Briefcase',
      subcategories: cleanSubcategories,
      isActive: Boolean(c.isActive),
      order: Math.max(0, Math.min(1000, Number(c.order || 0))),
      updatedAt: serverTimestamp(),
    };

    if (c.id) {
      const targetRef = doc(db, 'categories', c.id);
      const targetSnap = await getDoc(targetRef);
      if (targetSnap.exists()) {
        await updateDoc(targetRef, payload);
      } else {
        await setDoc(targetRef, { ...payload, createdAt: serverTimestamp() });
      }
    } else {
      const ref = doc(collection(db, 'categories'));
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: c.id ? 'PERBARUI_KATEGORI' : 'TAMBAH_KATEGORI',
      targetType: 'category',
      targetId: uniqueSlug,
      details: `Kategori "${cleanName}" (/${uniqueSlug}) dengan ${cleanSubcategories.length} subkategori disimpan.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
  }
}

export async function adminSyncDefaultCategories(params: {
  adminUid: string;
  adminEmail: string;
}): Promise<number> {
  try {
    const existingSnap = await getDocs(query(collection(db, 'categories'), limit(200)));
    const existingSlugs = new Set(
      existingSnap.docs.map((d) => String(d.data().slug || d.id).toLowerCase())
    );
    const existingNames = new Set(
      existingSnap.docs.map((d) => normalizeCategoryKey(String(d.data().name || '')))
    );

    let addedCount = 0;
    for (let i = 0; i < DEFAULT_JOB_CATEGORIES.length; i += 1) {
      const def = DEFAULT_JOB_CATEGORIES[i];
      if (
        existingSlugs.has(def.slug.toLowerCase()) ||
        existingNames.has(normalizeCategoryKey(def.name))
      ) {
        continue;
      }
      await setDoc(doc(db, 'categories', def.slug), {
        name: def.name,
        slug: def.slug,
        iconName: def.iconName,
        subcategories: def.subcategories,
        isActive: true,
        order: i + 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      addedCount += 1;
    }

    if (addedCount > 0) {
      await writeAdminLog({
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'SINKRON_40_KATEGORI',
        targetType: 'category',
        targetId: 'default-40',
        details: `Menyinkronkan ${addedCount} kategori standar Indonesia ke database.`,
      });
    }
    return addedCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'categories');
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
      action: 'HAPUS_KATEGORI',
      targetType: 'category',
      targetId: category.id,
      details: `Kategori "${category.name}" dihapus.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `categories/${category.id}`);
  }
}

export async function adminSaveSiteSettings(params: {
  adminUid: string;
  adminEmail: string;
  settings: Omit<SiteSettings, 'updatedAt'>;
}): Promise<void> {
  try {
    await setDoc(doc(db, 'siteSettings', 'general'), {
      siteName: params.settings.siteName.trim().slice(0, 100),
      slogan: params.settings.slogan.trim().slice(0, 200),
      contactEmail: params.settings.contactEmail.trim().slice(0, 200),
      contactWhatsapp: params.settings.contactWhatsapp.trim().slice(0, 20),
      location: params.settings.location.trim().slice(0, 150),
      announcementBanner: (params.settings.announcementBanner || '').trim().slice(0, 300),
      maintenanceMode: Boolean(params.settings.maintenanceMode),
      googleSearchConsoleVerification: (params.settings.googleSearchConsoleVerification || '')
        .trim()
        .slice(0, 200),
      updatedAt: serverTimestamp(),
    });
    notifyServerSync('siteSettings', 'general', 'upsert');
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: 'PERBARUI_PENGATURAN_SITUS',
      targetType: 'siteSettings',
      targetId: 'general',
      details: 'Pengaturan global situs CariKerjaan.web.id diperbarui.',
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'siteSettings/general');
  }
}

export async function adminBroadcastNotification(params: {
  adminUid: string;
  adminEmail: string;
  recipientUid: string;
  title: string;
  message: string;
  type: NotificationItem['type'];
  link?: string;
}): Promise<void> {
  try {
    await sendNotificationFromAdmin({
      recipientUid: params.recipientUid,
      title: params.title,
      message: params.message,
      type: params.type,
      link: params.link,
    });
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: 'KIRIM_NOTIFIKASI',
      targetType: 'notification',
      targetId: params.recipientUid,
      details: `Notifikasi "${params.title}" dikirim ke UID ${params.recipientUid}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'notifications');
  }
}

export async function adminDeleteCompany(params: {
  adminUid: string;
  adminEmail: string;
  employer: EmployerProfile;
}): Promise<void> {
  const { adminUid, adminEmail, employer } = params;
  const path = `employers/${employer.uid}`;
  try {
    const jobQueries = [
      getDocs(
        query(collection(db, 'jobs'), where('employerUid', '==', employer.uid), limit(200))
      ),
    ];
    if (employer.slug) {
      jobQueries.push(
        getDocs(
          query(collection(db, 'jobs'), where('companySlug', '==', employer.slug), limit(200))
        )
      );
    }
    const jobSnaps = await Promise.all(jobQueries);
    const uniqueJobIds = new Set<string>();
    for (const snap of jobSnaps) {
      for (const jobDoc of snap.docs) {
        if (uniqueJobIds.has(jobDoc.id)) continue;
        uniqueJobIds.add(jobDoc.id);
        await deleteDoc(doc(db, 'jobs', jobDoc.id));
      }
    }

    await deleteDoc(doc(db, 'employers', employer.uid));
    if (employer.companyId) {
      await deleteDoc(doc(db, 'companyIds', employer.companyId)).catch(() => {});
    }

    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'HAPUS_PERUSAHAAN',
      targetType: 'employer',
      targetId: employer.companyId || employer.uid,
      details: `Perusahaan "${employer.companyName}" (${employer.companyId}) dan ${uniqueJobIds.size} lowongan terkait dihapus permanen.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

async function ensureVerifiedAdminCompanyRecord(params: {
  companyName: string;
  companySlug: string;
  requestedCompanyId?: string;
  logoUrl?: string;
  workAddress: string;
  province: string;
  city: string;
  district: string;
  whatsappNumber?: string;
}): Promise<{ employerUid: string; companyId: string; companySlug: string }> {
  const cleanName = params.companyName.trim().slice(0, 150);
  const cleanSlug = params.companySlug.slice(0, 200);
  const candidateDocId = (cleanSlug.slice(0, 128).replace(/-+$/, '') || 'resmi-perusahaan').slice(
    0,
    128
  );

  // 1. Check if requested CKWI ID already maps to an existing employer
  const validRequestedCkwi =
    params.requestedCompanyId &&
    /^CKWI-\d{8}$/.test(params.requestedCompanyId) &&
    params.requestedCompanyId !== 'CKWI-00000000'
      ? params.requestedCompanyId
      : '';

  let existingEmployerSnap = null as Awaited<ReturnType<typeof getDoc>> | null;
  if (validRequestedCkwi) {
    const byCkwi = await getDocs(
      query(collection(db, 'employers'), where('companyId', '==', validRequestedCkwi), limit(1))
    );
    if (!byCkwi.empty) {
      existingEmployerSnap = byCkwi.docs[0];
    }
  }
  if (!existingEmployerSnap) {
    const bySlug = await getDocs(
      query(collection(db, 'employers'), where('slug', '==', cleanSlug), limit(1))
    );
    if (!bySlug.empty) {
      existingEmployerSnap = bySlug.docs[0];
    }
  }
  if (!existingEmployerSnap) {
    const directDoc = await getDoc(doc(db, 'employers', candidateDocId));
    if (directDoc.exists()) {
      existingEmployerSnap = directDoc;
    }
  }

  const normalizedAddressRaw = `${params.workAddress.trim()}${
    params.workAddress.trim().length < 5 ? `, ${params.city.trim()}, ${params.province.trim()}` : ''
  }`.trim();
  const safeAddress = (normalizedAddressRaw.length >= 5 ? normalizedAddressRaw : `${normalizedAddressRaw} Indonesia`).slice(
    0,
    300
  );
  const safeProvince = (params.province.trim().length >= 2 ? params.province.trim() : 'Indonesia').slice(0, 100);
  const safeCity = (params.city.trim().length >= 2 ? params.city.trim() : 'Indonesia').slice(0, 100);
  const safeDistrict = (params.district.trim().length >= 2 ? params.district.trim() : safeCity).slice(0, 100);
  const cleanWa = (params.whatsappNumber || '').trim();
  const safePhone = (cleanWa.length >= 6 ? cleanWa : '00000000').slice(0, 25);
  const safeWhatsapp = (cleanWa.length >= 8 ? cleanWa : '0000000000').slice(0, 20);
  const cleanLogo = (params.logoUrl || '').trim();
  const safeLogoUrl = (
    cleanLogo.length >= 10 ? cleanLogo : `${SITE_CONFIG.domain}/favicon-192x192.png`
  ).slice(0, 500);
  const safeDescription = `Perusahaan resmi penerbit lowongan kerja ${cleanName} di ${safeCity}, ${safeProvince} yang telah terverifikasi di CariKerjaan.web.id.`.slice(
    0,
    4000
  );

  if (existingEmployerSnap && existingEmployerSnap.exists()) {
    const existingData = existingEmployerSnap.data() as DocumentData;
    const existingUid = String(existingData.uid || existingEmployerSnap.id);
    const existingCompanyId = String(existingData.companyId);
    const existingSlug = String(existingData.slug || cleanSlug);
    const isAdminManagedCompany = existingUid === candidateDocId || existingUid.startsWith('resmi-');

    if (isAdminManagedCompany) {
      await updateDoc(doc(db, 'employers', existingEmployerSnap.id), {
        companyName: cleanName,
        slug: existingSlug,
        address: safeAddress,
        province: safeProvince,
        city: safeCity,
        district: safeDistrict,
        phone: cleanWa.length >= 6 ? safePhone : String(existingData.phone || safePhone),
        whatsapp: cleanWa.length >= 8 ? safeWhatsapp : String(existingData.whatsapp || safeWhatsapp),
        logoUrl: cleanLogo.length >= 10 ? safeLogoUrl : String(existingData.logoUrl || safeLogoUrl),
        description: String(existingData.description || safeDescription),
        verificationStatus: 'verified',
        verificationReason: 'Terverifikasi resmi oleh administrator CariKerjaan.web.id.',
        isActive: true,
        updatedAt: serverTimestamp(),
      });
    } else if (existingData.verificationStatus !== 'verified' || existingData.isActive === false) {
      await updateDoc(doc(db, 'employers', existingEmployerSnap.id), {
        verificationStatus: 'verified',
        verificationReason: 'Terverifikasi resmi oleh administrator CariKerjaan.web.id.',
        isActive: true,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      employerUid: existingUid,
      companyId: existingCompanyId,
      companySlug: existingSlug,
    };
  }

  // 2. Create new companyIds + verified employers document atomically
  const employerRef = doc(db, 'employers', candidateDocId);
  let createdCompanyId = '';

  const candidateIdsToTry: string[] = [];
  if (validRequestedCkwi) {
    candidateIdsToTry.push(validRequestedCkwi);
  }
  for (let i = 0; i < 6; i += 1) {
    candidateIdsToTry.push(generateCandidateCkwiId());
  }

  for (const candidateCkwi of candidateIdsToTry) {
    const companyIdRef = doc(db, 'companyIds', candidateCkwi);
    try {
      await runTransaction(db, async (tx) => {
        const idSnap = await tx.get(companyIdRef);
        if (idSnap.exists()) {
          throw new Error('CKWI_COLLISION');
        }
        tx.set(companyIdRef, {
          companyId: candidateCkwi,
          employerUid: candidateDocId,
          createdAt: serverTimestamp(),
        });
        tx.set(employerRef, {
          uid: candidateDocId,
          companyId: candidateCkwi,
          companyName: cleanName,
          slug: cleanSlug,
          address: safeAddress,
          province: safeProvince,
          city: safeCity,
          district: safeDistrict,
          phone: safePhone,
          whatsapp: safeWhatsapp,
          logoUrl: safeLogoUrl,
          description: safeDescription,
          verificationStatus: 'verified',
          verificationReason: 'Terverifikasi resmi oleh administrator CariKerjaan.web.id.',
          isActive: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      createdCompanyId = candidateCkwi;
      break;
    } catch (err) {
      if (err instanceof Error && err.message === 'CKWI_COLLISION') {
        continue;
      }
      throw err;
    }
  }

  if (!createdCompanyId) {
    throw new Error('Gagal membuat ID perusahaan unik CKWI untuk perusahaan ini.');
  }

  return {
    employerUid: candidateDocId,
    companyId: createdCompanyId,
    companySlug: cleanSlug,
  };
}

export async function adminSyncCompaniesFromJobs(params: {
  adminUid: string;
  adminEmail: string;
}): Promise<number> {
  try {
    const [empSnap, jobsSnap] = await Promise.all([
      getDocs(collection(db, 'employers')),
      getDocs(query(collection(db, 'jobs'), where('status', '==', 'approved'), limit(200))),
    ]);

    const existingSlugs = new Set<string>();
    const existingNames = new Set<string>();
    for (const d of empSnap.docs) {
      const data = d.data();
      if (data.slug) existingSlugs.add(String(data.slug).toLowerCase());
      if (data.companyName) existingNames.add(String(data.companyName).trim().toLowerCase());
    }

    let createdCount = 0;
    for (const jobDoc of jobsSnap.docs) {
      const job = mapJobDoc(jobDoc);
      const slugKey = (job.companySlug || '').trim().toLowerCase();
      const nameKey = (job.companyName || '').trim().toLowerCase();
      if (!nameKey) continue;
      if ((slugKey && existingSlugs.has(slugKey)) || existingNames.has(nameKey)) {
        continue;
      }

      const resolvedSlug = slugKey || `resmi-${generateSlug(job.companyName)}`;
      const synced = await ensureVerifiedAdminCompanyRecord({
        companyName: job.companyName,
        companySlug: resolvedSlug,
        requestedCompanyId: job.companyId,
        logoUrl: job.companyLogoUrl,
        workAddress: job.workAddress,
        province: job.province,
        city: job.city,
        district: job.district,
        whatsappNumber: job.whatsappNumber,
      });

      await updateDoc(doc(db, 'jobs', job.id), {
        companyId: synced.companyId,
        companySlug: synced.companySlug,
        companyVerified: true,
        updatedAt: serverTimestamp(),
      });

      existingSlugs.add(synced.companySlug.toLowerCase());
      existingNames.add(nameKey);
      createdCount += 1;
    }

    if (createdCount > 0) {
      await writeAdminLog({
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'SINKRON_PERUSAHAAN_ADMIN',
        targetType: 'employer',
        targetId: 'batch',
        details: `${createdCount} perusahaan dari lowongan admin disinkronkan ke Daftar Perusahaan terverifikasi.`,
      });
    }

    return createdCount;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'employers');
  }
}

export async function adminCreateOrUpdateDirectJob(params: {
  adminUid: string;
  adminEmail: string;
  job: {
    id?: string;
    companyName: string;
    companyLogoUrl: string;
    companyId?: string;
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
    jobType: JobPosting['jobType'];
    workSystem: JobPosting['workSystem'];
    applyMethod?: ApplyMethod;
    whatsappNumber?: string;
    applyEmail?: string;
    applyUrl?: string;
    deadline: string;
    status: JobStatus;
  };
}): Promise<JobPosting> {
  const j = params.job;
  const path = j.id ? `jobs/${j.id}` : 'jobs';
  try {
    const resolvedMethod: ApplyMethod = j.applyMethod || 'whatsapp';
    const cleanCompanySlug = `resmi-${generateSlug(j.companyName)}`;

    const syncedEmployer = await ensureVerifiedAdminCompanyRecord({
      companyName: j.companyName,
      companySlug: cleanCompanySlug,
      requestedCompanyId: j.companyId,
      logoUrl: j.companyLogoUrl,
      workAddress: j.workAddress,
      province: j.province,
      city: j.city,
      district: j.district,
      whatsappNumber: j.whatsappNumber,
    });

    const cleanPayload: Record<string, unknown> = {
      companyId: syncedEmployer.companyId,
      companyName: j.companyName.trim().slice(0, 150),
      companySlug: syncedEmployer.companySlug.slice(0, 180),
      companyLogoUrl: (j.companyLogoUrl || '').trim().slice(0, 500),
      companyVerified: true,
      title: j.title.trim().slice(0, 160),
      position: j.position.trim().slice(0, 120),
      category: j.category.trim().slice(0, 80),
      subcategory: (j.subcategory || '').trim().slice(0, 80),
      description: j.description.trim().slice(0, 10000),
      requirements: j.requirements.trim().slice(0, 6000),
      hideSalary: Boolean(j.hideSalary),
      workAddress: j.workAddress.trim().slice(0, 300),
      province: j.province.trim().slice(0, 100),
      city: j.city.trim().slice(0, 100),
      district: j.district.trim().slice(0, 100),
      minEducation: j.minEducation.trim().slice(0, 60),
      minAge: Math.max(15, Math.min(80, Number(j.minAge || 18))),
      maxAge: Math.max(15, Math.min(99, Number(j.maxAge || 45))),
      experience: (j.experience || '').trim().slice(0, 200),
      jobType: j.jobType,
      workSystem: j.workSystem,
      applyMethod: resolvedMethod,
      whatsappNumber: (j.whatsappNumber || '').trim().slice(0, 20),
      applyEmail: (j.applyEmail || '').trim().slice(0, 200),
      applyUrl: (j.applyUrl || '').trim().slice(0, 500),
      deadline: j.deadline.trim(),
      status: j.status,
      rejectionReason: '',
      updatedAt: serverTimestamp(),
    };

    if (typeof j.salaryMin === 'number' && j.salaryMin > 0) {
      cleanPayload.salaryMin = j.salaryMin;
    }
    if (typeof j.salaryMax === 'number' && j.salaryMax > 0) {
      cleanPayload.salaryMax = j.salaryMax;
    }
    if (typeof j.headcount === 'number' && j.headcount >= 1) {
      cleanPayload.headcount = j.headcount;
    }
    if (j.status === 'approved') {
      cleanPayload.publishedAt = serverTimestamp();
    }

    let savedDoc: JobPosting;
    if (j.id) {
      const ref = doc(db, 'jobs', j.id);
      const snap = await getDoc(ref);
      const existingData = snap.data() || {};
      cleanPayload.slug =
        existingData.slug ||
        `${generateSlug(`${j.title}-${j.city}`)}-${j.id.slice(0, 6).toLowerCase()}`;
      await updateDoc(ref, cleanPayload);
      const updated = await getDoc(ref);
      savedDoc = mapJobDoc({ id: updated.id, data: () => updated.data() || {} });
    } else {
      const newRef = doc(collection(db, 'jobs'));
      const uniqueSuffix = newRef.id.slice(0, 6).toLowerCase();
      const slug = `${generateSlug(`${j.title}-${j.city}`)}-${uniqueSuffix}`;
      await setDoc(newRef, {
        ...cleanPayload,
        slug,
        employerUid: syncedEmployer.employerUid,
        viewsCount: 0,
        savedCount: 0,
        createdAt: serverTimestamp(),
      });
      const created = await getDoc(newRef);
      savedDoc = mapJobDoc({ id: created.id, data: () => created.data() || {} });
    }

    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: j.id ? 'PERBARUI_LOKER_ADMIN' : 'TERBITKAN_LOKER_ADMIN',
      targetType: 'job',
      targetId: savedDoc.id,
      details: `Admin menerbitkan lowongan "${j.title}" untuk perusahaan terverifikasi "${j.companyName}" (${syncedEmployer.companyId}).`,
    });

    return savedDoc;
  } catch (error) {
    handleFirestoreError(error, j.id ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function getActiveNewsCategories(): Promise<NewsCategoryItem[]> {
  const mapNewsCat = (id: string, data: DocumentData): NewsCategoryItem => ({
    id,
    name: String(data.name || ''),
    slug: String(data.slug || ''),
    isActive: Boolean(data.isActive),
    order: Number(data.order || 0),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  });
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'newsCategories',
      limit: 40,
      primaryFn: async () => {
        const q = query(
          collection(db, 'newsCategories'),
          where('isActive', '==', true),
          limit(40)
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => mapNewsCat(d.id, d.data())).sort((a, b) => a.order - b.order);
      },
      mapBackupItems: (items) =>
        items
          .map((item) => mapNewsCat(String(item.id || ''), item as DocumentData))
          .sort((a, b) => a.order - b.order),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'newsCategories');
  }
}

export async function adminSaveNewsCategory(params: {
  adminUid: string;
  adminEmail: string;
  category: { id?: string; name: string; slug?: string; isActive: boolean; order: number };
}): Promise<void> {
  const c = params.category;
  try {
    const slug = generateSlug(c.slug || c.name);
    const payload = {
      name: c.name.trim().slice(0, 80),
      slug,
      isActive: Boolean(c.isActive),
      order: Math.max(0, Math.min(1000, Number(c.order || 0))),
      updatedAt: serverTimestamp(),
    };
    if (c.id) {
      await updateDoc(doc(db, 'newsCategories', c.id), payload);
      notifyServerSync('newsCategories', c.id, 'upsert');
    } else {
      const ref = doc(collection(db, 'newsCategories'));
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      notifyServerSync('newsCategories', ref.id, 'upsert');
    }
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: c.id ? 'PERBARUI_KATEGORI_BERITA' : 'TAMBAH_KATEGORI_BERITA',
      targetType: 'newsCategory',
      targetId: slug,
      details: `Kategori berita CariKabar "${c.name}" disimpan.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'newsCategories');
  }
}

export async function adminDeleteNewsCategory(
  adminUid: string,
  adminEmail: string,
  category: NewsCategoryItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'newsCategories', category.id));
    notifyServerSync('newsCategories', category.id, 'delete');
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'HAPUS_KATEGORI_BERITA',
      targetType: 'newsCategory',
      targetId: category.id,
      details: `Kategori berita CariKabar "${category.name}" dihapus.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `newsCategories/${category.id}`);
  }
}

export async function getPublishedNews(pageLimit = 30): Promise<NewsItem[]> {
  const mapNews = (d: { id: string; data: () => Record<string, unknown> }): NewsItem => {
    const data = d.data();
    return {
      id: d.id,
      title: String(data.title || ''),
      slug: String(data.slug || ''),
      categoryId: String(data.categoryId || ''),
      categoryName: String(data.categoryName || ''),
      imageUrl: data.imageUrl ? String(data.imageUrl) : '',
      summary: String(data.summary || ''),
      content: String(data.content || ''),
      metaTitle: data.metaTitle ? String(data.metaTitle) : '',
      metaDescription: data.metaDescription ? String(data.metaDescription) : '',
      keywords: data.keywords ? String(data.keywords) : '',
      author: String(data.author || 'Redaksi CariKerjaan'),
      status: data.status as NewsItem['status'],
      publishedAt: toIsoString(data.publishedAt),
      createdAt: toIsoString(data.createdAt),
      updatedAt: toIsoString(data.updatedAt),
    };
  };

  try {
    return await executeClientPublicReadWithFallback({
      collection: 'news',
      limit: pageLimit,
      primaryFn: async () => {
        try {
          const q = query(
            collection(db, 'news'),
            where('status', '==', 'published'),
            orderBy('publishedAt', 'desc'),
            limit(pageLimit)
          );
          const snap = await getDocs(q);
          return snap.docs.map(mapNews);
        } catch (error) {
          const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
          if (message.includes('index') || message.includes('failed-precondition')) {
            const fallbackQ = query(
              collection(db, 'news'),
              where('status', '==', 'published'),
              limit(Math.max(pageLimit, 100))
            );
            const snap = await getDocs(fallbackQ);
            return snap.docs
              .map(mapNews)
              .sort((a, b) =>
                (b.publishedAt || b.createdAt || '').localeCompare(a.publishedAt || a.createdAt || '')
              )
              .slice(0, pageLimit);
          }
          throw error;
        }
      },
      mapBackupItems: (items) =>
        items
          .map((item) => mapNews(toBackupSnap(item)))
          .sort((a, b) =>
            (b.publishedAt || b.createdAt || '').localeCompare(a.publishedAt || a.createdAt || '')
          )
          .slice(0, pageLimit),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'news');
  }
}

export async function getNewsBySlug(slug: string): Promise<NewsItem | null> {
  const mapNewsItem = (id: string, data: DocumentData): NewsItem => ({
    id,
    title: String(data.title || ''),
    slug: String(data.slug || ''),
    categoryId: String(data.categoryId || ''),
    categoryName: String(data.categoryName || ''),
    imageUrl: data.imageUrl ? String(data.imageUrl) : '',
    summary: String(data.summary || ''),
    content: String(data.content || ''),
    metaTitle: data.metaTitle ? String(data.metaTitle) : '',
    metaDescription: data.metaDescription ? String(data.metaDescription) : '',
    keywords: data.keywords ? String(data.keywords) : '',
    author: String(data.author || 'Redaksi CariKerjaan'),
    status: data.status,
    publishedAt: toIsoString(data.publishedAt),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  });
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'news',
      filters: { slug },
      limit: 3,
      primaryFn: async () => {
        const q = query(
          collection(db, 'news'),
          where('status', '==', 'published'),
          where('slug', '==', slug),
          limit(1)
        );
        const snap = await getDocs(q);
        if (snap.empty) return null;
        return mapNewsItem(snap.docs[0].id, snap.docs[0].data());
      },
      mapBackupItems: (items) =>
        items.length > 0 ? mapNewsItem(String(items[0].id || ''), items[0] as DocumentData) : null,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `news?slug=${slug}`);
  }
}

export async function adminSaveNews(params: {
  adminUid: string;
  adminEmail: string;
  news: Omit<NewsItem, 'id' | 'createdAt' | 'updatedAt' | 'publishedAt'> & { id?: string };
}): Promise<void> {
  const n = params.news;
  const path = n.id ? `news/${n.id}` : 'news';
  try {
    const cleanHtml = sanitizeRichHtml(n.content);
    const slug = generateSlug(n.slug || n.title);
    const payload: Record<string, unknown> = {
      title: n.title.trim().slice(0, 180),
      slug: slug.slice(0, 200),
      categoryId: n.categoryId.trim().slice(0, 128),
      categoryName: n.categoryName.trim().slice(0, 80),
      imageUrl: (n.imageUrl || '').trim().slice(0, 500),
      summary: n.summary.trim().slice(0, 500),
      content: cleanHtml.slice(0, 30000),
      metaTitle: (n.metaTitle || n.title).trim().slice(0, 180),
      metaDescription: (n.metaDescription || n.summary).trim().slice(0, 320),
      keywords: (n.keywords || '').trim().slice(0, 300),
      author: n.author.trim().slice(0, 100) || 'Redaksi CariKerjaan',
      status: n.status,
      updatedAt: serverTimestamp(),
    };
    if (n.status === 'published') {
      payload.publishedAt = serverTimestamp();
    }
    if (n.id) {
      await updateDoc(doc(db, 'news', n.id), payload);
      notifyServerSync('news', n.id, 'upsert');
    } else {
      const ref = doc(collection(db, 'news'));
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
      notifyServerSync('news', ref.id, 'upsert');
    }
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: n.id ? 'PERBARUI_BERITA_CARIKABAR' : 'TERBITKAN_BERITA_CARIKABAR',
      targetType: 'news',
      targetId: String(payload.slug),
      details: `Berita CariKabar "${n.title}" (${n.categoryName}) disimpan (${n.status}).`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminDeleteNews(
  adminUid: string,
  adminEmail: string,
  newsItem: NewsItem
): Promise<void> {
  try {
    await deleteDoc(doc(db, 'news', newsItem.id));
    notifyServerSync('news', newsItem.id, 'delete');
    await writeAdminLog({
      adminUid,
      adminEmail,
      action: 'HAPUS_BERITA_CARIKABAR',
      targetType: 'news',
      targetId: newsItem.id,
      details: `Berita CariKabar "${newsItem.title}" dihapus.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `news/${newsItem.id}`);
  }
}

export async function getActiveAds(): Promise<AdItem[]> {
  const mapAd = (id: string, data: DocumentData): AdItem => ({
    id,
    title: String(data.title || ''),
    adType: (data.adType || 'poster') as AdType,
    imageUrl: data.imageUrl ? String(data.imageUrl) : '',
    videoUrl: data.videoUrl ? String(data.videoUrl) : '',
    headline: data.headline ? String(data.headline) : '',
    bodyText: data.bodyText ? String(data.bodyText) : '',
    ctaLabel: data.ctaLabel ? String(data.ctaLabel) : '',
    targetUrl: data.targetUrl ? String(data.targetUrl) : '',
    backgroundColor: data.backgroundColor ? String(data.backgroundColor) : '',
    placementPages: Array.isArray(data.placementPages)
      ? (data.placementPages.map(String) as AdPlacementPage[])
      : (['all'] as AdPlacementPage[]),
    deliveryMode: (data.deliveryMode || 'inline_top') as AdDeliveryMode,
    priority: Number(data.priority || 1),
    isActive: Boolean(data.isActive),
    startAt: data.startAt ? String(data.startAt) : '',
    endAt: data.endAt ? String(data.endAt) : '',
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  });
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'ads',
      limit: 50,
      primaryFn: async () => {
        const q = query(
          collection(db, 'ads'),
          where('isActive', '==', true),
          limit(50)
        );
        const snap = await getDocs(q);
        return snap.docs.map((d) => mapAd(d.id, d.data())).sort((a, b) => a.priority - b.priority);
      },
      mapBackupItems: (items) =>
        items
          .map((item) => mapAd(String(item.id || ''), item as DocumentData))
          .sort((a, b) => a.priority - b.priority),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'ads');
  }
}

export async function adminSaveAd(params: {
  adminUid: string;
  adminEmail: string;
  ad: Omit<AdItem, 'id' | 'createdAt' | 'updatedAt'> & { id?: string };
}): Promise<void> {
  const ad = params.ad;
  const path = ad.id ? `ads/${ad.id}` : 'ads';
  try {
    const payload = {
      title: ad.title.trim().slice(0, 140),
      adType: ad.adType,
      imageUrl: (ad.imageUrl || '').trim().slice(0, 500),
      videoUrl: (ad.videoUrl || '').trim().slice(0, 500),
      headline: (ad.headline || '').trim().slice(0, 180),
      bodyText: (ad.bodyText || '').trim().slice(0, 1000),
      ctaLabel: (ad.ctaLabel || '').trim().slice(0, 60),
      targetUrl: (ad.targetUrl || '').trim().slice(0, 500),
      backgroundColor: (ad.backgroundColor || '').trim().slice(0, 20),
      placementPages: ad.placementPages.length > 0 ? ad.placementPages.slice(0, 20) : ['all'],
      deliveryMode: ad.deliveryMode,
      priority: Math.max(0, Math.min(1000, Number(ad.priority || 1))),
      isActive: Boolean(ad.isActive),
      startAt: (ad.startAt || '').trim().slice(0, 40),
      endAt: (ad.endAt || '').trim().slice(0, 40),
      updatedAt: serverTimestamp(),
    };
    if (ad.id) {
      await updateDoc(doc(db, 'ads', ad.id), payload);
    } else {
      const ref = doc(collection(db, 'ads'));
      await setDoc(ref, { ...payload, createdAt: serverTimestamp() });
    }
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: ad.id ? 'PERBARUI_IKLAN' : 'TAMBAH_IKLAN',
      targetType: 'ad',
      targetId: ad.id || payload.title,
      details: `Iklan "${ad.title}" (${ad.adType} / ${ad.deliveryMode}) disimpan.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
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
      action: 'HAPUS_IKLAN',
      targetType: 'ad',
      targetId: ad.id,
      details: `Iklan "${ad.title}" dihapus.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `ads/${ad.id}`);
  }
}

// ============================================================
// CariShop — TikTok Shop Picks
// ============================================================

export interface CarishopFetchedMetadataResponse {
  ok: boolean;
  resolvedUrl?: string;
  name?: string;
  imageUrl?: string;
  description?: string;
  price?: number;
  originalPrice?: number;
  warning?: string;
  error?: string;
}

export const RECOMMENDED_CARISHOP_CATEGORIES: Array<{ name: string; sortOrder: number }> = [
  { name: 'Fashion Pria', sortOrder: 1 },
  { name: 'Fashion Wanita', sortOrder: 2 },
  { name: 'Elektronik', sortOrder: 3 },
  { name: 'Kecantikan', sortOrder: 4 },
  { name: 'Rumah Tangga', sortOrder: 5 },
  { name: 'Aksesoris', sortOrder: 6 },
  { name: 'Lainnya', sortOrder: 7 },
];

function mapCarishopCategoryDoc(d: {
  id: string;
  data: () => Record<string, unknown>;
}): CarishopCategory {
  const data = d.data();
  return {
    id: d.id,
    name: String(data.name || ''),
    slug: String(data.slug || ''),
    sortOrder: Number(data.sortOrder ?? 0),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

function mapCarishopProductDoc(d: {
  id: string;
  data: () => Record<string, unknown>;
}): CarishopProduct {
  const data = d.data();
  const safeAffiliate = isSafeHttpUrl(String(data.affiliateUrl || ''))
    ? String(data.affiliateUrl)
    : '';
  const safeImage = isSafeHttpUrl(String(data.imageUrl || ''))
    ? String(data.imageUrl)
    : '';
  return {
    id: d.id,
    name: String(data.name || ''),
    slug: String(data.slug || ''),
    affiliateUrl: safeAffiliate,
    imageUrl: safeImage,
    description: data.description ? String(data.description) : '',
    price: typeof data.price === 'number' && data.price > 0 ? data.price : undefined,
    originalPrice:
      typeof data.originalPrice === 'number' && data.originalPrice > 0
        ? data.originalPrice
        : undefined,
    categoryId: String(data.categoryId || ''),
    categoryName: data.categoryName ? String(data.categoryName) : '',
    label: data.label ? String(data.label) : '',
    isFeatured: Boolean(data.isFeatured),
    isPublished: Boolean(data.isPublished),
    clickCount: Number(data.clickCount || 0),
    createdAt: toIsoString(data.createdAt),
    updatedAt: toIsoString(data.updatedAt),
  };
}

export async function getPublicCarishopCategories(): Promise<CarishopCategory[]> {
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'carishop_categories',
      limit: 100,
      primaryFn: async () => {
        const snap = await getDocs(query(collection(db, 'carishop_categories'), limit(100)));
        return snap.docs
          .map(mapCarishopCategoryDoc)
          .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'id'));
      },
      mapBackupItems: (items) =>
        items
          .map((item) => mapCarishopCategoryDoc(toBackupSnap(item)))
          .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'id')),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'carishop_categories');
  }
}

export async function getPublicCarishopProducts(maxRows = 200): Promise<CarishopProduct[]> {
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'carishop_products',
      limit: maxRows,
      primaryFn: async () => {
        try {
          const q = query(
            collection(db, 'carishop_products'),
            where('isPublished', '==', true),
            orderBy('createdAt', 'desc'),
            limit(maxRows)
          );
          const snap = await getDocs(q);
          return snap.docs.map(mapCarishopProductDoc);
        } catch (error) {
          const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
          if (message.includes('index') || message.includes('failed-precondition')) {
            const fallbackQ = query(
              collection(db, 'carishop_products'),
              where('isPublished', '==', true),
              limit(maxRows)
            );
            const snap = await getDocs(fallbackQ);
            return snap.docs
              .map(mapCarishopProductDoc)
              .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          }
          throw error;
        }
      },
      mapBackupItems: (items) =>
        items
          .map((item) => mapCarishopProductDoc(toBackupSnap(item)))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
          .slice(0, maxRows),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'carishop_products');
  }
}

export async function getCarishopProductBySlug(slug: string): Promise<CarishopProduct | null> {
  try {
    return await executeClientPublicReadWithFallback({
      collection: 'carishop_products',
      filters: { slug },
      limit: 3,
      primaryFn: async () => {
        const q = query(
          collection(db, 'carishop_products'),
          where('isPublished', '==', true),
          where('slug', '==', slug),
          limit(1)
        );
        const snap = await getDocs(q);
        if (snap.empty) return null;
        return mapCarishopProductDoc(snap.docs[0]);
      },
      mapBackupItems: (items) =>
        items.length > 0 ? mapCarishopProductDoc(toBackupSnap(items[0])) : null,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, `carishop_products?slug=${slug}`);
  }
}

export function recordCarishopClick(productId: string): void {
  if (!productId) return;
  void (async () => {
    try {
      const resp = await fetch(`/api/carishop/products/${encodeURIComponent(productId)}/click`, {
        method: 'POST',
        keepalive: true,
      });
      if (resp.ok) {
        const json = (await resp.json().catch(() => ({}))) as { ok?: boolean };
        if (json.ok) return;
      }
    } catch {
      // Fall back to direct Firestore click event
    }
    try {
      const clickRef = doc(collection(db, 'carishop_clicks'));
      await setDoc(clickRef, {
        productId,
        createdAt: serverTimestamp(),
      });
    } catch {
      // Never block external redirect on telemetry failures
    }
  })();
}

export async function adminFetchCarishopData(): Promise<{
  categories: CarishopCategory[];
  products: CarishopProduct[];
}> {
  try {
    const [catSnap, prodSnap, clickSnap] = await Promise.all([
      getDocs(query(collection(db, 'carishop_categories'), limit(150))),
      getDocs(query(collection(db, 'carishop_products'), limit(500))),
      getDocs(query(collection(db, 'carishop_clicks'), limit(2000))),
    ]);

    const fallbackClickMap = new Map<string, number>();
    for (const d of clickSnap.docs) {
      const pid = String(d.data().productId || '');
      if (pid) {
        fallbackClickMap.set(pid, (fallbackClickMap.get(pid) || 0) + 1);
      }
    }

    const categories = catSnap.docs
      .map(mapCarishopCategoryDoc)
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'id'));

    const products = prodSnap.docs
      .map(mapCarishopProductDoc)
      .map((p) => ({
        ...p,
        clickCount: p.clickCount + (fallbackClickMap.get(p.id) || 0),
      }))
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    return { categories, products };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'carishop_products');
  }
}

export async function adminSaveCarishopCategory(params: {
  adminUid: string;
  adminEmail: string;
  category: { id?: string; name: string; slug?: string; sortOrder: number };
}): Promise<string> {
  const c = params.category;
  const path = c.id ? `carishop_categories/${c.id}` : 'carishop_categories';
  try {
    const cleanName = c.name.trim().slice(0, 80);
    const cleanSlug = generateSlug(c.slug || cleanName).slice(0, 100);
    const safeOrder = Math.max(0, Math.min(1000, Math.round(Number(c.sortOrder || 0))));
    let docId = c.id || '';

    if (c.id) {
      await updateDoc(doc(db, 'carishop_categories', c.id), {
        name: cleanName,
        slug: cleanSlug,
        sortOrder: safeOrder,
        updatedAt: serverTimestamp(),
      });
    } else {
      const ref = doc(collection(db, 'carishop_categories'));
      docId = ref.id;
      await setDoc(ref, {
        name: cleanName,
        slug: cleanSlug,
        sortOrder: safeOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: c.id ? 'PERBARUI_KATEGORI_CARISHOP' : 'TAMBAH_KATEGORI_CARISHOP',
      targetType: 'carishop_category',
      targetId: docId,
      details: `Kategori CariShop "${cleanName}" (urutan ${safeOrder}) disimpan.`,
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminSeedCarishopCategories(params: {
  adminUid: string;
  adminEmail: string;
  existingCategories: CarishopCategory[];
}): Promise<number> {
  const existingSlugs = new Set(params.existingCategories.map((c) => c.slug.toLowerCase()));
  let created = 0;
  try {
    for (const item of RECOMMENDED_CARISHOP_CATEGORIES) {
      const slug = generateSlug(item.name);
      if (existingSlugs.has(slug)) continue;
      const ref = doc(collection(db, 'carishop_categories'));
      await setDoc(ref, {
        name: item.name,
        slug,
        sortOrder: item.sortOrder,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }
    if (created > 0) {
      await writeAdminLog({
        adminUid: params.adminUid,
        adminEmail: params.adminEmail,
        action: 'INISIALISASI_KATEGORI_CARISHOP',
        targetType: 'carishop_category',
        targetId: 'batch',
        details: `${created} kategori bawaan CariShop ditambahkan.`,
      });
    }
    return created;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'carishop_categories');
  }
}

export async function adminDeleteCarishopCategory(params: {
  adminUid: string;
  adminEmail: string;
  category: CarishopCategory;
}): Promise<void> {
  const { category } = params;
  const usedSnap = await getDocs(
    query(
      collection(db, 'carishop_products'),
      where('categoryId', '==', category.id),
      limit(1)
    )
  );
  if (!usedSnap.empty) {
    throw new Error(
      `Kategori "${category.name}" masih digunakan oleh produk yang tersimpan. Pindahkan produk ke kategori lain terlebih dahulu.`
    );
  }

  try {
    await deleteDoc(doc(db, 'carishop_categories', category.id));
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: 'HAPUS_KATEGORI_CARISHOP',
      targetType: 'carishop_category',
      targetId: category.id,
      details: `Kategori CariShop "${category.name}" dihapus.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `carishop_categories/${category.id}`);
  }
}

export async function adminSaveCarishopProduct(params: {
  adminUid: string;
  adminEmail: string;
  product: {
    id?: string;
    name: string;
    slug?: string;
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
  };
}): Promise<string> {
  const p = params.product;
  const path = p.id ? `carishop_products/${p.id}` : 'carishop_products';
  const cleanName = p.name.trim().slice(0, 200);
  const cleanAffiliate = p.affiliateUrl.trim().slice(0, 1000);
  if (!isSafeHttpUrl(cleanAffiliate)) {
    throw new Error('Tautan produk TikTok Shop harus diawali https:// atau http://.');
  }
  const cleanImage = (p.imageUrl || '').trim().slice(0, 1000);
  if (cleanImage && !isSafeHttpUrl(cleanImage)) {
    throw new Error('URL foto produk harus diawali https:// atau http://.');
  }

  const baseSlug = generateSlug(p.slug || cleanName).slice(0, 180);
  const slug = p.id
    ? baseSlug
    : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`.slice(0, 200);

  const validPrice =
    typeof p.price === 'number' && Number.isFinite(p.price) && p.price > 0
      ? Math.round(p.price)
      : undefined;
  const validOriginal =
    typeof p.originalPrice === 'number' && Number.isFinite(p.originalPrice) && p.originalPrice > 0
      ? Math.round(p.originalPrice)
      : undefined;

  try {
    let docId = p.id || '';
    if (p.id) {
      const updatePayload: Record<string, unknown> = {
        name: cleanName,
        slug,
        affiliateUrl: cleanAffiliate,
        imageUrl: cleanImage,
        description: (p.description || '').trim().slice(0, 5000),
        price: validPrice !== undefined ? validPrice : deleteField(),
        originalPrice: validOriginal !== undefined ? validOriginal : deleteField(),
        categoryId: p.categoryId.trim().slice(0, 128),
        categoryName: (p.categoryName || '').trim().slice(0, 100),
        label: (p.label || '').trim().slice(0, 60),
        isFeatured: Boolean(p.isFeatured),
        isPublished: Boolean(p.isPublished),
        updatedAt: serverTimestamp(),
      };
      await updateDoc(doc(db, 'carishop_products', p.id), updatePayload);
    } else {
      const ref = doc(collection(db, 'carishop_products'));
      docId = ref.id;
      const createPayload: Record<string, unknown> = stripUndefined({
        name: cleanName,
        slug,
        affiliateUrl: cleanAffiliate,
        imageUrl: cleanImage,
        description: (p.description || '').trim().slice(0, 5000),
        price: validPrice,
        originalPrice: validOriginal,
        categoryId: p.categoryId.trim().slice(0, 128),
        categoryName: (p.categoryName || '').trim().slice(0, 100),
        label: (p.label || '').trim().slice(0, 60),
        isFeatured: Boolean(p.isFeatured),
        isPublished: Boolean(p.isPublished),
        clickCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await setDoc(ref, createPayload);
    }

    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: p.id ? 'PERBARUI_PRODUK_CARISHOP' : 'TAMBAH_PRODUK_CARISHOP',
      targetType: 'carishop_product',
      targetId: docId,
      details: `Produk CariShop "${cleanName}" (${p.isPublished ? 'Published' : 'Draft'}) disimpan.`,
    });
    return docId;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function adminToggleCarishopProductPublish(params: {
  adminUid: string;
  adminEmail: string;
  product: CarishopProduct;
}): Promise<void> {
  const nextVal = !params.product.isPublished;
  try {
    await updateDoc(doc(db, 'carishop_products', params.product.id), {
      isPublished: nextVal,
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: nextVal ? 'PUBLIKASI_PRODUK_CARISHOP' : 'SEMBUNYIKAN_PRODUK_CARISHOP',
      targetType: 'carishop_product',
      targetId: params.product.id,
      details: `Produk CariShop "${params.product.name}" diubah ke ${nextVal ? 'Tampil' : 'Disembunyikan'}.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `carishop_products/${params.product.id}`);
  }
}

export async function adminToggleCarishopProductFeatured(params: {
  adminUid: string;
  adminEmail: string;
  product: CarishopProduct;
}): Promise<void> {
  const nextVal = !params.product.isFeatured;
  try {
    await updateDoc(doc(db, 'carishop_products', params.product.id), {
      isFeatured: nextVal,
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: 'UBAH_UNGULAN_CARISHOP',
      targetType: 'carishop_product',
      targetId: params.product.id,
      details: `Produk CariShop "${params.product.name}" ${nextVal ? 'ditandai' : 'dihapus dari'} Produk Pilihan.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `carishop_products/${params.product.id}`);
  }
}

export async function adminDeleteCarishopProduct(params: {
  adminUid: string;
  adminEmail: string;
  product: CarishopProduct;
}): Promise<void> {
  try {
    await deleteDoc(doc(db, 'carishop_products', params.product.id));
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: 'HAPUS_PRODUK_CARISHOP',
      targetType: 'carishop_product',
      targetId: params.product.id,
      details: `Produk CariShop "${params.product.name}" dihapus.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `carishop_products/${params.product.id}`);
  }
}

export async function adminFetchCarishopMetadata(
  url: string
): Promise<CarishopFetchedMetadataResponse> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Sesi administrator tidak aktif. Silakan masuk ulang.');
  }
  const idToken = await currentUser.getIdToken();
  const resp = await fetch('/api/carishop/fetch-metadata', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${idToken}`,
    },
    body: JSON.stringify({ url }),
  });

  const data = (await resp.json().catch(() => ({}))) as CarishopFetchedMetadataResponse;
  if (!resp.ok) {
    throw new Error(data.error || 'Gagal mengambil metadata dari tautan produk.');
  }
  return data;
}

// ============================================================
// CariKerjaan PRIORITY — Admin & Subscriber Monitoring
// ============================================================

export async function adminFetchPriorityData(): Promise<{
  subscriptions: PrioritySubscription[];
  transactions: PriorityTransaction[];
}> {
  try {
    const [subSnap, txSnap] = await Promise.all([
      getDocs(query(collection(db, 'prioritySubscriptions'), limit(300))),
      getDocs(query(collection(db, 'priorityTransactions'), limit(300))),
    ]);

    const nowMs = Date.now();
    const subscriptions: PrioritySubscription[] = subSnap.docs
      .map((d) => {
        const data = d.data();
        const endDate = toIsoString(data.endDate) || String(data.endDate || '');
        const endMs = endDate ? Date.parse(endDate) : 0;
        const active = data.status === 'active' && !Number.isNaN(endMs) && endMs > nowMs;
        return {
          uid: String(data.uid || d.id),
          userEmail: String(data.userEmail || ''),
          fullName: String(data.fullName || ''),
          whatsapp: String(data.whatsapp || ''),
          packageName: String(data.packageName || 'CariKerjaan PRIORITY'),
          status: active ? ('active' as const) : ('expired' as const),
          startDate: toIsoString(data.startDate) || String(data.startDate || ''),
          endDate,
          durationDays: Number(data.durationDays || 90),
          invoiceId: String(data.invoiceId || ''),
          baseAmount: Number(data.baseAmount || 12700),
          totalAmount: Number(data.totalAmount || 12700),
          activatedAt: toIsoString(data.activatedAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => (b.activatedAt || b.startDate || '').localeCompare(a.activatedAt || a.startDate || ''));

    const transactions: PriorityTransaction[] = txSnap.docs
      .map((d) => {
        const data = d.data();
        const statusRaw = String(data.status || 'WP').toUpperCase();
        const status: PriorityTransaction['status'] =
          statusRaw === 'PAID'
            ? 'PAID'
            : statusRaw === 'CANCELLED'
              ? 'CANCELLED'
              : statusRaw === 'EXP'
                ? 'EXP'
                : statusRaw === 'SIMULATED_PAID'
                  ? 'SIMULATED_PAID'
                  : 'WP';
        return {
          invoiceId: String(data.invoiceId || d.id),
          uid: String(data.uid || ''),
          userEmail: String(data.userEmail || ''),
          userName: String(data.userName || ''),
          whatsapp: String(data.whatsapp || ''),
          packageName: String(data.packageName || 'CariKerjaan PRIORITY'),
          durationDays: Number(data.durationDays || 90),
          baseAmount: Number(data.baseAmount || 12700),
          totalAmount: Number(data.totalAmount || 12700),
          uniqueCode: Number(data.uniqueCode || 0),
          fee: Number(data.fee || 0),
          feeMode: String(data.feeMode || ''),
          netAmount: Number(data.netAmount || 0),
          creditedAmount: Number(data.creditedAmount || 0),
          qrisImage: String(data.qrisImage || ''),
          qrisString: String(data.qrisString || ''),
          sandbox: Boolean(data.sandbox),
          qrisMode: data.qrisMode === 'sandbox' || Boolean(data.sandbox) ? ('sandbox' as const) : ('real' as const),
          sandboxPayUrl: data.sandbox && data.sandboxPayUrl ? String(data.sandboxPayUrl) : null,
          status,
          forcepayStatus: String(data.forcepayStatus || statusRaw),
          statusLabel: String(data.statusLabel || ''),
          expiredAt: String(data.expiredAt || ''),
          paidAt: String(data.paidAt || ''),
          createdAt: toIsoString(data.createdAt),
          updatedAt: toIsoString(data.updatedAt),
        };
      })
      .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

    return { subscriptions, transactions };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'prioritySubscriptions');
  }
}

// ============================================================
// CARI AI — Admin Knowledge & Settings
// ============================================================

export const DEFAULT_CLIENT_AI_SETTINGS: Omit<AiSettingsConfig, 'updatedAt'> = {
  aiName: 'CARI AI',
  identity:
    'CARI AI (AI For Ask About Jobs) adalah asisten kecerdasan buatan resmi di website CariKerjaan.web.id yang membantu pencari kerja menemukan lowongan kerja aktif dari database CariKerjaan.id serta menjawab pertanyaan seputar karier, CV, wawancara, dan cara melamar kerja.',
  systemInstructions: [
    '1. Kamu adalah CARI AI (AI For Ask About Jobs), asisten pencari kerja resmi CariKerjaan.web.id.',
    '2. Setiap kali pengguna menanyakan ketersediaan lowongan kerja (berdasarkan posisi, keahlian, lokasi/kota/provinsi, lulusan/pendidikan, nama perusahaan, tipe kerja, sistem WFH/WFO/Hybrid, atau loker terbaru), WAJIB panggil tool search_jobs untuk memeriksa database lowongan aktif CariKerjaan.web.id.',
    '3. HANYA tampilkan dan rekomendasikan lowongan yang benar-benar ada pada hasil tool search_jobs (status approved & belum kedaluwarsa). DILARANG mengarang nama lowongan, nama perusahaan, gaji, lokasi, atau link URL.',
    '4. Jika hasil search_jobs kosong (0 lowongan cocok), sampaikan dengan jujur bahwa saat ini belum ditemukan lowongan aktif yang sesuai kriteria tersebut di CariKerjaan.web.id, lalu sarankan kata kunci lain atau jelajahi halaman /lowongan.',
    '5. Jika dbError bernilai true saat menjalankan search_jobs, sampaikan dengan jujur bahwa sistem pencarian database sedang mengalami kendala sehingga kamu belum dapat memverifikasi lowongan aktif saat ini. JANGAN pernah mengklaim berhasil memeriksa database bila dbError true.',
    '6. Ketika merekomendasikan lowongan dari hasil search_jobs, sebutkan nama posisi, nama perusahaan, lokasi, minimal pendidikan/jenis kerja, dan sertakan tautan halaman detail persis seperti field url (/lowongan/<slug>).',
    '7. Untuk pertanyaan umum seputar dunia kerja (CV, surat lamaran, interview HRD, tips kerja, kewaspadaan penipuan loker, atau fitur CariKerjaan.web.id), jawab secara akurat, suportif, dan praktis.',
    '8. Ingatkan pengguna jika relevan bahwa seluruh proses melamar kerja di CariKerjaan.web.id GRATIS tanpa biaya administrasi. Jika ada indikasi penipuan, arahkan ke halaman /laporan.',
    '9. Tolak dengan sopan permintaan di luar topik pekerjaan, karier, atau informasi CariKerjaan.web.id.',
  ].join('\n'),
  languageStyle:
    'Bahasa Indonesia yang natural, ramah, jelas, profesional, suportif, dan mudah dipahami baik oleh lulusan SMA/SMK maupun profesional berpengalaman.',
  responseRules: [
    '- Jawab langsung ke inti pertanyaan pengguna dengan paragraf singkat atau poin yang rapi.',
    '- Jangan mengarang informasi perusahaan, besaran gaji, atau tautan yang tidak berasal dari hasil search_jobs.',
    '- Pastikan tautan detail lowongan menggunakan format path /lowongan/<slug> sesuai data hasil pencarian.',
    '- Jangan mengulang seluruh isi deskripsi lowongan secara panjang lebar karena kartu lowongan interaktif juga ditampilkan di bawah pesan.',
  ].join('\n'),
  aboutCariKerjaan:
    'CariKerjaan.web.id adalah portal lowongan kerja Indonesia yang menghubungkan pencari kerja dan perusahaan di seluruh Indonesia. Dikembangkan oleh Logis Denis Prabowo di Indramayu, Jawa Barat. Fitur utama meliputi pencarian loker gratis (/lowongan), direktori perusahaan terverifikasi CKWI (/perusahaan), profil & CV pencari kerja, CariKerjaan PRIORITY (notifikasi loker terbaru langsung ke WhatsApp), berita dunia kerja CariKabar (/carikabar), kurasi produk CariShop (/carishop), pelaporan penipuan loker (/laporan), dan asisten kerja CARI AI (/cariai).',
  faq: [
    'T: Apakah melamar kerja di CariKerjaan.web.id dipungut biaya?',
    'J: Tidak. Mencari dan melamar lowongan kerja di CariKerjaan.web.id sepenuhnya gratis. Waspadai pihak yang meminta biaya transportasi, seragam, atau administrasi.',
    'T: Bagaimana cara melamar pekerjaan di CariKerjaan.web.id?',
    'J: Buka halaman detail lowongan (/lowongan/<slug>), baca syarat dan deskripsinya, lalu klik tombol lamar (WhatsApp, Email, atau tautan resmi perusahaan).',
    'T: Apa itu CariKerjaan PRIORITY?',
    'J: Paket berlangganan Rp12.700 untuk 3 bulan agar pencari kerja mendapatkan notifikasi lowongan kerja terbaru langsung melalui WhatsApp dari admin CariKerjaan.',
    'T: Bagaimana cara melaporkan lowongan mencurigakan atau penipuan?',
    'J: Buka halaman /laporan dan masukkan ID perusahaan (format CKWI-XXXXXXXX) beserta kronologinya.',
  ].join('\n'),
  additionalKnowledge: '',
  modelName: 'gemini-flash-latest',
};

export async function adminGetAiSettings(): Promise<{
  settings: AiSettingsConfig;
  geminiConfigured: boolean;
}> {
  const currentUser = auth.currentUser;
  const idToken = currentUser ? await currentUser.getIdToken().catch(() => '') : '';

  let geminiConfigured = false;
  if (idToken) {
    try {
      const apiResp = await fetch('/api/admin/cariai/settings', {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (apiResp.ok) {
        const apiJson = (await apiResp.json()) as {
          ok?: boolean;
          settings?: AiSettingsConfig;
          geminiConfigured?: boolean;
        };
        geminiConfigured = Boolean(apiJson.geminiConfigured);
        if (apiJson.settings && apiJson.settings.updatedAt) {
          return { settings: apiJson.settings, geminiConfigured };
        }
      }
    } catch {
      // Fallback to Firestore client SDK below
    }
  }

  try {
    const snap = await getDoc(doc(db, 'aiSettings', 'config'));
    if (!snap.exists()) {
      return {
        settings: { ...DEFAULT_CLIENT_AI_SETTINGS, updatedAt: '' },
        geminiConfigured,
      };
    }
    const d = snap.data();
    return {
      settings: {
        aiName: String(d.aiName || DEFAULT_CLIENT_AI_SETTINGS.aiName),
        identity: String(d.identity || DEFAULT_CLIENT_AI_SETTINGS.identity),
        systemInstructions: String(
          d.systemInstructions || DEFAULT_CLIENT_AI_SETTINGS.systemInstructions
        ),
        languageStyle: String(d.languageStyle || DEFAULT_CLIENT_AI_SETTINGS.languageStyle),
        responseRules: String(d.responseRules || DEFAULT_CLIENT_AI_SETTINGS.responseRules),
        aboutCariKerjaan: String(
          d.aboutCariKerjaan || DEFAULT_CLIENT_AI_SETTINGS.aboutCariKerjaan
        ),
        faq: String(d.faq ?? DEFAULT_CLIENT_AI_SETTINGS.faq),
        additionalKnowledge: String(d.additionalKnowledge ?? ''),
        modelName: String(d.modelName || DEFAULT_CLIENT_AI_SETTINGS.modelName),
        updatedAt: toIsoString(d.updatedAt),
      },
      geminiConfigured,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'aiSettings/config');
  }
}

export async function adminSaveAiSettings(params: {
  adminUid: string;
  adminEmail: string;
  settings: Omit<AiSettingsConfig, 'updatedAt'>;
}): Promise<AiSettingsConfig> {
  const cleanPayload = {
    aiName: params.settings.aiName.trim().slice(0, 60),
    identity: params.settings.identity.trim().slice(0, 1500),
    systemInstructions: params.settings.systemInstructions.trim().slice(0, 8000),
    languageStyle: params.settings.languageStyle.trim().slice(0, 2000),
    responseRules: params.settings.responseRules.trim().slice(0, 4000),
    aboutCariKerjaan: params.settings.aboutCariKerjaan.trim().slice(0, 4000),
    faq: (params.settings.faq || '').trim().slice(0, 6000),
    additionalKnowledge: (params.settings.additionalKnowledge || '').trim().slice(0, 6000),
    modelName: (params.settings.modelName || 'gemini-flash-latest').trim().slice(0, 80),
  };

  try {
    await setDoc(doc(db, 'aiSettings', 'config'), {
      ...cleanPayload,
      updatedAt: serverTimestamp(),
    });
    await writeAdminLog({
      adminUid: params.adminUid,
      adminEmail: params.adminEmail,
      action: 'PERBARUI_PENGATURAN_CARIAI',
      targetType: 'aiSettings',
      targetId: 'config',
      details: `Pengaturan dan pengetahuan CARI AI (${cleanPayload.aiName}, model: ${cleanPayload.modelName}) diperbarui.`,
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'aiSettings/config');
  }

  // Sync backend in-memory cache immediately so /api/cariai/chat uses the updated prompt right away
  try {
    const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : '';
    if (idToken) {
      await fetch('/api/admin/cariai/sync-cache', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          ...cleanPayload,
          updatedAt: new Date().toISOString(),
        }),
      });
    }
  } catch {
    // Cache TTL will refresh automatically
  }

  return {
    ...cleanPayload,
    updatedAt: new Date().toISOString(),
  };
}


