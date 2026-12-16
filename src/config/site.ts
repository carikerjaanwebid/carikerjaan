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
  whatsappGroupUrl: 'https://chat.whatsapp.com/EzSIkZh3ONNI8TScwgcip6?s=cl&p=a&iam=2',
  instagramUrl: 'https://www.instagram.com/carikerjaan.web.id?knvt=andydGtoZmoyc3Vo',
  adminEmail: 'carikerjaan.web.id@gmail.com',
  adminEmails: [
    'carikerjaan.web.id@gmail.com',
    'muflihalnadhie@gmail.com',
  ] as const,
  logoHorizontal: '/assets/aistudio/file_00000000f5148211b6616dd5919ff6bb_f745941b.png',
  headerLogoGif: '/assets/aistudio/carikerjaan-header-logo.gif',
  headerLogoGifDark: '/assets/aistudio/carikerjaan-header-logo-dark.gif',
  faviconPath: '/assets/aistudio/file_000000001c9c82119d28e210a74d1711_3f924a7a.png',
};

export function isOfficialAdminEmail(email?: string | null): boolean {
  const normalized = String(email || '').trim().toLowerCase();
  if (!normalized) return false;
  return (SITE_CONFIG.adminEmails as readonly string[]).includes(normalized);
}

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

export interface DefaultJobCategorySeed {
  name: string;
  slug: string;
  iconName: string;
  subcategories: string[];
}

