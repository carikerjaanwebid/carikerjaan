import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import type {
  CvAchievementItem,
  CvEducationItem,
  CvExperienceItem,
  CvTemplateId,
  UserCvDocument,
  UserCvDraft,
} from '../types/caricv';
import { createCvItemId } from '../types/caricv';

const VALID_TEMPLATES = new Set<CvTemplateId>(['ats_classic', 'modern_navy', 'minimal_clean']);

function toIso(value: unknown): string {
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  return new Date().toISOString();
}

function clampStr(val: unknown, max: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, max);
}

function clampStrList(val: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((x) => clampStr(x, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeExperiences(val: unknown): CvExperienceItem[] {
  if (!Array.isArray(val)) return [];
  return val.slice(0, 15).map((item) => {
    const e = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    return {
      id: clampStr(e.id, 64) || createCvItemId('exp'),
      role: clampStr(e.role, 120),
      company: clampStr(e.company, 120),
      location: clampStr(e.location, 100),
      startDate: clampStr(e.startDate, 30),
      endDate: clampStr(e.endDate, 30),
      current: Boolean(e.current),
      description: clampStr(e.description, 2000),
    };
  });
}

function sanitizeEducations(val: unknown): CvEducationItem[] {
  if (!Array.isArray(val)) return [];
  return val.slice(0, 10).map((item) => {
    const e = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    return {
      id: clampStr(e.id, 64) || createCvItemId('edu'),
      institution: clampStr(e.institution, 120),
      degree: clampStr(e.degree, 80),
      fieldOfStudy: clampStr(e.fieldOfStudy, 100),
      startDate: clampStr(e.startDate, 30),
      endDate: clampStr(e.endDate, 30),
      gpa: clampStr(e.gpa, 20),
      description: clampStr(e.description, 1000),
    };
  });
}

function sanitizeAchievements(val: unknown): CvAchievementItem[] {
  if (!Array.isArray(val)) return [];
  return val.slice(0, 15).map((item) => {
    const a = item && typeof item === 'object' ? (item as Record<string, unknown>) : {};
    return {
      id: clampStr(a.id, 64) || createCvItemId('ach'),
      title: clampStr(a.title, 120),
      issuer: clampStr(a.issuer, 100),
      year: clampStr(a.year, 20),
      description: clampStr(a.description, 600),
    };
  });
}

function mapDocToUserCv(id: string, uid: string, d: Record<string, unknown>): UserCvDocument {
  const personalRaw =
    d.personal && typeof d.personal === 'object' ? (d.personal as Record<string, unknown>) : {};
  const tpl = String(d.template || 'ats_classic') as CvTemplateId;
  return {
    id,
    uid: String(d.uid || uid),
    title: clampStr(d.title, 120) || 'CV Utama Saya',
    targetPosition: clampStr(d.targetPosition, 120),
    targetCompany: clampStr(d.targetCompany, 120),
    jobDescription: clampStr(d.jobDescription, 5000),
    template: VALID_TEMPLATES.has(tpl) ? tpl : 'ats_classic',
    personal: {
      fullName: clampStr(personalRaw.fullName, 120),
      headline: clampStr(personalRaw.headline, 140),
      email: clampStr(personalRaw.email, 180),
      phone: clampStr(personalRaw.phone, 30),
      location: clampStr(personalRaw.location, 140),
      linkedin: clampStr(personalRaw.linkedin, 250),
      portfolio: clampStr(personalRaw.portfolio, 250),
    },
    summary: clampStr(d.summary, 2000),
    experiences: sanitizeExperiences(d.experiences),
    educations: sanitizeEducations(d.educations),
    skills: clampStrList(d.skills, 30, 60),
    skillsSummary: clampStr(d.skillsSummary, 1200),
    achievements: sanitizeAchievements(d.achievements),
    languages: clampStrList(d.languages, 15, 50),
    certifications: clampStrList(d.certifications, 20, 140),
    coverLetter: clampStr(d.coverLetter, 6000),
    createdAt: toIso(d.createdAt),
    updatedAt: toIso(d.updatedAt),
  };
}

function buildSanitizedCvPayload(uid: string, draft: UserCvDraft) {
  const template: CvTemplateId = VALID_TEMPLATES.has(draft.template)
    ? draft.template
    : 'ats_classic';
  return {
    uid,
    title: clampStr(draft.title, 120) || 'CV Utama Saya',
    targetPosition: clampStr(draft.targetPosition, 120),
    targetCompany: clampStr(draft.targetCompany, 120),
    jobDescription: clampStr(draft.jobDescription, 5000),
    template,
    personal: {
      fullName: clampStr(draft.personal?.fullName, 120),
      headline: clampStr(draft.personal?.headline, 140),
      email: clampStr(draft.personal?.email, 180),
      phone: clampStr(draft.personal?.phone, 30),
      location: clampStr(draft.personal?.location, 140),
      linkedin: clampStr(draft.personal?.linkedin, 250),
      portfolio: clampStr(draft.personal?.portfolio, 250),
    },
    summary: clampStr(draft.summary, 2000),
    experiences: sanitizeExperiences(draft.experiences),
    educations: sanitizeEducations(draft.educations),
    skills: clampStrList(draft.skills, 30, 60),
    skillsSummary: clampStr(draft.skillsSummary, 1200),
    achievements: sanitizeAchievements(draft.achievements),
    languages: clampStrList(draft.languages, 15, 50),
    certifications: clampStrList(draft.certifications, 20, 140),
    coverLetter: clampStr(draft.coverLetter, 6000),
  };
}

export async function listUserCvs(uid: string): Promise<UserCvDocument[]> {
  const path = `users/${uid}/cvs`;
  try {
    const q = query(collection(db, 'users', uid, 'cvs'), orderBy('updatedAt', 'desc'), limit(20));
    const snap = await getDocs(q);
    return snap.docs.map((docSnap) =>
      mapDocToUserCv(docSnap.id, uid, docSnap.data() as Record<string, unknown>)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveUserCv(
  uid: string,
  draft: UserCvDraft,
  existingId?: string | null
): Promise<UserCvDocument> {
  const cvId =
    existingId && /^[a-zA-Z0-9_-]{1,128}$/.test(existingId)
      ? existingId
      : createCvItemId('cv');
  const path = `users/${uid}/cvs/${cvId}`;
  const ref = doc(db, 'users', uid, 'cvs', cvId);
  const sanitized = buildSanitizedCvPayload(uid, draft);

  try {
    if (existingId) {
      await updateDoc(ref, {
        ...sanitized,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...sanitized,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    const nowIso = new Date().toISOString();
    return {
      ...sanitized,
      id: cvId,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
  } catch (error) {
    handleFirestoreError(error, existingId ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function deleteUserCv(uid: string, cvId: string): Promise<void> {
  const path = `users/${uid}/cvs/${cvId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'cvs', cvId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
