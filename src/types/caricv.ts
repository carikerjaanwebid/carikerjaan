export type CvTemplateId = 'ats_classic' | 'modern_navy' | 'minimal_clean';

export interface CvPersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  portfolio: string;
}

export interface CvExperienceItem {
  id: string;
  role: string;
  company: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface CvEducationItem {
  id: string;
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  gpa: string;
  description: string;
}

export interface CvAchievementItem {
  id: string;
  title: string;
  issuer: string;
  year: string;
  description: string;
}

export interface UserCvDocument {
  id: string;
  uid: string;
  title: string;
  targetPosition: string;
  targetCompany: string;
  jobDescription: string;
  template: CvTemplateId;
  personal: CvPersonalInfo;
  summary: string;
  experiences: CvExperienceItem[];
  educations: CvEducationItem[];
  skills: string[];
  skillsSummary: string;
  achievements: CvAchievementItem[];
  languages: string[];
  certifications: string[];
  coverLetter: string;
  createdAt: string;
  updatedAt: string;
}

export type UserCvDraft = Omit<UserCvDocument, 'id' | 'uid' | 'createdAt' | 'updatedAt'>;

/**
 * 12 Groq AI capabilities supported by CariCV.
 */
export type CariCvAiAction =
  | 'generate_summary'
  | 'generate_experience'
  | 'generate_education'
  | 'generate_skills'
  | 'generate_achievements'
  | 'fix_grammar'
  | 'professionalize_text'
  | 'generate_full_cv'
  | 'optimize_for_position'
  | 'tailor_to_job'
  | 'review_cv'
  | 'generate_cover_letter';

export interface CariCvAiRequest {
  action: CariCvAiAction;
  cv?: Partial<UserCvDraft>;
  targetPosition?: string;
  targetCompany?: string;
  jobDescription?: string;
  inputText?: string;
  extraNotes?: string;
  contextItem?: {
    role?: string;
    company?: string;
    startDate?: string;
    endDate?: string;
    institution?: string;
    degree?: string;
    fieldOfStudy?: string;
    gpa?: string;
    title?: string;
    issuer?: string;
    year?: string;
  };
}

export interface CariCvAiStructuredSuggestion {
  headline?: string;
  summary?: string;
  experienceDescription?: string;
  educationDescription?: string;
  skills?: string[];
  skillsSummary?: string;
  achievements?: Array<{
    title: string;
    issuer?: string;
    year?: string;
    description: string;
  }>;
  coverLetter?: string;
  rewrittenText?: string;
  readinessScore?: number;
  strengths?: string[];
  improvements?: string[];
  keywordMatches?: string[];
  missingKeywords?: string[];
  experienceUpdates?: Array<{
    id?: string;
    role: string;
    company: string;
    description: string;
  }>;
  educationUpdates?: Array<{
    id?: string;
    institution: string;
    degree: string;
    description: string;
  }>;
  missingInfoQuestions?: string[];
  notes?: string;
}

export interface CariCvAiResponse {
  ok: boolean;
  action: CariCvAiAction;
  model: string;
  result: CariCvAiStructuredSuggestion;
  usage?: {
    promptTokens?: number;
    completionTokens?: number;
    totalTokens?: number;
  };
  error?: string;
  code?: string;
}

export interface CariCvStatusResponse {
  ok: boolean;
  configured: boolean;
  model: string;
  maxInputChars: number;
}

export const CARICV_ACTION_LABELS: Record<CariCvAiAction, string> = {
  generate_summary: 'Buat Ringkasan Profil',
  generate_experience: 'Susun Deskripsi Pengalaman',
  generate_education: 'Susun Riwayat Pendidikan',
  generate_skills: 'Buat Deskripsi & Keahlian',
  generate_achievements: 'Susun Pencapaian Profesional',
  fix_grammar: 'Perbaiki Tata Bahasa',
  professionalize_text: 'Ubah ke Bahasa Profesional',
  generate_full_cv: 'Buat CV dari Informasi Saya',
  optimize_for_position: 'Optimalkan untuk Posisi Target',
  tailor_to_job: 'Sesuaikan dengan Lowongan Kerja',
  review_cv: 'Saran Perbaikan CV',
  generate_cover_letter: 'Buat Surat Lamaran Kerja',
};

export function createEmptyCvDraft(overrides?: Partial<UserCvDraft>): UserCvDraft {
  return {
    title: 'CV Utama Saya',
    targetPosition: '',
    targetCompany: '',
    jobDescription: '',
    template: 'ats_classic',
    personal: {
      fullName: '',
      headline: '',
      email: '',
      phone: '',
      location: '',
      linkedin: '',
      portfolio: '',
    },
    summary: '',
    experiences: [],
    educations: [],
    skills: [],
    skillsSummary: '',
    achievements: [],
    languages: ['Bahasa Indonesia'],
    certifications: [],
    coverLetter: '',
    ...overrides,
  };
}

export function createCvItemId(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