export const DEFAULT_JOB_CATEGORIES: DefaultJobCategorySeed[] = [
  {
    name: 'Administrasi & Perkantoran',
    slug: 'administrasi-perkantoran',
    iconName: 'FileText',
    subcategories: [
      'Staff Administrasi',
      'Sekretaris & Asisten Eksekutif',
      'Resepsionis & Front Office',
      'Data Entry & Pengarsipan',
      'Office Manager',
    ],
  },
  {
    name: 'Akuntansi & Keuangan',
    slug: 'akuntansi-keuangan',
    iconName: 'Calculator',
    subcategories: [
      'Akuntan & Pembukuan',
      'Staff Pajak (Tax)',
      'Audit & Kepatuhan',
      'Finance & Treasury',
      'Analis Keuangan',
    ],
  },
  {
    name: 'Perbankan & Asuransi',
    slug: 'perbankan-asuransi',
    iconName: 'Landmark',
    subcategories: [
      'Teller & Layanan Nasabah',
      'Relationship Manager & Kredit',
      'Analis Risiko & Underwriting',
      'Agen Asuransi',
      'Kepatuhan Perbankan',
    ],
  },
  {
    name: 'Pendidikan & Pengajaran',
    slug: 'pendidikan-pengajaran',
    iconName: 'GraduationCap',
    subcategories: [
      'Guru Sekolah (TK/SD/SMP/SMA)',
      'Dosen & Tenaga Pendidik',
      'Tutor & Bimbingan Belajar',
      'Instruktur Pelatihan',
      'Administrasi Akademik',
    ],
  },
  {
    name: 'Kesehatan & Medis',
    slug: 'kesehatan-medis',
    iconName: 'Stethoscope',
    subcategories: [
      'Dokter & Spesialis',
      'Perawat & Bidan',
      'Apoteker & Farmasi',
      'Analis Kesehatan & Laboratorium',
      'Rekam Medis & Administrasi Klinik',
    ],
  },
  {
    name: 'Teknik & Engineering',
    slug: 'teknik-engineering',
    iconName: 'Wrench',
    subcategories: [
      'Teknik Mesin',
      'Teknik Elektro',
      'Teknik Industri',
      'Teknik Kimia & Proses',
      'QA & Quality Engineering',
    ],
  },
  {
    name: 'IT & Software Development',
    slug: 'it-software-development',
    iconName: 'Code2',
    subcategories: [
      'Frontend & Backend Developer',
      'Mobile App Developer',
      'UI/UX Designer',
      'DevOps & Cloud Engineer',
      'IT Support & Jaringan',
      'Data Analyst & AI',
    ],
  },
  {
    name: 'Desain Grafis & Kreatif',
    slug: 'desain-grafis-kreatif',
    iconName: 'PenTool',
    subcategories: [
      'Desainer Grafis',
      'Video Editor & Motion Graphics',
      'Ilustrator & 3D Artist',
      'Fotografer & Videografer',
      'Creative Director',
    ],
  },
  {
    name: 'Marketing & Digital Marketing',
    slug: 'marketing-digital-marketing',
    iconName: 'Megaphone',
    subcategories: [
      'Digital Marketing & Ads',
      'SEO & Content Marketing',
      'Brand & Product Marketing',
      'Social Media Strategist',
      'Market Research',
    ],
  },
  {
    name: 'Sales & Penjualan',
    slug: 'sales-penjualan',
    iconName: 'TrendingUp',
    subcategories: [
      'Sales Executive & B2B',
      'Account Executive & Manager',
      'Sales Lapangan (Canvasser)',
      'Telemarketing',
      'Business Development',
    ],
  },
  {
    name: 'Customer Service',
    slug: 'customer-service',
    iconName: 'Headphones',
    subcategories: [
      'Customer Service Officer',
      'Call Center & Telepon',
      'Live Chat & Social Support',
      'Customer Success',
      'Penanganan Keluhan Pelanggan',
    ],
  },
  {
    name: 'Human Resources (HRD)',
    slug: 'human-resources-hrd',
    iconName: 'Users',
    subcategories: [
      'Rekrutmen & Talent Acquisition',
      'HR Generalist',
      'Payroll & Compensation Benefit',
      'Training & People Development',
      'Hubungan Industrial',
    ],
  },
  {
    name: 'Manajemen & Supervisor',
    slug: 'manajemen-supervisor',
    iconName: 'Briefcase',
    subcategories: [
      'Operational Manager',
      'Supervisor Operasional',
      'Project Manager',
      'Branch & Area Manager',
      'General Manager',
    ],
  },
  {
    name: 'Hukum & Legal',
    slug: 'hukum-legal',
    iconName: 'Scale',
    subcategories: [
      'Corporate Legal',
      'Legal Compliance & Perizinan',
      'Advokat & Konsultan Hukum',
      'Contract Specialist',
      'Paralegal',
    ],
  },
  {
    name: 'Pemerintahan & BUMN',
    slug: 'pemerintahan-bumn',
    iconName: 'Building2',
    subcategories: [
      'Staff Administrasi Pemerintahan',
      'Rekrutmen BUMN & BUMD',
      'Analis Kebijakan Publik',
      'Layanan Publik & Daerah',
      'Tenaga Ahli Proyek Negara',
    ],
  },
  {
    name: 'Manufaktur & Produksi',
    slug: 'manufaktur-produksi',
    iconName: 'Factory',
    subcategories: [
      'Operator Produksi',
      'Quality Control (QC)',
      'Supervisor Produksi',
      'Maintenance Mesin Pabrik',
      'PPIC & Perencanaan Produksi',
    ],
  },
  {
    name: 'Logistik & Pergudangan',
    slug: 'logistik-pergudangan',
    iconName: 'Package',
    subcategories: [
      'Staff Gudang & Warehouse',
      'Admin Logistik',
      'Supply Chain & Procurement',
      'Inventory Control',
      'Operator Forklift',
    ],
  },
  {
    name: 'Transportasi & Ekspedisi',
    slug: 'transportasi-ekspedisi',
    iconName: 'Truck',
    subcategories: [
      'Kurir & Pengantar Paket',
      'Sopir Pribadi & Operasional',
      'Driver Truk & Logistik',
      'Koordinator Armada (Fleet)',
      'Dispatcher & Ekspedisi',
    ],
  },
  {
    name: 'Konstruksi & Bangunan',
    slug: 'konstruksi-bangunan',
    iconName: 'HardHat',
    subcategories: [
      'Teknik Sipil & Pelaksana',
      'Arsitek & Drafter CAD',
      'Quantity Surveyor (QS)',
      'Tukang & Mandor Lapangan',
      'HSE / K3 Konstruksi',
    ],
  },
  {
    name: 'Perhotelan & Pariwisata',
    slug: 'perhotelan-pariwisata',
    iconName: 'Hotel',
    subcategories: [
      'Front Office & Resepsionis Hotel',
      'Housekeeping Hotel',
      'Tour Guide & Travel Consultant',
      'Reservasi & Ticketing',
      'Event & Banquet Hotel',
    ],
  },
  {
    name: 'Restoran & Kuliner',
    slug: 'restoran-kuliner',
    iconName: 'Utensils',
    subcategories: [
      'Chef, Koki & Cook Helper',
      'Barista & Bartender',
      'Waiter / Waitress & Pramusaji',
      'Kasir Restoran & Cafe',
      'Kitchen Steward',
    ],
  },
  {
    name: 'Retail & Toko',
    slug: 'retail-toko',
    iconName: 'ShoppingBag',
    subcategories: [
      'Kasir & Pramuniaga',
      'SPG / SPB & Merchandiser',
      'Store Supervisor & Kepala Toko',
      'Visual Merchandiser',
      'Admin Marketplace & Toko',
    ],
  },
  {
    name: 'Otomotif & Mekanik',
    slug: 'otomotif-mekanik',
    iconName: 'Car',
    subcategories: [
      'Mekanik Mobil & Motor',
      'Service Advisor Bengkel',
      'Teknisi AC & Kelistrikan Kendaraan',
      'Sparepart & Gudang Bengkel',
      'Sales Otomotif',
    ],
  },
  {
    name: 'Pertanian & Perkebunan',
    slug: 'pertanian-perkebunan',
    iconName: 'Sprout',
    subcategories: [
      'Agronomis & Penyuluh',
      'Mandor & Asisten Kebun',
      'Teknisi Alat Pertanian',
      'Quality Control Hasil Panen',
      'Agribisnis & Pemasaran',
    ],
  },
  {
    name: 'Perikanan & Kelautan',
    slug: 'perikanan-kelautan',
    iconName: 'Fish',
    subcategories: [
      'Budidaya Perikanan & Tambak',
      'Teknisi Tambak & Hatchery',
      'Anak Buah Kapal (ABK)',
      'Quality Control Hasil Laut',
      'Pengolahan Hasil Perikanan',
    ],
  },
  {
    name: 'Pertambangan & Energi',
    slug: 'pertambangan-energi',
    iconName: 'Zap',
    subcategories: [
      'Mining Engineer & Geologi',
      'Operator Alat Berat',
      'HSE / K3 Pertambangan',
      'Teknisi Pembangkit & Energi',
      'Surveyor Tambang',
    ],
  },
  {
    name: 'Media & Jurnalistik',
    slug: 'media-jurnalistik',
    iconName: 'Newspaper',
    subcategories: [
      'Jurnalis & Reporter',
      'Editor Naskah & Berita',
      'Copywriter & Penulis Konten',
      'Produser & Broadcaster',
      'Humas & Public Relations',
    ],
  },
  {
    name: 'Konten Kreator & Social Media',
    slug: 'konten-kreator-social-media',
    iconName: 'Video',
    subcategories: [
      'Content Creator TikTok & Reels',
      'Social Media Admin',
      'Host Live Streaming',
      'Scriptwriter & Ide Konten',
      'Community Manager',
    ],
  },
  {
    name: 'Freelance & Remote',
    slug: 'freelance-remote',
    iconName: 'Laptop',
    subcategories: [
      'Virtual Assistant',
      'Freelance Writer & Translator',
      'Remote Software & Web Dev',
      'Freelance Desainer',
      'Data Entry Remote',
    ],
  },
  {
    name: 'Keamanan & Security',
    slug: 'keamanan-security',
    iconName: 'Shield',
    subcategories: [
      'Satpam / Security Gedung',
      'Komandan Regu Security',
      'Petugas Patroli & Pengawalan',
      'Operator CCTV & Keamanan',
      'Security Event & Kawasan',
    ],
  },
  {
    name: 'Kebersihan & Cleaning Service',
    slug: 'kebersihan-cleaning-service',
    iconName: 'Sparkles',
    subcategories: [
      'Cleaning Service & Janitor',
      'Office Boy / Office Girl',
      'Petugas Kebersihan Rumah Sakit',
      'Gondola & High Rise Cleaning',
      'Supervisor Housekeeping',
    ],
  },
  {
    name: 'Asisten Rumah Tangga',
    slug: 'asisten-rumah-tangga',
    iconName: 'Home',
    subcategories: [
      'Asisten Rumah Tangga (ART)',
      'Pengasuh Anak & Babysitter',
      'Perawat Lansia (Caregiver)',
      'Tukang Kebun & Penjaga Rumah',
      'Juru Masak Rumah Tangga',
    ],
  },
  {
    name: 'Kecantikan & Fashion',
    slug: 'kecantikan-fashion',
    iconName: 'Scissors',
    subcategories: [
      'Beauty Advisor & MUA',
      'Capster & Hairstylist',
      'Terapis Spa & Klinik Estetika',
      'Penjahit & Pattern Maker',
      'Fashion Stylist',
    ],
  },
  {
    name: 'Properti & Real Estate',
    slug: 'properti-real-estate',
    iconName: 'KeyRound',
    subcategories: [
      'Marketing & Agen Properti',
      'Building & Property Management',
      'Appraisal & Penilai Aset',
      'Admin Sewa & KPR',
      'Koordinator Proyek Properti',
    ],
  },
  {
    name: 'Telekomunikasi',
    slug: 'telekomunikasi',
    iconName: 'Radio',
    subcategories: [
      'Teknisi Jaringan & Fiber Optic',
      'RF & Telecom Engineer',
      'Tower Maintenance',
      'Sales Produk Telekomunikasi',
      'NOC & Monitoring Jaringan',
    ],
  },
  {
    name: 'Penelitian & Sains',
    slug: 'penelitian-sains',
    iconName: 'FlaskConical',
    subcategories: [
      'Peneliti & Research Assistant',
      'Analis Laboratorium',
      'Biologi & Lingkungan',
      'R&D Produk Pangan & Kimia',
      'Ahli Statistik & Riset',
    ],
  },
  {
    name: 'Event Organizer',
    slug: 'event-organizer',
    iconName: 'CalendarCheck',
    subcategories: [
      'Event Planner & Coordinator',
      'Stage & Production Crew',
      'MC, Usher & Talent Event',
      'Sponsorship & Client Relation',
      'Audio Visual & Lighting',
    ],
  },
  {
    name: 'Ekspor & Impor',
    slug: 'ekspor-impor',
    iconName: 'Globe',
    subcategories: [
      'Staff Exim & Kepabeanan (PPJK)',
      'Export Sales & Buyer Relation',
      'Freight Forwarding',
      'Dokumentasi L/C & Shipping',
      'Kepatuhan Perdagangan Internasional',
    ],
  },
  {
    name: 'Layanan Umum',
    slug: 'layanan-umum',
    iconName: 'ClipboardList',
    subcategories: [
      'General Affair (GA)',
      'Kurir Internal & Messenger',
      'Petugas Parkir & Valet',
      'Teknisi Gedung (MEP)',
      'Pelayanan Masyarakat',
    ],
  },
  {
    name: 'Lainnya',
    slug: 'lainnya',
    iconName: 'FolderTree',
    subcategories: [
      'Posisi Khusus & Umum',
      'Pekerjaan Harian & Musiman',
      'Magang Lintas Bidang',
      'Volunteer & Sosial',
      'Lainnya',
    ],
  },
];

