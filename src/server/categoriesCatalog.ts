export interface ServerJobCategorySeed {
  name: string;
  slug: string;
  subcategories: string[];
}

export const SERVER_JOB_CATEGORIES: ServerJobCategorySeed[] = [
  {
    name: 'Administrasi & Perkantoran',
    slug: 'administrasi-perkantoran',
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

export function slugifyServer(text: string): string {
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

export const SERVER_INDONESIAN_PROVINCES: string[] = [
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

export const SERVER_PROVINCE_ENTRIES = SERVER_INDONESIAN_PROVINCES.map((name) => ({
  name,
  slug: slugifyServer(name),
}));

export interface ServerLocationEntry {
  slug: string;
  name: string;
  displayName: string;
  type: 'province' | 'city';
  provinceName: string;
  provinceSlug: string;
  aliases: string[];
}

export function normalizeLocationBase(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\b(kabupaten|kab\.?|kota\s+administrasi|kota\s+adm\.?|kota|daerah\s+khusus\s+ibukota|daerah\s+istimewa)\b/gi, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const SERVER_CITY_SEEDS: Array<{
  name: string;
  displayName?: string;
  provinceName: string;
  aliases?: string[];
}> = [
  // DKI Jakarta & Jabodetabek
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

  // Jawa Barat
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

  // Banten
  { name: 'Serang', provinceName: 'Banten' },
  { name: 'Cilegon', provinceName: 'Banten' },
  { name: 'Lebak', provinceName: 'Banten', aliases: ['lebak', 'rangkasbitung'] },
  { name: 'Pandeglang', provinceName: 'Banten' },

  // Jawa Tengah & DI Yogyakarta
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

  // Jawa Timur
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

  // Sumatera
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

  // Bali & Nusa Tenggara
  { name: 'Denpasar', provinceName: 'Bali' },
  { name: 'Badung', provinceName: 'Bali', aliases: ['badung', 'kuta', 'seminyak', 'canggu'] },
  { name: 'Gianyar', provinceName: 'Bali', aliases: ['gianyar', 'ubud'] },
  { name: 'Mataram', provinceName: 'Nusa Tenggara Barat' },
  { name: 'Kupang', provinceName: 'Nusa Tenggara Timur' },

  // Kalimantan
  { name: 'Pontianak', provinceName: 'Kalimantan Barat' },
  { name: 'Palangka Raya', provinceName: 'Kalimantan Tengah' },
  { name: 'Banjarmasin', provinceName: 'Kalimantan Selatan' },
  { name: 'Banjarbaru', provinceName: 'Kalimantan Selatan' },
  { name: 'Balikpapan', provinceName: 'Kalimantan Timur' },
  { name: 'Samarinda', provinceName: 'Kalimantan Timur' },
  { name: 'Tarakan', provinceName: 'Kalimantan Utara' },

  // Sulawesi, Maluku & Papua
  { name: 'Makassar', provinceName: 'Sulawesi Selatan' },
  { name: 'Manado', provinceName: 'Sulawesi Utara' },
  { name: 'Palu', provinceName: 'Sulawesi Tengah' },
  { name: 'Kendari', provinceName: 'Sulawesi Tenggara' },
  { name: 'Ambon', provinceName: 'Maluku' },
  { name: 'Jayapura', provinceName: 'Papua' },
  { name: 'Sorong', provinceName: 'Papua Barat Daya' },
];

export const SERVER_LOCATION_ENTRIES: ServerLocationEntry[] = [
  ...SERVER_PROVINCE_ENTRIES.map((p) => ({
    slug: p.slug,
    name: p.name,
    displayName: p.name,
    type: 'province' as const,
    provinceName: p.name,
    provinceSlug: p.slug,
    aliases: [p.name.toLowerCase(), normalizeLocationBase(p.name)].filter(Boolean),
  })),
  ...SERVER_CITY_SEEDS.map((c) => {
    const citySlug = slugifyServer(c.name);
    const provSlug = slugifyServer(c.provinceName);
    const rawAliases = c.aliases && c.aliases.length > 0 ? c.aliases : [c.name.toLowerCase()];
    return {
      slug: citySlug,
      name: c.name,
      displayName: c.displayName || c.name,
      type: 'city' as const,
      provinceName: c.provinceName,
      provinceSlug: provSlug,
      aliases: Array.from(new Set(rawAliases.map((a) => normalizeLocationBase(a)).filter(Boolean))),
    };
  }),
];

export function findServerLocationBySlug(rawSlug: string): ServerLocationEntry | null {
  const clean = decodeURIComponent(String(rawSlug || '')).trim().toLowerCase();
  if (!clean) return null;
  const direct = SERVER_LOCATION_ENTRIES.find((entry) => entry.slug === clean);
  if (direct) return direct;
  if (clean === 'surakarta') {
    return SERVER_LOCATION_ENTRIES.find((entry) => entry.slug === 'solo') || null;
  }
  if (clean === 'jogja') {
    return SERVER_LOCATION_ENTRIES.find((entry) => entry.slug === 'yogyakarta') || null;
  }
  return null;
}

export function findServerCitySlug(city: string, province?: string): { name: string; slug: string } | null {
  const normCity = normalizeLocationBase(city);
  if (!normCity) return null;
  const matchedCity = SERVER_LOCATION_ENTRIES.find(
    (entry) =>
      entry.type === 'city' &&
      (entry.slug === slugifyServer(normCity) ||
        entry.aliases.some((alias) => alias === normCity || normCity.includes(alias)))
  );
  if (matchedCity) {
    return { name: matchedCity.name, slug: matchedCity.slug };
  }
  const normProv = normalizeLocationBase(province || '');
  const fallbackSlug = slugifyServer(normCity);
  if (!fallbackSlug || fallbackSlug === 'item' || fallbackSlug === slugifyServer(normProv)) {
    return null;
  }
  const pretty = city
    .replace(/\b(kabupaten|kab\.?|kota\s+administrasi|kota\s+adm\.?|kota)\b/gi, '')
    .trim() || city.trim();
  return { name: pretty, slug: fallbackSlug };
}

export function doesServerJobMatchLocation(
  job: { province?: unknown; city?: unknown; district?: unknown; workAddress?: unknown },
  location: ServerLocationEntry
): boolean {
  const jobProv = String(job.province || '').trim().toLowerCase();
  const jobCityRaw = String(job.city || '').trim();
  const jobCityNorm = normalizeLocationBase(jobCityRaw);

  if (location.type === 'province') {
    if (jobProv === location.name.toLowerCase()) return true;
    const targetProvNorm = normalizeLocationBase(location.name);
    if (normalizeLocationBase(jobProv) === targetProvNorm) return true;
    return location.slug === 'dki-jakarta' && jobCityNorm.includes('jakarta');
  }

  if (location.slug === 'jakarta' && jobProv === 'dki jakarta') {
    return true;
  }

  for (const alias of location.aliases) {
    if (!alias) continue;
    if (
      jobCityNorm === alias ||
      jobCityNorm.includes(alias) ||
      jobCityRaw.toLowerCase() === alias
    ) {
      return true;
    }
  }
  return false;
}
