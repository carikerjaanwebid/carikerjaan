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