export const LEGACY_CATEGORY_ALIASES: Record<string, string> = {
  'teknologi informasi': 'IT & Software Development',
  'penjualan & pemasaran': 'Sales & Penjualan',
  'keuangan & akuntansi': 'Akuntansi & Keuangan',
  'produksi & manufaktur': 'Manufaktur & Produksi',
  'logistik & gudang': 'Logistik & Pergudangan',
  'desain & kreatif': 'Desain Grafis & Kreatif',
  'kesehatan & layanan': 'Kesehatan & Medis',
};

export function normalizeCategoryKey(categoryName: string): string {
  const lower = categoryName.trim().toLowerCase();
  const mapped = LEGACY_CATEGORY_ALIASES[lower];
  return (mapped || categoryName).trim().toLowerCase();
}

export interface ClientLocationEntry {
  slug: string;
  name: string;
  displayName: string;
  type: 'province' | 'city';
  provinceName: string;
  provinceSlug: string;
  aliases: string[];
}

function slugifySite(text: string): string {
  const normalized = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return normalized || 'item';
}

export function normalizeClientLocationBase(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\b(kabupaten|kab\.?|kota\s+administrasi|kota\s+adm\.?|kota|daerah\s+khusus\s+ibukota|daerah\s+istimewa)\b/gi, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const CLIENT_CITY_SEEDS: Array<{
  name: string;
  displayName?: string;
  provinceName: string;
  aliases?: string[];
}> = [
  {
    name: 'Jakarta',
    displayName: 'Jakarta',
    provinceName: 'DKI Jakarta',
    aliases: [
      'jakarta',
      'dki jakarta',
      'jakarta pusat',
      'jakarta selatan',
      'jakarta barat',
      'jakarta timur',
      'jakarta utara',
      'kepulauan seribu',
    ],
  },
  { name: 'Bogor', provinceName: 'Jawa Barat' },
  { name: 'Depok', provinceName: 'Jawa Barat' },
  {
    name: 'Tangerang',
    provinceName: 'Banten',
    aliases: ['tangerang', 'tangerang selatan', 'tangsel'],
  },
  { name: 'Tangerang Selatan', provinceName: 'Banten', aliases: ['tangerang selatan', 'tangsel'] },
  { name: 'Bekasi', provinceName: 'Jawa Barat', aliases: ['bekasi', 'cikarang'] },
  { name: 'Cikarang', provinceName: 'Jawa Barat', aliases: ['cikarang', 'bekasi'] },
  { name: 'Bandung', provinceName: 'Jawa Barat', aliases: ['bandung', 'bandung barat'] },
  { name: 'Cimahi', provinceName: 'Jawa Barat' },
  { name: 'Karawang', provinceName: 'Jawa Barat' },
  { name: 'Purwakarta', provinceName: 'Jawa Barat' },
  { name: 'Subang', provinceName: 'Jawa Barat' },
  { name: 'Indramayu', provinceName: 'Jawa Barat' },
  { name: 'Cirebon', provinceName: 'Jawa Barat' },
  { name: 'Majalengka', provinceName: 'Jawa Barat' },
  { name: 'Kuningan', provinceName: 'Jawa Barat' },
  { name: 'Sumedang', provinceName: 'Jawa Barat' },
  { name: 'Garut', provinceName: 'Jawa Barat' },
  { name: 'Tasikmalaya', provinceName: 'Jawa Barat' },
  { name: 'Ciamis', provinceName: 'Jawa Barat' },
  { name: 'Sukabumi', provinceName: 'Jawa Barat' },
  { name: 'Cianjur', provinceName: 'Jawa Barat' },
  { name: 'Serang', provinceName: 'Banten' },
  { name: 'Cilegon', provinceName: 'Banten' },
  { name: 'Lebak', provinceName: 'Banten', aliases: ['lebak', 'rangkasbitung'] },
  { name: 'Pandeglang', provinceName: 'Banten' },
  { name: 'Semarang', provinceName: 'Jawa Tengah' },
  { name: 'Solo', displayName: 'Solo (Surakarta)', provinceName: 'Jawa Tengah', aliases: ['solo', 'surakarta'] },
  { name: 'Yogyakarta', displayName: 'Yogyakarta', provinceName: 'DI Yogyakarta', aliases: ['yogyakarta', 'jogja', 'sleman', 'bantul'] },
  { name: 'Magelang', provinceName: 'Jawa Tengah' },
  { name: 'Tegal', provinceName: 'Jawa Tengah' },
  { name: 'Brebes', provinceName: 'Jawa Tengah' },
  { name: 'Pemalang', provinceName: 'Jawa Tengah' },
  { name: 'Pekalongan', provinceName: 'Jawa Tengah' },
  { name: 'Batang', provinceName: 'Jawa Tengah' },
  { name: 'Cilacap', provinceName: 'Jawa Tengah' },
  { name: 'Purwokerto', provinceName: 'Jawa Tengah', aliases: ['purwokerto', 'banyumas'] },
  { name: 'Banyumas', provinceName: 'Jawa Tengah', aliases: ['banyumas', 'purwokerto'] },
  { name: 'Kudus', provinceName: 'Jawa Tengah' },
  { name: 'Jepara', provinceName: 'Jawa Tengah' },
  { name: 'Pati', provinceName: 'Jawa Tengah' },
  { name: 'Klaten', provinceName: 'Jawa Tengah' },
  { name: 'Sragen', provinceName: 'Jawa Tengah' },
  { name: 'Kebumen', provinceName: 'Jawa Tengah' },
  { name: 'Salatiga', provinceName: 'Jawa Tengah' },
  { name: 'Surabaya', provinceName: 'Jawa Timur' },
  { name: 'Sidoarjo', provinceName: 'Jawa Timur' },
  { name: 'Gresik', provinceName: 'Jawa Timur' },
  { name: 'Mojokerto', provinceName: 'Jawa Timur' },
  { name: 'Pasuruan', provinceName: 'Jawa Timur' },
  { name: 'Malang', provinceName: 'Jawa Timur' },
  { name: 'Batu', provinceName: 'Jawa Timur' },
  { name: 'Kediri', provinceName: 'Jawa Timur' },
  { name: 'Jombang', provinceName: 'Jawa Timur' },
  { name: 'Madiun', provinceName: 'Jawa Timur' },
  { name: 'Jember', provinceName: 'Jawa Timur' },
  { name: 'Banyuwangi', provinceName: 'Jawa Timur' },
  { name: 'Probolinggo', provinceName: 'Jawa Timur' },
  { name: 'Tuban', provinceName: 'Jawa Timur' },
  { name: 'Lamongan', provinceName: 'Jawa Timur' },
  { name: 'Blitar', provinceName: 'Jawa Timur' },
  { name: 'Medan', provinceName: 'Sumatera Utara' },
  { name: 'Deli Serdang', provinceName: 'Sumatera Utara' },
  { name: 'Batam', provinceName: 'Kepulauan Riau' },
  { name: 'Tanjung Pinang', provinceName: 'Kepulauan Riau' },
  { name: 'Pekanbaru', provinceName: 'Riau' },
  { name: 'Dumai', provinceName: 'Riau' },
  { name: 'Padang', provinceName: 'Sumatera Barat' },
  { name: 'Palembang', provinceName: 'Sumatera Selatan' },
  { name: 'Bandar Lampung', provinceName: 'Lampung', aliases: ['bandar lampung', 'lampung'] },
  { name: 'Banda Aceh', provinceName: 'Aceh' },
  { name: 'Pangkalpinang', provinceName: 'Kepulauan Bangka Belitung', aliases: ['pangkalpinang', 'pangkal pinang'] },
  { name: 'Denpasar', provinceName: 'Bali' },
  { name: 'Badung', provinceName: 'Bali', aliases: ['badung', 'kuta', 'seminyak', 'canggu'] },
  { name: 'Gianyar', provinceName: 'Bali', aliases: ['gianyar', 'ubud'] },
  { name: 'Mataram', provinceName: 'Nusa Tenggara Barat' },
  { name: 'Kupang', provinceName: 'Nusa Tenggara Timur' },
  { name: 'Pontianak', provinceName: 'Kalimantan Barat' },
  { name: 'Palangka Raya', provinceName: 'Kalimantan Tengah' },
  { name: 'Banjarmasin', provinceName: 'Kalimantan Selatan' },
  { name: 'Banjarbaru', provinceName: 'Kalimantan Selatan' },
  { name: 'Balikpapan', provinceName: 'Kalimantan Timur' },
  { name: 'Samarinda', provinceName: 'Kalimantan Timur' },
  { name: 'Tarakan', provinceName: 'Kalimantan Utara' },
  { name: 'Makassar', provinceName: 'Sulawesi Selatan' },
  { name: 'Manado', provinceName: 'Sulawesi Utara' },
  { name: 'Palu', provinceName: 'Sulawesi Tengah' },
  { name: 'Kendari', provinceName: 'Sulawesi Tenggara' },
  { name: 'Ambon', provinceName: 'Maluku' },
  { name: 'Jayapura', provinceName: 'Papua' },
  { name: 'Sorong', provinceName: 'Papua Barat Daya' },
];

export const INDONESIAN_LOCATION_ENTRIES: ClientLocationEntry[] = [
  ...INDONESIAN_PROVINCES.map((name) => ({
    slug: slugifySite(name),
    name,
    displayName: name,
    type: 'province' as const,
    provinceName: name,
    provinceSlug: slugifySite(name),
    aliases: [name.toLowerCase(), normalizeClientLocationBase(name)].filter(Boolean),
  })),
  ...CLIENT_CITY_SEEDS.map((c) => {
    const citySlug = slugifySite(c.name);
    const provSlug = slugifySite(c.provinceName);
    const rawAliases = c.aliases && c.aliases.length > 0 ? c.aliases : [c.name.toLowerCase()];
    return {
      slug: citySlug,
      name: c.name,
      displayName: c.displayName || c.name,
      type: 'city' as const,
      provinceName: c.provinceName,
      provinceSlug: provSlug,
      aliases: Array.from(new Set(rawAliases.map((a) => normalizeClientLocationBase(a)).filter(Boolean))),
    };
  }),
];

export const POPULAR_LOCATION_SLUGS = [
  'jakarta',
  'bandung',
  'bekasi',
  'karawang',
  'indramayu',
  'tangerang',
  'bogor',
  'depok',
  'cirebon',
  'semarang',
  'solo',
  'yogyakarta',
  'surabaya',
  'sidoarjo',
  'malang',
  'medan',
  'denpasar',
  'makassar',
] as const;

export function findClientLocationBySlug(rawSlug: string): ClientLocationEntry | null {
  const clean = decodeURIComponent(String(rawSlug || '')).trim().toLowerCase();
  if (!clean) return null;
  const direct = INDONESIAN_LOCATION_ENTRIES.find((entry) => entry.slug === clean);
  if (direct) return direct;
  if (clean === 'surakarta') {
    return INDONESIAN_LOCATION_ENTRIES.find((entry) => entry.slug === 'solo') || null;
  }
  if (clean === 'jogja') {
    return INDONESIAN_LOCATION_ENTRIES.find((entry) => entry.slug === 'yogyakarta') || null;
  }
  return null;
}

export function findClientCitySlug(city: string, province?: string): { name: string; slug: string } | null {
  const normCity = normalizeClientLocationBase(city);
  if (!normCity) return null;
  const matchedCity = INDONESIAN_LOCATION_ENTRIES.find(
    (entry) =>
      entry.type === 'city' &&
      (entry.slug === slugifySite(normCity) ||
        entry.aliases.some((alias) => alias === normCity || normCity.includes(alias)))
  );
  if (matchedCity) {
    return { name: matchedCity.name, slug: matchedCity.slug };
  }
  const normProv = normalizeClientLocationBase(province || '');
  const fallbackSlug = slugifySite(normCity);
  if (!fallbackSlug || fallbackSlug === 'item' || fallbackSlug === slugifySite(normProv)) {
    return null;
  }
  const pretty =
    city
      .replace(/\b(kabupaten|kab\.?|kota\s+administrasi|kota\s+adm\.?|kota)\b/gi, '')
      .trim() || city.trim();
  return { name: pretty, slug: fallbackSlug };
}

export function doesClientJobMatchLocation(
  job: { province?: string; city?: string },
  location: ClientLocationEntry
): boolean {
  const jobProv = String(job.province || '').trim().toLowerCase();
  const jobCityRaw = String(job.city || '').trim();
  const jobCityNorm = normalizeClientLocationBase(jobCityRaw);

  if (location.type === 'province') {
    if (jobProv === location.name.toLowerCase()) return true;
    const targetProvNorm = normalizeClientLocationBase(location.name);
    if (normalizeClientLocationBase(jobProv) === targetProvNorm) return true;
    return location.slug === 'dki-jakarta' && jobCityNorm.includes('jakarta');
  }

  if (location.slug === 'jakarta' && jobProv === 'dki jakarta') {
    return true;
  }

  return location.aliases.some(
    (alias) =>
      Boolean(alias) &&
      (jobCityNorm === alias || jobCityNorm.includes(alias) || jobCityRaw.toLowerCase() === alias)
  );
}

