import type {
  JobType,
  ReportCategory,
  WorkSystem,
} from '../types/models';

export const SITE_CONFIG = {
  name: 'CariKerjaan.web.id',
  domain: 'https://carikerjaan.web.id',
  slogan: 'Temukan Pekerjaan Impianmu Sekarang!',
  creator: 'Denis',
  location: 'Indramayu, Jawa Barat, Indonesia',
  email: 'carikerjaan.web.id@gmail.com',
  whatsappLocal: '082379474173',
  whatsappIntl: '6282379474173',
  adminEmail: 'carikerjaan.web.id@gmail.com',
  logoHorizontal: '/assets/aistudio/file_00000000f5148211b6616dd5919ff6bb_f745941b.png',
  faviconPath: '/assets/aistudio/file_000000001c9c82119d28e210a74d1711_3f924a7a.png',
};

export const BRAND_COLORS = {
  navy: '#082B65',
  orange: '#FF8A00',
  white: '#FFFFFF',
  lightGray: '#F3F6FA',
  textDark: '#182338',
  textSecondary: '#687386',
  border: '#E5EAF1',
};

export const INDONESIAN_PROVINCES = [
  'Aceh',
  'Sumatera Utara',
  'Sumatera Barat',
  'Riau',
  'Kepulauan Riau',
  'Jambi',
  'Sumatera Selatan',
  'Kepulauan Bangka Belitung',
  'Bengkulu',
  'Lampung',
  'DKI Jakarta',
  'Jawa Barat',
  'Banten',
  'Jawa Tengah',
  'DI Yogyakarta',
  'Jawa Timur',
  'Bali',
  'Nusa Tenggara Barat',
  'Nusa Tenggara Timur',
  'Kalimantan Barat',
  'Kalimantan Tengah',
  'Kalimantan Selatan',
  'Kalimantan Timur',
  'Kalimantan Utara',
  'Sulawesi Utara',
  'Gorontalo',
  'Sulawesi Tengah',
  'Sulawesi Barat',
  'Sulawesi Selatan',
  'Sulawesi Tenggara',
  'Maluku',
  'Maluku Utara',
  'Papua',
  'Papua Barat',
  'Papua Tengah',
  'Papua Pegunungan',
  'Papua Selatan',
  'Papua Barat Daya',
];

export const EDUCATION_LEVELS = [
  'SMP / Sederajat',
  'SMA / SMK / Sederajat',
  'D1 / D2 / D3',
  'S1 / D4',
  'S2 / Magister',
  'S3 / Doktor',
];

export const JOB_TYPES: JobType[] = [
  'Full Time',
  'Part Time',
  'Freelance',
  'Kontrak',
  'Magang',
];

export const WORK_SYSTEMS: WorkSystem[] = ['WFO', 'WFH', 'Hybrid'];

export const REPORT_CATEGORIES: ReportCategory[] = [
  'Lowongan palsu',
  'Penipuan biaya administrasi',
  'Perusahaan tidak jelas',
  'Meminta uang kepada pelamar',
  'Informasi pekerjaan tidak sesuai',
  'Penyalahgunaan data pribadi',
  'Lainnya',
];

export const DEFAULT_JOB_CATEGORIES = [
  { name: 'Administrasi & Perkantoran', slug: 'administrasi-perkantoran', iconName: 'FileText' },
  { name: 'Teknologi Informasi', slug: 'teknologi-informasi', iconName: 'Code2' },
  { name: 'Penjualan & Pemasaran', slug: 'penjualan-pemasaran', iconName: 'TrendingUp' },
  { name: 'Keuangan & Akuntansi', slug: 'keuangan-akuntansi', iconName: 'Calculator' },
  { name: 'Produksi & Manufaktur', slug: 'produksi-manufaktur', iconName: 'Factory' },
  { name: 'Logistik & Gudang', slug: 'logistik-gudang', iconName: 'Truck' },
  { name: 'Desain & Kreatif', slug: 'desain-kreatif', iconName: 'PenTool' },
  { name: 'Kesehatan & Layanan', slug: 'kesehatan-layanan', iconName: 'HeartHandshake' },
];
