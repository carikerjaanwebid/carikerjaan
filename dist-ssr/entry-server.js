import { renderToString } from "react-dom/server";
import { Link, Route, Routes, StaticRouter, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { getApp, getApps, initializeApp } from "firebase/app";
import { Timestamp, collection, deleteDoc, deleteField, doc, getDoc, getDocFromServer, getDocs, getFirestore, limit, orderBy, query, runTransaction, serverTimestamp, setDoc, startAfter, updateDoc, where } from "firebase/firestore";
import { ReCaptchaV3Provider, initializeAppCheck } from "firebase/app-check";
import { Activity, AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, ArrowUpDown, BadgeCheck, Ban, BarChart3, Bell, Bold, Bookmark, Briefcase, Building2, Calculator, Calendar, CalendarCheck, Car, Check, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, Clock, Clock3, Code2, Copy, Crown, Download, Edit3, ExternalLink, Eye, EyeOff, Factory, FileEdit, FilePlus2, FileText, Filter, Fingerprint, Fish, Flag, FlaskConical, FolderPlus, FolderTree, Globe, GraduationCap, HardHat, Heading2, Heading3, Headphones, History, Home, Hotel, Italic, KeyRound, Landmark, Laptop, LayoutDashboard, Link as Link$1, Link2, List, ListOrdered, Loader2, Lock, LogOut, Mail, MapPin, Maximize2, Megaphone, Menu, MessageCircle, MessageSquarePlus, Moon, MousePointerClick, Newspaper, Package, PenTool, Plus, QrCode, Quote, Radio, RefreshCw, RotateCcw, Save, Scale, Scissors, Search, Send, Settings, Share2, Shield, ShieldAlert, ShieldCheck, ShoppingBag, Sparkles, Sprout, Stethoscope, Sun, Tag, Trash2, TrendingUp, Truck, Tv, Upload, User, UserCheck, UserCog, Users, Utensils, Video, Wallet, Wrench, X, XCircle, Zap, ZoomIn, ZoomOut } from "lucide-react";
// src/ssr/SsrDataContext.tsx
function normalizeSsrPath(pathname) {
	const clean = (pathname.split("?")[0] || "/").replace(/\/+$/, "") || "/";
	return clean === "/" ? "/beranda" : clean;
}
function readInitialWindowSsrData() {
	if (typeof window === "undefined") return null;
	return window.__CKWI_SSR_DATA__ || null;
}
var SsrDataContext = createContext({ data: null });
function SsrDataProvider({ initialData, children }) {
	const { pathname } = useLocation();
	const [activeData, setActiveData] = useState(() => {
		if (initialData !== void 0) return initialData;
		return readInitialWindowSsrData();
	});
	useEffect(() => {
		if (!activeData) return;
		if (normalizeSsrPath(pathname) !== normalizeSsrPath(activeData.path)) {
			setActiveData(null);
			if (typeof window !== "undefined") window.__CKWI_SSR_DATA__ = null;
		}
	}, [pathname, activeData]);
	return /* @__PURE__ */ jsx(SsrDataContext.Provider, {
		value: { data: activeData },
		children
	});
}
function useSsrData() {
	const { pathname } = useLocation();
	const { data } = useContext(SsrDataContext);
	if (!data) return null;
	if (normalizeSsrPath(pathname) !== normalizeSsrPath(data.path)) return null;
	return data;
}
var firebase_applet_config_default = {
	projectId: "carikerjaanwebid-e84fc",
	appId: "1:118916681071:web:398c54e1a5cbb342edac9a",
	apiKey: "AIzaSyAu0yKioOsPu7CgHF3uQNot1V0Re_LlJPI",
	authDomain: "carikerjaanwebid-e84fc.firebaseapp.com",
	firestoreDatabaseId: "ai-studio-3060eb98-c843-4b2a-b5d1-b096bc14ba87",
	storageBucket: "carikerjaanwebid-e84fc.firebasestorage.app",
	messagingSenderId: "118916681071",
	measurementId: "",
	oAuthClientId: "118916681071-0j4k4c8uibtfrlg30728ec7rofcqgkih.apps.googleusercontent.com",
	recaptchaSiteKey: ""
};
// src/lib/firebase.ts
var app = getApps().length > 0 ? getApp() : initializeApp(firebase_applet_config_default);
var db = getFirestore(app, firebase_applet_config_default.firestoreDatabaseId);
var auth = getAuth(app);
var googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });
if (typeof window !== "undefined") {
	const recaptchaSiteKey = firebase_applet_config_default.recaptchaSiteKey;
	if (recaptchaSiteKey) initializeAppCheck(app, {
		provider: new ReCaptchaV3Provider(recaptchaSiteKey),
		isTokenAutoRefreshEnabled: true
	});
}
var OperationType = /* @__PURE__ */ function(OperationType) {
	OperationType["CREATE"] = "create";
	OperationType["UPDATE"] = "update";
	OperationType["DELETE"] = "delete";
	OperationType["LIST"] = "list";
	OperationType["GET"] = "get";
	OperationType["WRITE"] = "write";
	return OperationType;
}({});
function handleFirestoreError(error, operationType, path) {
	const errInfo = {
		error: error instanceof Error ? error.message : String(error),
		authInfo: {
			userId: auth.currentUser?.uid,
			email: auth.currentUser?.email,
			emailVerified: auth.currentUser?.emailVerified,
			isAnonymous: auth.currentUser?.isAnonymous,
			tenantId: auth.currentUser?.tenantId,
			providerInfo: auth.currentUser?.providerData?.map((provider) => ({
				providerId: provider.providerId,
				email: provider.email
			})) || []
		},
		operationType,
		path
	};
	console.error("Firestore Error:", JSON.stringify(errInfo));
	throw new Error(JSON.stringify(errInfo));
}
var connectionChecked = false;
async function testConnection() {
	if (connectionChecked || typeof window === "undefined") return;
	connectionChecked = true;
	try {
		await getDocFromServer(doc(db, "test", "connection"));
	} catch (error) {
		if (error instanceof Error && error.message.includes("the client is offline")) console.error("Koneksi Firestore terputus. Periksa konfigurasi Firebase Anda.");
	}
}
// src/config/site.ts
var SITE_CONFIG = {
	name: "CariKerjaan.web.id",
	domain: "https://carikerjaan.web.id",
	slogan: "Temukan Pekerjaan Impianmu Sekarang!",
	creator: "Denis",
	location: "Indramayu, Jawa Barat, Indonesia",
	email: "carikerjaan.web.id@gmail.com",
	whatsappLocal: "082379474173",
	whatsappIntl: "6282379474173",
	whatsappGroupUrl: "https://chat.whatsapp.com/EzSIkZh3ONNI8TScwgcip6?s=cl&p=a&iam=2",
	instagramUrl: "https://www.instagram.com/carikerjaan.web.id?knvt=andydGtoZmoyc3Vo",
	adminEmail: "carikerjaan.web.id@gmail.com",
	adminEmails: ["carikerjaan.web.id@gmail.com", "muflihalnadhie@gmail.com"],
	logoHorizontal: "/assets/aistudio/file_00000000f5148211b6616dd5919ff6bb_f745941b.png",
	faviconPath: "/assets/aistudio/file_000000001c9c82119d28e210a74d1711_3f924a7a.png"
};
function isOfficialAdminEmail(email) {
	const normalized = String(email || "").trim().toLowerCase();
	if (!normalized) return false;
	return SITE_CONFIG.adminEmails.includes(normalized);
}
var INDONESIAN_PROVINCES = [
	"Aceh",
	"Sumatera Utara",
	"Sumatera Barat",
	"Riau",
	"Kepulauan Riau",
	"Jambi",
	"Sumatera Selatan",
	"Kepulauan Bangka Belitung",
	"Bengkulu",
	"Lampung",
	"DKI Jakarta",
	"Jawa Barat",
	"Banten",
	"Jawa Tengah",
	"DI Yogyakarta",
	"Jawa Timur",
	"Bali",
	"Nusa Tenggara Barat",
	"Nusa Tenggara Timur",
	"Kalimantan Barat",
	"Kalimantan Tengah",
	"Kalimantan Selatan",
	"Kalimantan Timur",
	"Kalimantan Utara",
	"Sulawesi Utara",
	"Gorontalo",
	"Sulawesi Tengah",
	"Sulawesi Barat",
	"Sulawesi Selatan",
	"Sulawesi Tenggara",
	"Maluku",
	"Maluku Utara",
	"Papua",
	"Papua Barat",
	"Papua Tengah",
	"Papua Pegunungan",
	"Papua Selatan",
	"Papua Barat Daya"
];
var EDUCATION_LEVELS = [
	"SMP / Sederajat",
	"SMA / SMK / Sederajat",
	"D1 / D2 / D3",
	"S1 / D4",
	"S2 / Magister",
	"S3 / Doktor"
];
var JOB_TYPES = [
	"Full Time",
	"Part Time",
	"Freelance",
	"Kontrak",
	"Magang"
];
var WORK_SYSTEMS = [
	"WFO",
	"WFH",
	"Hybrid"
];
var REPORT_CATEGORIES = [
	"Lowongan palsu",
	"Penipuan biaya administrasi",
	"Perusahaan tidak jelas",
	"Meminta uang kepada pelamar",
	"Informasi pekerjaan tidak sesuai",
	"Penyalahgunaan data pribadi",
	"Lainnya"
];
var DEFAULT_JOB_CATEGORIES = [
	{
		name: "Administrasi & Perkantoran",
		slug: "administrasi-perkantoran",
		iconName: "FileText",
		subcategories: [
			"Staff Administrasi",
			"Sekretaris & Asisten Eksekutif",
			"Resepsionis & Front Office",
			"Data Entry & Pengarsipan",
			"Office Manager"
		]
	},
	{
		name: "Akuntansi & Keuangan",
		slug: "akuntansi-keuangan",
		iconName: "Calculator",
		subcategories: [
			"Akuntan & Pembukuan",
			"Staff Pajak (Tax)",
			"Audit & Kepatuhan",
			"Finance & Treasury",
			"Analis Keuangan"
		]
	},
	{
		name: "Perbankan & Asuransi",
		slug: "perbankan-asuransi",
		iconName: "Landmark",
		subcategories: [
			"Teller & Layanan Nasabah",
			"Relationship Manager & Kredit",
			"Analis Risiko & Underwriting",
			"Agen Asuransi",
			"Kepatuhan Perbankan"
		]
	},
	{
		name: "Pendidikan & Pengajaran",
		slug: "pendidikan-pengajaran",
		iconName: "GraduationCap",
		subcategories: [
			"Guru Sekolah (TK/SD/SMP/SMA)",
			"Dosen & Tenaga Pendidik",
			"Tutor & Bimbingan Belajar",
			"Instruktur Pelatihan",
			"Administrasi Akademik"
		]
	},
	{
		name: "Kesehatan & Medis",
		slug: "kesehatan-medis",
		iconName: "Stethoscope",
		subcategories: [
			"Dokter & Spesialis",
			"Perawat & Bidan",
			"Apoteker & Farmasi",
			"Analis Kesehatan & Laboratorium",
			"Rekam Medis & Administrasi Klinik"
		]
	},
	{
		name: "Teknik & Engineering",
		slug: "teknik-engineering",
		iconName: "Wrench",
		subcategories: [
			"Teknik Mesin",
			"Teknik Elektro",
			"Teknik Industri",
			"Teknik Kimia & Proses",
			"QA & Quality Engineering"
		]
	},
	{
		name: "IT & Software Development",
		slug: "it-software-development",
		iconName: "Code2",
		subcategories: [
			"Frontend & Backend Developer",
			"Mobile App Developer",
			"UI/UX Designer",
			"DevOps & Cloud Engineer",
			"IT Support & Jaringan",
			"Data Analyst & AI"
		]
	},
	{
		name: "Desain Grafis & Kreatif",
		slug: "desain-grafis-kreatif",
		iconName: "PenTool",
		subcategories: [
			"Desainer Grafis",
			"Video Editor & Motion Graphics",
			"Ilustrator & 3D Artist",
			"Fotografer & Videografer",
			"Creative Director"
		]
	},
	{
		name: "Marketing & Digital Marketing",
		slug: "marketing-digital-marketing",
		iconName: "Megaphone",
		subcategories: [
			"Digital Marketing & Ads",
			"SEO & Content Marketing",
			"Brand & Product Marketing",
			"Social Media Strategist",
			"Market Research"
		]
	},
	{
		name: "Sales & Penjualan",
		slug: "sales-penjualan",
		iconName: "TrendingUp",
		subcategories: [
			"Sales Executive & B2B",
			"Account Executive & Manager",
			"Sales Lapangan (Canvasser)",
			"Telemarketing",
			"Business Development"
		]
	},
	{
		name: "Customer Service",
		slug: "customer-service",
		iconName: "Headphones",
		subcategories: [
			"Customer Service Officer",
			"Call Center & Telepon",
			"Live Chat & Social Support",
			"Customer Success",
			"Penanganan Keluhan Pelanggan"
		]
	},
	{
		name: "Human Resources (HRD)",
		slug: "human-resources-hrd",
		iconName: "Users",
		subcategories: [
			"Rekrutmen & Talent Acquisition",
			"HR Generalist",
			"Payroll & Compensation Benefit",
			"Training & People Development",
			"Hubungan Industrial"
		]
	},
	{
		name: "Manajemen & Supervisor",
		slug: "manajemen-supervisor",
		iconName: "Briefcase",
		subcategories: [
			"Operational Manager",
			"Supervisor Operasional",
			"Project Manager",
			"Branch & Area Manager",
			"General Manager"
		]
	},
	{
		name: "Hukum & Legal",
		slug: "hukum-legal",
		iconName: "Scale",
		subcategories: [
			"Corporate Legal",
			"Legal Compliance & Perizinan",
			"Advokat & Konsultan Hukum",
			"Contract Specialist",
			"Paralegal"
		]
	},
	{
		name: "Pemerintahan & BUMN",
		slug: "pemerintahan-bumn",
		iconName: "Building2",
		subcategories: [
			"Staff Administrasi Pemerintahan",
			"Rekrutmen BUMN & BUMD",
			"Analis Kebijakan Publik",
			"Layanan Publik & Daerah",
			"Tenaga Ahli Proyek Negara"
		]
	},
	{
		name: "Manufaktur & Produksi",
		slug: "manufaktur-produksi",
		iconName: "Factory",
		subcategories: [
			"Operator Produksi",
			"Quality Control (QC)",
			"Supervisor Produksi",
			"Maintenance Mesin Pabrik",
			"PPIC & Perencanaan Produksi"
		]
	},
	{
		name: "Logistik & Pergudangan",
		slug: "logistik-pergudangan",
		iconName: "Package",
		subcategories: [
			"Staff Gudang & Warehouse",
			"Admin Logistik",
			"Supply Chain & Procurement",
			"Inventory Control",
			"Operator Forklift"
		]
	},
	{
		name: "Transportasi & Ekspedisi",
		slug: "transportasi-ekspedisi",
		iconName: "Truck",
		subcategories: [
			"Kurir & Pengantar Paket",
			"Sopir Pribadi & Operasional",
			"Driver Truk & Logistik",
			"Koordinator Armada (Fleet)",
			"Dispatcher & Ekspedisi"
		]
	},
	{
		name: "Konstruksi & Bangunan",
		slug: "konstruksi-bangunan",
		iconName: "HardHat",
		subcategories: [
			"Teknik Sipil & Pelaksana",
			"Arsitek & Drafter CAD",
			"Quantity Surveyor (QS)",
			"Tukang & Mandor Lapangan",
			"HSE / K3 Konstruksi"
		]
	},
	{
		name: "Perhotelan & Pariwisata",
		slug: "perhotelan-pariwisata",
		iconName: "Hotel",
		subcategories: [
			"Front Office & Resepsionis Hotel",
			"Housekeeping Hotel",
			"Tour Guide & Travel Consultant",
			"Reservasi & Ticketing",
			"Event & Banquet Hotel"
		]
	},
	{
		name: "Restoran & Kuliner",
		slug: "restoran-kuliner",
		iconName: "Utensils",
		subcategories: [
			"Chef, Koki & Cook Helper",
			"Barista & Bartender",
			"Waiter / Waitress & Pramusaji",
			"Kasir Restoran & Cafe",
			"Kitchen Steward"
		]
	},
	{
		name: "Retail & Toko",
		slug: "retail-toko",
		iconName: "ShoppingBag",
		subcategories: [
			"Kasir & Pramuniaga",
			"SPG / SPB & Merchandiser",
			"Store Supervisor & Kepala Toko",
			"Visual Merchandiser",
			"Admin Marketplace & Toko"
		]
	},
	{
		name: "Otomotif & Mekanik",
		slug: "otomotif-mekanik",
		iconName: "Car",
		subcategories: [
			"Mekanik Mobil & Motor",
			"Service Advisor Bengkel",
			"Teknisi AC & Kelistrikan Kendaraan",
			"Sparepart & Gudang Bengkel",
			"Sales Otomotif"
		]
	},
	{
		name: "Pertanian & Perkebunan",
		slug: "pertanian-perkebunan",
		iconName: "Sprout",
		subcategories: [
			"Agronomis & Penyuluh",
			"Mandor & Asisten Kebun",
			"Teknisi Alat Pertanian",
			"Quality Control Hasil Panen",
			"Agribisnis & Pemasaran"
		]
	},
	{
		name: "Perikanan & Kelautan",
		slug: "perikanan-kelautan",
		iconName: "Fish",
		subcategories: [
			"Budidaya Perikanan & Tambak",
			"Teknisi Tambak & Hatchery",
			"Anak Buah Kapal (ABK)",
			"Quality Control Hasil Laut",
			"Pengolahan Hasil Perikanan"
		]
	},
	{
		name: "Pertambangan & Energi",
		slug: "pertambangan-energi",
		iconName: "Zap",
		subcategories: [
			"Mining Engineer & Geologi",
			"Operator Alat Berat",
			"HSE / K3 Pertambangan",
			"Teknisi Pembangkit & Energi",
			"Surveyor Tambang"
		]
	},
	{
		name: "Media & Jurnalistik",
		slug: "media-jurnalistik",
		iconName: "Newspaper",
		subcategories: [
			"Jurnalis & Reporter",
			"Editor Naskah & Berita",
			"Copywriter & Penulis Konten",
			"Produser & Broadcaster",
			"Humas & Public Relations"
		]
	},
	{
		name: "Konten Kreator & Social Media",
		slug: "konten-kreator-social-media",
		iconName: "Video",
		subcategories: [
			"Content Creator TikTok & Reels",
			"Social Media Admin",
			"Host Live Streaming",
			"Scriptwriter & Ide Konten",
			"Community Manager"
		]
	},
	{
		name: "Freelance & Remote",
		slug: "freelance-remote",
		iconName: "Laptop",
		subcategories: [
			"Virtual Assistant",
			"Freelance Writer & Translator",
			"Remote Software & Web Dev",
			"Freelance Desainer",
			"Data Entry Remote"
		]
	},
	{
		name: "Keamanan & Security",
		slug: "keamanan-security",
		iconName: "Shield",
		subcategories: [
			"Satpam / Security Gedung",
			"Komandan Regu Security",
			"Petugas Patroli & Pengawalan",
			"Operator CCTV & Keamanan",
			"Security Event & Kawasan"
		]
	},
	{
		name: "Kebersihan & Cleaning Service",
		slug: "kebersihan-cleaning-service",
		iconName: "Sparkles",
		subcategories: [
			"Cleaning Service & Janitor",
			"Office Boy / Office Girl",
			"Petugas Kebersihan Rumah Sakit",
			"Gondola & High Rise Cleaning",
			"Supervisor Housekeeping"
		]
	},
	{
		name: "Asisten Rumah Tangga",
		slug: "asisten-rumah-tangga",
		iconName: "Home",
		subcategories: [
			"Asisten Rumah Tangga (ART)",
			"Pengasuh Anak & Babysitter",
			"Perawat Lansia (Caregiver)",
			"Tukang Kebun & Penjaga Rumah",
			"Juru Masak Rumah Tangga"
		]
	},
	{
		name: "Kecantikan & Fashion",
		slug: "kecantikan-fashion",
		iconName: "Scissors",
		subcategories: [
			"Beauty Advisor & MUA",
			"Capster & Hairstylist",
			"Terapis Spa & Klinik Estetika",
			"Penjahit & Pattern Maker",
			"Fashion Stylist"
		]
	},
	{
		name: "Properti & Real Estate",
		slug: "properti-real-estate",
		iconName: "KeyRound",
		subcategories: [
			"Marketing & Agen Properti",
			"Building & Property Management",
			"Appraisal & Penilai Aset",
			"Admin Sewa & KPR",
			"Koordinator Proyek Properti"
		]
	},
	{
		name: "Telekomunikasi",
		slug: "telekomunikasi",
		iconName: "Radio",
		subcategories: [
			"Teknisi Jaringan & Fiber Optic",
			"RF & Telecom Engineer",
			"Tower Maintenance",
			"Sales Produk Telekomunikasi",
			"NOC & Monitoring Jaringan"
		]
	},
	{
		name: "Penelitian & Sains",
		slug: "penelitian-sains",
		iconName: "FlaskConical",
		subcategories: [
			"Peneliti & Research Assistant",
			"Analis Laboratorium",
			"Biologi & Lingkungan",
			"R&D Produk Pangan & Kimia",
			"Ahli Statistik & Riset"
		]
	},
	{
		name: "Event Organizer",
		slug: "event-organizer",
		iconName: "CalendarCheck",
		subcategories: [
			"Event Planner & Coordinator",
			"Stage & Production Crew",
			"MC, Usher & Talent Event",
			"Sponsorship & Client Relation",
			"Audio Visual & Lighting"
		]
	},
	{
		name: "Ekspor & Impor",
		slug: "ekspor-impor",
		iconName: "Globe",
		subcategories: [
			"Staff Exim & Kepabeanan (PPJK)",
			"Export Sales & Buyer Relation",
			"Freight Forwarding",
			"Dokumentasi L/C & Shipping",
			"Kepatuhan Perdagangan Internasional"
		]
	},
	{
		name: "Layanan Umum",
		slug: "layanan-umum",
		iconName: "ClipboardList",
		subcategories: [
			"General Affair (GA)",
			"Kurir Internal & Messenger",
			"Petugas Parkir & Valet",
			"Teknisi Gedung (MEP)",
			"Pelayanan Masyarakat"
		]
	},
	{
		name: "Lainnya",
		slug: "lainnya",
		iconName: "FolderTree",
		subcategories: [
			"Posisi Khusus & Umum",
			"Pekerjaan Harian & Musiman",
			"Magang Lintas Bidang",
			"Volunteer & Sosial",
			"Lainnya"
		]
	}
];
var LEGACY_CATEGORY_ALIASES = {
	"teknologi informasi": "IT & Software Development",
	"penjualan & pemasaran": "Sales & Penjualan",
	"keuangan & akuntansi": "Akuntansi & Keuangan",
	"produksi & manufaktur": "Manufaktur & Produksi",
	"logistik & gudang": "Logistik & Pergudangan",
	"desain & kreatif": "Desain Grafis & Kreatif",
	"kesehatan & layanan": "Kesehatan & Medis"
};
function normalizeCategoryKey(categoryName) {
	return (LEGACY_CATEGORY_ALIASES[categoryName.trim().toLowerCase()] || categoryName).trim().toLowerCase();
}
// src/utils/format.ts
function calculateAge(birthDate, referenceDate = /* @__PURE__ */ new Date()) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return 0;
	const [yearStr, monthStr, dayStr] = birthDate.split("-");
	const birthYear = Number(yearStr);
	const birthMonth = Number(monthStr);
	const birthDay = Number(dayStr);
	if (!birthYear || !birthMonth || !birthDay) return 0;
	let age = referenceDate.getFullYear() - birthYear;
	const monthDiff = referenceDate.getMonth() + 1 - birthMonth;
	if (monthDiff < 0 || monthDiff === 0 && referenceDate.getDate() < birthDay) age -= 1;
	return age < 0 ? 0 : age;
}
function calculateProfileCompleteness(profile) {
	const requiredChecks = [
		Boolean(profile.fullName && profile.fullName.trim().length >= 2),
		Boolean(profile.birthPlace && profile.birthPlace.trim().length >= 2),
		Boolean(profile.birthDate && /^\d{4}-\d{2}-\d{2}$/.test(profile.birthDate)),
		Boolean(profile.gender),
		Boolean(profile.education),
		Boolean(profile.address && profile.address.trim().length >= 5),
		Boolean(profile.whatsapp && profile.whatsapp.trim().length >= 8),
		Boolean(profile.photoUrl && profile.photoUrl.trim().length >= 10)
	];
	const optionalChecks = [
		Boolean(profile.workExperience && profile.workExperience.trim().length > 0),
		Boolean(profile.skills && profile.skills.length > 0),
		Boolean(profile.bio && profile.bio.trim().length > 0),
		Boolean(profile.cvUrl && profile.cvUrl.trim().length > 0 || profile.cvPublicId && profile.cvPublicId.trim().length > 0)
	];
	const requiredScore = requiredChecks.filter(Boolean).length / requiredChecks.length * 70;
	const optionalScore = optionalChecks.filter(Boolean).length / optionalChecks.length * 30;
	return Math.round(requiredScore + optionalScore);
}
function normalizeWhatsappNumber(rawPhone) {
	const digits = rawPhone.replace(/\D/g, "");
	if (!digits) return "";
	if (digits.startsWith("0")) return `62${digits.slice(1)}`;
	if (digits.startsWith("62")) return digits;
	if (digits.startsWith("8")) return `62${digits}`;
	return digits;
}
function buildJobApplicationMessage(input) {
	const age = calculateAge(input.applicantBirthDate, input.referenceDate);
	return [
		"Halo, saya tertarik untuk melamar pekerjaan melalui CariKerjaan.web.id.",
		"",
		"Berikut data saya:",
		"",
		`Nama: ${input.applicantName}`,
		`Umur: ${age} tahun`,
		`Alamat: ${input.applicantAddress}`,
		`Pendidikan terakhir: ${input.applicantEducation}`,
		`Posisi yang dilamar: ${input.positionName}`,
		`Perusahaan: ${input.companyName}`,
		`ID Perusahaan: ${input.companyId}`,
		"",
		"Saya mengetahui informasi lowongan ini melalui CariKerjaan.web.id.",
		"",
		"Terima kasih."
	].join("\n");
}
function buildJobApplicationWhatsappUrl(input) {
	const normalizedPhone = normalizeWhatsappNumber(input.targetWhatsapp);
	const message = buildJobApplicationMessage(input);
	return `https://wa.me/${normalizedPhone}?text=${encodeURIComponent(message)}`;
}
function isValidEmail(email) {
	if (!email) return false;
	const trimmed = email.trim();
	if (trimmed.length < 5 || trimmed.length > 200) return false;
	return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(trimmed);
}
function buildJobApplicationMailtoUrl(input) {
	const cleanEmail = input.targetEmail.trim();
	if (!isValidEmail(cleanEmail)) return "";
	const subject = `Lamaran Pekerjaan: ${input.positionName} - ${input.applicantName}`;
	const body = buildJobApplicationMessage({
		...input,
		targetWhatsapp: ""
	});
	return `mailto:${cleanEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
function buildContactAdminWhatsappUrl(customMessage = "Halo Admin CariKerjaan.web.id, saya ingin menghubungi Anda mengenai layanan website.") {
	return `https://wa.me/6282379474173?text=${encodeURIComponent(customMessage)}`;
}
function generateSlug(text) {
	return text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").replace(/-+/g, "-") || "item";
}
function generateCandidateCkwiId() {
	return `CKWI-${Math.floor(1e7 + Math.random() * 9e7)}`;
}
function isValidCkwiId(value) {
	return /^CKWI-\d{8}$/.test(value.trim());
}
function formatRupiah(amount) {
	if (amount === void 0 || amount === null || Number.isNaN(amount)) return "";
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		maximumFractionDigits: 0
	}).format(amount);
}
function formatSalaryRange(min, max, hideSalary) {
	if (hideSalary) return "Gaji dirahasiakan perusahaan";
	const hasMin = typeof min === "number" && min > 0;
	const hasMax = typeof max === "number" && max > 0;
	if (hasMin && hasMax) return `${formatRupiah(min)} - ${formatRupiah(max)}`;
	if (hasMin) return `Mulai ${formatRupiah(min)}`;
	if (hasMax) return `Hingga ${formatRupiah(max)}`;
	return "Kompetitif (negosiasi)";
}
function getTodayIsoDate(date = /* @__PURE__ */ new Date()) {
	try {
		const formatted = new Intl.DateTimeFormat("en-CA", {
			timeZone: "Asia/Jakarta",
			year: "numeric",
			month: "2-digit",
			day: "2-digit"
		}).format(date);
		if (/^\d{4}-\d{2}-\d{2}$/.test(formatted)) return formatted;
	} catch {}
	const jakartaDate = new Date(date.getTime() + 252e5);
	return `${jakartaDate.getUTCFullYear()}-${String(jakartaDate.getUTCMonth() + 1).padStart(2, "0")}-${String(jakartaDate.getUTCDate()).padStart(2, "0")}`;
}
function isJobExpired(deadline, referenceDate = /* @__PURE__ */ new Date()) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
	return deadline < getTodayIsoDate(referenceDate);
}
function mapSchemaJobType(jobType) {
	switch (String(jobType || "").trim()) {
		case "Full Time": return "FULL_TIME";
		case "Part Time": return "PART_TIME";
		case "Freelance":
		case "Kontrak": return "CONTRACTOR";
		case "Magang": return "INTERN";
		default: return "OTHER";
	}
}
function formatIndonesianDate(value) {
	if (!value) return "-";
	const parsed = new Date(value);
	if (Number.isNaN(parsed.getTime())) return value;
	return new Intl.DateTimeFormat("id-ID", {
		day: "numeric",
		month: "long",
		year: "numeric"
	}).format(parsed);
}
function formatRelativeUploadTime(publishedAt, createdAt, referenceDate = /* @__PURE__ */ new Date()) {
	const targetIso = (publishedAt || createdAt || "").trim();
	if (!targetIso) return "";
	const parsed = new Date(targetIso);
	if (Number.isNaN(parsed.getTime())) return "";
	const diffMs = referenceDate.getTime() - parsed.getTime();
	if (diffMs < 6e4) return "Baru saja";
	const diffMinutes = Math.floor(diffMs / 6e4);
	if (diffMinutes < 60) return `${diffMinutes} menit yang lalu`;
	const diffHours = Math.floor(diffMs / 36e5);
	if (diffHours < 24) return `${diffHours} jam yang lalu`;
	const diffDays = Math.floor(diffMs / 864e5);
	if (diffDays < 30) return `${diffDays} hari yang lalu`;
	const diffMonths = Math.floor(diffDays / 30);
	if (diffMonths < 12) return `${Math.max(1, diffMonths)} bulan yang lalu`;
	const diffYears = Math.floor(diffDays / 365);
	return `${Math.max(1, diffYears)} tahun yang lalu`;
}
function isSafeHttpUrl(url) {
	if (!url) return false;
	try {
		const parsed = new URL(url);
		return parsed.protocol === "https:" || parsed.protocol === "http:";
	} catch {
		return false;
	}
}
var ALLOWED_TAGS = /* @__PURE__ */ new Set([
	"p",
	"h2",
	"h3",
	"h4",
	"ul",
	"ol",
	"li",
	"strong",
	"b",
	"em",
	"i",
	"blockquote",
	"a",
	"br",
	"hr"
]);
function sanitizeRichHtml(inputHtml) {
	if (!inputHtml) return "";
	let cleaned = inputHtml.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "").replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "").replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, "").replace(/<embed[\s\S]*?>/gi, "").replace(/<!--[\s\S]*?-->/g, "");
	cleaned = cleaned.replace(/<\/?([a-zA-Z0-9]+)([^>]*)>/g, (fullMatch, rawTag, rawAttrs) => {
		const tag = String(rawTag).toLowerCase();
		if (!ALLOWED_TAGS.has(tag)) return "";
		if (fullMatch.startsWith("</")) return `</${tag}>`;
		if (tag === "br" || tag === "hr") return `<${tag} />`;
		if (tag === "a") {
			const hrefMatch = String(rawAttrs).match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
			const rawHref = hrefMatch ? (hrefMatch[1] || hrefMatch[2] || hrefMatch[3] || "").trim() : "";
			if (isSafeHttpUrl(rawHref)) return `<a href="${rawHref.replace(/"/g, "&quot;")}" target="_blank" rel="noopener noreferrer">`;
			return "<a>";
		}
		return `<${tag}>`;
	});
	return cleaned.trim();
}
function isPrioritySubscriptionActive(subscription, referenceDate = /* @__PURE__ */ new Date()) {
	if (!subscription || subscription.status !== "active" || !subscription.endDate) return false;
	const endMs = Date.parse(subscription.endDate);
	return !Number.isNaN(endMs) && endMs > referenceDate.getTime();
}
function validateJobSeekerPriorityEligibility(userAccount, profile, referenceDate = /* @__PURE__ */ new Date()) {
	if (!userAccount) return {
		eligible: false,
		code: "NOT_JOB_SEEKER",
		reason: "Paket CariKerjaan PRIORITY hanya tersedia untuk akun Pencari Kerja.",
		missingFields: []
	};
	if (userAccount.status === "blocked") return {
		eligible: false,
		code: "ACCOUNT_BLOCKED",
		reason: "Akun Anda sedang diblokir oleh administrator.",
		missingFields: []
	};
	if (userAccount.role !== "job_seeker") return {
		eligible: false,
		code: "NOT_JOB_SEEKER",
		reason: `Akun Anda terdaftar sebagai ${userAccount.role === "employer" ? "Penerbit Lowongan" : "Administrator"}. Paket CariKerjaan PRIORITY dikhususkan hanya untuk Pencari Kerja.`,
		missingFields: []
	};
	const missingFields = [];
	const p = profile || {};
	if (!p.fullName || p.fullName.trim().length < 2) missingFields.push({
		key: "fullName",
		label: "Nama Lengkap"
	});
	if (!p.birthPlace || p.birthPlace.trim().length < 2) missingFields.push({
		key: "birthPlace",
		label: "Tempat Lahir"
	});
	const birthDate = (p.birthDate || "").trim();
	const age = calculateAge(birthDate, referenceDate);
	if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || age < 15 || age > 90) missingFields.push({
		key: "birthDate",
		label: "Tanggal Lahir (usia 15–90 tahun)"
	});
	if (p.gender !== "Laki-laki" && p.gender !== "Perempuan") missingFields.push({
		key: "gender",
		label: "Jenis Kelamin"
	});
	if (!p.education || p.education.trim().length < 2) missingFields.push({
		key: "education",
		label: "Pendidikan Terakhir"
	});
	if (!p.address || p.address.trim().length < 5) missingFields.push({
		key: "address",
		label: "Alamat Domisili Lengkap"
	});
	const rawWa = (p.whatsapp || "").trim();
	const normWa = normalizeWhatsappNumber(rawWa);
	if (rawWa.length < 8 || !normWa.startsWith("628") || normWa.length < 10) missingFields.push({
		key: "whatsapp",
		label: "Nomor WhatsApp Aktif"
	});
	if (!p.photoUrl || p.photoUrl.trim().length < 10) missingFields.push({
		key: "photoUrl",
		label: "Foto Profil Formal"
	});
	if (!profile || missingFields.length > 0 || !userAccount.profileCompleted) return {
		eligible: false,
		code: "PROFILE_INCOMPLETE",
		reason: missingFields.length > 0 ? `Lengkapi kolom profil wajib berikut sebelum berlangganan: ${missingFields.map((m) => m.label).join(", ")}.` : "Silakan simpan dan lengkapi profil Pencari Kerja Anda terlebih dahulu.",
		missingFields
	};
	return {
		eligible: true,
		code: "OK",
		reason: "Memenuhi syarat langganan CariKerjaan PRIORITY.",
		missingFields: []
	};
}
// src/services/firestoreService.ts
function toIsoString(value) {
	if (!value) return "";
	if (value instanceof Timestamp) return value.toDate().toISOString();
	if (typeof value === "object" && value !== null && "toDate" in value && typeof value.toDate === "function") return value.toDate().toISOString();
	if (typeof value === "string") return value;
	return "";
}
function stripUndefined(obj) {
	const result = {};
	for (const [key, val] of Object.entries(obj)) if (val !== void 0) result[key] = val;
	return result;
}
function mapJobDoc(snap) {
	const data = snap.data();
	return {
		id: snap.id,
		slug: String(data.slug || ""),
		employerUid: String(data.employerUid || ""),
		companyId: String(data.companyId || ""),
		companyName: String(data.companyName || ""),
		companySlug: String(data.companySlug || ""),
		companyLogoUrl: data.companyLogoUrl ? String(data.companyLogoUrl) : "",
		companyVerified: Boolean(data.companyVerified),
		title: String(data.title || ""),
		position: String(data.position || ""),
		category: String(data.category || ""),
		subcategory: data.subcategory ? String(data.subcategory) : "",
		description: String(data.description || ""),
		requirements: String(data.requirements || ""),
		salaryMin: typeof data.salaryMin === "number" ? data.salaryMin : void 0,
		salaryMax: typeof data.salaryMax === "number" ? data.salaryMax : void 0,
		hideSalary: Boolean(data.hideSalary),
		workAddress: String(data.workAddress || ""),
		province: String(data.province || ""),
		city: String(data.city || ""),
		district: String(data.district || ""),
		minEducation: String(data.minEducation || ""),
		minAge: Number(data.minAge || 18),
		maxAge: Number(data.maxAge || 45),
		experience: data.experience ? String(data.experience) : "",
		headcount: typeof data.headcount === "number" ? data.headcount : void 0,
		jobType: data.jobType,
		workSystem: data.workSystem,
		applyMethod: data.applyMethod === "email" || data.applyMethod === "link" ? data.applyMethod : "whatsapp",
		whatsappNumber: data.whatsappNumber ? String(data.whatsappNumber) : "",
		applyEmail: data.applyEmail ? String(data.applyEmail) : "",
		applyUrl: data.applyUrl ? String(data.applyUrl) : "",
		deadline: String(data.deadline || ""),
		status: data.status,
		rejectionReason: data.rejectionReason ? String(data.rejectionReason) : "",
		viewsCount: Number(data.viewsCount || 0),
		savedCount: Number(data.savedCount || 0),
		publishedAt: toIsoString(data.publishedAt),
		createdAt: toIsoString(data.createdAt),
		updatedAt: toIsoString(data.updatedAt)
	};
}
function mapEmployerDoc(id, data) {
	return {
		uid: String(data.uid || id),
		companyId: String(data.companyId || ""),
		companyName: String(data.companyName || ""),
		slug: String(data.slug || ""),
		address: String(data.address || ""),
		province: String(data.province || ""),
		city: String(data.city || ""),
		district: String(data.district || ""),
		phone: String(data.phone || ""),
		whatsapp: String(data.whatsapp || ""),
		website: data.website ? String(data.website) : "",
		instagram: data.instagram ? String(data.instagram) : "",
		tiktok: data.tiktok ? String(data.tiktok) : "",
		facebook: data.facebook ? String(data.facebook) : "",
		twitter: data.twitter ? String(data.twitter) : "",
		logoUrl: String(data.logoUrl || ""),
		logoPublicId: data.logoPublicId ? String(data.logoPublicId) : "",
		description: String(data.description || ""),
		verificationStatus: data.verificationStatus || "pending",
		verificationReason: data.verificationReason ? String(data.verificationReason) : "",
		isActive: data.isActive !== false,
		createdAt: toIsoString(data.createdAt),
		updatedAt: toIsoString(data.updatedAt)
	};
}
async function getUserAccount(uid) {
	const path = `users/${uid}`;
	try {
		const snap = await getDoc(doc(db, "users", uid));
		if (!snap.exists()) return null;
		const data = snap.data();
		return {
			uid: String(data.uid || uid),
			email: String(data.email || ""),
			displayName: String(data.displayName || ""),
			photoURL: data.photoURL ? String(data.photoURL) : "",
			role: data.role,
			status: data.status || "active",
			profileCompleted: Boolean(data.profileCompleted),
			createdAt: toIsoString(data.createdAt),
			updatedAt: toIsoString(data.updatedAt)
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, path);
	}
}
async function createUserAccount(input) {
	const path = `users/${input.uid}`;
	try {
		const ref = doc(db, "users", input.uid);
		const existing = await getDoc(ref);
		if (existing.exists()) {
			const data = existing.data();
			return {
				uid: String(data.uid),
				email: String(data.email),
				displayName: String(data.displayName),
				photoURL: data.photoURL ? String(data.photoURL) : "",
				role: data.role,
				status: data.status || "active",
				profileCompleted: Boolean(data.profileCompleted),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		}
		const payload = stripUndefined({
			uid: input.uid,
			email: input.email.slice(0, 200),
			displayName: input.displayName.slice(0, 120) || "Pengguna",
			photoURL: input.photoURL ? input.photoURL.slice(0, 500) : "",
			role: input.role,
			status: "active",
			profileCompleted: false,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		await setDoc(ref, payload);
		const created = await getUserAccount(input.uid);
		if (!created) throw new Error("Gagal membuat dokumen pengguna.");
		return created;
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, path);
	}
}
async function getJobSeekerProfile(uid) {
	const path = `jobSeekers/${uid}`;
	try {
		const snap = await getDoc(doc(db, "jobSeekers", uid));
		if (!snap.exists()) return null;
		const d = snap.data();
		return {
			uid: String(d.uid || uid),
			fullName: String(d.fullName || ""),
			birthPlace: String(d.birthPlace || ""),
			birthDate: String(d.birthDate || ""),
			gender: d.gender,
			education: String(d.education || ""),
			address: String(d.address || ""),
			whatsapp: String(d.whatsapp || ""),
			photoUrl: String(d.photoUrl || ""),
			photoPublicId: d.photoPublicId ? String(d.photoPublicId) : "",
			workExperience: d.workExperience ? String(d.workExperience) : "",
			internshipExperience: d.internshipExperience ? String(d.internshipExperience) : "",
			skills: Array.isArray(d.skills) ? d.skills.map(String) : [],
			bio: d.bio ? String(d.bio) : "",
			cvUrl: d.cvUrl ? String(d.cvUrl) : "",
			cvPublicId: d.cvPublicId ? String(d.cvPublicId) : "",
			cvFileName: d.cvFileName ? String(d.cvFileName) : "",
			cvResourceType: d.cvResourceType ? String(d.cvResourceType) : "",
			cvFormat: d.cvFormat ? String(d.cvFormat) : "",
			completeness: Number(d.completeness || 0),
			createdAt: toIsoString(d.createdAt),
			updatedAt: toIsoString(d.updatedAt)
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, path);
	}
}
async function saveJobSeekerProfile(uid, input) {
	const path = `jobSeekers/${uid}`;
	try {
		const ref = doc(db, "jobSeekers", uid);
		const existing = await getDoc(ref);
		const skills = (input.skills || []).map((s) => s.trim().slice(0, 60)).filter(Boolean).slice(0, 20);
		const completeness = calculateProfileCompleteness({
			...input,
			skills
		});
		const baseData = stripUndefined({
			fullName: input.fullName.trim().slice(0, 120),
			birthPlace: input.birthPlace.trim().slice(0, 100),
			birthDate: input.birthDate.trim(),
			gender: input.gender,
			education: input.education.trim().slice(0, 60),
			address: input.address.trim().slice(0, 300),
			whatsapp: input.whatsapp.trim().slice(0, 20),
			photoUrl: input.photoUrl.trim().slice(0, 500),
			photoPublicId: (input.photoPublicId || "").slice(0, 250),
			workExperience: (input.workExperience || "").trim().slice(0, 2e3),
			internshipExperience: (input.internshipExperience || "").trim().slice(0, 2e3),
			skills,
			bio: (input.bio || "").trim().slice(0, 1e3),
			cvUrl: (input.cvUrl || "").trim().slice(0, 500),
			cvPublicId: (input.cvPublicId || "").slice(0, 300),
			cvFileName: (input.cvFileName || "").slice(0, 200),
			cvResourceType: (input.cvResourceType || "").slice(0, 30),
			cvFormat: (input.cvFormat || "").slice(0, 20),
			completeness,
			updatedAt: serverTimestamp()
		});
		if (existing.exists()) await updateDoc(ref, baseData);
		else await setDoc(ref, {
			...baseData,
			uid,
			createdAt: serverTimestamp()
		});
		const userRef = doc(db, "users", uid);
		if ((await getDoc(userRef)).exists()) await updateDoc(userRef, {
			displayName: input.fullName.trim().slice(0, 120),
			profileCompleted: true,
			updatedAt: serverTimestamp()
		});
		else await setDoc(userRef, {
			uid,
			email: (auth.currentUser?.email || "").slice(0, 200),
			displayName: input.fullName.trim().slice(0, 120),
			photoURL: (auth.currentUser?.photoURL || "").slice(0, 500),
			role: "job_seeker",
			status: "active",
			profileCompleted: true,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		const saved = await getJobSeekerProfile(uid);
		if (!saved) throw new Error("Gagal menyimpan profil pencari kerja.");
		return saved;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function getEmployerProfile(uid) {
	const path = `employers/${uid}`;
	try {
		const snap = await getDoc(doc(db, "employers", uid));
		if (!snap.exists()) return null;
		return mapEmployerDoc(snap.id, snap.data());
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, path);
	}
}
async function registerOrUpdateEmployerProfile(uid, input) {
	const path = `employers/${uid}`;
	try {
		const employerRef = doc(db, "employers", uid);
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
				website: (input.website || "").trim().slice(0, 300),
				instagram: (input.instagram || "").trim().slice(0, 200),
				tiktok: (input.tiktok || "").trim().slice(0, 200),
				facebook: (input.facebook || "").trim().slice(0, 200),
				twitter: (input.twitter || "").trim().slice(0, 200),
				logoUrl: input.logoUrl.trim().slice(0, 500),
				logoPublicId: (input.logoPublicId || "").slice(0, 250),
				description: input.description.trim().slice(0, 4e3),
				updatedAt: serverTimestamp()
			});
			const userRef = doc(db, "users", uid);
			if ((await getDoc(userRef)).exists()) await updateDoc(userRef, {
				displayName: input.companyName.trim().slice(0, 120),
				profileCompleted: true,
				updatedAt: serverTimestamp()
			});
			else await setDoc(userRef, {
				uid,
				email: (auth.currentUser?.email || "").slice(0, 200),
				displayName: input.companyName.trim().slice(0, 120),
				photoURL: (auth.currentUser?.photoURL || "").slice(0, 500),
				role: "employer",
				status: "active",
				profileCompleted: true,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
			const updated = await getEmployerProfile(uid);
			if (!updated) throw new Error("Profil perusahaan tidak ditemukan.");
			return updated;
		}
		let createdCompanyId = "";
		for (let attempt = 0; attempt < 6; attempt += 1) {
			const candidateId = generateCandidateCkwiId();
			const candidateRef = doc(db, "companyIds", candidateId);
			try {
				await runTransaction(db, async (tx) => {
					if ((await tx.get(candidateRef)).exists()) throw new Error("COLLISION");
					const slug = `${generateSlug(input.companyName)}-${candidateId.toLowerCase()}`;
					tx.set(candidateRef, {
						companyId: candidateId,
						employerUid: uid,
						createdAt: serverTimestamp()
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
						website: (input.website || "").trim().slice(0, 300),
						instagram: (input.instagram || "").trim().slice(0, 200),
						tiktok: (input.tiktok || "").trim().slice(0, 200),
						facebook: (input.facebook || "").trim().slice(0, 200),
						twitter: (input.twitter || "").trim().slice(0, 200),
						logoUrl: input.logoUrl.trim().slice(0, 500),
						logoPublicId: (input.logoPublicId || "").slice(0, 250),
						description: input.description.trim().slice(0, 4e3),
						verificationStatus: "pending",
						verificationReason: "",
						isActive: true,
						createdAt: serverTimestamp(),
						updatedAt: serverTimestamp()
					});
					tx.update(doc(db, "users", uid), {
						displayName: input.companyName.trim().slice(0, 120),
						profileCompleted: true,
						updatedAt: serverTimestamp()
					});
				});
				createdCompanyId = candidateId;
				break;
			} catch (err) {
				if (err instanceof Error && err.message === "COLLISION") continue;
				throw err;
			}
		}
		if (!createdCompanyId) throw new Error("Gagal menghasilkan ID perusahaan unik. Silakan coba lagi.");
		const created = await getEmployerProfile(uid);
		if (!created) throw new Error("Gagal membaca profil perusahaan.");
		return created;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function createOrUpdateJob(employer, input) {
	const path = input.id ? `jobs/${input.id}` : "jobs";
	try {
		const resolvedMethod = input.applyMethod || "whatsapp";
		const cleanPayload = {
			companyName: employer.companyName,
			companySlug: employer.slug,
			companyLogoUrl: employer.logoUrl,
			title: input.title.trim().slice(0, 160),
			position: input.position.trim().slice(0, 120),
			category: input.category.trim().slice(0, 80),
			subcategory: (input.subcategory || "").trim().slice(0, 80),
			description: input.description.trim().slice(0, 1e4),
			requirements: input.requirements.trim().slice(0, 6e3),
			hideSalary: Boolean(input.hideSalary),
			workAddress: input.workAddress.trim().slice(0, 300),
			province: input.province.trim().slice(0, 100),
			city: input.city.trim().slice(0, 100),
			district: input.district.trim().slice(0, 100),
			minEducation: input.minEducation.trim().slice(0, 60),
			minAge: Math.max(15, Math.min(80, Number(input.minAge || 18))),
			maxAge: Math.max(15, Math.min(99, Number(input.maxAge || 45))),
			experience: (input.experience || "").trim().slice(0, 200),
			jobType: input.jobType,
			workSystem: input.workSystem,
			applyMethod: resolvedMethod,
			whatsappNumber: resolvedMethod === "whatsapp" ? (input.whatsappNumber || "").trim().slice(0, 20) : (input.whatsappNumber || "").trim().slice(0, 20),
			applyEmail: (input.applyEmail || "").trim().slice(0, 200),
			applyUrl: (input.applyUrl || "").trim().slice(0, 500),
			deadline: input.deadline.trim(),
			status: input.targetStatus,
			rejectionReason: "",
			updatedAt: serverTimestamp()
		};
		if (typeof input.salaryMin === "number" && input.salaryMin > 0) cleanPayload.salaryMin = input.salaryMin;
		if (typeof input.salaryMax === "number" && input.salaryMax > 0) cleanPayload.salaryMax = input.salaryMax;
		if (typeof input.headcount === "number" && input.headcount >= 1) cleanPayload.headcount = input.headcount;
		if (input.id) {
			const ref = doc(db, "jobs", input.id);
			const snap = await getDoc(ref);
			if (!snap.exists()) throw new Error("Lowongan tidak ditemukan.");
			cleanPayload.slug = snap.data().slug || `${generateSlug(`${input.title}-${input.city}`)}-${input.id.slice(0, 6).toLowerCase()}`;
			await updateDoc(ref, cleanPayload);
			const updated = await getDoc(ref);
			return mapJobDoc({
				id: updated.id,
				data: () => updated.data() || {}
			});
		}
		const newRef = doc(collection(db, "jobs"));
		const uniqueSuffix = newRef.id.slice(0, 6).toLowerCase();
		const slug = `${generateSlug(`${input.title}-${input.city}`)}-${uniqueSuffix}`;
		await setDoc(newRef, {
			...cleanPayload,
			slug,
			employerUid: employer.uid,
			companyId: employer.companyId,
			companyVerified: employer.verificationStatus === "verified",
			viewsCount: 0,
			savedCount: 0,
			createdAt: serverTimestamp()
		});
		const created = await getDoc(newRef);
		return mapJobDoc({
			id: created.id,
			data: () => created.data() || {}
		});
	} catch (error) {
		handleFirestoreError(error, input.id ? OperationType.UPDATE : OperationType.CREATE, path);
	}
}
async function getEmployerJobs(employerUid) {
	const path = "jobs";
	try {
		const q = query(collection(db, "jobs"), where("employerUid", "==", employerUid), orderBy("createdAt", "desc"), limit(100));
		const jobs = (await getDocs(q)).docs.map(mapJobDoc);
		const expiredJobs = jobs.filter((job) => job.status === "approved" && isJobExpired(job.deadline));
		for (const job of expiredJobs) {
			await updateDoc(doc(db, "jobs", job.id), {
				status: "expired",
				updatedAt: serverTimestamp()
			}).catch(() => {});
			job.status = "expired";
		}
		return jobs;
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function deleteEmployerJob(jobId) {
	const path = `jobs/${jobId}`;
	try {
		await deleteDoc(doc(db, "jobs", jobId));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function getPublicJobs(options) {
	const path = "jobs";
	const pageSize = options?.pageSize || 12;
	const fetchLimit = Boolean(options?.filters?.category || options?.filters?.subcategory || options?.filters?.query) ? Math.min(Math.max(pageSize * 8, 120), 250) : Math.min(pageSize * 3, 45);
	try {
		const constraints = [
			where("status", "==", "approved"),
			orderBy("createdAt", "desc"),
			...options?.cursor ? [startAfter(options.cursor)] : [],
			limit(fetchLimit)
		];
		const q = query(collection(db, "jobs"), ...constraints);
		const snap = await getDocs(q);
		const activeOnly = snap.docs.map(mapJobDoc).filter((job) => !isJobExpired(job.deadline));
		const f = options?.filters;
		const filtered = activeOnly.filter((job) => {
			if (f?.query) {
				const needle = f.query.toLowerCase();
				if (!`${job.title} ${job.position} ${job.companyName} ${job.city} ${job.province} ${job.category} ${job.subcategory || ""}`.toLowerCase().includes(needle)) return false;
			}
			if (f?.province && job.province.toLowerCase() !== f.province.toLowerCase()) return false;
			if (f?.city && !job.city.toLowerCase().includes(f.city.toLowerCase())) return false;
			if (f?.education && job.minEducation !== f.education) return false;
			if (f?.jobType && job.jobType !== f.jobType) return false;
			if (f?.workSystem && job.workSystem !== f.workSystem) return false;
			if (f?.category) {
				const targetNorm = normalizeCategoryKey(f.category);
				const jobNorm = normalizeCategoryKey(job.category);
				const targetSlug = generateSlug(f.category);
				const jobSlug = generateSlug(jobNorm);
				if (jobNorm !== targetNorm && jobSlug !== targetSlug && job.category.toLowerCase() !== f.category.toLowerCase()) return false;
			}
			if (f?.subcategory) {
				const subNeedle = f.subcategory.trim().toLowerCase();
				if (job.subcategory) {
					if (job.subcategory.trim().toLowerCase() !== subNeedle) return false;
				} else if (!`${job.title} ${job.position} ${job.description}`.toLowerCase().includes(subNeedle)) return false;
			}
			if (f?.minSalary && f.minSalary > 0) {
				const jobTop = job.salaryMax || job.salaryMin || 0;
				if (job.hideSalary || jobTop < f.minSalary) return false;
			}
			if (f?.publishedWithinDays && f.publishedWithinDays > 0) {
				const refDate = new Date(job.publishedAt || job.createdAt);
				const cutoff = Date.now() - f.publishedWithinDays * 864e5;
				if (refDate.getTime() < cutoff) return false;
			}
			return true;
		});
		return {
			jobs: filtered.slice(0, pageSize),
			lastCursor: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null,
			hasMore: snap.docs.length === fetchLimit || filtered.length > pageSize
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function getJobBySlug(slug) {
	const path = `jobs?slug=${slug}`;
	try {
		const q = query(collection(db, "jobs"), where("status", "==", "approved"), where("slug", "==", slug), limit(1));
		const snap = await getDocs(q);
		if (snap.empty) return null;
		const job = mapJobDoc(snap.docs[0]);
		if (isJobExpired(job.deadline)) return null;
		return job;
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function getRelatedJobs(category, excludeJobId) {
	const path = "jobs";
	try {
		const q = query(collection(db, "jobs"), where("status", "==", "approved"), where("category", "==", category), orderBy("createdAt", "desc"), limit(5));
		return (await getDocs(q)).docs.map(mapJobDoc).filter((job) => job.id !== excludeJobId && !isJobExpired(job.deadline)).slice(0, 3);
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function getPublicCompanies(options) {
	const path = "employers";
	try {
		const q = query(collection(db, "employers"), where("isActive", "==", true), limit(options?.pageLimit || 60));
		let companies = (await getDocs(q)).docs.map((d) => mapEmployerDoc(d.id, d.data()));
		if (options?.verifiedOnly) companies = companies.filter((c) => c.verificationStatus === "verified");
		if (options?.province) companies = companies.filter((c) => c.province.toLowerCase() === options.province?.toLowerCase());
		if (options?.queryText) {
			const needle = options.queryText.toLowerCase();
			companies = companies.filter((c) => `${c.companyName} ${c.companyId} ${c.city} ${c.province}`.toLowerCase().includes(needle));
		}
		return companies;
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function getCompanyBySlug(slug) {
	const path = `employers?slug=${slug}`;
	try {
		const q = query(collection(db, "employers"), where("isActive", "==", true), where("slug", "==", slug), limit(1));
		const snap = await getDocs(q);
		if (!snap.empty) {
			const company = mapEmployerDoc(snap.docs[0].id, snap.docs[0].data());
			const jobsQ = query(collection(db, "jobs"), where("status", "==", "approved"), where("employerUid", "==", company.uid), orderBy("createdAt", "desc"), limit(30));
			return {
				company,
				jobs: (await getDocs(jobsQ)).docs.map(mapJobDoc).filter((job) => !isJobExpired(job.deadline))
			};
		}
		const fallbackJobsQ = query(collection(db, "jobs"), where("status", "==", "approved"), where("companySlug", "==", slug), limit(30));
		const jobs = (await getDocs(fallbackJobsQ)).docs.map(mapJobDoc).filter((job) => !isJobExpired(job.deadline)).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
		if (jobs.length === 0) return null;
		const first = jobs[0];
		return {
			company: {
				uid: first.employerUid,
				companyId: first.companyId,
				companyName: first.companyName,
				slug: first.companySlug,
				address: first.workAddress,
				province: first.province,
				city: first.city,
				district: first.district,
				phone: first.whatsappNumber || "",
				whatsapp: first.whatsappNumber || "",
				logoUrl: first.companyLogoUrl || "",
				description: `Lowongan kerja resmi dari ${first.companyName} yang diterbitkan dan terkurasi melalui CariKerjaan.web.id.`,
				verificationStatus: first.companyVerified ? "verified" : "pending",
				isActive: true,
				createdAt: first.createdAt,
				updatedAt: first.updatedAt
			},
			jobs
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function getSavedJobs(uid) {
	const path = "savedJobs";
	try {
		const q = query(collection(db, "savedJobs"), where("uid", "==", uid), orderBy("createdAt", "desc"), limit(50));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				uid: String(data.uid),
				jobId: String(data.jobId),
				jobSlug: String(data.jobSlug),
				jobTitle: String(data.jobTitle),
				companyName: String(data.companyName),
				companyLogoUrl: data.companyLogoUrl ? String(data.companyLogoUrl) : "",
				city: String(data.city),
				province: String(data.province),
				jobType: String(data.jobType),
				workSystem: String(data.workSystem),
				createdAt: toIsoString(data.createdAt)
			};
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, path);
	}
}
async function isJobSavedByUser(uid, jobId) {
	const savedId = `${uid}_${jobId}`;
	try {
		return (await getDoc(doc(db, "savedJobs", savedId))).exists();
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, `savedJobs/${savedId}`);
	}
}
async function toggleSaveJob(uid, job) {
	const savedId = `${uid}_${job.id}`;
	const ref = doc(db, "savedJobs", savedId);
	try {
		if ((await getDoc(ref)).exists()) {
			await deleteDoc(ref);
			return false;
		}
		await setDoc(ref, {
			uid,
			jobId: job.id,
			jobSlug: job.slug.trim().slice(0, 200),
			jobTitle: job.title.trim().slice(0, 160),
			companyName: job.companyName.trim().slice(0, 150),
			companyLogoUrl: (job.companyLogoUrl || "").trim().slice(0, 500),
			city: job.city.trim().slice(0, 100),
			province: job.province.trim().slice(0, 100),
			jobType: job.jobType.trim().slice(0, 40),
			workSystem: job.workSystem.trim().slice(0, 40),
			createdAt: serverTimestamp()
		});
		return true;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, `savedJobs/${savedId}`);
	}
}
async function removeSavedJob(savedId) {
	try {
		await deleteDoc(doc(db, "savedJobs", savedId));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `savedJobs/${savedId}`);
	}
}
async function recordJobView(uid, job) {
	const viewId = `${uid}_${job.id}`;
	const ref = doc(db, "jobViews", viewId);
	try {
		if ((await getDoc(ref)).exists()) await updateDoc(ref, {
			jobSlug: job.slug,
			jobTitle: job.title,
			companyName: job.companyName,
			city: job.city,
			province: job.province,
			updatedAt: serverTimestamp()
		});
		else await setDoc(ref, {
			uid,
			jobId: job.id,
			jobSlug: job.slug,
			jobTitle: job.title,
			companyName: job.companyName,
			city: job.city,
			province: job.province,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, `jobViews/${viewId}`);
	}
}
async function getJobViews(uid) {
	try {
		const q = query(collection(db, "jobViews"), where("uid", "==", uid), orderBy("updatedAt", "desc"), limit(30));
		return (await getDocs(q)).docs.map((d) => {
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
				updatedAt: toIsoString(data.updatedAt)
			};
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "jobViews");
	}
}
async function submitReport(input) {
	const ref = doc(collection(db, "reports"));
	try {
		await setDoc(ref, {
			companyId: input.companyId.trim().toUpperCase(),
			jobId: (input.jobId || "").trim().slice(0, 128),
			reporterUid: input.reporterUid || "",
			reporterName: input.reporterName.trim().slice(0, 120),
			reporterEmail: input.reporterEmail.trim().slice(0, 200),
			category: input.category,
			description: input.description.trim().slice(0, 3e3),
			evidenceUrl: (input.evidenceUrl || "").trim().slice(0, 500),
			status: "baru",
			adminNote: "",
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		return ref.id;
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, `reports/${ref.id}`);
	}
}
async function getUserNotifications(uid) {
	try {
		const q = query(collection(db, "notifications"), where("recipientUid", "==", uid), orderBy("createdAt", "desc"), limit(40));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				recipientUid: String(data.recipientUid),
				title: String(data.title),
				message: String(data.message),
				type: data.type || "info",
				link: data.link ? String(data.link) : "",
				isRead: Boolean(data.isRead),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "notifications");
	}
}
async function markNotificationAsRead(notificationId) {
	try {
		await updateDoc(doc(db, "notifications", notificationId), {
			isRead: true,
			updatedAt: serverTimestamp()
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, `notifications/${notificationId}`);
	}
}
async function getPublishedArticles(pageLimit = 20) {
	try {
		const q = query(collection(db, "articles"), where("status", "==", "published"), orderBy("publishedAt", "desc"), limit(pageLimit));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				title: String(data.title),
				slug: String(data.slug),
				thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : "",
				summary: String(data.summary),
				content: String(data.content),
				metaTitle: data.metaTitle ? String(data.metaTitle) : "",
				metaDescription: data.metaDescription ? String(data.metaDescription) : "",
				keywords: data.keywords ? String(data.keywords) : "",
				author: String(data.author),
				status: data.status,
				publishedAt: toIsoString(data.publishedAt),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "articles");
	}
}
async function getArticleBySlug(slug) {
	try {
		const q = query(collection(db, "articles"), where("status", "==", "published"), where("slug", "==", slug), limit(1));
		const snap = await getDocs(q);
		if (snap.empty) return null;
		const d = snap.docs[0];
		const data = d.data();
		return {
			id: d.id,
			title: String(data.title),
			slug: String(data.slug),
			thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : "",
			summary: String(data.summary),
			content: String(data.content),
			metaTitle: data.metaTitle ? String(data.metaTitle) : "",
			metaDescription: data.metaDescription ? String(data.metaDescription) : "",
			keywords: data.keywords ? String(data.keywords) : "",
			author: String(data.author),
			status: data.status,
			publishedAt: toIsoString(data.publishedAt),
			createdAt: toIsoString(data.createdAt),
			updatedAt: toIsoString(data.updatedAt)
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, `articles?slug=${slug}`);
	}
}
async function getPublishedAnnouncements(pageLimit = 10) {
	try {
		const q = query(collection(db, "announcements"), where("status", "==", "published"), orderBy("publishedAt", "desc"), limit(pageLimit));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				title: String(data.title),
				slug: String(data.slug),
				content: String(data.content),
				imageUrl: data.imageUrl ? String(data.imageUrl) : "",
				priority: data.priority || "normal",
				status: data.status,
				publishedAt: toIsoString(data.publishedAt),
				expiresAt: data.expiresAt ? String(data.expiresAt) : "",
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "announcements");
	}
}
async function getAnnouncementBySlug(slug) {
	try {
		const q = query(collection(db, "announcements"), where("status", "==", "published"), where("slug", "==", slug), limit(1));
		const snap = await getDocs(q);
		if (snap.empty) return null;
		const d = snap.docs[0];
		const data = d.data();
		return {
			id: d.id,
			title: String(data.title),
			slug: String(data.slug),
			content: String(data.content),
			imageUrl: data.imageUrl ? String(data.imageUrl) : "",
			priority: data.priority || "normal",
			status: data.status,
			publishedAt: toIsoString(data.publishedAt),
			expiresAt: data.expiresAt ? String(data.expiresAt) : "",
			createdAt: toIsoString(data.createdAt),
			updatedAt: toIsoString(data.updatedAt)
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, `announcements?slug=${slug}`);
	}
}
function mapDefaultCategoryItem(c, idx) {
	return {
		id: c.slug,
		name: c.name,
		slug: c.slug,
		iconName: c.iconName,
		subcategories: [...c.subcategories],
		isActive: true,
		order: idx + 1,
		createdAt: "",
		updatedAt: ""
	};
}
function resolveDefaultSubcategories(name, slug) {
	const match = DEFAULT_JOB_CATEGORIES.find((d) => d.slug === slug || d.name.toLowerCase() === name.toLowerCase());
	return match ? [...match.subcategories] : [];
}
async function getActiveCategories() {
	try {
		const q = query(collection(db, "categories"), where("isActive", "==", true), limit(150));
		const snap = await getDocs(q);
		if (snap.empty) return DEFAULT_JOB_CATEGORIES.map(mapDefaultCategoryItem);
		const dbItems = snap.docs.map((d) => {
			const data = d.data();
			const name = String(data.name || "");
			const slug = String(data.slug || generateSlug(name));
			const rawSubs = Array.isArray(data.subcategories) ? data.subcategories.map((s) => String(s).trim()).filter(Boolean) : resolveDefaultSubcategories(name, slug);
			return {
				id: d.id,
				name,
				slug,
				iconName: String(data.iconName || "Briefcase"),
				subcategories: rawSubs,
				isActive: Boolean(data.isActive),
				order: Number(data.order || 0),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		}).sort((a, b) => a.order - b.order);
		if (dbItems.length < 30) {
			const existingKeys = /* @__PURE__ */ new Set();
			for (const item of dbItems) {
				existingKeys.add(item.slug.toLowerCase());
				existingKeys.add(normalizeCategoryKey(item.name));
			}
			const missingDefaults = DEFAULT_JOB_CATEGORIES.map(mapDefaultCategoryItem).filter((def) => !existingKeys.has(def.slug.toLowerCase()) && !existingKeys.has(normalizeCategoryKey(def.name)));
			return [...dbItems, ...missingDefaults].sort((a, b) => a.order - b.order);
		}
		return dbItems;
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "categories");
	}
}
async function getCategoryBySlug(slug) {
	const cleanSlug = decodeURIComponent(slug).trim().toLowerCase();
	if (!cleanSlug) return null;
	const list = await getActiveCategories();
	return list.find((c) => c.slug.toLowerCase() === cleanSlug) || list.find((c) => generateSlug(c.name) === cleanSlug) || null;
}
async function getCategoryJobCounts() {
	try {
		const q = query(collection(db, "jobs"), where("status", "==", "approved"), limit(500));
		const snap = await getDocs(q);
		const counts = {};
		let totalActiveJobs = 0;
		for (const d of snap.docs) {
			const data = d.data();
			const deadline = String(data.deadline || "");
			if (deadline && isJobExpired(deadline)) continue;
			totalActiveJobs += 1;
			const rawCat = String(data.category || "").trim();
			if (!rawCat) continue;
			const normKey = normalizeCategoryKey(rawCat);
			const slugKey = generateSlug(normKey);
			const rawLower = rawCat.toLowerCase();
			counts[normKey] = (counts[normKey] || 0) + 1;
			if (slugKey && slugKey !== normKey) counts[slugKey] = (counts[slugKey] || 0) + 1;
			if (rawLower !== normKey) counts[rawLower] = (counts[rawLower] || 0) + 1;
		}
		return {
			counts,
			totalActiveJobs
		};
	} catch {
		return {
			counts: {},
			totalActiveJobs: 0
		};
	}
}
async function getSiteSettings() {
	try {
		const snap = await getDoc(doc(db, "siteSettings", "general"));
		if (!snap.exists()) return {
			siteName: SITE_CONFIG.name,
			slogan: SITE_CONFIG.slogan,
			contactEmail: SITE_CONFIG.email,
			contactWhatsapp: SITE_CONFIG.whatsappLocal,
			location: SITE_CONFIG.location,
			announcementBanner: "",
			maintenanceMode: false,
			googleSearchConsoleVerification: "",
			updatedAt: ""
		};
		const d = snap.data();
		return {
			siteName: String(d.siteName || SITE_CONFIG.name),
			slogan: String(d.slogan || SITE_CONFIG.slogan),
			contactEmail: String(d.contactEmail || SITE_CONFIG.email),
			contactWhatsapp: String(d.contactWhatsapp || SITE_CONFIG.whatsappLocal),
			location: String(d.location || SITE_CONFIG.location),
			announcementBanner: d.announcementBanner ? String(d.announcementBanner) : "",
			maintenanceMode: Boolean(d.maintenanceMode),
			googleSearchConsoleVerification: d.googleSearchConsoleVerification ? String(d.googleSearchConsoleVerification) : "",
			updatedAt: toIsoString(d.updatedAt)
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, "siteSettings/general");
	}
}
async function deleteUserAccountData(uid, role) {
	try {
		if (role === "job_seeker") await deleteDoc(doc(db, "jobSeekers", uid)).catch(() => {});
		else if (role === "employer") await deleteDoc(doc(db, "employers", uid)).catch(() => {});
		await deleteDoc(doc(db, "users", uid));
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `users/${uid}`);
	}
}
async function writeAdminLog(input) {
	const ref = doc(collection(db, "adminLogs"));
	await setDoc(ref, {
		adminUid: input.adminUid,
		adminEmail: input.adminEmail,
		action: input.action.slice(0, 100),
		targetType: input.targetType.slice(0, 60),
		targetId: input.targetId.slice(0, 128),
		details: input.details.slice(0, 1e3),
		createdAt: serverTimestamp()
	});
}
async function sendNotificationFromAdmin(input) {
	const ref = doc(collection(db, "notifications"));
	await setDoc(ref, {
		recipientUid: input.recipientUid,
		title: input.title.slice(0, 160),
		message: input.message.slice(0, 1e3),
		type: input.type,
		link: (input.link || "").slice(0, 300),
		isRead: false,
		createdAt: serverTimestamp(),
		updatedAt: serverTimestamp()
	});
}
async function adminFetchOverviewData() {
	try {
		const [usersSnap, seekersSnap, employersSnap, jobsSnap, reportsSnap, articlesSnap, announcementsSnap, categoriesSnap, newsCategoriesSnap, newsSnap, adsSnap, logsSnap, settings] = await Promise.all([
			getDocs(query(collection(db, "users"), limit(200))),
			getDocs(query(collection(db, "jobSeekers"), limit(200))),
			getDocs(query(collection(db, "employers"), limit(200))),
			getDocs(query(collection(db, "jobs"), orderBy("createdAt", "desc"), limit(250))),
			getDocs(query(collection(db, "reports"), orderBy("createdAt", "desc"), limit(200))),
			getDocs(query(collection(db, "articles"), orderBy("createdAt", "desc"), limit(100))),
			getDocs(query(collection(db, "announcements"), orderBy("createdAt", "desc"), limit(100))),
			getDocs(query(collection(db, "categories"), orderBy("order", "asc"), limit(150))),
			getDocs(query(collection(db, "newsCategories"), orderBy("order", "asc"), limit(50))),
			getDocs(query(collection(db, "news"), orderBy("createdAt", "desc"), limit(150))),
			getDocs(query(collection(db, "ads"), orderBy("priority", "asc"), limit(100))),
			getDocs(query(collection(db, "adminLogs"), orderBy("createdAt", "desc"), limit(150))),
			getSiteSettings()
		]);
		const users = usersSnap.docs.map((d) => {
			const data = d.data();
			return {
				uid: String(data.uid || d.id),
				email: String(data.email || ""),
				displayName: String(data.displayName || ""),
				photoURL: data.photoURL ? String(data.photoURL) : "",
				role: data.role,
				status: data.status || "active",
				profileCompleted: Boolean(data.profileCompleted),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
		const jobSeekers = seekersSnap.docs.map((d) => {
			const data = d.data();
			return {
				uid: String(data.uid || d.id),
				fullName: String(data.fullName || ""),
				birthPlace: String(data.birthPlace || ""),
				birthDate: String(data.birthDate || ""),
				gender: data.gender,
				education: String(data.education || ""),
				address: String(data.address || ""),
				whatsapp: String(data.whatsapp || ""),
				photoUrl: String(data.photoUrl || ""),
				photoPublicId: data.photoPublicId ? String(data.photoPublicId) : "",
				workExperience: data.workExperience ? String(data.workExperience) : "",
				internshipExperience: data.internshipExperience ? String(data.internshipExperience) : "",
				skills: Array.isArray(data.skills) ? data.skills.map(String) : [],
				bio: data.bio ? String(data.bio) : "",
				cvUrl: data.cvUrl ? String(data.cvUrl) : "",
				cvPublicId: data.cvPublicId ? String(data.cvPublicId) : "",
				cvFileName: data.cvFileName ? String(data.cvFileName) : "",
				cvResourceType: data.cvResourceType ? String(data.cvResourceType) : "",
				cvFormat: data.cvFormat ? String(data.cvFormat) : "",
				completeness: Number(data.completeness || 0),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
		const employers = employersSnap.docs.map((d) => mapEmployerDoc(d.id, d.data()));
		const jobs = jobsSnap.docs.map(mapJobDoc);
		const reports = reportsSnap.docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				companyId: String(data.companyId || ""),
				jobId: data.jobId ? String(data.jobId) : "",
				reporterUid: data.reporterUid ? String(data.reporterUid) : "",
				reporterName: String(data.reporterName || ""),
				reporterEmail: String(data.reporterEmail || ""),
				category: data.category,
				description: String(data.description || ""),
				evidenceUrl: data.evidenceUrl ? String(data.evidenceUrl) : "",
				status: data.status,
				adminNote: data.adminNote ? String(data.adminNote) : "",
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
		const articles = articlesSnap.docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				title: String(data.title),
				slug: String(data.slug),
				thumbnailUrl: data.thumbnailUrl ? String(data.thumbnailUrl) : "",
				summary: String(data.summary),
				content: String(data.content),
				metaTitle: data.metaTitle ? String(data.metaTitle) : "",
				metaDescription: data.metaDescription ? String(data.metaDescription) : "",
				keywords: data.keywords ? String(data.keywords) : "",
				author: String(data.author),
				status: data.status,
				publishedAt: toIsoString(data.publishedAt),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
		const announcements = announcementsSnap.docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				title: String(data.title),
				slug: String(data.slug),
				content: String(data.content),
				imageUrl: data.imageUrl ? String(data.imageUrl) : "",
				priority: data.priority || "normal",
				status: data.status,
				publishedAt: toIsoString(data.publishedAt),
				expiresAt: data.expiresAt ? String(data.expiresAt) : "",
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
		const categories = categoriesSnap.docs.map((d) => {
			const data = d.data();
			const name = String(data.name || "");
			const slug = String(data.slug || generateSlug(name));
			return {
				id: d.id,
				name,
				slug,
				iconName: String(data.iconName || "Briefcase"),
				subcategories: Array.isArray(data.subcategories) ? data.subcategories.map((s) => String(s).trim()).filter(Boolean) : resolveDefaultSubcategories(name, slug),
				isActive: Boolean(data.isActive),
				order: Number(data.order || 0),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
		const logs = logsSnap.docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				adminUid: String(data.adminUid),
				adminEmail: String(data.adminEmail),
				action: String(data.action),
				targetType: String(data.targetType),
				targetId: String(data.targetId),
				details: String(data.details),
				createdAt: toIsoString(data.createdAt)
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
			newsCategories: newsCategoriesSnap.docs.map((d) => {
				const data = d.data();
				return {
					id: d.id,
					name: String(data.name || ""),
					slug: String(data.slug || ""),
					isActive: Boolean(data.isActive),
					order: Number(data.order || 0),
					createdAt: toIsoString(data.createdAt),
					updatedAt: toIsoString(data.updatedAt)
				};
			}),
			news: newsSnap.docs.map((d) => {
				const data = d.data();
				return {
					id: d.id,
					title: String(data.title || ""),
					slug: String(data.slug || ""),
					categoryId: String(data.categoryId || ""),
					categoryName: String(data.categoryName || ""),
					imageUrl: data.imageUrl ? String(data.imageUrl) : "",
					summary: String(data.summary || ""),
					content: String(data.content || ""),
					metaTitle: data.metaTitle ? String(data.metaTitle) : "",
					metaDescription: data.metaDescription ? String(data.metaDescription) : "",
					keywords: data.keywords ? String(data.keywords) : "",
					author: String(data.author || "Redaksi CariKerjaan"),
					status: data.status || "draft",
					publishedAt: toIsoString(data.publishedAt),
					createdAt: toIsoString(data.createdAt),
					updatedAt: toIsoString(data.updatedAt)
				};
			}),
			ads: adsSnap.docs.map((d) => {
				const data = d.data();
				return {
					id: d.id,
					title: String(data.title || ""),
					adType: data.adType || "poster",
					imageUrl: data.imageUrl ? String(data.imageUrl) : "",
					videoUrl: data.videoUrl ? String(data.videoUrl) : "",
					headline: data.headline ? String(data.headline) : "",
					bodyText: data.bodyText ? String(data.bodyText) : "",
					ctaLabel: data.ctaLabel ? String(data.ctaLabel) : "",
					targetUrl: data.targetUrl ? String(data.targetUrl) : "",
					backgroundColor: data.backgroundColor ? String(data.backgroundColor) : "",
					placementPages: Array.isArray(data.placementPages) ? data.placementPages.map(String) : ["all"],
					deliveryMode: data.deliveryMode || "inline_top",
					priority: Number(data.priority || 1),
					isActive: data.isActive !== false,
					startAt: data.startAt ? String(data.startAt) : "",
					endAt: data.endAt ? String(data.endAt) : "",
					createdAt: toIsoString(data.createdAt),
					updatedAt: toIsoString(data.updatedAt)
				};
			}),
			logs,
			settings
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "admin_overview");
	}
}
async function adminModerateJob(params) {
	const path = `jobs/${params.job.id}`;
	try {
		const employerSnap = await getDoc(doc(db, "employers", params.job.employerUid));
		const isVerified = employerSnap.exists() && employerSnap.data().verificationStatus === "verified";
		const updatePayload = {
			status: params.status,
			rejectionReason: (params.reason || "").slice(0, 500),
			companyVerified: isVerified,
			updatedAt: serverTimestamp()
		};
		if (params.status === "approved") updatePayload.publishedAt = serverTimestamp();
		await updateDoc(doc(db, "jobs", params.job.id), updatePayload);
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: `MODERASI_LOWONGAN_${params.status.toUpperCase()}`,
			targetType: "job",
			targetId: params.job.id,
			details: `Lowongan "${params.job.title}" (${params.job.companyId}) diubah ke status ${params.status}${params.reason ? ` dengan alasan: ${params.reason}` : ""}.`
		});
		const statusLabel = params.status === "approved" ? "disetujui dan telah tayang di CariKerjaan.web.id" : params.status === "rejected" ? "ditolak oleh tim moderasi" : "ditangguhkan sementara";
		await sendNotificationFromAdmin({
			recipientUid: params.job.employerUid,
			title: `Status Lowongan: ${params.job.title}`,
			message: `Lowongan "${params.job.title}" ${statusLabel}.${params.reason ? ` Catatan: ${params.reason}` : ""}`,
			type: params.status === "approved" ? "success" : "warning",
			link: "/dashboard/penerbit"
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, path);
	}
}
async function adminDeleteJob(params) {
	const { adminUid, adminEmail, job } = params;
	const path = `jobs/${job.id}`;
	try {
		await deleteDoc(doc(db, "jobs", job.id));
		await writeAdminLog({
			adminUid,
			adminEmail,
			action: "HAPUS_LOWONGAN",
			targetType: "job",
			targetId: job.id,
			details: `Lowongan "${job.title}" (${job.companyName} / ${job.companyId}) dihapus permanen oleh admin.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function adminUpdateEmployerVerification(params) {
	const path = `employers/${params.employer.uid}`;
	try {
		await updateDoc(doc(db, "employers", params.employer.uid), {
			verificationStatus: params.verificationStatus,
			verificationReason: (params.reason || "").slice(0, 500),
			isActive: params.isActive !== void 0 ? params.isActive : params.employer.isActive,
			updatedAt: serverTimestamp()
		});
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: `VERIFIKASI_PERUSAHAAN_${params.verificationStatus.toUpperCase()}`,
			targetType: "employer",
			targetId: params.employer.companyId,
			details: `Perusahaan ${params.employer.companyName} (${params.employer.companyId}) diubah status verifikasi ke ${params.verificationStatus}${params.reason ? `. Alasan: ${params.reason}` : ""}.`
		});
		await sendNotificationFromAdmin({
			recipientUid: params.employer.uid,
			title: "Pembaruan Verifikasi Perusahaan",
			message: `Status verifikasi ${params.employer.companyName} (${params.employer.companyId}) kini: ${params.verificationStatus}.${params.reason ? ` Catatan: ${params.reason}` : ""}`,
			type: params.verificationStatus === "verified" ? "success" : "warning",
			link: "/dashboard/penerbit"
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, path);
	}
}
async function adminUpdateUserStatus(params) {
	const path = `users/${params.targetUser.uid}`;
	try {
		await updateDoc(doc(db, "users", params.targetUser.uid), {
			status: params.status,
			updatedAt: serverTimestamp()
		});
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: params.status === "blocked" ? "BLOKIR_PENGGUNA" : "BUKA_BLOKIR_PENGGUNA",
			targetType: "user",
			targetId: params.targetUser.uid,
			details: `Akun ${params.targetUser.email} (${params.targetUser.role}) diubah statusnya menjadi ${params.status}.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, path);
	}
}
async function adminUpdateReportStatus(params) {
	const path = `reports/${params.report.id}`;
	try {
		await updateDoc(doc(db, "reports", params.report.id), {
			status: params.status,
			adminNote: params.adminNote.slice(0, 1e3),
			updatedAt: serverTimestamp()
		});
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: `TINDAK_LANJUT_LAPORAN_${params.status.toUpperCase()}`,
			targetType: "report",
			targetId: params.report.id,
			details: `Laporan terhadap ${params.report.companyId} diperbarui ke status ${params.status}.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, path);
	}
}
async function adminSaveArticle(params) {
	const a = params.article;
	const path = a.id ? `articles/${a.id}` : "articles";
	try {
		const cleanHtml = sanitizeRichHtml(a.content);
		const payload = {
			title: a.title.trim().slice(0, 180),
			slug: generateSlug(a.slug || a.title),
			thumbnailUrl: (a.thumbnailUrl || "").trim().slice(0, 500),
			summary: a.summary.trim().slice(0, 500),
			content: cleanHtml.slice(0, 3e4),
			metaTitle: (a.metaTitle || a.title).trim().slice(0, 180),
			metaDescription: (a.metaDescription || a.summary).trim().slice(0, 320),
			keywords: (a.keywords || "").trim().slice(0, 300),
			author: a.author.trim().slice(0, 100),
			status: a.status,
			updatedAt: serverTimestamp()
		};
		if (a.status === "published") payload.publishedAt = serverTimestamp();
		if (a.id) await updateDoc(doc(db, "articles", a.id), payload);
		else {
			const ref = doc(collection(db, "articles"));
			await setDoc(ref, {
				...payload,
				createdAt: serverTimestamp()
			});
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: a.id ? "PERBARUI_ARTIKEL" : "TERBITKAN_ARTIKEL",
			targetType: "article",
			targetId: String(payload.slug),
			details: `Artikel "${a.title}" disimpan dengan status ${a.status}.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function adminDeleteArticle(adminUid, adminEmail, article) {
	try {
		await deleteDoc(doc(db, "articles", article.id));
		await writeAdminLog({
			adminUid,
			adminEmail,
			action: "HAPUS_ARTIKEL",
			targetType: "article",
			targetId: article.id,
			details: `Artikel "${article.title}" dihapus.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `articles/${article.id}`);
	}
}
async function adminSaveAnnouncement(params) {
	const item = params.announcement;
	const path = item.id ? `announcements/${item.id}` : "announcements";
	try {
		const cleanHtml = sanitizeRichHtml(item.content);
		const payload = {
			title: item.title.trim().slice(0, 180),
			slug: generateSlug(item.slug || item.title),
			content: cleanHtml.slice(0, 15e3),
			imageUrl: (item.imageUrl || "").trim().slice(0, 500),
			priority: item.priority,
			status: item.status,
			expiresAt: (item.expiresAt || "").trim().slice(0, 20),
			updatedAt: serverTimestamp()
		};
		if (item.status === "published") payload.publishedAt = serverTimestamp();
		if (item.id) await updateDoc(doc(db, "announcements", item.id), payload);
		else {
			const ref = doc(collection(db, "announcements"));
			await setDoc(ref, {
				...payload,
				createdAt: serverTimestamp()
			});
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: item.id ? "PERBARUI_PENGUMUMAN" : "TERBITKAN_PENGUMUMAN",
			targetType: "announcement",
			targetId: String(payload.slug),
			details: `Pengumuman "${item.title}" disimpan (${item.status}).`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function adminDeleteAnnouncement(adminUid, adminEmail, announcement) {
	try {
		await deleteDoc(doc(db, "announcements", announcement.id));
		await writeAdminLog({
			adminUid,
			adminEmail,
			action: "HAPUS_PENGUMUMAN",
			targetType: "announcement",
			targetId: announcement.id,
			details: `Pengumuman "${announcement.title}" dihapus.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `announcements/${announcement.id}`);
	}
}
async function adminSaveCategory(params) {
	const c = params.category;
	try {
		const cleanName = c.name.trim().slice(0, 80);
		const baseSlug = (generateSlug(c.slug?.trim() || cleanName) || "kategori").slice(0, 90);
		const existingSnap = await getDocs(query(collection(db, "categories"), limit(200)));
		const takenSlugs = new Set(existingSnap.docs.filter((d) => d.id !== c.id).map((d) => String(d.data().slug || "").toLowerCase()));
		let uniqueSlug = baseSlug;
		let counter = 2;
		while (takenSlugs.has(uniqueSlug.toLowerCase())) {
			uniqueSlug = `${baseSlug.slice(0, 88)}-${counter}`;
			counter += 1;
		}
		const cleanSubcategories = Array.from(new Set((c.subcategories || []).map((item) => item.trim().slice(0, 80)).filter(Boolean))).slice(0, 30);
		const payload = {
			name: cleanName,
			slug: uniqueSlug,
			iconName: c.iconName.trim().slice(0, 60) || "Briefcase",
			subcategories: cleanSubcategories,
			isActive: Boolean(c.isActive),
			order: Math.max(0, Math.min(1e3, Number(c.order || 0))),
			updatedAt: serverTimestamp()
		};
		if (c.id) {
			const targetRef = doc(db, "categories", c.id);
			if ((await getDoc(targetRef)).exists()) await updateDoc(targetRef, payload);
			else await setDoc(targetRef, {
				...payload,
				createdAt: serverTimestamp()
			});
		} else {
			const ref = doc(collection(db, "categories"));
			await setDoc(ref, {
				...payload,
				createdAt: serverTimestamp()
			});
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: c.id ? "PERBARUI_KATEGORI" : "TAMBAH_KATEGORI",
			targetType: "category",
			targetId: uniqueSlug,
			details: `Kategori "${cleanName}" (/${uniqueSlug}) dengan ${cleanSubcategories.length} subkategori disimpan.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, "categories");
	}
}
async function adminSyncDefaultCategories(params) {
	try {
		const existingSnap = await getDocs(query(collection(db, "categories"), limit(200)));
		const existingSlugs = new Set(existingSnap.docs.map((d) => String(d.data().slug || d.id).toLowerCase()));
		const existingNames = new Set(existingSnap.docs.map((d) => normalizeCategoryKey(String(d.data().name || ""))));
		let addedCount = 0;
		for (let i = 0; i < DEFAULT_JOB_CATEGORIES.length; i += 1) {
			const def = DEFAULT_JOB_CATEGORIES[i];
			if (existingSlugs.has(def.slug.toLowerCase()) || existingNames.has(normalizeCategoryKey(def.name))) continue;
			await setDoc(doc(db, "categories", def.slug), {
				name: def.name,
				slug: def.slug,
				iconName: def.iconName,
				subcategories: def.subcategories,
				isActive: true,
				order: i + 1,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
			addedCount += 1;
		}
		if (addedCount > 0) await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: "SINKRON_40_KATEGORI",
			targetType: "category",
			targetId: "default-40",
			details: `Menyinkronkan ${addedCount} kategori standar Indonesia ke database.`
		});
		return addedCount;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, "categories");
	}
}
async function adminDeleteCategory(adminUid, adminEmail, category) {
	try {
		await deleteDoc(doc(db, "categories", category.id));
		await writeAdminLog({
			adminUid,
			adminEmail,
			action: "HAPUS_KATEGORI",
			targetType: "category",
			targetId: category.id,
			details: `Kategori "${category.name}" dihapus.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `categories/${category.id}`);
	}
}
async function adminSaveSiteSettings(params) {
	try {
		await setDoc(doc(db, "siteSettings", "general"), {
			siteName: params.settings.siteName.trim().slice(0, 100),
			slogan: params.settings.slogan.trim().slice(0, 200),
			contactEmail: params.settings.contactEmail.trim().slice(0, 200),
			contactWhatsapp: params.settings.contactWhatsapp.trim().slice(0, 20),
			location: params.settings.location.trim().slice(0, 150),
			announcementBanner: (params.settings.announcementBanner || "").trim().slice(0, 300),
			maintenanceMode: Boolean(params.settings.maintenanceMode),
			googleSearchConsoleVerification: (params.settings.googleSearchConsoleVerification || "").trim().slice(0, 200),
			updatedAt: serverTimestamp()
		});
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: "PERBARUI_PENGATURAN_SITUS",
			targetType: "siteSettings",
			targetId: "general",
			details: "Pengaturan global situs CariKerjaan.web.id diperbarui."
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, "siteSettings/general");
	}
}
async function adminBroadcastNotification(params) {
	try {
		await sendNotificationFromAdmin({
			recipientUid: params.recipientUid,
			title: params.title,
			message: params.message,
			type: params.type,
			link: params.link
		});
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: "KIRIM_NOTIFIKASI",
			targetType: "notification",
			targetId: params.recipientUid,
			details: `Notifikasi "${params.title}" dikirim ke UID ${params.recipientUid}.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.CREATE, "notifications");
	}
}
async function adminDeleteCompany(params) {
	const { adminUid, adminEmail, employer } = params;
	const path = `employers/${employer.uid}`;
	try {
		const jobsQuery = query(collection(db, "jobs"), where("employerUid", "==", employer.uid), limit(200));
		const jobsSnap = await getDocs(jobsQuery);
		for (const jobDoc of jobsSnap.docs) await deleteDoc(doc(db, "jobs", jobDoc.id));
		await deleteDoc(doc(db, "employers", employer.uid));
		if (employer.companyId) await deleteDoc(doc(db, "companyIds", employer.companyId)).catch(() => {});
		await writeAdminLog({
			adminUid,
			adminEmail,
			action: "HAPUS_PERUSAHAAN",
			targetType: "employer",
			targetId: employer.companyId || employer.uid,
			details: `Perusahaan "${employer.companyName}" (${employer.companyId}) dan ${jobsSnap.size} lowongan terkait dihapus permanen.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, path);
	}
}
async function adminCreateOrUpdateDirectJob(params) {
	const j = params.job;
	const path = j.id ? `jobs/${j.id}` : "jobs";
	try {
		const resolvedMethod = j.applyMethod || "whatsapp";
		const cleanCompanySlug = `resmi-${generateSlug(j.companyName)}`;
		const cleanPayload = {
			companyId: j.companyId && /^CKWI-\d{8}$/.test(j.companyId) ? j.companyId : "CKWI-00000000",
			companyName: j.companyName.trim().slice(0, 150),
			companySlug: cleanCompanySlug.slice(0, 180),
			companyLogoUrl: (j.companyLogoUrl || "").trim().slice(0, 500),
			companyVerified: Boolean(j.companyVerified),
			title: j.title.trim().slice(0, 160),
			position: j.position.trim().slice(0, 120),
			category: j.category.trim().slice(0, 80),
			subcategory: (j.subcategory || "").trim().slice(0, 80),
			description: j.description.trim().slice(0, 1e4),
			requirements: j.requirements.trim().slice(0, 6e3),
			hideSalary: Boolean(j.hideSalary),
			workAddress: j.workAddress.trim().slice(0, 300),
			province: j.province.trim().slice(0, 100),
			city: j.city.trim().slice(0, 100),
			district: j.district.trim().slice(0, 100),
			minEducation: j.minEducation.trim().slice(0, 60),
			minAge: Math.max(15, Math.min(80, Number(j.minAge || 18))),
			maxAge: Math.max(15, Math.min(99, Number(j.maxAge || 45))),
			experience: (j.experience || "").trim().slice(0, 200),
			jobType: j.jobType,
			workSystem: j.workSystem,
			applyMethod: resolvedMethod,
			whatsappNumber: (j.whatsappNumber || "").trim().slice(0, 20),
			applyEmail: (j.applyEmail || "").trim().slice(0, 200),
			applyUrl: (j.applyUrl || "").trim().slice(0, 500),
			deadline: j.deadline.trim(),
			status: j.status,
			rejectionReason: "",
			updatedAt: serverTimestamp()
		};
		if (typeof j.salaryMin === "number" && j.salaryMin > 0) cleanPayload.salaryMin = j.salaryMin;
		if (typeof j.salaryMax === "number" && j.salaryMax > 0) cleanPayload.salaryMax = j.salaryMax;
		if (typeof j.headcount === "number" && j.headcount >= 1) cleanPayload.headcount = j.headcount;
		if (j.status === "approved") cleanPayload.publishedAt = serverTimestamp();
		let savedDoc;
		if (j.id) {
			const ref = doc(db, "jobs", j.id);
			cleanPayload.slug = ((await getDoc(ref)).data() || {}).slug || `${generateSlug(`${j.title}-${j.city}`)}-${j.id.slice(0, 6).toLowerCase()}`;
			await updateDoc(ref, cleanPayload);
			const updated = await getDoc(ref);
			savedDoc = mapJobDoc({
				id: updated.id,
				data: () => updated.data() || {}
			});
		} else {
			const newRef = doc(collection(db, "jobs"));
			const uniqueSuffix = newRef.id.slice(0, 6).toLowerCase();
			const slug = `${generateSlug(`${j.title}-${j.city}`)}-${uniqueSuffix}`;
			await setDoc(newRef, {
				...cleanPayload,
				slug,
				employerUid: params.adminUid,
				viewsCount: 0,
				savedCount: 0,
				createdAt: serverTimestamp()
			});
			const created = await getDoc(newRef);
			savedDoc = mapJobDoc({
				id: created.id,
				data: () => created.data() || {}
			});
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: j.id ? "PERBARUI_LOKER_ADMIN" : "TERBITKAN_LOKER_ADMIN",
			targetType: "job",
			targetId: savedDoc.id,
			details: `Admin menerbitkan lowongan "${j.title}" untuk perusahaan "${j.companyName}".`
		});
		return savedDoc;
	} catch (error) {
		handleFirestoreError(error, j.id ? OperationType.UPDATE : OperationType.CREATE, path);
	}
}
async function getActiveNewsCategories() {
	try {
		const q = query(collection(db, "newsCategories"), where("isActive", "==", true), limit(40));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				name: String(data.name || ""),
				slug: String(data.slug || ""),
				isActive: Boolean(data.isActive),
				order: Number(data.order || 0),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		}).sort((a, b) => a.order - b.order);
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "newsCategories");
	}
}
async function adminSaveNewsCategory(params) {
	const c = params.category;
	try {
		const slug = generateSlug(c.slug || c.name);
		const payload = {
			name: c.name.trim().slice(0, 80),
			slug,
			isActive: Boolean(c.isActive),
			order: Math.max(0, Math.min(1e3, Number(c.order || 0))),
			updatedAt: serverTimestamp()
		};
		if (c.id) await updateDoc(doc(db, "newsCategories", c.id), payload);
		else {
			const ref = doc(collection(db, "newsCategories"));
			await setDoc(ref, {
				...payload,
				createdAt: serverTimestamp()
			});
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: c.id ? "PERBARUI_KATEGORI_BERITA" : "TAMBAH_KATEGORI_BERITA",
			targetType: "newsCategory",
			targetId: slug,
			details: `Kategori berita CariKabar "${c.name}" disimpan.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, "newsCategories");
	}
}
async function adminDeleteNewsCategory(adminUid, adminEmail, category) {
	try {
		await deleteDoc(doc(db, "newsCategories", category.id));
		await writeAdminLog({
			adminUid,
			adminEmail,
			action: "HAPUS_KATEGORI_BERITA",
			targetType: "newsCategory",
			targetId: category.id,
			details: `Kategori berita CariKabar "${category.name}" dihapus.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `newsCategories/${category.id}`);
	}
}
async function getPublishedNews(pageLimit = 30) {
	const mapNews = (d) => {
		const data = d.data();
		return {
			id: d.id,
			title: String(data.title || ""),
			slug: String(data.slug || ""),
			categoryId: String(data.categoryId || ""),
			categoryName: String(data.categoryName || ""),
			imageUrl: data.imageUrl ? String(data.imageUrl) : "",
			summary: String(data.summary || ""),
			content: String(data.content || ""),
			metaTitle: data.metaTitle ? String(data.metaTitle) : "",
			metaDescription: data.metaDescription ? String(data.metaDescription) : "",
			keywords: data.keywords ? String(data.keywords) : "",
			author: String(data.author || "Redaksi CariKerjaan"),
			status: data.status,
			publishedAt: toIsoString(data.publishedAt),
			createdAt: toIsoString(data.createdAt),
			updatedAt: toIsoString(data.updatedAt)
		};
	};
	try {
		const q = query(collection(db, "news"), where("status", "==", "published"), orderBy("publishedAt", "desc"), limit(pageLimit));
		return (await getDocs(q)).docs.map(mapNews);
	} catch (error) {
		const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
		if (message.includes("index") || message.includes("failed-precondition")) try {
			const fallbackQ = query(collection(db, "news"), where("status", "==", "published"), limit(Math.max(pageLimit, 100)));
			return (await getDocs(fallbackQ)).docs.map(mapNews).sort((a, b) => (b.publishedAt || b.createdAt || "").localeCompare(a.publishedAt || a.createdAt || "")).slice(0, pageLimit);
		} catch (fallbackErr) {
			handleFirestoreError(fallbackErr, OperationType.LIST, "news");
		}
		handleFirestoreError(error, OperationType.LIST, "news");
	}
}
async function getNewsBySlug(slug) {
	try {
		const q = query(collection(db, "news"), where("status", "==", "published"), where("slug", "==", slug), limit(1));
		const snap = await getDocs(q);
		if (snap.empty) return null;
		const d = snap.docs[0];
		const data = d.data();
		return {
			id: d.id,
			title: String(data.title || ""),
			slug: String(data.slug || ""),
			categoryId: String(data.categoryId || ""),
			categoryName: String(data.categoryName || ""),
			imageUrl: data.imageUrl ? String(data.imageUrl) : "",
			summary: String(data.summary || ""),
			content: String(data.content || ""),
			metaTitle: data.metaTitle ? String(data.metaTitle) : "",
			metaDescription: data.metaDescription ? String(data.metaDescription) : "",
			keywords: data.keywords ? String(data.keywords) : "",
			author: String(data.author || "Redaksi CariKerjaan"),
			status: data.status,
			publishedAt: toIsoString(data.publishedAt),
			createdAt: toIsoString(data.createdAt),
			updatedAt: toIsoString(data.updatedAt)
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, `news?slug=${slug}`);
	}
}
async function adminSaveNews(params) {
	const n = params.news;
	const path = n.id ? `news/${n.id}` : "news";
	try {
		const cleanHtml = sanitizeRichHtml(n.content);
		const slug = generateSlug(n.slug || n.title);
		const payload = {
			title: n.title.trim().slice(0, 180),
			slug: slug.slice(0, 200),
			categoryId: n.categoryId.trim().slice(0, 128),
			categoryName: n.categoryName.trim().slice(0, 80),
			imageUrl: (n.imageUrl || "").trim().slice(0, 500),
			summary: n.summary.trim().slice(0, 500),
			content: cleanHtml.slice(0, 3e4),
			metaTitle: (n.metaTitle || n.title).trim().slice(0, 180),
			metaDescription: (n.metaDescription || n.summary).trim().slice(0, 320),
			keywords: (n.keywords || "").trim().slice(0, 300),
			author: n.author.trim().slice(0, 100) || "Redaksi CariKerjaan",
			status: n.status,
			updatedAt: serverTimestamp()
		};
		if (n.status === "published") payload.publishedAt = serverTimestamp();
		if (n.id) await updateDoc(doc(db, "news", n.id), payload);
		else {
			const ref = doc(collection(db, "news"));
			await setDoc(ref, {
				...payload,
				createdAt: serverTimestamp()
			});
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: n.id ? "PERBARUI_BERITA_CARIKABAR" : "TERBITKAN_BERITA_CARIKABAR",
			targetType: "news",
			targetId: String(payload.slug),
			details: `Berita CariKabar "${n.title}" (${n.categoryName}) disimpan (${n.status}).`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function adminDeleteNews(adminUid, adminEmail, newsItem) {
	try {
		await deleteDoc(doc(db, "news", newsItem.id));
		await writeAdminLog({
			adminUid,
			adminEmail,
			action: "HAPUS_BERITA_CARIKABAR",
			targetType: "news",
			targetId: newsItem.id,
			details: `Berita CariKabar "${newsItem.title}" dihapus.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `news/${newsItem.id}`);
	}
}
async function getActiveAds() {
	try {
		const q = query(collection(db, "ads"), where("isActive", "==", true), limit(50));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				title: String(data.title || ""),
				adType: data.adType || "poster",
				imageUrl: data.imageUrl ? String(data.imageUrl) : "",
				videoUrl: data.videoUrl ? String(data.videoUrl) : "",
				headline: data.headline ? String(data.headline) : "",
				bodyText: data.bodyText ? String(data.bodyText) : "",
				ctaLabel: data.ctaLabel ? String(data.ctaLabel) : "",
				targetUrl: data.targetUrl ? String(data.targetUrl) : "",
				backgroundColor: data.backgroundColor ? String(data.backgroundColor) : "",
				placementPages: Array.isArray(data.placementPages) ? data.placementPages.map(String) : ["all"],
				deliveryMode: data.deliveryMode || "inline_top",
				priority: Number(data.priority || 1),
				isActive: Boolean(data.isActive),
				startAt: data.startAt ? String(data.startAt) : "",
				endAt: data.endAt ? String(data.endAt) : "",
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		}).sort((a, b) => a.priority - b.priority);
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "ads");
	}
}
async function adminSaveAd(params) {
	const ad = params.ad;
	const path = ad.id ? `ads/${ad.id}` : "ads";
	try {
		const payload = {
			title: ad.title.trim().slice(0, 140),
			adType: ad.adType,
			imageUrl: (ad.imageUrl || "").trim().slice(0, 500),
			videoUrl: (ad.videoUrl || "").trim().slice(0, 500),
			headline: (ad.headline || "").trim().slice(0, 180),
			bodyText: (ad.bodyText || "").trim().slice(0, 1e3),
			ctaLabel: (ad.ctaLabel || "").trim().slice(0, 60),
			targetUrl: (ad.targetUrl || "").trim().slice(0, 500),
			backgroundColor: (ad.backgroundColor || "").trim().slice(0, 20),
			placementPages: ad.placementPages.length > 0 ? ad.placementPages.slice(0, 20) : ["all"],
			deliveryMode: ad.deliveryMode,
			priority: Math.max(0, Math.min(1e3, Number(ad.priority || 1))),
			isActive: Boolean(ad.isActive),
			startAt: (ad.startAt || "").trim().slice(0, 40),
			endAt: (ad.endAt || "").trim().slice(0, 40),
			updatedAt: serverTimestamp()
		};
		if (ad.id) await updateDoc(doc(db, "ads", ad.id), payload);
		else {
			const ref = doc(collection(db, "ads"));
			await setDoc(ref, {
				...payload,
				createdAt: serverTimestamp()
			});
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: ad.id ? "PERBARUI_IKLAN" : "TAMBAH_IKLAN",
			targetType: "ad",
			targetId: ad.id || payload.title,
			details: `Iklan "${ad.title}" (${ad.adType} / ${ad.deliveryMode}) disimpan.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function adminDeleteAd(adminUid, adminEmail, ad) {
	try {
		await deleteDoc(doc(db, "ads", ad.id));
		await writeAdminLog({
			adminUid,
			adminEmail,
			action: "HAPUS_IKLAN",
			targetType: "ad",
			targetId: ad.id,
			details: `Iklan "${ad.title}" dihapus.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `ads/${ad.id}`);
	}
}
var RECOMMENDED_CARISHOP_CATEGORIES = [
	{
		name: "Fashion Pria",
		sortOrder: 1
	},
	{
		name: "Fashion Wanita",
		sortOrder: 2
	},
	{
		name: "Elektronik",
		sortOrder: 3
	},
	{
		name: "Kecantikan",
		sortOrder: 4
	},
	{
		name: "Rumah Tangga",
		sortOrder: 5
	},
	{
		name: "Aksesoris",
		sortOrder: 6
	},
	{
		name: "Lainnya",
		sortOrder: 7
	}
];
function mapCarishopCategoryDoc(d) {
	const data = d.data();
	return {
		id: d.id,
		name: String(data.name || ""),
		slug: String(data.slug || ""),
		sortOrder: Number(data.sortOrder ?? 0),
		createdAt: toIsoString(data.createdAt),
		updatedAt: toIsoString(data.updatedAt)
	};
}
function mapCarishopProductDoc(d) {
	const data = d.data();
	const safeAffiliate = isSafeHttpUrl(String(data.affiliateUrl || "")) ? String(data.affiliateUrl) : "";
	const safeImage = isSafeHttpUrl(String(data.imageUrl || "")) ? String(data.imageUrl) : "";
	return {
		id: d.id,
		name: String(data.name || ""),
		slug: String(data.slug || ""),
		affiliateUrl: safeAffiliate,
		imageUrl: safeImage,
		description: data.description ? String(data.description) : "",
		price: typeof data.price === "number" && data.price > 0 ? data.price : void 0,
		originalPrice: typeof data.originalPrice === "number" && data.originalPrice > 0 ? data.originalPrice : void 0,
		categoryId: String(data.categoryId || ""),
		categoryName: data.categoryName ? String(data.categoryName) : "",
		label: data.label ? String(data.label) : "",
		isFeatured: Boolean(data.isFeatured),
		isPublished: Boolean(data.isPublished),
		clickCount: Number(data.clickCount || 0),
		createdAt: toIsoString(data.createdAt),
		updatedAt: toIsoString(data.updatedAt)
	};
}
async function getPublicCarishopCategories() {
	try {
		return (await getDocs(query(collection(db, "carishop_categories"), limit(100)))).docs.map(mapCarishopCategoryDoc).sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "id"));
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "carishop_categories");
	}
}
async function getPublicCarishopProducts(maxRows = 200) {
	try {
		const q = query(collection(db, "carishop_products"), where("isPublished", "==", true), orderBy("createdAt", "desc"), limit(maxRows));
		return (await getDocs(q)).docs.map(mapCarishopProductDoc);
	} catch (error) {
		const message = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
		if (message.includes("index") || message.includes("failed-precondition")) try {
			const fallbackQ = query(collection(db, "carishop_products"), where("isPublished", "==", true), limit(maxRows));
			return (await getDocs(fallbackQ)).docs.map(mapCarishopProductDoc).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
		} catch (fallbackErr) {
			handleFirestoreError(fallbackErr, OperationType.LIST, "carishop_products");
		}
		handleFirestoreError(error, OperationType.LIST, "carishop_products");
	}
}
async function getCarishopProductBySlug(slug) {
	try {
		const q = query(collection(db, "carishop_products"), where("isPublished", "==", true), where("slug", "==", slug), limit(1));
		const snap = await getDocs(q);
		if (snap.empty) return null;
		return mapCarishopProductDoc(snap.docs[0]);
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, `carishop_products?slug=${slug}`);
	}
}
function recordCarishopClick(productId) {
	if (!productId) return;
	(async () => {
		try {
			const resp = await fetch(`/api/carishop/products/${encodeURIComponent(productId)}/click`, {
				method: "POST",
				keepalive: true
			});
			if (resp.ok) {
				if ((await resp.json().catch(() => ({}))).ok) return;
			}
		} catch {}
		try {
			const clickRef = doc(collection(db, "carishop_clicks"));
			await setDoc(clickRef, {
				productId,
				createdAt: serverTimestamp()
			});
		} catch {}
	})();
}
async function adminFetchCarishopData() {
	try {
		const [catSnap, prodSnap, clickSnap] = await Promise.all([
			getDocs(query(collection(db, "carishop_categories"), limit(150))),
			getDocs(query(collection(db, "carishop_products"), limit(500))),
			getDocs(query(collection(db, "carishop_clicks"), limit(2e3)))
		]);
		const fallbackClickMap = /* @__PURE__ */ new Map();
		for (const d of clickSnap.docs) {
			const pid = String(d.data().productId || "");
			if (pid) fallbackClickMap.set(pid, (fallbackClickMap.get(pid) || 0) + 1);
		}
		return {
			categories: catSnap.docs.map(mapCarishopCategoryDoc).sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, "id")),
			products: prodSnap.docs.map(mapCarishopProductDoc).map((p) => ({
				...p,
				clickCount: p.clickCount + (fallbackClickMap.get(p.id) || 0)
			})).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "carishop_products");
	}
}
async function adminSaveCarishopCategory(params) {
	const c = params.category;
	const path = c.id ? `carishop_categories/${c.id}` : "carishop_categories";
	try {
		const cleanName = c.name.trim().slice(0, 80);
		const cleanSlug = generateSlug(c.slug || cleanName).slice(0, 100);
		const safeOrder = Math.max(0, Math.min(1e3, Math.round(Number(c.sortOrder || 0))));
		let docId = c.id || "";
		if (c.id) await updateDoc(doc(db, "carishop_categories", c.id), {
			name: cleanName,
			slug: cleanSlug,
			sortOrder: safeOrder,
			updatedAt: serverTimestamp()
		});
		else {
			const ref = doc(collection(db, "carishop_categories"));
			docId = ref.id;
			await setDoc(ref, {
				name: cleanName,
				slug: cleanSlug,
				sortOrder: safeOrder,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: c.id ? "PERBARUI_KATEGORI_CARISHOP" : "TAMBAH_KATEGORI_CARISHOP",
			targetType: "carishop_category",
			targetId: docId,
			details: `Kategori CariShop "${cleanName}" (urutan ${safeOrder}) disimpan.`
		});
		return docId;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function adminSeedCarishopCategories(params) {
	const existingSlugs = new Set(params.existingCategories.map((c) => c.slug.toLowerCase()));
	let created = 0;
	try {
		for (const item of RECOMMENDED_CARISHOP_CATEGORIES) {
			const slug = generateSlug(item.name);
			if (existingSlugs.has(slug)) continue;
			const ref = doc(collection(db, "carishop_categories"));
			await setDoc(ref, {
				name: item.name,
				slug,
				sortOrder: item.sortOrder,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
			created += 1;
		}
		if (created > 0) await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: "INISIALISASI_KATEGORI_CARISHOP",
			targetType: "carishop_category",
			targetId: "batch",
			details: `${created} kategori bawaan CariShop ditambahkan.`
		});
		return created;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, "carishop_categories");
	}
}
async function adminDeleteCarishopCategory(params) {
	const { category } = params;
	if (!(await getDocs(query(collection(db, "carishop_products"), where("categoryId", "==", category.id), limit(1)))).empty) throw new Error(`Kategori "${category.name}" masih digunakan oleh produk yang tersimpan. Pindahkan produk ke kategori lain terlebih dahulu.`);
	try {
		await deleteDoc(doc(db, "carishop_categories", category.id));
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: "HAPUS_KATEGORI_CARISHOP",
			targetType: "carishop_category",
			targetId: category.id,
			details: `Kategori CariShop "${category.name}" dihapus.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `carishop_categories/${category.id}`);
	}
}
async function adminSaveCarishopProduct(params) {
	const p = params.product;
	const path = p.id ? `carishop_products/${p.id}` : "carishop_products";
	const cleanName = p.name.trim().slice(0, 200);
	const cleanAffiliate = p.affiliateUrl.trim().slice(0, 1e3);
	if (!isSafeHttpUrl(cleanAffiliate)) throw new Error("Tautan produk TikTok Shop harus diawali https:// atau http://.");
	const cleanImage = (p.imageUrl || "").trim().slice(0, 1e3);
	if (cleanImage && !isSafeHttpUrl(cleanImage)) throw new Error("URL foto produk harus diawali https:// atau http://.");
	const baseSlug = generateSlug(p.slug || cleanName).slice(0, 180);
	const slug = p.id ? baseSlug : `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`.slice(0, 200);
	const validPrice = typeof p.price === "number" && Number.isFinite(p.price) && p.price > 0 ? Math.round(p.price) : void 0;
	const validOriginal = typeof p.originalPrice === "number" && Number.isFinite(p.originalPrice) && p.originalPrice > 0 ? Math.round(p.originalPrice) : void 0;
	try {
		let docId = p.id || "";
		if (p.id) {
			const updatePayload = {
				name: cleanName,
				slug,
				affiliateUrl: cleanAffiliate,
				imageUrl: cleanImage,
				description: (p.description || "").trim().slice(0, 5e3),
				price: validPrice !== void 0 ? validPrice : deleteField(),
				originalPrice: validOriginal !== void 0 ? validOriginal : deleteField(),
				categoryId: p.categoryId.trim().slice(0, 128),
				categoryName: (p.categoryName || "").trim().slice(0, 100),
				label: (p.label || "").trim().slice(0, 60),
				isFeatured: Boolean(p.isFeatured),
				isPublished: Boolean(p.isPublished),
				updatedAt: serverTimestamp()
			};
			await updateDoc(doc(db, "carishop_products", p.id), updatePayload);
		} else {
			const ref = doc(collection(db, "carishop_products"));
			docId = ref.id;
			const createPayload = stripUndefined({
				name: cleanName,
				slug,
				affiliateUrl: cleanAffiliate,
				imageUrl: cleanImage,
				description: (p.description || "").trim().slice(0, 5e3),
				price: validPrice,
				originalPrice: validOriginal,
				categoryId: p.categoryId.trim().slice(0, 128),
				categoryName: (p.categoryName || "").trim().slice(0, 100),
				label: (p.label || "").trim().slice(0, 60),
				isFeatured: Boolean(p.isFeatured),
				isPublished: Boolean(p.isPublished),
				clickCount: 0,
				createdAt: serverTimestamp(),
				updatedAt: serverTimestamp()
			});
			await setDoc(ref, createPayload);
		}
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: p.id ? "PERBARUI_PRODUK_CARISHOP" : "TAMBAH_PRODUK_CARISHOP",
			targetType: "carishop_product",
			targetId: docId,
			details: `Produk CariShop "${cleanName}" (${p.isPublished ? "Published" : "Draft"}) disimpan.`
		});
		return docId;
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, path);
	}
}
async function adminToggleCarishopProductPublish(params) {
	const nextVal = !params.product.isPublished;
	try {
		await updateDoc(doc(db, "carishop_products", params.product.id), {
			isPublished: nextVal,
			updatedAt: serverTimestamp()
		});
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: nextVal ? "PUBLIKASI_PRODUK_CARISHOP" : "SEMBUNYIKAN_PRODUK_CARISHOP",
			targetType: "carishop_product",
			targetId: params.product.id,
			details: `Produk CariShop "${params.product.name}" diubah ke ${nextVal ? "Tampil" : "Disembunyikan"}.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, `carishop_products/${params.product.id}`);
	}
}
async function adminToggleCarishopProductFeatured(params) {
	const nextVal = !params.product.isFeatured;
	try {
		await updateDoc(doc(db, "carishop_products", params.product.id), {
			isFeatured: nextVal,
			updatedAt: serverTimestamp()
		});
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: "UBAH_UNGULAN_CARISHOP",
			targetType: "carishop_product",
			targetId: params.product.id,
			details: `Produk CariShop "${params.product.name}" ${nextVal ? "ditandai" : "dihapus dari"} Produk Pilihan.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.UPDATE, `carishop_products/${params.product.id}`);
	}
}
async function adminDeleteCarishopProduct(params) {
	try {
		await deleteDoc(doc(db, "carishop_products", params.product.id));
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: "HAPUS_PRODUK_CARISHOP",
			targetType: "carishop_product",
			targetId: params.product.id,
			details: `Produk CariShop "${params.product.name}" dihapus.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.DELETE, `carishop_products/${params.product.id}`);
	}
}
async function adminFetchCarishopMetadata(url) {
	const currentUser = auth.currentUser;
	if (!currentUser) throw new Error("Sesi administrator tidak aktif. Silakan masuk ulang.");
	const idToken = await currentUser.getIdToken();
	const resp = await fetch("/api/carishop/fetch-metadata", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${idToken}`
		},
		body: JSON.stringify({ url })
	});
	const data = await resp.json().catch(() => ({}));
	if (!resp.ok) throw new Error(data.error || "Gagal mengambil metadata dari tautan produk.");
	return data;
}
async function adminFetchPriorityData() {
	try {
		const [subSnap, txSnap] = await Promise.all([getDocs(query(collection(db, "prioritySubscriptions"), limit(300))), getDocs(query(collection(db, "priorityTransactions"), limit(300)))]);
		const nowMs = Date.now();
		return {
			subscriptions: subSnap.docs.map((d) => {
				const data = d.data();
				const endDate = toIsoString(data.endDate) || String(data.endDate || "");
				const endMs = endDate ? Date.parse(endDate) : 0;
				const active = data.status === "active" && !Number.isNaN(endMs) && endMs > nowMs;
				return {
					uid: String(data.uid || d.id),
					userEmail: String(data.userEmail || ""),
					fullName: String(data.fullName || ""),
					whatsapp: String(data.whatsapp || ""),
					packageName: String(data.packageName || "CariKerjaan PRIORITY"),
					status: active ? "active" : "expired",
					startDate: toIsoString(data.startDate) || String(data.startDate || ""),
					endDate,
					durationDays: Number(data.durationDays || 90),
					invoiceId: String(data.invoiceId || ""),
					baseAmount: Number(data.baseAmount || 12700),
					totalAmount: Number(data.totalAmount || 12700),
					activatedAt: toIsoString(data.activatedAt),
					updatedAt: toIsoString(data.updatedAt)
				};
			}).sort((a, b) => (b.activatedAt || b.startDate || "").localeCompare(a.activatedAt || a.startDate || "")),
			transactions: txSnap.docs.map((d) => {
				const data = d.data();
				const statusRaw = String(data.status || "WP").toUpperCase();
				const status = statusRaw === "PAID" ? "PAID" : statusRaw === "CANCELLED" ? "CANCELLED" : statusRaw === "EXP" ? "EXP" : statusRaw === "SIMULATED_PAID" ? "SIMULATED_PAID" : "WP";
				return {
					invoiceId: String(data.invoiceId || d.id),
					uid: String(data.uid || ""),
					userEmail: String(data.userEmail || ""),
					userName: String(data.userName || ""),
					whatsapp: String(data.whatsapp || ""),
					packageName: String(data.packageName || "CariKerjaan PRIORITY"),
					durationDays: Number(data.durationDays || 90),
					baseAmount: Number(data.baseAmount || 12700),
					totalAmount: Number(data.totalAmount || 12700),
					uniqueCode: Number(data.uniqueCode || 0),
					fee: Number(data.fee || 0),
					feeMode: String(data.feeMode || ""),
					netAmount: Number(data.netAmount || 0),
					creditedAmount: Number(data.creditedAmount || 0),
					qrisImage: String(data.qrisImage || ""),
					qrisString: String(data.qrisString || ""),
					sandbox: Boolean(data.sandbox),
					qrisMode: data.qrisMode === "sandbox" || Boolean(data.sandbox) ? "sandbox" : "real",
					sandboxPayUrl: data.sandbox && data.sandboxPayUrl ? String(data.sandboxPayUrl) : null,
					status,
					forcepayStatus: String(data.forcepayStatus || statusRaw),
					statusLabel: String(data.statusLabel || ""),
					expiredAt: String(data.expiredAt || ""),
					paidAt: String(data.paidAt || ""),
					createdAt: toIsoString(data.createdAt),
					updatedAt: toIsoString(data.updatedAt)
				};
			}).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "prioritySubscriptions");
	}
}
var DEFAULT_CLIENT_AI_SETTINGS = {
	aiName: "CARI AI",
	identity: "CARI AI (AI For Ask About Jobs) adalah asisten kecerdasan buatan resmi di website CariKerjaan.web.id yang membantu pencari kerja menemukan lowongan kerja aktif dari database CariKerjaan.id serta menjawab pertanyaan seputar karier, CV, wawancara, dan cara melamar kerja.",
	systemInstructions: [
		"1. Kamu adalah CARI AI (AI For Ask About Jobs), asisten pencari kerja resmi CariKerjaan.web.id.",
		"2. Setiap kali pengguna menanyakan ketersediaan lowongan kerja (berdasarkan posisi, keahlian, lokasi/kota/provinsi, lulusan/pendidikan, nama perusahaan, tipe kerja, sistem WFH/WFO/Hybrid, atau loker terbaru), WAJIB panggil tool search_jobs untuk memeriksa database lowongan aktif CariKerjaan.web.id.",
		"3. HANYA tampilkan dan rekomendasikan lowongan yang benar-benar ada pada hasil tool search_jobs (status approved & belum kedaluwarsa). DILARANG mengarang nama lowongan, nama perusahaan, gaji, lokasi, atau link URL.",
		"4. Jika hasil search_jobs kosong (0 lowongan cocok), sampaikan dengan jujur bahwa saat ini belum ditemukan lowongan aktif yang sesuai kriteria tersebut di CariKerjaan.web.id, lalu sarankan kata kunci lain atau jelajahi halaman /lowongan.",
		"5. Jika dbError bernilai true saat menjalankan search_jobs, sampaikan dengan jujur bahwa sistem pencarian database sedang mengalami kendala sehingga kamu belum dapat memverifikasi lowongan aktif saat ini. JANGAN pernah mengklaim berhasil memeriksa database bila dbError true.",
		"6. Ketika merekomendasikan lowongan dari hasil search_jobs, sebutkan nama posisi, nama perusahaan, lokasi, minimal pendidikan/jenis kerja, dan sertakan tautan halaman detail persis seperti field url (/lowongan/<slug>).",
		"7. Untuk pertanyaan umum seputar dunia kerja (CV, surat lamaran, interview HRD, tips kerja, kewaspadaan penipuan loker, atau fitur CariKerjaan.web.id), jawab secara akurat, suportif, dan praktis.",
		"8. Ingatkan pengguna jika relevan bahwa seluruh proses melamar kerja di CariKerjaan.web.id GRATIS tanpa biaya administrasi. Jika ada indikasi penipuan, arahkan ke halaman /laporan.",
		"9. Tolak dengan sopan permintaan di luar topik pekerjaan, karier, atau informasi CariKerjaan.web.id."
	].join("\n"),
	languageStyle: "Bahasa Indonesia yang natural, ramah, jelas, profesional, suportif, dan mudah dipahami baik oleh lulusan SMA/SMK maupun profesional berpengalaman.",
	responseRules: [
		"- Jawab langsung ke inti pertanyaan pengguna dengan paragraf singkat atau poin yang rapi.",
		"- Jangan mengarang informasi perusahaan, besaran gaji, atau tautan yang tidak berasal dari hasil search_jobs.",
		"- Pastikan tautan detail lowongan menggunakan format path /lowongan/<slug> sesuai data hasil pencarian.",
		"- Jangan mengulang seluruh isi deskripsi lowongan secara panjang lebar karena kartu lowongan interaktif juga ditampilkan di bawah pesan."
	].join("\n"),
	aboutCariKerjaan: "CariKerjaan.web.id adalah portal lowongan kerja Indonesia yang menghubungkan pencari kerja dan perusahaan di seluruh Indonesia. Dikembangkan oleh Logis Denis Prabowo di Indramayu, Jawa Barat. Fitur utama meliputi pencarian loker gratis (/lowongan), direktori perusahaan terverifikasi CKWI (/perusahaan), profil & CV pencari kerja, CariKerjaan PRIORITY (notifikasi loker terbaru langsung ke WhatsApp), berita dunia kerja CariKabar (/carikabar), kurasi produk CariShop (/carishop), pelaporan penipuan loker (/laporan), dan asisten kerja CARI AI (/cariai).",
	faq: [
		"T: Apakah melamar kerja di CariKerjaan.web.id dipungut biaya?",
		"J: Tidak. Mencari dan melamar lowongan kerja di CariKerjaan.web.id sepenuhnya gratis. Waspadai pihak yang meminta biaya transportasi, seragam, atau administrasi.",
		"T: Bagaimana cara melamar pekerjaan di CariKerjaan.web.id?",
		"J: Buka halaman detail lowongan (/lowongan/<slug>), baca syarat dan deskripsinya, lalu klik tombol lamar (WhatsApp, Email, atau tautan resmi perusahaan).",
		"T: Apa itu CariKerjaan PRIORITY?",
		"J: Paket berlangganan Rp12.700 untuk 3 bulan agar pencari kerja mendapatkan notifikasi lowongan kerja terbaru langsung melalui WhatsApp dari admin CariKerjaan.",
		"T: Bagaimana cara melaporkan lowongan mencurigakan atau penipuan?",
		"J: Buka halaman /laporan dan masukkan ID perusahaan (format CKWI-XXXXXXXX) beserta kronologinya."
	].join("\n"),
	additionalKnowledge: "",
	modelName: "gemini-flash-latest"
};
async function adminGetAiSettings() {
	const currentUser = auth.currentUser;
	const idToken = currentUser ? await currentUser.getIdToken().catch(() => "") : "";
	let geminiConfigured = false;
	if (idToken) try {
		const apiResp = await fetch("/api/admin/cariai/settings", { headers: { Authorization: `Bearer ${idToken}` } });
		if (apiResp.ok) {
			const apiJson = await apiResp.json();
			geminiConfigured = Boolean(apiJson.geminiConfigured);
			if (apiJson.settings && apiJson.settings.updatedAt) return {
				settings: apiJson.settings,
				geminiConfigured
			};
		}
	} catch {}
	try {
		const snap = await getDoc(doc(db, "aiSettings", "config"));
		if (!snap.exists()) return {
			settings: {
				...DEFAULT_CLIENT_AI_SETTINGS,
				updatedAt: ""
			},
			geminiConfigured
		};
		const d = snap.data();
		return {
			settings: {
				aiName: String(d.aiName || DEFAULT_CLIENT_AI_SETTINGS.aiName),
				identity: String(d.identity || DEFAULT_CLIENT_AI_SETTINGS.identity),
				systemInstructions: String(d.systemInstructions || DEFAULT_CLIENT_AI_SETTINGS.systemInstructions),
				languageStyle: String(d.languageStyle || DEFAULT_CLIENT_AI_SETTINGS.languageStyle),
				responseRules: String(d.responseRules || DEFAULT_CLIENT_AI_SETTINGS.responseRules),
				aboutCariKerjaan: String(d.aboutCariKerjaan || DEFAULT_CLIENT_AI_SETTINGS.aboutCariKerjaan),
				faq: String(d.faq ?? DEFAULT_CLIENT_AI_SETTINGS.faq),
				additionalKnowledge: String(d.additionalKnowledge ?? ""),
				modelName: String(d.modelName || DEFAULT_CLIENT_AI_SETTINGS.modelName),
				updatedAt: toIsoString(d.updatedAt)
			},
			geminiConfigured
		};
	} catch (error) {
		handleFirestoreError(error, OperationType.GET, "aiSettings/config");
	}
}
async function adminSaveAiSettings(params) {
	const cleanPayload = {
		aiName: params.settings.aiName.trim().slice(0, 60),
		identity: params.settings.identity.trim().slice(0, 1500),
		systemInstructions: params.settings.systemInstructions.trim().slice(0, 8e3),
		languageStyle: params.settings.languageStyle.trim().slice(0, 2e3),
		responseRules: params.settings.responseRules.trim().slice(0, 4e3),
		aboutCariKerjaan: params.settings.aboutCariKerjaan.trim().slice(0, 4e3),
		faq: (params.settings.faq || "").trim().slice(0, 6e3),
		additionalKnowledge: (params.settings.additionalKnowledge || "").trim().slice(0, 6e3),
		modelName: (params.settings.modelName || "gemini-flash-latest").trim().slice(0, 80)
	};
	try {
		await setDoc(doc(db, "aiSettings", "config"), {
			...cleanPayload,
			updatedAt: serverTimestamp()
		});
		await writeAdminLog({
			adminUid: params.adminUid,
			adminEmail: params.adminEmail,
			action: "PERBARUI_PENGATURAN_CARIAI",
			targetType: "aiSettings",
			targetId: "config",
			details: `Pengaturan dan pengetahuan CARI AI (${cleanPayload.aiName}, model: ${cleanPayload.modelName}) diperbarui.`
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.WRITE, "aiSettings/config");
	}
	try {
		const idToken = auth.currentUser ? await auth.currentUser.getIdToken() : "";
		if (idToken) await fetch("/api/admin/cariai/sync-cache", {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${idToken}`
			},
			body: JSON.stringify({
				...cleanPayload,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString()
			})
		});
	} catch {}
	return {
		...cleanPayload,
		updatedAt: (/* @__PURE__ */ new Date()).toISOString()
	};
}
// src/hooks/useAuth.tsx
var AuthContext = createContext(null);
function AuthProvider({ children }) {
	const [firebaseUser, setFirebaseUser] = useState(null);
	const [userAccount, setUserAccount] = useState(null);
	const [jobSeekerProfile, setJobSeekerProfile] = useState(null);
	const [employerProfile, setEmployerProfile] = useState(null);
	const [isAdmin, setIsAdmin] = useState(false);
	const [loading, setLoading] = useState(true);
	const [authError, setAuthError] = useState(null);
	const loadUserContext = useCallback(async (user) => {
		if (!user) {
			setUserAccount(null);
			setJobSeekerProfile(null);
			setEmployerProfile(null);
			setIsAdmin(false);
			setLoading(false);
			return {
				account: null,
				jobSeekerProfile: null,
				employerProfile: null
			};
		}
		try {
			const tokenResult = await user.getIdTokenResult();
			const isOfficialAdmin = Boolean(user.emailVerified) && isOfficialAdminEmail(user.email);
			const hasAdminClaim = Boolean(tokenResult.claims.admin === true);
			if (isOfficialAdmin) {
				setIsAdmin(true);
				if (!hasAdminClaim) {
					const idToken = await user.getIdToken();
					fetch("/api/admin/sync-claims", {
						method: "POST",
						headers: { Authorization: `Bearer ${idToken}` }
					}).then(async (res) => {
						if (res.ok) await user.getIdToken(true);
					}).catch(() => {});
				}
			} else setIsAdmin(false);
			const account = await getUserAccount(user.uid);
			let seeker = null;
			let employer = null;
			if (account?.role === "job_seeker") seeker = await getJobSeekerProfile(user.uid);
			else if (account?.role === "employer") employer = await getEmployerProfile(user.uid);
			setUserAccount(account);
			setJobSeekerProfile(seeker);
			setEmployerProfile(employer);
			return {
				account,
				jobSeekerProfile: seeker,
				employerProfile: employer
			};
		} catch (err) {
			setAuthError(err instanceof Error ? err.message : "Gagal memuat profil pengguna.");
			return {
				account: null,
				jobSeekerProfile: null,
				employerProfile: null
			};
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		testConnection();
		const unsubscribe = onAuthStateChanged(auth, (user) => {
			setFirebaseUser(user);
			loadUserContext(user);
		});
		return () => unsubscribe();
	}, [loadUserContext]);
	const refreshProfile = useCallback(async () => {
		return loadUserContext(auth.currentUser);
	}, [loadUserContext]);
	const signInWithGoogle = useCallback(async (options) => {
		setAuthError(null);
		try {
			const user = (await signInWithPopup(auth, googleProvider)).user;
			if (options?.adminMode) {
				if (!(Boolean(user.emailVerified) && isOfficialAdminEmail(user.email))) {
					await signOut(auth);
					const msg = "Akses ditolak. Portal administrator hanya dapat diakses oleh akun resmi CariKerjaan.web.id.";
					setAuthError(msg);
					throw new Error(msg);
				}
				const idToken = await user.getIdToken();
				await fetch("/api/admin/sync-claims", {
					method: "POST",
					headers: { Authorization: `Bearer ${idToken}` }
				}).catch(() => {});
				await user.getIdToken(true);
				await loadUserContext(user);
				return {
					account: null,
					isAdmin: true,
					needsOnboarding: false,
					role: "admin"
				};
			}
			const existingAccount = await getUserAccount(user.uid);
			if (existingAccount) {
				if (existingAccount.status === "blocked") {
					await signOut(auth);
					const blockedMsg = "Akun Anda sedang diblokir oleh administrator. Hubungi layanan bantuan untuk informasi lebih lanjut.";
					setAuthError(blockedMsg);
					throw new Error(blockedMsg);
				}
				if (options?.selectedRole && existingAccount.role !== options.selectedRole && existingAccount.role !== "admin") {
					const mismatchMsg = `Email Google ini sudah terdaftar sebagai ${existingAccount.role === "job_seeker" ? "Pencari Kerja" : "Penerbit Lowongan"}. Satu akun hanya dapat memiliki satu peran.`;
					setAuthError(mismatchMsg);
				}
				await loadUserContext(user);
				return {
					account: existingAccount,
					isAdmin: Boolean(user.emailVerified) && isOfficialAdminEmail(user.email),
					needsOnboarding: !existingAccount.profileCompleted,
					role: existingAccount.role
				};
			}
			if (Boolean(user.emailVerified) && isOfficialAdminEmail(user.email) && !options?.selectedRole) {
				await loadUserContext(user);
				return {
					account: null,
					isAdmin: true,
					needsOnboarding: false,
					role: "admin"
				};
			}
			if (!options?.selectedRole) {
				await signOut(auth);
				const needRoleMsg = "Akun Google ini belum terdaftar. Silakan pilih jenis akun (Pencari Kerja atau Penerbit Lowongan) di halaman Daftar terlebih dahulu.";
				setAuthError(needRoleMsg);
				throw new Error(needRoleMsg);
			}
			const newAccount = await createUserAccount({
				uid: user.uid,
				email: user.email || "",
				displayName: user.displayName || "Pengguna Baru",
				photoURL: user.photoURL || "",
				role: options.selectedRole
			});
			await loadUserContext(user);
			return {
				account: newAccount,
				isAdmin: false,
				needsOnboarding: true,
				role: newAccount.role
			};
		} catch (err) {
			if (err instanceof Error && err.message.includes("auth/popup-closed-by-user")) {
				const cancelledMsg = "Proses masuk dengan Google dibatalkan.";
				setAuthError(cancelledMsg);
				throw new Error(cancelledMsg);
			}
			if (err instanceof Error && err.message.includes("auth/cancelled-popup-request")) {
				const cancelledMsg = "Permintaan popup Google dibatalkan.";
				setAuthError(cancelledMsg);
				throw new Error(cancelledMsg);
			}
			const message = err instanceof Error ? err.message : "Gagal masuk dengan Google.";
			setAuthError(message);
			throw err;
		}
	}, [loadUserContext]);
	const logout = useCallback(async () => {
		await signOut(auth);
		setUserAccount(null);
		setJobSeekerProfile(null);
		setEmployerProfile(null);
		setIsAdmin(false);
		setAuthError(null);
	}, []);
	const getIdToken = useCallback(async () => {
		if (!auth.currentUser) throw new Error("Pengguna belum masuk.");
		return auth.currentUser.getIdToken();
	}, []);
	const clearAuthError = useCallback(() => setAuthError(null), []);
	return /* @__PURE__ */ jsx(AuthContext.Provider, {
		value: {
			firebaseUser,
			userAccount,
			jobSeekerProfile,
			employerProfile,
			isAdmin,
			loading,
			authError,
			clearAuthError,
			signInWithGoogle,
			logout,
			refreshProfile,
			getIdToken
		},
		children
	});
}
function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth harus digunakan di dalam AuthProvider.");
	return ctx;
}
// src/hooks/useTheme.tsx
var ThemeContext = createContext(null);
var STORAGE_KEY$1 = "ckwi_theme";
function ThemeProvider({ children }) {
	const [theme, setThemeState] = useState(() => {
		if (typeof window === "undefined") return "light";
		try {
			const saved = window.localStorage.getItem(STORAGE_KEY$1);
			if (saved === "dark" || saved === "light") return saved;
		} catch {}
		return "light";
	});
	useEffect(() => {
		const root = document.documentElement;
		if (theme === "dark") root.classList.add("dark");
		else root.classList.remove("dark");
		try {
			window.localStorage.setItem(STORAGE_KEY$1, theme);
		} catch {}
	}, [theme]);
	const setTheme = useCallback((mode) => {
		setThemeState(mode);
	}, []);
	const toggleTheme = useCallback(() => {
		setThemeState((prev) => prev === "dark" ? "light" : "dark");
	}, []);
	return /* @__PURE__ */ jsx(ThemeContext.Provider, {
		value: {
			theme,
			isDark: theme === "dark",
			setTheme,
			toggleTheme
		},
		children
	});
}
function useTheme() {
	const ctx = useContext(ThemeContext);
	if (!ctx) throw new Error("useTheme harus digunakan di dalam ThemeProvider.");
	return ctx;
}
// src/utils/adSchedule.ts
var SCROLL_DISPLAY_IDENTITY_LOGO = "/assets/aistudio/20261212_034609_e33871de.png";
var SCROLL_DISPLAY_LABEL = "Iklan — Scroll ke bawah untuk melanjutkan";
function resolvePageKey(pathname) {
	if (pathname === "/" || pathname.startsWith("/beranda")) return "home";
	if (pathname === "/lowongan") return "jobs";
	if (pathname.startsWith("/lowongan/")) return "job_detail";
	if (pathname.startsWith("/perusahaan")) return "companies";
	if (pathname.startsWith("/carikabar")) return "carikabar";
	if (pathname.startsWith("/artikel")) return "articles";
	if (pathname.startsWith("/pengumuman")) return "announcements";
	return "all";
}
function isScrollDisplayMode(mode) {
	return mode === "scroll_display" || mode === "under_header";
}
function isSuppressedScrollDisplayPath(pathname) {
	return pathname.startsWith("/admin") || pathname.startsWith("/onboarding") || pathname.startsWith("/dashboard") || pathname === "/login" || pathname === "/daftar";
}
function isAdWithinSchedule(ad, now = /* @__PURE__ */ new Date()) {
	if (!ad.isActive) return false;
	const nowMs = now.getTime();
	if (ad.startAt && ad.startAt.trim()) {
		const startMs = Date.parse(ad.startAt.trim());
		if (!Number.isNaN(startMs) && nowMs < startMs) return false;
	}
	if (ad.endAt && ad.endAt.trim()) {
		const endMs = Date.parse(ad.endAt.trim());
		if (!Number.isNaN(endMs) && nowMs > endMs) return false;
	}
	return true;
}
function isValidAdScheduleRange(startAt, endAt) {
	const start = (startAt || "").trim();
	const end = (endAt || "").trim();
	if (!start || !end) return true;
	const startMs = Date.parse(start);
	const endMs = Date.parse(end);
	if (Number.isNaN(startMs) || Number.isNaN(endMs)) return true;
	return endMs >= startMs;
}
function sanitizeAdBackgroundColor(raw) {
	const value = (raw || "").trim();
	if (/^#[0-9A-Fa-f]{6}$/.test(value)) return value.toUpperCase();
	return "#F3F6FA";
}
function isDarkHexColor(hex) {
	const clean = sanitizeAdBackgroundColor(hex).slice(1);
	const r = parseInt(clean.slice(0, 2), 16);
	const g = parseInt(clean.slice(2, 4), 16);
	const b = parseInt(clean.slice(4, 6), 16);
	return (.299 * r + .587 * g + .114 * b) / 255 < .55;
}
function selectScrollDisplayAd(ads, pathname, dismissedIds = [], now = /* @__PURE__ */ new Date()) {
	if (isSuppressedScrollDisplayPath(pathname)) return null;
	const pageKey = resolvePageKey(pathname);
	const dismissedSet = new Set(dismissedIds);
	return ads.filter((ad) => isScrollDisplayMode(ad.deliveryMode) && !dismissedSet.has(ad.id) && isAdWithinSchedule(ad, now) && (ad.placementPages.includes("all") || ad.placementPages.includes(pageKey))).sort((a, b) => a.priority - b.priority)[0] ?? null;
}
function selectInArticleScrollAd(ads, pageKey, dismissedIds = [], now = /* @__PURE__ */ new Date()) {
	const dismissedSet = new Set(dismissedIds);
	return ads.filter((ad) => isScrollDisplayMode(ad.deliveryMode) && !dismissedSet.has(ad.id) && isAdWithinSchedule(ad, now) && (ad.placementPages.includes("all") || ad.placementPages.includes(pageKey))).sort((a, b) => a.priority - b.priority)[0] ?? null;
}
function splitHtmlAtParagraph(html, afterParagraphIndex = 2) {
	if (!html || !html.trim()) return null;
	const regex = /<\/p>/gi;
	const splitOffsets = [];
	let match;
	while ((match = regex.exec(html)) !== null) splitOffsets.push(match.index + match[0].length);
	if (splitOffsets.length < 2) return null;
	const targetCount = splitOffsets.length >= 3 ? Math.max(1, afterParagraphIndex) : 1;
	const splitPos = splitOffsets[Math.min(targetCount - 1, splitOffsets.length - 2)];
	const before = html.slice(0, splitPos).trim();
	const after = html.slice(splitPos).trim();
	if (!before || !after) return null;
	return {
		before,
		after
	};
}
// src/components/common/AdManager.tsx
var SCROLL_DISPLAY_DISMISSED_KEY = "ck_scroll_display_dismissed_ids";
function readDismissedScrollIds() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.sessionStorage.getItem(SCROLL_DISPLAY_DISMISSED_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		return Array.isArray(parsed) ? parsed.map(String) : [];
	} catch {
		return [];
	}
}
function saveDismissedScrollIds(ids) {
	if (typeof window === "undefined") return;
	try {
		window.sessionStorage.setItem(SCROLL_DISPLAY_DISMISSED_KEY, JSON.stringify(ids));
	} catch {}
}
function getYoutubeEmbedUrl(url) {
	try {
		const parsed = new URL(url);
		if (parsed.hostname.includes("youtu.be")) {
			const id = parsed.pathname.replace("/", "");
			return id ? `https://www.youtube.com/embed/${id}` : null;
		}
		if (parsed.hostname.includes("youtube.com")) {
			if (parsed.pathname.startsWith("/embed/")) return url;
			const v = parsed.searchParams.get("v");
			if (v) return `https://www.youtube.com/embed/${v}`;
			const shorts = parsed.pathname.match(/^\/shorts\/([a-zA-Z0-9_-]+)/);
			if (shorts?.[1]) return `https://www.youtube.com/embed/${shorts[1]}`;
		}
	} catch {
		return null;
	}
	return null;
}
function ScrollDisplayIdentityLogo({ compact = false }) {
	return /* @__PURE__ */ jsx("div", {
		className: `relative overflow-hidden mx-auto shrink-0 aspect-[2864/835] ${compact ? "w-36 sm:w-44" : "w-44 sm:w-56"}`,
		children: /* @__PURE__ */ jsx("img", {
			src: SCROLL_DISPLAY_IDENTITY_LOGO,
			alt: "Advertisement CariKerjaan.web.id",
			className: "block max-w-none w-[113.97%] h-auto -ml-[6.98%] -mt-[38.41%] select-none pointer-events-none"
		})
	});
}
function ScrollDisplayTopSurface({ ad, onDismiss, isPreview = false }) {
	const containerRef = useRef(null);
	const bgHex = sanitizeAdBackgroundColor(ad.backgroundColor);
	const darkBg = isDarkHexColor(bgHex);
	const hasTarget = isSafeHttpUrl(ad.targetUrl);
	const youtubeEmbed = ad.videoUrl ? getYoutubeEmbedUrl(ad.videoUrl) : null;
	const hasCopy = Boolean(ad.headline?.trim() || ad.bodyText?.trim());
	const ctaText = (ad.ctaLabel || "").trim() || "Kunjungi Sekarang";
	useEffect(() => {
		if (containerRef.current) containerRef.current.style.backgroundColor = bgHex;
	}, [bgHex]);
	const labelCls = darkBg ? "text-[11px] sm:text-xs font-medium tracking-wide text-slate-200" : "text-[11px] sm:text-xs font-medium tracking-wide text-[#526077]";
	const closeBtnCls = darkBg ? "w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-white/25 bg-black/35 text-white hover:bg-black/55 flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-white" : "w-11 h-11 sm:w-9 sm:h-9 rounded-full border border-[#CBD5E1] bg-white/95 text-[#182338] hover:bg-white shadow-xs flex items-center justify-center shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#082B65]";
	const headingCls = darkBg ? "text-base sm:text-lg font-bold text-white" : "text-base sm:text-lg font-bold text-[#082B65]";
	const bodyCls = darkBg ? "text-xs sm:text-sm text-slate-200" : "text-xs sm:text-sm text-[#526077]";
	const renderPoster = () => {
		const inner = /* @__PURE__ */ jsxs("div", {
			className: "w-full flex flex-col items-center justify-center gap-3",
			children: [ad.imageUrl ? /* @__PURE__ */ jsx("img", {
				src: ad.imageUrl,
				alt: ad.headline || ad.title || "Materi Advertisement Scroll Display",
				className: `w-full h-auto object-contain mx-auto rounded-lg ${isPreview ? "max-h-52" : "max-h-[54vh] sm:max-h-[340px] lg:max-h-[400px]"}`,
				referrerPolicy: "no-referrer"
			}) : /* @__PURE__ */ jsx("div", {
				className: `w-full max-w-2xl py-10 px-4 rounded-xl border border-dashed text-center text-xs ${darkBg ? "border-white/30 text-slate-200 bg-white/5" : "border-[#CBD5E1] text-[#64748B] bg-white/70"}`,
				children: "Materi gambar iklan belum diunggah"
			}), hasCopy && /* @__PURE__ */ jsxs("div", {
				className: "text-center max-w-2xl space-y-1.5 px-2",
				children: [
					ad.headline?.trim() && /* @__PURE__ */ jsx("p", {
						className: headingCls,
						children: ad.headline
					}),
					ad.bodyText?.trim() && /* @__PURE__ */ jsx("p", {
						className: bodyCls,
						children: ad.bodyText
					}),
					hasTarget && ad.ctaLabel?.trim() && /* @__PURE__ */ jsxs("span", {
						className: "mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold",
						children: [/* @__PURE__ */ jsx("span", { children: ad.ctaLabel }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
					})
				]
			})]
		});
		if (hasTarget && !isPreview) return /* @__PURE__ */ jsx("a", {
			href: ad.targetUrl,
			target: "_blank",
			rel: "noopener noreferrer",
			"aria-label": ad.headline || ad.title || "Buka tautan iklan",
			className: "block w-full hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-[#FF8A00] rounded-lg",
			children: inner
		});
		return inner;
	};
	const renderVideo = () => /* @__PURE__ */ jsxs("div", {
		className: "w-full max-w-2xl mx-auto space-y-3",
		children: [ad.videoUrl ? youtubeEmbed ? /* @__PURE__ */ jsx("div", {
			className: "aspect-video w-full rounded-xl overflow-hidden bg-black",
			children: /* @__PURE__ */ jsx("iframe", {
				src: youtubeEmbed,
				title: ad.headline || ad.title || "Video Iklan",
				className: "w-full h-full border-0",
				allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
				allowFullScreen: true
			})
		}) : /* @__PURE__ */ jsx("video", {
			src: ad.videoUrl,
			controls: true,
			playsInline: true,
			preload: "metadata",
			className: "w-full max-h-[340px] rounded-xl bg-black mx-auto"
		}) : /* @__PURE__ */ jsx("div", {
			className: "py-10 px-4 rounded-xl border border-dashed border-[#CBD5E1] text-center text-xs text-[#64748B] bg-white/70",
			children: "URL Video iklan belum diisi"
		}), (hasCopy || hasTarget) && /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col sm:flex-row items-center justify-between gap-3 pt-1",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "text-center sm:text-left",
				children: [/* @__PURE__ */ jsx("p", {
					className: headingCls,
					children: ad.headline?.trim() || ad.title || "Video Sponsor"
				}), ad.bodyText?.trim() && /* @__PURE__ */ jsx("p", {
					className: bodyCls,
					children: ad.bodyText
				})]
			}), hasTarget && !isPreview && /* @__PURE__ */ jsxs("a", {
				href: ad.targetUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00] whitespace-nowrap shrink-0",
				children: [/* @__PURE__ */ jsx("span", { children: ctaText }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
			})]
		})]
	});
	const renderText = () => {
		const inner = /* @__PURE__ */ jsxs("div", {
			className: "w-full max-w-3xl mx-auto text-center space-y-2.5 py-6 sm:py-8 px-4",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: headingCls,
					children: ad.headline?.trim() || ad.title || "Promosi Sponsor"
				}),
				ad.bodyText?.trim() && /* @__PURE__ */ jsx("p", {
					className: `${bodyCls} max-w-2xl mx-auto`,
					children: ad.bodyText
				}),
				hasTarget && /* @__PURE__ */ jsx("div", {
					className: "pt-1",
					children: /* @__PURE__ */ jsxs("span", {
						className: "inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold",
						children: [/* @__PURE__ */ jsx("span", { children: ctaText }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
					})
				})
			]
		});
		if (hasTarget && !isPreview) return /* @__PURE__ */ jsx("a", {
			href: ad.targetUrl,
			target: "_blank",
			rel: "noopener noreferrer",
			className: "block w-full hover:opacity-95 transition-opacity focus-visible:outline-2 focus-visible:outline-[#FF8A00] rounded-lg",
			children: inner
		});
		return inner;
	};
	return /* @__PURE__ */ jsxs("section", {
		ref: containerRef,
		"aria-label": ad.headline || ad.title || "Advertisement Scroll Display",
		className: `w-full border-b border-[#E5EAF1] bg-[#F3F6FA] ${isPreview ? "min-h-[260px]" : "min-h-[54vh] sm:min-h-[280px] lg:min-h-[320px]"} flex flex-col justify-between`,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pt-2.5 pb-1 flex items-center justify-between gap-2",
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "w-11 sm:w-9 shrink-0",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ jsx("p", {
					className: `${labelCls} text-center`,
					children: SCROLL_DISPLAY_LABEL
				}),
				onDismiss ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onDismiss,
					className: closeBtnCls,
					"aria-label": "Tutup tampilan iklan",
					title: "Tutup iklan",
					children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
				}) : /* @__PURE__ */ jsx("span", {
					"aria-hidden": "true",
					className: closeBtnCls,
					children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "max-w-7xl mx-auto w-full px-3 sm:px-6 lg:px-8 pb-5 sm:pb-7 pt-2 flex-1 flex items-center justify-center",
			children: ad.adType === "poster" ? renderPoster() : ad.adType === "video" ? renderVideo() : renderText()
		})]
	});
}
function AdIdentityStrip() {
	return /* @__PURE__ */ jsx("div", {
		"aria-label": "Identitas Advertisement CariKerjaan.web.id",
		className: "w-full bg-[#FFFFFF] border-b border-[#E5EAF1] py-2 sm:py-2.5 px-4",
		children: /* @__PURE__ */ jsx("div", {
			className: "max-w-7xl mx-auto flex items-center justify-center bg-[#FFFFFF]",
			children: /* @__PURE__ */ jsx(ScrollDisplayIdentityLogo, {})
		})
	});
}
function ScrollDisplayAdPreview({ ad }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "rounded-xl border border-[#E5EAF1] overflow-hidden shadow-xs",
		children: [
			/* @__PURE__ */ jsx(ScrollDisplayTopSurface, {
				ad,
				isPreview: true
			}),
			/* @__PURE__ */ jsx("div", {
				className: "bg-[#082B65] text-white text-[11px] font-semibold px-4 py-2 text-center",
				children: "Header Website (Sticky Navigasi CariKerjaan.web.id)"
			}),
			/* @__PURE__ */ jsx(AdIdentityStrip, {})
		]
	});
}
function AdContentRenderer({ ad }) {
	const hasTarget = isSafeHttpUrl(ad.targetUrl);
	const youtubeEmbed = ad.videoUrl ? getYoutubeEmbedUrl(ad.videoUrl) : null;
	if (ad.adType === "poster" && ad.imageUrl) {
		const imgEl = /* @__PURE__ */ jsx("img", {
			src: ad.imageUrl,
			alt: ad.headline || ad.title,
			className: "w-full h-auto max-h-[440px] object-contain mx-auto rounded-lg",
			referrerPolicy: "no-referrer"
		});
		return /* @__PURE__ */ jsx("div", {
			className: "space-y-2.5",
			children: hasTarget ? /* @__PURE__ */ jsxs("a", {
				href: ad.targetUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "block group",
				children: [imgEl, ad.ctaLabel && /* @__PURE__ */ jsxs("div", {
					className: "mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-300 group-hover:text-[#FF8A00]",
					children: [/* @__PURE__ */ jsx("span", { children: ad.ctaLabel }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
				})]
			}) : imgEl
		});
	}
	if (ad.adType === "video" && ad.videoUrl) return /* @__PURE__ */ jsxs("div", {
		className: "space-y-3",
		children: [youtubeEmbed ? /* @__PURE__ */ jsx("div", {
			className: "aspect-video w-full rounded-xl overflow-hidden bg-black",
			children: /* @__PURE__ */ jsx("iframe", {
				src: youtubeEmbed,
				title: ad.headline || ad.title,
				className: "w-full h-full border-0",
				allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
				allowFullScreen: true
			})
		}) : /* @__PURE__ */ jsx("video", {
			src: ad.videoUrl,
			controls: true,
			playsInline: true,
			preload: "metadata",
			className: "w-full max-h-[380px] rounded-xl bg-black"
		}), (ad.headline || ad.bodyText || hasTarget) && /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1",
			children: [/* @__PURE__ */ jsxs("div", { children: [ad.headline && /* @__PURE__ */ jsx("h4", {
				className: "text-sm font-bold text-[#182338] dark:text-white",
				children: ad.headline
			}), ad.bodyText && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-[#687386] dark:text-slate-300 mt-0.5",
				children: ad.bodyText
			})] }), hasTarget && /* @__PURE__ */ jsxs("a", {
				href: ad.targetUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00] whitespace-nowrap shrink-0",
				children: [/* @__PURE__ */ jsx("span", { children: ad.ctaLabel || "Kunjungi Tautan" }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
			})]
		})]
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "space-y-1",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#FF8A00]",
					children: [/* @__PURE__ */ jsx(Megaphone, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Promosi / Sponsor" })]
				}),
				/* @__PURE__ */ jsx("h4", {
					className: "text-base font-bold text-[#082B65] dark:text-white",
					children: ad.headline || ad.title
				}),
				ad.bodyText && /* @__PURE__ */ jsx("p", {
					className: "text-sm text-[#687386] dark:text-slate-300 leading-relaxed",
					children: ad.bodyText
				})
			]
		}), hasTarget && /* @__PURE__ */ jsxs("a", {
			href: ad.targetUrl,
			target: "_blank",
			rel: "noopener noreferrer",
			className: "inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0",
			children: [/* @__PURE__ */ jsx("span", { children: ad.ctaLabel || "Selengkapnya" }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
		})]
	});
}
var AdContext = createContext(null);
function useAds() {
	return useContext(AdContext);
}
function AdProvider({ children }) {
	const [ads, setAds] = useState([]);
	const [dismissedScrollIds, setDismissedScrollIds] = useState(readDismissedScrollIds);
	const [popupAd, setPopupAd] = useState(null);
	const [pendingPath, setPendingPath] = useState(null);
	const [lastShownMap, setLastShownMap] = useState({});
	const [allowTopScrollInsert, setAllowTopScrollInsert] = useState(true);
	const location = useLocation();
	const navigate = useNavigate();
	const refreshAds = useCallback(async () => {
		try {
			const list = await getActiveAds();
			if (typeof window !== "undefined" && (window.scrollY || window.pageYOffset || 0) > 40) setAllowTopScrollInsert(false);
			else setAllowTopScrollInsert(true);
			setAds(list);
		} catch {
			setAds([]);
		}
	}, []);
	useEffect(() => {
		refreshAds();
	}, [refreshAds]);
	useEffect(() => {
		if (allowTopScrollInsert) return;
		const handleTopReturn = () => {
			if ((window.scrollY || window.pageYOffset || 0) <= 24) setAllowTopScrollInsert(true);
		};
		window.addEventListener("scroll", handleTopReturn, { passive: true });
		return () => window.removeEventListener("scroll", handleTopReturn);
	}, [allowTopScrollInsert]);
	useEffect(() => {
		setAllowTopScrollInsert(true);
	}, [location.pathname]);
	const dismissTopScrollAd = useCallback((adId) => {
		setDismissedScrollIds((prev) => {
			if (prev.includes(adId)) return prev;
			const next = [...prev, adId];
			saveDismissedScrollIds(next);
			return next;
		});
	}, []);
	const activeTopScrollAd = useMemo(() => {
		if (!allowTopScrollInsert) return null;
		return selectScrollDisplayAd(ads, location.pathname, dismissedScrollIds);
	}, [
		ads,
		location.pathname,
		dismissedScrollIds,
		allowTopScrollInsert
	]);
	useEffect(() => {
		const popupAds = ads.filter((a) => a.deliveryMode === "popup_before_nav" && isAdWithinSchedule(a)).sort((a, b) => a.priority - b.priority);
		if (popupAds.length === 0) return;
		const handleDocumentClick = (e) => {
			if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
			const anchor = e.target?.closest("a");
			if (!anchor) return;
			if (anchor.target === "_blank" || anchor.hasAttribute("download")) return;
			const rawHref = anchor.getAttribute("href");
			if (!rawHref || rawHref.startsWith("#") || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;
			let destUrl;
			try {
				destUrl = new URL(anchor.href, window.location.origin);
			} catch {
				return;
			}
			if (destUrl.origin !== window.location.origin) return;
			const destPath = `${destUrl.pathname}${destUrl.search}${destUrl.hash}`;
			if (destPath === `${location.pathname}${location.search}${location.hash}`) return;
			if (destUrl.pathname.startsWith("/admin") || destUrl.pathname.startsWith("/onboarding") || destUrl.pathname === "/login" || destUrl.pathname === "/daftar") return;
			const destKey = resolvePageKey(destUrl.pathname);
			const currKey = resolvePageKey(location.pathname);
			const now = Date.now();
			const matching = popupAds.find((ad) => {
				if (!isAdWithinSchedule(ad, new Date(now))) return false;
				const lastShown = lastShownMap[ad.id] || 0;
				if (now - lastShown < 9e4) return false;
				return ad.placementPages.includes("all") || ad.placementPages.includes(destKey) || ad.placementPages.includes(currKey);
			});
			if (!matching) return;
			e.preventDefault();
			setLastShownMap((prev) => ({
				...prev,
				[matching.id]: now
			}));
			setPendingPath(destPath);
			setPopupAd(matching);
		};
		document.addEventListener("click", handleDocumentClick, true);
		return () => document.removeEventListener("click", handleDocumentClick, true);
	}, [
		ads,
		location.pathname,
		location.search,
		location.hash,
		lastShownMap
	]);
	const completeNavigation = () => {
		const dest = pendingPath;
		setPopupAd(null);
		setPendingPath(null);
		if (dest) navigate(dest);
	};
	return /* @__PURE__ */ jsxs(AdContext.Provider, {
		value: {
			ads,
			activeTopScrollAd,
			dismissTopScrollAd,
			refreshAds
		},
		children: [children, popupAd && /* @__PURE__ */ jsx("div", {
			className: "fixed inset-0 z-50 bg-[#0B1220]/75 backdrop-blur-xs flex items-center justify-center p-4",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Informasi Sponsor",
			children: /* @__PURE__ */ jsxs("div", {
				className: "w-full max-w-xl rounded-2xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-2xl",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-2 pb-2 border-b border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-[11px] font-semibold uppercase tracking-wider text-[#687386] dark:text-slate-400",
							children: "Iklan Sponsor · CariKerjaan.web.id"
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: completeNavigation,
							className: "w-8 h-8 rounded-lg border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
							"aria-label": "Tutup iklan dan lanjutkan",
							children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
						})]
					}),
					/* @__PURE__ */ jsx(AdContentRenderer, { ad: popupAd }),
					/* @__PURE__ */ jsx("div", {
						className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-end gap-3",
						children: /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: completeNavigation,
							className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors",
							children: [/* @__PURE__ */ jsx("span", { children: "Lanjutkan ke Halaman" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
						})
					})
				]
			})
		})]
	});
}
function TopScrollDisplayAd() {
	const ctx = useContext(AdContext);
	if (!ctx?.activeTopScrollAd) return null;
	return /* @__PURE__ */ jsx(ScrollDisplayTopSurface, {
		ad: ctx.activeTopScrollAd,
		onDismiss: () => ctx.dismissTopScrollAd(ctx.activeTopScrollAd.id)
	});
}
function HeaderAdIdentityBar() {
	if (!useContext(AdContext)?.activeTopScrollAd) return null;
	return /* @__PURE__ */ jsx(AdIdentityStrip, {});
}
function InArticleScrollAd({ pageKey }) {
	const ctx = useContext(AdContext);
	const bgRef = useRef(null);
	const ad = useMemo(() => {
		if (!ctx) return null;
		return selectInArticleScrollAd(ctx.ads, pageKey);
	}, [ctx, pageKey]);
	const bgHex = ad?.backgroundColor ? sanitizeAdBackgroundColor(ad.backgroundColor) : "#F8FAFC";
	useEffect(() => {
		if (bgRef.current) bgRef.current.style.backgroundColor = bgHex;
	}, [bgHex]);
	if (!ad) return null;
	const hasTarget = isSafeHttpUrl(ad.targetUrl);
	const darkBg = isDarkHexColor(bgHex);
	return /* @__PURE__ */ jsxs("aside", {
		"aria-label": ad.headline || ad.title || "Iklan Konten Artikel",
		className: "my-8 rounded-xl border border-[#E5EAF1] dark:border-slate-700 overflow-hidden bg-white",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "bg-[#FFFFFF] border-b border-[#E5EAF1] px-4 py-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2",
			children: [/* @__PURE__ */ jsx("p", {
				className: "text-[11px] sm:text-xs font-medium text-[#526077] text-center sm:text-left",
				children: SCROLL_DISPLAY_LABEL
			}), /* @__PURE__ */ jsx("div", {
				className: "flex justify-center sm:justify-end bg-[#FFFFFF]",
				children: /* @__PURE__ */ jsx(ScrollDisplayIdentityLogo, { compact: true })
			})]
		}), /* @__PURE__ */ jsx("div", {
			ref: bgRef,
			className: "p-4 sm:p-5 bg-[#F8FAFC]",
			children: ad.adType === "poster" && ad.imageUrl ? hasTarget ? /* @__PURE__ */ jsxs("a", {
				href: ad.targetUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "block group",
				children: [/* @__PURE__ */ jsx("img", {
					src: ad.imageUrl,
					alt: ad.headline || ad.title,
					className: "w-full h-auto max-h-[380px] object-contain mx-auto rounded-lg",
					referrerPolicy: "no-referrer"
				}), (ad.headline?.trim() || ad.ctaLabel?.trim()) && /* @__PURE__ */ jsxs("div", {
					className: "mt-3 text-center space-y-1",
					children: [ad.headline?.trim() && /* @__PURE__ */ jsx("p", {
						className: `text-sm font-bold ${darkBg ? "text-white" : "text-[#082B65]"}`,
						children: ad.headline
					}), ad.ctaLabel?.trim() && /* @__PURE__ */ jsxs("span", {
						className: "inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A00]",
						children: [/* @__PURE__ */ jsx("span", { children: ad.ctaLabel }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
					})]
				})]
			}) : /* @__PURE__ */ jsx("img", {
				src: ad.imageUrl,
				alt: ad.headline || ad.title,
				className: "w-full h-auto max-h-[380px] object-contain mx-auto rounded-lg",
				referrerPolicy: "no-referrer"
			}) : /* @__PURE__ */ jsx(AdContentRenderer, { ad })
		})]
	});
}
function InlineAdSlot({ placement, pageKey }) {
	const ctx = useContext(AdContext);
	const location = useLocation();
	const activeKey = pageKey || resolvePageKey(location.pathname);
	const matchingAds = useMemo(() => {
		if (!ctx) return [];
		return ctx.ads.filter((ad) => ad.deliveryMode === placement && isAdWithinSchedule(ad) && (ad.placementPages.includes("all") || ad.placementPages.includes(activeKey))).sort((a, b) => a.priority - b.priority);
	}, [
		ctx,
		placement,
		activeKey
	]);
	if (matchingAds.length === 0) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4",
		children: matchingAds.map((ad) => /* @__PURE__ */ jsxs("aside", {
			"aria-label": ad.title,
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs",
			children: [/* @__PURE__ */ jsx("div", {
				className: "flex items-center justify-between mb-2",
				children: /* @__PURE__ */ jsx("span", {
					className: "text-[10px] font-semibold uppercase tracking-wider text-[#687386] dark:text-slate-400",
					children: "Sponsored"
				})
			}), /* @__PURE__ */ jsx(AdContentRenderer, { ad })]
		}, ad.id))
	});
}
// src/components/priority/PriorityContext.tsx
var PRIORITY_POPUP_DISMISSED_KEY = "ckwi_priority_popup_dismissed_v1";
var DEFAULT_ELIGIBILITY = {
	eligible: false,
	code: "UNAUTHENTICATED",
	reason: "Silakan login dengan akun Pencari Kerja terlebih dahulu.",
	missingFields: []
};
var PriorityContext = createContext(null);
function isPopupSuppressedRoute(pathname) {
	return pathname.startsWith("/admin") || pathname === "/login" || pathname === "/daftar" || pathname.startsWith("/onboarding");
}
function PriorityProvider({ children }) {
	const location = useLocation();
	const { firebaseUser, userAccount, jobSeekerProfile, loading: authLoading, getIdToken } = useAuth();
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [subscription, setSubscription] = useState(null);
	const [activeInvoice, setActiveInvoice] = useState(null);
	const [backendEligibility, setBackendEligibility] = useState(null);
	const [gatewayConfigured, setGatewayConfigured] = useState(true);
	const [statusLoading, setStatusLoading] = useState(false);
	const [statusChecked, setStatusChecked] = useState(false);
	const [statusError, setStatusError] = useState(null);
	const autoOpenedOnceRef = useRef(false);
	const refreshPriorityStatus = useCallback(async () => {
		if (!firebaseUser) {
			setSubscription(null);
			setActiveInvoice(null);
			setBackendEligibility(DEFAULT_ELIGIBILITY);
			setStatusChecked(true);
			setStatusError(null);
			return null;
		}
		setStatusLoading(true);
		setStatusError(null);
		try {
			const token = await getIdToken();
			const resp = await fetch("/api/priority/status", { headers: { Authorization: `Bearer ${token}` } });
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) throw new Error(data.error || "Gagal memeriksa status CariKerjaan PRIORITY.");
			setSubscription(data.subscription || null);
			setActiveInvoice(data.activeInvoice || null);
			if (data.eligibility) setBackendEligibility(data.eligibility);
			if (typeof data.gatewayConfigured === "boolean") setGatewayConfigured(data.gatewayConfigured);
			setStatusChecked(true);
			return data;
		} catch (err) {
			setStatusError(err instanceof Error ? err.message : "Gagal memeriksa status PRIORITY.");
			setStatusChecked(true);
			return null;
		} finally {
			setStatusLoading(false);
		}
	}, [firebaseUser, getIdToken]);
	useEffect(() => {
		if (authLoading) return;
		if (!firebaseUser) {
			setSubscription(null);
			setActiveInvoice(null);
			setBackendEligibility(DEFAULT_ELIGIBILITY);
			setStatusChecked(true);
			return;
		}
		refreshPriorityStatus();
	}, [
		authLoading,
		firebaseUser,
		userAccount?.profileCompleted,
		jobSeekerProfile?.updatedAt,
		refreshPriorityStatus
	]);
	const isActivePremium = isPrioritySubscriptionActive(subscription);
	useEffect(() => {
		if (typeof window === "undefined") return;
		if (authLoading || !statusChecked || statusLoading) return;
		if (autoOpenedOnceRef.current) return;
		if (isPopupSuppressedRoute(location.pathname)) return;
		if (isActivePremium) return;
		let dismissed = false;
		try {
			dismissed = window.localStorage.getItem(PRIORITY_POPUP_DISMISSED_KEY) === "1";
		} catch {
			dismissed = false;
		}
		if (dismissed) return;
		autoOpenedOnceRef.current = true;
		setIsModalOpen(true);
	}, [
		authLoading,
		statusChecked,
		statusLoading,
		isActivePremium,
		location.pathname
	]);
	const openModal = useCallback(() => {
		setIsModalOpen(true);
		if (firebaseUser) refreshPriorityStatus();
	}, [firebaseUser, refreshPriorityStatus]);
	const closeModal = useCallback(() => {
		setIsModalOpen(false);
		if (typeof window !== "undefined") try {
			window.localStorage.setItem(PRIORITY_POPUP_DISMISSED_KEY, "1");
		} catch {}
	}, []);
	const applyActivationResult = useCallback((nextSub, nextInvoice) => {
		if (nextSub) setSubscription(nextSub);
		if (nextInvoice !== void 0) setActiveInvoice(nextInvoice && nextInvoice.status === "WP" ? nextInvoice : null);
	}, []);
	const setActiveInvoiceDirect = useCallback((invoice) => {
		setActiveInvoice(invoice && invoice.status === "WP" ? invoice : null);
	}, []);
	const localFallbackEligibility = !firebaseUser ? DEFAULT_ELIGIBILITY : validateJobSeekerPriorityEligibility(userAccount, jobSeekerProfile);
	const eligibility = firebaseUser ? backendEligibility && backendEligibility.code !== "UNAUTHENTICATED" ? backendEligibility : localFallbackEligibility : DEFAULT_ELIGIBILITY;
	return /* @__PURE__ */ jsx(PriorityContext.Provider, {
		value: {
			isModalOpen,
			openModal,
			closeModal,
			isActivePremium,
			subscription,
			activeInvoice,
			eligibility,
			statusLoading,
			gatewayConfigured,
			statusError,
			refreshPriorityStatus,
			applyActivationResult,
			setActiveInvoiceDirect
		},
		children
	});
}
function usePriority() {
	const ctx = useContext(PriorityContext);
	if (!ctx) throw new Error("usePriority harus digunakan di dalam PriorityProvider.");
	return ctx;
}
// src/components/priority/PriorityOfferModal.tsx
var POLL_INTERVAL_MS = 4e3;
var PROMO_DEADLINE_STORAGE_KEY = "ckwi_priority_promo_deadline_v1";
var PROMO_DURATION_MS = 432e5;
function getOrInitPromoDeadline() {
	const fallback = Date.now() + PROMO_DURATION_MS;
	if (typeof window === "undefined") return fallback;
	try {
		const raw = window.localStorage.getItem(PROMO_DEADLINE_STORAGE_KEY);
		const parsed = raw ? Number(raw) : 0;
		if (Number.isFinite(parsed) && parsed > Date.now() + 6e4) return parsed;
		window.localStorage.setItem(PROMO_DEADLINE_STORAGE_KEY, String(fallback));
	} catch {}
	return fallback;
}
function formatCountdownParts(remainingMs) {
	const totalSeconds = Math.max(0, Math.floor(remainingMs / 1e3));
	const hours = Math.floor(totalSeconds / 3600);
	const minutes = Math.floor(totalSeconds % 3600 / 60);
	const seconds = totalSeconds % 60;
	return {
		hours: String(hours).padStart(2, "0"),
		minutes: String(minutes).padStart(2, "0"),
		seconds: String(seconds).padStart(2, "0")
	};
}
function PriorityOfferModal() {
	const navigate = useNavigate();
	const { firebaseUser, userAccount, getIdToken } = useAuth();
	const { isModalOpen, closeModal, isActivePremium, subscription, activeInvoice, eligibility, statusLoading, refreshPriorityStatus, applyActivationResult, setActiveInvoiceDirect } = usePriority();
	const [checkoutInvoice, setCheckoutInvoice] = useState(null);
	const [creatingInvoice, setCreatingInvoice] = useState(false);
	const [checkingPayment, setCheckingPayment] = useState(false);
	const [cancellingInvoice, setCancellingInvoice] = useState(false);
	const [checkoutError, setCheckoutError] = useState(null);
	const [statusMessage, setStatusMessage] = useState(null);
	const [gateFeedbackVisible, setGateFeedbackVisible] = useState(false);
	const [justPaidSub, setJustPaidSub] = useState(null);
	const [promoDeadlineMs, setPromoDeadlineMs] = useState(() => getOrInitPromoDeadline());
	const [remainingMs, setRemainingMs] = useState(() => Math.max(0, promoDeadlineMs - Date.now()));
	const closeButtonRef = useRef(null);
	useEffect(() => {
		if (!isModalOpen) return;
		const target = getOrInitPromoDeadline();
		setPromoDeadlineMs(target);
		setRemainingMs(Math.max(0, target - Date.now()));
		const interval = window.setInterval(() => {
			setRemainingMs(Math.max(0, target - Date.now()));
		}, 1e3);
		return () => window.clearInterval(interval);
	}, [isModalOpen]);
	useEffect(() => {
		if (!isModalOpen) {
			setCheckoutError(null);
			setStatusMessage(null);
			setGateFeedbackVisible(false);
			setJustPaidSub(null);
			return;
		}
		if (activeInvoice && activeInvoice.status === "WP" && !isActivePremium) setCheckoutInvoice((prev) => prev && prev.invoiceId === activeInvoice.invoiceId ? prev : activeInvoice);
		else if (isActivePremium) setCheckoutInvoice(null);
	}, [
		isModalOpen,
		activeInvoice,
		isActivePremium
	]);
	useEffect(() => {
		if (!isModalOpen) return;
		const handleKeyDown = (e) => {
			if (e.key === "Escape") closeModal();
		};
		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, [isModalOpen, closeModal]);
	const checkInvoiceStatus = useCallback(async (invoiceId, silent = false) => {
		if (!firebaseUser || !invoiceId) return;
		if (!silent) setCheckingPayment(true);
		try {
			const token = await getIdToken();
			const resp = await fetch("/api/priority/invoice/check", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`
				},
				body: JSON.stringify({ invoiceId })
			});
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) {
				if (!silent) setCheckoutError(data.error || "Gagal memeriksa status pembayaran QRIS.");
				return;
			}
			if (data.invoice) setCheckoutInvoice(data.invoice);
			if (data.paid && data.status === "PAID" && data.subscription) {
				setCheckoutError(null);
				setStatusMessage(data.message || "Pembayaran terverifikasi! CariKerjaan PRIORITY aktif.");
				setJustPaidSub(data.subscription);
				applyActivationResult(data.subscription, null);
				refreshPriorityStatus();
				return;
			}
			if (data.sandboxRejected) {
				setCheckoutError(data.message || "Pembayaran simulasi Sandbox tidak dapat mengaktifkan CariKerjaan PRIORITY.");
				setActiveInvoiceDirect(null);
				return;
			}
			if (data.status === "EXP" || data.status === "CANCELLED") {
				setStatusMessage(data.message || null);
				setActiveInvoiceDirect(null);
				return;
			}
			if (!silent && data.message) setStatusMessage(data.message);
		} catch (err) {
			if (!silent) setCheckoutError(err instanceof Error ? err.message : "Gagal menghubungi server verifikasi pembayaran.");
		} finally {
			if (!silent) setCheckingPayment(false);
		}
	}, [
		firebaseUser,
		getIdToken,
		applyActivationResult,
		refreshPriorityStatus,
		setActiveInvoiceDirect
	]);
	useEffect(() => {
		if (!isModalOpen || !checkoutInvoice || checkoutInvoice.status !== "WP") return;
		const timer = window.setInterval(() => {
			checkInvoiceStatus(checkoutInvoice.invoiceId, true);
		}, POLL_INTERVAL_MS);
		return () => window.clearInterval(timer);
	}, [
		isModalOpen,
		checkoutInvoice,
		checkInvoiceStatus
	]);
	if (!isModalOpen) return null;
	const handlePrimaryActivate = async () => {
		setCheckoutError(null);
		setStatusMessage(null);
		if (!firebaseUser) {
			setGateFeedbackVisible(true);
			return;
		}
		if (!eligibility.eligible) {
			setGateFeedbackVisible(true);
			return;
		}
		if (activeInvoice && activeInvoice.status === "WP") {
			setCheckoutInvoice(activeInvoice);
			return;
		}
		setCreatingInvoice(true);
		try {
			const token = await getIdToken();
			const resp = await fetch("/api/priority/invoice/create", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`
				}
			});
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) {
				if (data.alreadyActive && data.subscription) {
					applyActivationResult(data.subscription, null);
					return;
				}
				if (resp.status === 403 && data.eligibilityCode) {
					await refreshPriorityStatus();
					setGateFeedbackVisible(true);
					return;
				}
				throw new Error(data.error || "Gagal membuat tagihan pembayaran QRIS.");
			}
			if (data.alreadyActive && data.subscription) {
				applyActivationResult(data.subscription, null);
				return;
			}
			if (data.invoice) {
				setCheckoutInvoice(data.invoice);
				setActiveInvoiceDirect(data.invoice);
			}
		} catch (err) {
			setCheckoutError(err instanceof Error ? err.message : "Gagal membuat tagihan QRIS Force Pay.");
		} finally {
			setCreatingInvoice(false);
		}
	};
	const handleCancelInvoice = async () => {
		if (!checkoutInvoice || !firebaseUser) return;
		setCancellingInvoice(true);
		setCheckoutError(null);
		try {
			const token = await getIdToken();
			const resp = await fetch("/api/priority/invoice/cancel", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`
				},
				body: JSON.stringify({ invoiceId: checkoutInvoice.invoiceId })
			});
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) throw new Error(data.error || "Gagal membatalkan tagihan pembayaran.");
			setCheckoutInvoice({
				...checkoutInvoice,
				status: "CANCELLED",
				forcepayStatus: "CANCELLED"
			});
			setActiveInvoiceDirect(null);
			setStatusMessage("Tagihan QRIS berhasil dibatalkan.");
		} catch (err) {
			setCheckoutError(err instanceof Error ? err.message : "Gagal membatalkan tagihan.");
		} finally {
			setCancellingInvoice(false);
		}
	};
	const goTo = (to) => {
		closeModal();
		navigate(to);
	};
	const displaySubscription = justPaidSub || (isActivePremium ? subscription : null);
	const countdown = formatCountdownParts(remainingMs);
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#082B65]/70 dark:bg-black/80",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "priority-modal-title",
		children: [/* @__PURE__ */ jsx("div", {
			className: "fixed inset-0",
			onClick: closeModal,
			"aria-hidden": "true"
		}), /* @__PURE__ */ jsxs("div", {
			className: "relative z-10 w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-xl bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 shadow-2xl",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "relative bg-[#082B65] text-white px-5 sm:px-7 pt-6 pb-5 rounded-t-xl border-b border-[#06204C]",
				children: [
					/* @__PURE__ */ jsx("button", {
						ref: closeButtonRef,
						type: "button",
						onClick: closeModal,
						"aria-label": "Tutup jendela CariKerjaan PRIORITY",
						className: "absolute top-4 right-4 w-9 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center transition-colors focus-visible:outline-2 focus-visible:outline-[#FF8A00]",
						children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" })
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs font-bold tracking-wide text-[#FF8A00]",
						children: displaySubscription ? "PREMIUM AKTIF · CariKerjaan PRIORITY" : "CariKerjaan PRIORITY"
					}),
					/* @__PURE__ */ jsx("h2", {
						id: "priority-modal-title",
						className: "mt-1.5 text-xl sm:text-2xl font-bold leading-snug tracking-tight pr-10",
						children: displaySubscription ? "Status Langganan CariKerjaan PRIORITY" : checkoutInvoice ? "Pembayaran QRIS CariKerjaan PRIORITY" : "Jangan Sampai Ketinggalan Loker Terbaru!"
					}),
					!displaySubscription && !checkoutInvoice && /* @__PURE__ */ jsx("p", {
						className: "mt-2 text-xs sm:text-sm text-blue-100 leading-relaxed",
						children: "Dapatkan informasi lowongan kerja terbaru langsung melalui WhatsApp kamu bersama CariKerjaan PRIORITY."
					})
				]
			}), /* @__PURE__ */ jsx("div", {
				className: "p-5 sm:p-7 space-y-5",
				children: displaySubscription ? /* @__PURE__ */ jsxs("div", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "rounded-lg border border-emerald-200 dark:border-emerald-800/70 bg-emerald-50 dark:bg-emerald-950/35 p-4 flex items-start gap-3",
							children: [/* @__PURE__ */ jsx(CheckCircle2, { className: "w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ jsx("p", {
									className: "text-sm font-bold text-[#182338] dark:text-white",
									children: "Langganan CariKerjaan PRIORITY Anda Aktif"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-300 leading-relaxed",
									children: "Setiap lowongan kerja terbaru yang dipublikasikan akan diinformasikan oleh admin CariKerjaan langsung melalui WhatsApp Anda selama masa berlangganan."
								})]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "divide-y divide-[#E5EAF1] dark:divide-slate-800 border-y border-[#E5EAF1] dark:border-slate-800 text-sm",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "py-2.5 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "Paket"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-bold text-[#082B65] dark:text-white",
										children: displaySubscription.packageName
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "py-2.5 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "Status"
									}), /* @__PURE__ */ jsxs("span", {
										className: "inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-300 text-xs",
										children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "w-3.5 h-3.5" }), "PREMIUM AKTIF"]
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "py-2.5 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "WhatsApp Penerima"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-semibold text-[#182338] dark:text-white tabular-nums",
										children: displaySubscription.whatsapp || "-"
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "py-2.5 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "Mulai Aktif"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] dark:text-slate-200",
										children: formatIndonesianDate(displaySubscription.startDate)
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "py-2.5 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "Berlaku Hingga"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-bold text-[#082B65] dark:text-white",
										children: formatIndonesianDate(displaySubscription.endDate)
									})]
								}),
								displaySubscription.invoiceId && /* @__PURE__ */ jsxs("div", {
									className: "py-2.5 flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "ID Invoice"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-mono text-xs text-[#182338] dark:text-slate-200",
										children: displaySubscription.invoiceId
									})]
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-end gap-2.5 pt-1",
							children: [/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => goTo("/dashboard/pencari-kerja"),
								className: "px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs sm:text-sm font-semibold hover:bg-[#06204C] transition-colors",
								children: "Buka Dashboard Pencari Kerja"
							}), /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: closeModal,
								className: "px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs sm:text-sm font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
								children: "Tutup"
							})]
						})
					]
				}) : checkoutInvoice ? /* @__PURE__ */ jsxs("div", {
					className: "space-y-4",
					children: [
						checkoutInvoice.sandbox && /* @__PURE__ */ jsxs("div", {
							className: "rounded-lg border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-700 p-3.5 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5",
							children: [/* @__PURE__ */ jsx(AlertCircle, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", {
								className: "space-y-1",
								children: [
									/* @__PURE__ */ jsx("p", {
										className: "font-bold",
										children: "Mode Sandbox Force Pay Aktif"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "leading-relaxed",
										children: "Gateway sedang berada di mode uji Sandbox. Simulasi pembayaran Sandbox tidak akan mengaktifkan langganan CariKerjaan PRIORITY asli."
									}),
									checkoutInvoice.sandboxPayUrl && /* @__PURE__ */ jsxs("a", {
										href: checkoutInvoice.sandboxPayUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "inline-flex items-center gap-1 font-semibold underline",
										children: ["Buka Halaman Uji Sandbox", /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 h-3" })]
									})
								]
							})]
						}),
						checkoutError && /* @__PURE__ */ jsxs("div", {
							className: "rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-xs text-[#B91C1C] dark:text-red-300 flex items-start gap-2",
							children: [/* @__PURE__ */ jsx(XCircle, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: checkoutError })]
						}),
						statusMessage && !checkoutError && /* @__PURE__ */ jsxs("div", {
							className: "rounded-lg border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 p-3 text-xs text-[#082B65] dark:text-blue-200 flex items-center gap-2",
							children: [/* @__PURE__ */ jsx(Clock, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: statusMessage })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "rounded-lg border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800/60 p-4 space-y-2 text-xs sm:text-sm",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-[#687386] dark:text-slate-400",
										children: "Status Tagihan"
									}), /* @__PURE__ */ jsx("span", {
										className: `font-bold text-xs ${checkoutInvoice.status === "WP" ? "text-amber-700 dark:text-amber-300" : checkoutInvoice.status === "PAID" ? "text-emerald-700 dark:text-emerald-300" : "text-[#B91C1C] dark:text-red-300"}`,
										children: checkoutInvoice.status === "WP" ? "Menunggu Pembayaran" : checkoutInvoice.status === "EXP" ? "Kedaluwarsa" : checkoutInvoice.status === "CANCELLED" ? "Dibatalkan" : checkoutInvoice.status === "SIMULATED_PAID" ? "Simulasi Sandbox" : checkoutInvoice.status
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-[#687386] dark:text-slate-400",
										children: "ID Invoice"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-mono font-semibold text-[#182338] dark:text-white",
										children: checkoutInvoice.invoiceId
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-[#687386] dark:text-slate-400",
										children: "Harga Paket (3 Bulan)"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] dark:text-slate-200 tabular-nums",
										children: formatRupiah(checkoutInvoice.baseAmount)
									})]
								}),
								checkoutInvoice.uniqueCode > 0 && /* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-[#687386] dark:text-slate-400",
										children: "Kode Unik"
									}), /* @__PURE__ */ jsxs("span", {
										className: "font-medium text-[#182338] dark:text-slate-200 tabular-nums",
										children: ["+", formatRupiah(checkoutInvoice.uniqueCode)]
									})]
								}),
								checkoutInvoice.fee > 0 && /* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-[#687386] dark:text-slate-400",
										children: "Biaya Layanan QRIS"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] dark:text-slate-200 tabular-nums",
										children: formatRupiah(checkoutInvoice.fee)
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between pt-2 border-t border-[#E5EAF1] dark:border-slate-700",
									children: [/* @__PURE__ */ jsx("span", {
										className: "font-bold text-[#182338] dark:text-white",
										children: "Total Pembayaran QRIS"
									}), /* @__PURE__ */ jsx("span", {
										className: "text-lg font-extrabold text-[#FF8A00] tabular-nums",
										children: formatRupiah(checkoutInvoice.totalAmount)
									})]
								})
							]
						}),
						checkoutInvoice.status === "WP" && checkoutInvoice.qrisImage ? /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col items-center gap-3 rounded-lg border border-[#E5EAF1] dark:border-slate-800 p-4 bg-[#F3F6FA]/60 dark:bg-slate-800/40",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-300",
									children: [/* @__PURE__ */ jsx(QrCode, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Scan QRIS melalui DANA, OVO, GoPay, ShopeePay, atau Mobile Banking" })]
								}),
								/* @__PURE__ */ jsx("div", {
									className: "bg-white p-3 rounded-lg border border-[#E5EAF1]",
									children: /* @__PURE__ */ jsx("img", {
										src: checkoutInvoice.qrisImage,
										alt: `QRIS Pembayaran ${checkoutInvoice.invoiceId}`,
										className: "w-52 h-52 sm:w-56 sm:h-56 object-contain"
									})
								}),
								checkoutInvoice.expiredAt && /* @__PURE__ */ jsxs("p", {
									className: "text-[11px] text-[#687386] dark:text-slate-400 text-center",
									children: [
										"Selesaikan sebelum:",
										" ",
										/* @__PURE__ */ jsx("span", {
											className: "font-semibold",
											children: formatIndonesianDate(checkoutInvoice.expiredAt)
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap items-center justify-center gap-2 w-full",
									children: [/* @__PURE__ */ jsxs("a", {
										href: checkoutInvoice.qrisImage,
										download: `QRIS-${checkoutInvoice.invoiceId}.png`,
										className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
										children: [/* @__PURE__ */ jsx(Download, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Simpan Gambar QRIS" })]
									}), /* @__PURE__ */ jsxs("button", {
										type: "button",
										disabled: checkingPayment,
										onClick: () => void checkInvoiceStatus(checkoutInvoice.invoiceId, false),
										className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] disabled:opacity-60",
										children: [/* @__PURE__ */ jsx(RefreshCw, { className: `w-3.5 h-3.5 ${checkingPayment ? "animate-spin" : ""}` }), /* @__PURE__ */ jsx("span", { children: checkingPayment ? "Memeriksa..." : "Cek Status Pembayaran" })]
									})]
								}),
								/* @__PURE__ */ jsx("button", {
									type: "button",
									disabled: cancellingInvoice,
									onClick: () => void handleCancelInvoice(),
									className: "text-xs font-semibold text-[#B91C1C] dark:text-red-400 hover:underline disabled:opacity-60",
									children: cancellingInvoice ? "Membatalkan..." : "Batalkan Tagihan Ini"
								})
							]
						}) : /* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center justify-end gap-2.5 pt-2",
							children: [/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => {
									setCheckoutInvoice(null);
									setCheckoutError(null);
									setStatusMessage(null);
								},
								className: "px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-xs sm:text-sm font-semibold hover:bg-[#E67C00]",
								children: "Buat Tagihan QRIS Baru"
							}), /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: closeModal,
								className: "px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs sm:text-sm font-semibold text-[#182338] dark:text-slate-200",
								children: "Tutup"
							})]
						})
					]
				}) : /* @__PURE__ */ jsxs("div", {
					className: "space-y-5",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "pb-5 border-b border-[#E5EAF1] dark:border-slate-800 space-y-4",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between gap-3 bg-[#F3F6FA] dark:bg-slate-800/80 px-3.5 py-2.5 rounded-lg",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-xs font-semibold text-[#182338] dark:text-slate-200",
									children: "Promo Berakhir Dalam"
								}), /* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-1 font-mono text-xs sm:text-sm font-bold tabular-nums text-[#082B65] dark:text-white",
									"aria-label": `Sisa waktu penawaran ${countdown.hours} jam ${countdown.minutes} menit ${countdown.seconds} detik`,
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700",
											children: countdown.hours
										}),
										/* @__PURE__ */ jsx("span", {
											"aria-hidden": "true",
											children: ":"
										}),
										/* @__PURE__ */ jsx("span", {
											className: "px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700",
											children: countdown.minutes
										}),
										/* @__PURE__ */ jsx("span", {
											"aria-hidden": "true",
											children: ":"
										}),
										/* @__PURE__ */ jsx("span", {
											className: "px-2 py-0.5 rounded bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-[#FF8A00]",
											children: countdown.seconds
										})
									]
								})]
							}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-2 text-xs sm:text-sm",
								children: [
									/* @__PURE__ */ jsx("span", {
										className: "text-[#687386] dark:text-slate-400 line-through tabular-nums",
										children: "Rp98.500"
									}),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										className: "text-[#687386] dark:text-slate-500",
										children: "·"
									}),
									/* @__PURE__ */ jsx("span", {
										className: "font-bold text-[#FF8A00]",
										children: "Hemat 87%"
									})
								]
							}), /* @__PURE__ */ jsxs("div", {
								className: "mt-1 flex items-baseline gap-2.5 flex-wrap",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-3xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white tracking-tight tabular-nums",
									children: "Rp12.700"
								}), /* @__PURE__ */ jsx("span", {
									className: "text-sm font-medium text-[#687386] dark:text-slate-300",
									children: "/ Masa aktif: 3 bulan"
								})]
							})] })]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-3",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-xs font-bold uppercase tracking-wider text-[#687386] dark:text-slate-400",
								children: "Keuntungan Paket PRIORITY"
							}), /* @__PURE__ */ jsxs("ol", {
								className: "divide-y divide-[#E5EAF1] dark:divide-slate-800 text-xs sm:text-sm text-[#182338] dark:text-slate-200",
								children: [
									/* @__PURE__ */ jsxs("li", {
										className: "py-2.5 flex items-baseline gap-3",
										children: [/* @__PURE__ */ jsx("span", {
											className: "font-mono text-xs font-bold text-[#FF8A00] tabular-nums shrink-0",
											children: "01."
										}), /* @__PURE__ */ jsx("span", { children: "Notifikasi lowongan terbaru melalui WhatsApp." })]
									}),
									/* @__PURE__ */ jsxs("li", {
										className: "py-2.5 flex items-baseline gap-3",
										children: [/* @__PURE__ */ jsx("span", {
											className: "font-mono text-xs font-bold text-[#FF8A00] tabular-nums shrink-0",
											children: "02."
										}), /* @__PURE__ */ jsx("span", { children: "Informasi langsung dari admin CariKerjaan." })]
									}),
									/* @__PURE__ */ jsxs("li", {
										className: "py-2.5 flex items-baseline gap-3",
										children: [/* @__PURE__ */ jsx("span", {
											className: "font-mono text-xs font-bold text-[#FF8A00] tabular-nums shrink-0",
											children: "03."
										}), /* @__PURE__ */ jsx("span", { children: "Mendapatkan informasi setiap kali ada lowongan baru yang dipublikasikan selama masa berlangganan." })]
									})
								]
							})]
						}),
						(gateFeedbackVisible || checkoutError) && /* @__PURE__ */ jsx("div", {
							className: "rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800/70 p-4 space-y-3",
							children: checkoutError ? /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2 text-xs text-[#B91C1C] dark:text-red-300",
								children: [/* @__PURE__ */ jsx(AlertCircle, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: checkoutError })]
							}) : !firebaseUser ? /* @__PURE__ */ jsxs("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-2 text-xs text-[#082B65] dark:text-blue-200",
									children: [/* @__PURE__ */ jsx(UserCheck, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("p", {
										className: "leading-relaxed",
										children: [
											"Untuk mengaktifkan ",
											/* @__PURE__ */ jsx("strong", { children: "CariKerjaan PRIORITY" }),
											", Anda wajib masuk terlebih dahulu dengan akun ",
											/* @__PURE__ */ jsx("strong", { children: "Pencari Kerja" }),
											" dan melengkapi profil Anda."
										]
									})]
								}), /* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap gap-2",
									children: [/* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => goTo("/login"),
										className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
										children: "Masuk Akun"
									}), /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => goTo("/daftar"),
										className: "px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]",
										children: "Daftar Pencari Kerja"
									})]
								})]
							}) : eligibility.code === "NOT_JOB_SEEKER" || eligibility.code === "ACCOUNT_BLOCKED" ? /* @__PURE__ */ jsxs("div", {
								className: "space-y-1.5 text-xs text-[#B91C1C] dark:text-red-300",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "font-bold flex items-center gap-1.5",
									children: [/* @__PURE__ */ jsx(AlertCircle, { className: "w-4 h-4 shrink-0" }), "Paket Khusus Pencari Kerja"]
								}), /* @__PURE__ */ jsx("p", {
									className: "leading-relaxed",
									children: eligibility.reason
								})]
							}) : eligibility.code === "PROFILE_INCOMPLETE" ? /* @__PURE__ */ jsxs("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "text-xs text-amber-900 dark:text-amber-200 space-y-1.5",
									children: [
										/* @__PURE__ */ jsxs("p", {
											className: "font-bold flex items-center gap-1.5",
											children: [/* @__PURE__ */ jsx(AlertCircle, { className: "w-4 h-4 shrink-0" }), "Profil Pencari Kerja Belum Lengkap"]
										}),
										/* @__PURE__ */ jsx("p", {
											className: "leading-relaxed",
											children: "Lengkapi seluruh kolom profil wajib agar kami bisa mengirimkan info loker terbaru ke WhatsApp Anda dengan tepat:"
										}),
										eligibility.missingFields.length > 0 && /* @__PURE__ */ jsx("ul", {
											className: "list-disc pl-5 space-y-0.5 font-medium",
											children: eligibility.missingFields.map((field) => /* @__PURE__ */ jsx("li", { children: field.label }, field.key))
										})
									]
								}), /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => goTo(userAccount?.profileCompleted ? "/dashboard/pencari-kerja?tab=edit_profil" : "/onboarding/pencari-kerja"),
									className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
									children: /* @__PURE__ */ jsx("span", { children: "Lengkapi Profil Pencari Kerja" })
								})]
							}) : null
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-2.5 pt-1",
							children: [/* @__PURE__ */ jsx("button", {
								type: "button",
								disabled: creatingInvoice || statusLoading,
								onClick: () => void handlePrimaryActivate(),
								className: "w-full inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-sm font-bold tracking-wide transition-colors disabled:opacity-60 cursor-pointer",
								children: creatingInvoice || statusLoading ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ jsx("span", { children: creatingInvoice ? "Menyiapkan Pembayaran QRIS..." : "Memeriksa Status..." })] }) : activeInvoice && activeInvoice.status === "WP" ? /* @__PURE__ */ jsx("span", { children: "LANJUTKAN PEMBAYARAN QRIS" }) : /* @__PURE__ */ jsx("span", { children: "AKTIFKAN PRIORITY SEKARANG" })
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] dark:text-slate-400 text-center",
								children: "Pembayaran aman via QRIS · Aktif otomatis setelah pembayaran terverifikasi"
							})]
						})
					]
				})
			})]
		})]
	});
}
// src/components/common/ErrorBoundary.tsx
var ErrorBoundary = class extends React.Component {
	constructor(props) {
		super(props);
		this.state = {
			hasError: false,
			message: ""
		};
	}
	static getDerivedStateFromError(error) {
		return {
			hasError: true,
			message: error.message || "Terjadi kesalahan saat memuat halaman."
		};
	}
	render() {
		if (this.state.hasError) {
			let friendlyMessage = "Terjadi kendala saat memproses permintaan. Silakan muat ulang halaman atau coba beberapa saat lagi.";
			try {
				const parsed = JSON.parse(this.state.message);
				if (parsed && typeof parsed.error === "string") {
					if (parsed.error.toLowerCase().includes("permission")) friendlyMessage = "Akses ditolak oleh aturan keamanan sistem. Pastikan Anda masuk dengan akun yang sesuai.";
					else friendlyMessage = parsed.error;
				}
			} catch {
				if (this.state.message) friendlyMessage = this.state.message;
			}
			return /* @__PURE__ */ jsx("div", {
				className: "min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-6",
				children: /* @__PURE__ */ jsxs("div", {
					className: "max-w-lg w-full border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-8 bg-white dark:bg-slate-900",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "w-12 h-12 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-sky-300 mb-5",
							children: /* @__PURE__ */ jsx(AlertTriangle, { className: "w-6 h-6" })
						}),
						/* @__PURE__ */ jsx("h1", {
							className: "text-xl font-bold text-[#182338] dark:text-slate-100 mb-2",
							children: "Terjadi Gangguan Sistem"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed mb-6",
							children: friendlyMessage
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => window.location.reload(),
							className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ jsx(RotateCcw, { className: "w-4 h-4" }), "Muat Ulang Halaman"]
						})
					]
				})
			});
		}
		return this.props.children;
	}
};
// src/components/common/Footer.tsx
function WhatsAppIcon({ className = "w-4 h-4" }) {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		fill: "currentColor",
		className,
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("path", { d: "M20.52 3.48A11.86 11.86 0 0 0 12.06 0C5.46 0 .1 5.36.1 11.96c0 2.1.55 4.15 1.6 5.96L0 24l6.26-1.64a11.92 11.92 0 0 0 5.8 1.48h.01c6.6 0 11.96-5.36 11.96-11.96 0-3.2-1.25-6.2-3.51-8.4ZM12.07 21.82h-.01a9.89 9.89 0 0 1-5.04-1.38l-.36-.22-3.71.97.99-3.62-.24-.37a9.88 9.88 0 0 1-1.52-5.24c0-5.46 4.44-9.9 9.9-9.9 2.64 0 5.13 1.03 7 2.9a9.84 9.84 0 0 1 2.9 7c0 5.46-4.44 9.9-9.91 9.9Zm5.43-7.42c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.08-.8.37-.27.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.11 3.22 5.11 4.52.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.76-.72 2.01-1.41.25-.7.25-1.29.17-1.42-.07-.12-.27-.2-.57-.35Z" })
	});
}
function InstagramIcon({ className = "w-4 h-4" }) {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 24 24",
		fill: "currentColor",
		className,
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("path", { d: "M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85 0 3.2-.01 3.58-.07 4.85-.15 3.23-1.66 4.77-4.92 4.92-1.27.06-1.64.07-4.85.07-3.2 0-3.58-.01-4.85-.07-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.64-.07-4.85 0-3.2.01-3.58.07-4.85.15-3.23 1.67-4.77 4.92-4.92 1.27-.06 1.65-.07 4.85-.07ZM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.7.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.62 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.2-4.35-2.63-6.78-6.98-6.98C15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 18.16 12 6.16 6.16 0 0 0 12 5.84ZM12 16a4 4 0 1 1 4-4 4 4 0 0 1-4 4Zm7.85-10.4a1.44 1.44 0 1 1-1.44-1.45 1.44 1.44 0 0 1 1.44 1.45Z" })
	});
}
function Footer() {
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	return /* @__PURE__ */ jsxs("footer", {
		className: "bg-[#F3F6FA] dark:bg-slate-950 border-t border-[#E5EAF1] dark:border-slate-800 text-[#182338] dark:text-slate-200 transition-colors",
		children: [/* @__PURE__ */ jsx("div", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ jsx(Link, {
								to: "/beranda",
								className: "inline-block",
								children: /* @__PURE__ */ jsx("img", {
									src: SITE_CONFIG.logoHorizontal,
									alt: "CariKerjaan.web.id",
									className: "h-9 w-auto object-contain",
									referrerPolicy: "no-referrer"
								})
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
								children: "Platform pencarian dan penerbitan lowongan pekerjaan profesional yang menghubungkan talenta dengan perusahaan di seluruh Indonesia."
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-2 text-xs text-[#687386] dark:text-slate-400",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }), /* @__PURE__ */ jsx("span", { children: SITE_CONFIG.location })]
								}), /* @__PURE__ */ jsxs("p", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ jsx(Mail, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }), /* @__PURE__ */ jsx("a", {
										href: `mailto:${SITE_CONFIG.email}`,
										className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
										children: SITE_CONFIG.email
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
						className: "text-sm font-bold text-[#082B65] dark:text-white mb-4",
						children: "Jelajahi"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "space-y-2.5 text-sm text-[#687386] dark:text-slate-400",
						children: [
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/beranda",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Beranda"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/lowongan",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Cari Lowongan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/kategori",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Kategori Pekerjaan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/perusahaan",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Daftar Perusahaan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/carikabar",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Berita CariKabar"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/artikel",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Artikel Karir"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/pengumuman",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Pengumuman Resmi"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/cariai",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "CariAI (Asisten Loker AI)"
							}) })
						]
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
						className: "text-sm font-bold text-[#082B65] dark:text-white mb-4",
						children: "Layanan & Informasi"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "space-y-2.5 text-sm text-[#687386] dark:text-slate-400",
						children: [
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/daftar",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Daftar Pencari Kerja"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/daftar",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Pasang Lowongan Perusahaan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/laporan",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Laporkan Penipuan Lowongan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/tentang-kami",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Tentang Kami"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/founder",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Profil Founder"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/kontak",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Hubungi Kami"
							}) })
						]
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsx("h3", {
							className: "text-sm font-bold text-[#082B65] dark:text-white mb-4",
							children: "Kebijakan & Komunitas"
						}),
						/* @__PURE__ */ jsxs("ul", {
							className: "space-y-2.5 text-sm text-[#687386] dark:text-slate-400 mb-5",
							children: [
								/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
									to: "/privacy-policy",
									className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
									children: "Kebijakan Privasi"
								}) }),
								/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
									to: "/terms-and-conditions",
									className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
									children: "Syarat & Ketentuan"
								}) }),
								/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
									to: "/disclaimer",
									className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
									children: "Disclaimer"
								}) }),
								/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
									to: "/kebijakan-pelaporan",
									className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
									children: "Kebijakan Pelaporan"
								}) })
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-col gap-2.5",
							children: [
								/* @__PURE__ */ jsxs("a", {
									href: SITE_CONFIG.whatsappGroupUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#16A34A] text-white text-xs font-semibold hover:bg-[#15803D] transition-colors whitespace-nowrap",
									children: [/* @__PURE__ */ jsx(WhatsAppIcon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Grup WhatsApp Loker" })]
								}),
								/* @__PURE__ */ jsxs("a", {
									href: SITE_CONFIG.instagramUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#182338] dark:text-slate-100 text-xs font-semibold hover:border-[#E1306C] hover:text-[#E1306C] dark:hover:border-[#F472B6] dark:hover:text-[#F472B6] transition-colors whitespace-nowrap",
									children: [/* @__PURE__ */ jsx(InstagramIcon, { className: "w-4 h-4 shrink-0 text-[#E1306C]" }), /* @__PURE__ */ jsx("span", { children: "Instagram @carikerjaan.web.id" })]
								}),
								/* @__PURE__ */ jsxs("a", {
									href: buildContactAdminWhatsappUrl(),
									target: "_blank",
									rel: "noopener noreferrer",
									className: "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap",
									children: [/* @__PURE__ */ jsx(WhatsAppIcon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Hubungi WhatsApp Admin" })]
								})
							]
						})
					] })
				]
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "bg-[#082B65] dark:bg-slate-900 border-t border-[#06204C] dark:border-slate-800 text-white",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-4 pb-5 border-b border-white/15",
					children: [
						/* @__PURE__ */ jsx("span", {
							className: "text-xs sm:text-sm font-semibold tracking-wide text-blue-100 whitespace-nowrap",
							children: "Network :"
						}),
						/* @__PURE__ */ jsx(Link, {
							to: "/carishop",
							"aria-label": "Kunjungi Network CariShop",
							className: "inline-flex items-center hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-white rounded",
							children: /* @__PURE__ */ jsx("img", {
								src: "/assets/aistudio/20261211_234749_87a942fb.png",
								alt: "CariShop",
								className: "h-9 sm:h-11 w-auto object-contain brightness-0 invert"
							})
						}),
						/* @__PURE__ */ jsx(Link, {
							to: "/cariai",
							"aria-label": "Kunjungi Network CariAI",
							className: "inline-flex items-center hover:opacity-85 transition-opacity focus-visible:outline-2 focus-visible:outline-white rounded",
							children: /* @__PURE__ */ jsx("img", {
								src: "/assets/aistudio/20261213_013833_0aa78bde.png",
								alt: "CariAI",
								className: "h-9 sm:h-11 w-auto object-contain brightness-0 invert"
							})
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-blue-100/85",
					children: [/* @__PURE__ */ jsxs("p", { children: [
						"Hak Cipta ",
						year,
						" CariKerjaan.web.id. Dikembangkan oleh ",
						SITE_CONFIG.creator,
						" di ",
						SITE_CONFIG.location,
						"."
					] }), /* @__PURE__ */ jsx("p", { children: SITE_CONFIG.slogan })]
				})]
			})
		})]
	});
}
// src/components/common/GoogleLogo.tsx
function GoogleLogo({ className = "w-4 h-4" }) {
	return /* @__PURE__ */ jsxs("svg", {
		className,
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		xmlns: "http://www.w3.org/2000/svg",
		children: [
			/* @__PURE__ */ jsx("path", {
				fill: "#4285F4",
				d: "M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#34A853",
				d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#FBBC05",
				d: "M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
			}),
			/* @__PURE__ */ jsx("path", {
				fill: "#EA4335",
				d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
			})
		]
	});
}
// src/components/common/MobileNav.tsx
function MobileNav({ open, onClose, navItems, dashboardPath, isAuthenticated }) {
	const location = useLocation();
	const { isDark, toggleTheme } = useTheme();
	if (!open) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed inset-0 z-50 md:hidden",
		children: [/* @__PURE__ */ jsx("div", {
			className: "fixed inset-0 bg-[#182338]/40 dark:bg-black/60",
			onClick: onClose,
			"aria-hidden": "true"
		}), /* @__PURE__ */ jsxs("aside", {
			className: "fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-l border-[#E5EAF1] dark:border-slate-800 flex flex-col justify-between p-5 overflow-y-auto",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between pb-4 border-b border-[#E5EAF1] dark:border-slate-800",
				children: [/* @__PURE__ */ jsx("img", {
					src: SITE_CONFIG.logoHorizontal,
					alt: "CariKerjaan.web.id",
					className: "h-8 w-auto object-contain",
					referrerPolicy: "no-referrer"
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: toggleTheme,
						className: "w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-amber-300",
						"aria-label": "Ubah mode warna",
						children: isDark ? /* @__PURE__ */ jsx(Sun, { className: "w-4 h-4" }) : /* @__PURE__ */ jsx(Moon, { className: "w-4 h-4" })
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onClose,
						className: "w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Tutup menu navigasi",
						children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" })
					})]
				})]
			}), /* @__PURE__ */ jsxs("nav", {
				"aria-label": "Menu seluler",
				className: "mt-4 flex flex-col gap-1",
				children: [
					navItems.map((item) => {
						const isActive = location.pathname === item.to || item.to === "/beranda" && location.pathname === "/";
						return /* @__PURE__ */ jsx(Link, {
							to: item.to,
							onClick: onClose,
							className: `px-3 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-white font-semibold" : "text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
							children: item.label
						}, item.to);
					}),
					/* @__PURE__ */ jsx(Link, {
						to: "/kategori",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Kategori Pekerjaan"
					}),
					/* @__PURE__ */ jsx(Link, {
						to: "/pengumuman",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Pengumuman"
					}),
					/* @__PURE__ */ jsx(Link, {
						to: "/tentang-kami",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Tentang Kami"
					}),
					/* @__PURE__ */ jsx(Link, {
						to: "/kontak",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Kontak"
					})
				]
			})] }), /* @__PURE__ */ jsx("div", {
				className: "pt-4 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col gap-2",
				children: isAuthenticated ? /* @__PURE__ */ jsx(Link, {
					to: dashboardPath,
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold text-center",
					children: "Dashboard Saya"
				}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs(Link, {
					to: "/login",
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold inline-flex items-center justify-center gap-2",
					children: [/* @__PURE__ */ jsx("span", {
						className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ jsx(GoogleLogo, { className: "w-3.5 h-3.5" })
					}), /* @__PURE__ */ jsx("span", { children: "Masuk" })]
				}), /* @__PURE__ */ jsxs(Link, {
					to: "/daftar",
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold inline-flex items-center justify-center gap-2",
					children: [/* @__PURE__ */ jsx("span", {
						className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ jsx(GoogleLogo, { className: "w-3.5 h-3.5" })
					}), /* @__PURE__ */ jsx("span", { children: "Daftar Akun" })]
				})] })
			})]
		})]
	});
}
// src/components/common/Header.tsx
var NAV_ITEMS = [
	{
		label: "Beranda",
		to: "/beranda"
	},
	{
		label: "Lowongan",
		to: "/lowongan"
	},
	{
		label: "Perusahaan",
		to: "/perusahaan"
	},
	{
		label: "CariKabar",
		to: "/carikabar"
	},
	{
		label: "CariAI",
		to: "/cariai"
	},
	{
		label: "Artikel",
		to: "/artikel"
	},
	{
		label: "Laporkan",
		to: "/laporan"
	}
];
function Header() {
	const location = useLocation();
	const { firebaseUser, userAccount, isAdmin } = useAuth();
	const { isDark, toggleTheme } = useTheme();
	const { isActivePremium, openModal } = usePriority();
	const [mobileOpen, setMobileOpen] = useState(false);
	const dashboardPath = isAdmin ? "/admin" : userAccount?.role === "employer" ? userAccount.profileCompleted ? "/dashboard/penerbit" : "/onboarding/penerbit" : userAccount?.role === "job_seeker" ? userAccount.profileCompleted ? "/dashboard/pencari-kerja" : "/onboarding/pencari-kerja" : "/daftar";
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("header", {
		className: "sticky top-0 z-40 bg-white dark:bg-slate-950 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-6",
			children: [
				/* @__PURE__ */ jsx(Link, {
					to: "/beranda",
					className: "flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#082B65] rounded",
					"aria-label": "Beranda CariKerjaan.web.id",
					children: /* @__PURE__ */ jsx("img", {
						src: SITE_CONFIG.logoHorizontal,
						alt: "CariKerjaan.web.id",
						className: "h-11 sm:h-14 lg:h-16 w-auto object-contain",
						referrerPolicy: "no-referrer"
					})
				}),
				/* @__PURE__ */ jsx("nav", {
					"aria-label": "Navigasi utama",
					className: "hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium text-[#182338] dark:text-slate-200",
					children: NAV_ITEMS.map((item) => {
						const isActive = location.pathname === item.to || item.to === "/beranda" && location.pathname === "/" || item.to !== "/beranda" && location.pathname.startsWith(item.to);
						return /* @__PURE__ */ jsx(Link, {
							to: item.to,
							className: `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${isActive ? "border-[#FF8A00] text-[#082B65] dark:text-white font-semibold" : "border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white"}`,
							children: item.label
						}, item.to);
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 sm:gap-2.5 shrink-0",
					children: [
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: openModal,
							"aria-label": isActivePremium ? "Lihat status langganan PREMIUM AKTIF CariKerjaan PRIORITY" : "Buka penawaran langganan CariKerjaan PRIORITY",
							className: isActivePremium ? "inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg bg-[#082B65] border border-[#F59E0B] text-amber-300 text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 hover:bg-[#06204C] transition-colors cursor-pointer" : "inline-flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-lg bg-[#FFFBEB] dark:bg-amber-950/50 border border-[#F59E0B] text-[#92400E] dark:text-amber-300 text-[11px] sm:text-xs font-extrabold tracking-wide whitespace-nowrap shrink-0 hover:bg-[#FEF3C7] dark:hover:bg-amber-900/60 transition-colors cursor-pointer",
							children: [/* @__PURE__ */ jsx(Crown, {
								className: "w-3.5 h-3.5 shrink-0 text-[#F59E0B]",
								"aria-hidden": "true"
							}), /* @__PURE__ */ jsx("span", { children: isActivePremium ? "PREMIUM AKTIF" : "PRIORITY" })]
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: toggleTheme,
							className: "inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-amber-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors shrink-0",
							"aria-label": isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap",
							title: isDark ? "Mode Terang" : "Mode Gelap",
							children: isDark ? /* @__PURE__ */ jsx(Sun, { className: "w-4 h-4" }) : /* @__PURE__ */ jsx(Moon, { className: "w-4 h-4" })
						}),
						firebaseUser ? /* @__PURE__ */ jsxs(Link, {
							to: dashboardPath,
							className: "hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ jsx(UserCheck, { className: "w-4 h-4" }), "Dashboard Saya"]
						}) : /* @__PURE__ */ jsxs(Link, {
							to: "/login",
							className: "hidden md:inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ jsx("span", {
								className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ jsx(GoogleLogo, { className: "w-3.5 h-3.5" })
							}), /* @__PURE__ */ jsx("span", { children: "Masuk / Daftar" })]
						}),
						/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setMobileOpen(true),
							className: "md:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors shrink-0",
							"aria-label": "Buka menu navigasi",
							children: /* @__PURE__ */ jsx(Menu, { className: "w-5 h-5" })
						})
					]
				})
			]
		})
	}), /* @__PURE__ */ jsx(MobileNav, {
		open: mobileOpen,
		onClose: () => setMobileOpen(false),
		navItems: NAV_ITEMS,
		dashboardPath,
		isAuthenticated: Boolean(firebaseUser)
	})] });
}
// src/components/common/CategoryIcon.tsx
var CATEGORY_ICON_MAP = {
	FileText,
	Calculator,
	Landmark,
	GraduationCap,
	Stethoscope,
	Wrench,
	Code2,
	PenTool,
	Megaphone,
	TrendingUp,
	Headphones,
	Users,
	Briefcase,
	Scale,
	Building2,
	Factory,
	Package,
	Truck,
	HardHat,
	Hotel,
	Utensils,
	ShoppingBag,
	Car,
	Sprout,
	Fish,
	Zap,
	Newspaper,
	Video,
	Laptop,
	Shield,
	Sparkles,
	Home,
	Scissors,
	KeyRound,
	Radio,
	FlaskConical,
	CalendarCheck,
	Globe,
	ClipboardList,
	FolderTree,
	HeartHandshake: Stethoscope
};
var CATEGORY_ICON_OPTIONS = [
	{
		value: "Briefcase",
		label: "Tas Kerja / Umum"
	},
	{
		value: "FileText",
		label: "Dokumen / Administrasi"
	},
	{
		value: "Calculator",
		label: "Kalkulator / Akuntansi"
	},
	{
		value: "Landmark",
		label: "Perbankan / Keuangan"
	},
	{
		value: "GraduationCap",
		label: "Pendidikan"
	},
	{
		value: "Stethoscope",
		label: "Kesehatan / Medis"
	},
	{
		value: "Wrench",
		label: "Teknik / Engineering"
	},
	{
		value: "Code2",
		label: "IT / Software"
	},
	{
		value: "PenTool",
		label: "Desain / Kreatif"
	},
	{
		value: "Megaphone",
		label: "Marketing"
	},
	{
		value: "TrendingUp",
		label: "Sales / Penjualan"
	},
	{
		value: "Headphones",
		label: "Customer Service"
	},
	{
		value: "Users",
		label: "HRD / SDM"
	},
	{
		value: "Scale",
		label: "Hukum / Legal"
	},
	{
		value: "Building2",
		label: "Pemerintahan / BUMN"
	},
	{
		value: "Factory",
		label: "Manufaktur / Pabrik"
	},
	{
		value: "Package",
		label: "Logistik / Gudang"
	},
	{
		value: "Truck",
		label: "Transportasi / Ekspedisi"
	},
	{
		value: "HardHat",
		label: "Konstruksi"
	},
	{
		value: "Hotel",
		label: "Perhotelan / Pariwisata"
	},
	{
		value: "Utensils",
		label: "Restoran / Kuliner"
	},
	{
		value: "ShoppingBag",
		label: "Retail / Toko"
	},
	{
		value: "Car",
		label: "Otomotif / Mekanik"
	},
	{
		value: "Sprout",
		label: "Pertanian / Perkebunan"
	},
	{
		value: "Fish",
		label: "Perikanan / Kelautan"
	},
	{
		value: "Zap",
		label: "Pertambangan / Energi"
	},
	{
		value: "Newspaper",
		label: "Media / Jurnalistik"
	},
	{
		value: "Video",
		label: "Konten Kreator"
	},
	{
		value: "Laptop",
		label: "Freelance / Remote"
	},
	{
		value: "Shield",
		label: "Keamanan / Security"
	},
	{
		value: "Sparkles",
		label: "Kebersihan"
	},
	{
		value: "Home",
		label: "Asisten Rumah Tangga"
	},
	{
		value: "Scissors",
		label: "Kecantikan / Fashion"
	},
	{
		value: "KeyRound",
		label: "Properti / Real Estate"
	},
	{
		value: "Radio",
		label: "Telekomunikasi"
	},
	{
		value: "FlaskConical",
		label: "Penelitian / Sains"
	},
	{
		value: "CalendarCheck",
		label: "Event Organizer"
	},
	{
		value: "Globe",
		label: "Ekspor / Impor"
	},
	{
		value: "ClipboardList",
		label: "Layanan Umum"
	},
	{
		value: "FolderTree",
		label: "Kategori Lainnya"
	}
];
function CategoryIcon({ iconName, className = "w-4 h-4" }) {
	const Icon = iconName && CATEGORY_ICON_MAP[iconName] || Briefcase;
	return /* @__PURE__ */ jsx(Icon, {
		className,
		"aria-hidden": "true"
	});
}
// src/components/common/EmptyState.tsx
function EmptyState({ title, description, actionLabel, actionTo, onAction }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-10 text-center max-w-xl mx-auto",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-sky-300 flex items-center justify-center mx-auto mb-4",
				children: /* @__PURE__ */ jsx(Briefcase, { className: "w-6 h-6" })
			}),
			/* @__PURE__ */ jsx("h3", {
				className: "text-base font-bold text-[#182338] dark:text-slate-100 mb-1.5",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed mb-5",
				children: description
			}),
			actionLabel && actionTo && /* @__PURE__ */ jsx(Link, {
				to: actionTo,
				className: "inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors",
				children: actionLabel
			}),
			actionLabel && onAction && !actionTo && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onAction,
				className: "inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors",
				children: actionLabel
			})
		]
	});
}
// src/components/common/LoadingSkeleton.tsx
function RealLoadingBar({ active = true }) {
	if (!active) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "w-full h-0.5 bg-[#E5EAF1] dark:bg-slate-800 overflow-hidden",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsx("div", { className: "h-full w-1/3 bg-[#082B65] dark:bg-sky-400 animate-pulse" })
	});
}
function LoadingSkeleton({ rows = 3, variant = "cards" }) {
	if (variant === "detail") return /* @__PURE__ */ jsxs("div", {
		className: "animate-pulse space-y-5",
		children: [
			/* @__PURE__ */ jsx("div", { className: "h-8 bg-[#F3F6FA] dark:bg-slate-800 rounded w-2/3" }),
			/* @__PURE__ */ jsx("div", { className: "h-4 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/3" }),
			/* @__PURE__ */ jsx("div", { className: "h-48 bg-[#F3F6FA] dark:bg-slate-800 rounded-xl" }),
			/* @__PURE__ */ jsx("div", { className: "h-32 bg-[#F3F6FA] dark:bg-slate-800 rounded-xl" })
		]
	});
	if (variant === "table") return /* @__PURE__ */ jsxs("div", {
		className: "animate-pulse border border-[#E5EAF1] dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900",
		children: [/* @__PURE__ */ jsx("div", { className: "h-10 bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800" }), Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ jsxs("div", {
			className: "h-12 border-b border-[#E5EAF1] dark:border-slate-800 px-4 flex items-center gap-4",
			children: [
				/* @__PURE__ */ jsx("div", { className: "h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/4" }),
				/* @__PURE__ */ jsx("div", { className: "h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/3" }),
				/* @__PURE__ */ jsx("div", { className: "h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/5" })
			]
		}, i))]
	});
	return /* @__PURE__ */ jsx("div", {
		className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
		children: Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ jsxs("div", {
			className: "animate-pulse border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 bg-white dark:bg-slate-900 space-y-4",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ jsx("div", { className: "w-11 h-11 rounded-lg bg-[#F3F6FA] dark:bg-slate-800" }), /* @__PURE__ */ jsxs("div", {
						className: "space-y-2 flex-1",
						children: [/* @__PURE__ */ jsx("div", { className: "h-4 bg-[#F3F6FA] dark:bg-slate-800 rounded w-3/4" }), /* @__PURE__ */ jsx("div", { className: "h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/2" })]
					})]
				}),
				/* @__PURE__ */ jsx("div", { className: "h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-full" }),
				/* @__PURE__ */ jsx("div", { className: "h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-2/3" })
			]
		}, i))
	});
}
// src/components/common/SeoHead.tsx
var DEFAULT_CLIENT_KEYWORDS = "loker, info loker, kerja, cari kerja, kerjaan online, kerja online, loker 2026, loker 2027, loker terbaru, loker lulusan smk, loker lulusan sma, loker 18 tahun, loker fresh graduate, loker wfh, lowongan kerja indonesia, carikerjaan";
function upsertMeta(selector, attrName, key, content) {
	let el = document.head.querySelector(selector);
	if (!el) {
		el = document.createElement("meta");
		el.setAttribute(attrName, key);
		document.head.appendChild(el);
	}
	el.setAttribute("content", content);
}
function SeoHead({ title, description, keywords = DEFAULT_CLIENT_KEYWORDS, canonicalPath, ogType = "website", ogImage, image, noindex = false, structuredData }) {
	const resolvedOgImage = ogImage || image || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`;
	useEffect(() => {
		const fullTitle = title.includes(SITE_CONFIG.name) ? title : `${title} — ${SITE_CONFIG.name}`;
		document.title = fullTitle;
		const canonicalUrl = `${SITE_CONFIG.domain}${canonicalPath.startsWith("/") ? canonicalPath : `/${canonicalPath}`}`;
		let canonical = document.head.querySelector("link[rel=\"canonical\"]");
		if (!canonical) {
			canonical = document.createElement("link");
			canonical.setAttribute("rel", "canonical");
			document.head.appendChild(canonical);
		}
		canonical.setAttribute("href", canonicalUrl);
		upsertMeta("meta[name=\"description\"]", "name", "description", description);
		upsertMeta("meta[name=\"keywords\"]", "name", "keywords", keywords);
		upsertMeta("meta[name=\"robots\"]", "name", "robots", noindex ? "noindex, nofollow" : "index, follow");
		upsertMeta("meta[property=\"og:locale\"]", "property", "og:locale", "id_ID");
		upsertMeta("meta[property=\"og:title\"]", "property", "og:title", fullTitle);
		upsertMeta("meta[property=\"og:description\"]", "property", "og:description", description);
		upsertMeta("meta[property=\"og:type\"]", "property", "og:type", ogType);
		upsertMeta("meta[property=\"og:url\"]", "property", "og:url", canonicalUrl);
		upsertMeta("meta[property=\"og:image\"]", "property", "og:image", resolvedOgImage);
		upsertMeta("meta[property=\"og:image:secure_url\"]", "property", "og:image:secure_url", resolvedOgImage);
		upsertMeta("meta[property=\"og:image:alt\"]", "property", "og:image:alt", fullTitle);
		upsertMeta("meta[name=\"twitter:title\"]", "name", "twitter:title", fullTitle);
		upsertMeta("meta[name=\"twitter:description\"]", "name", "twitter:description", description);
		upsertMeta("meta[name=\"twitter:image\"]", "name", "twitter:image", resolvedOgImage);
		const existingSsrJsonLd = document.getElementById("ckwi-ssr-jsonld");
		if (existingSsrJsonLd) existingSsrJsonLd.remove();
		const existingJsonLd = document.getElementById("ckwi-dynamic-jsonld");
		if (existingJsonLd) existingJsonLd.remove();
		if (structuredData) {
			const script = document.createElement("script");
			script.id = "ckwi-dynamic-jsonld";
			script.type = "application/ld+json";
			script.textContent = JSON.stringify(structuredData);
			document.head.appendChild(script);
		}
	}, [
		title,
		description,
		keywords,
		canonicalPath,
		ogType,
		resolvedOgImage,
		noindex,
		structuredData
	]);
	return null;
}
// src/config/cloudinary.ts
var CLOUDINARY_CONFIG = {
	cloudName: "gxpm0ac4",
	uploadPreset: "carikerjaan",
	assetFolder: "cari/kerjaan",
	maxImageSizeBytes: 5242880,
	maxCvSizeBytes: 0xa00000,
	allowedImageTypes: [
		"image/jpeg",
		"image/png",
		"image/webp"
	],
	allowedCvTypes: [
		"application/pdf",
		"image/jpeg",
		"image/png"
	]
};
function optimizeCloudinaryUrl(url, options) {
	if (!url) return "";
	if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) return url;
	const transforms = ["f_auto", "q_auto"];
	if (options?.width) transforms.push(`w_${options.width}`);
	if (options?.height) transforms.push(`h_${options.height}`);
	if (options?.crop) transforms.push(`c_${options.crop}`);
	const transformSegment = transforms.join(",");
	return url.replace("/upload/", `/upload/${transformSegment}/`);
}
function validatePublicImageFile(file) {
	if (!CLOUDINARY_CONFIG.allowedImageTypes.includes(file.type)) return "Format gambar harus JPG, PNG, atau WebP.";
	if (file.size > CLOUDINARY_CONFIG.maxImageSizeBytes) return "Ukuran gambar maksimal 5 MB.";
	return null;
}
function validateCvFile(file) {
	if (!CLOUDINARY_CONFIG.allowedCvTypes.includes(file.type)) return "Format CV harus PDF, JPG, atau PNG.";
	if (file.size > CLOUDINARY_CONFIG.maxCvSizeBytes) return "Ukuran file CV maksimal 10 MB.";
	return null;
}
// src/components/jobs/CompanyCard.tsx
function CompanyCard({ company, activeJobCount }) {
	const logoSrc = optimizeCloudinaryUrl(company.logoUrl, {
		width: 128,
		height: 128,
		crop: "fit"
	});
	return /* @__PURE__ */ jsxs("article", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 hover:border-[#082B65]/40 dark:hover:border-blue-500/40 transition-colors flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-start gap-3.5",
			children: [logoSrc ? /* @__PURE__ */ jsx("img", {
				src: logoSrc,
				alt: `Logo ${company.companyName}`,
				className: "w-12 h-12 rounded-lg object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1 shrink-0",
				referrerPolicy: "no-referrer"
			}) : /* @__PURE__ */ jsx("div", {
				className: "w-12 h-12 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
				children: /* @__PURE__ */ jsx(Building2, { className: "w-5 h-5" })
			}), /* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsxs(Link, {
					to: `/perusahaan/${company.slug}`,
					className: "flex items-center gap-1.5 text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300 transition-colors",
					children: [/* @__PURE__ */ jsx("span", {
						className: "truncate",
						children: company.companyName
					}), company.verificationStatus === "verified" && /* @__PURE__ */ jsx(ShieldCheck, {
						className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0",
						"aria-label": "Perusahaan terverifikasi"
					})]
				}), /* @__PURE__ */ jsx("p", {
					className: "text-xs font-mono text-[#687386] dark:text-slate-400 mt-0.5 tabular-nums",
					children: company.companyId
				})]
			})]
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-3 text-sm text-[#687386] dark:text-slate-300 line-clamp-2 leading-relaxed",
			children: company.description
		})] }), /* @__PURE__ */ jsxs("div", {
			className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-[#687386] dark:text-slate-400",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "flex items-center gap-1 truncate",
				children: [/* @__PURE__ */ jsx(MapPin, { className: "w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0" }), /* @__PURE__ */ jsxs("span", {
					className: "truncate",
					children: [
						company.city,
						", ",
						company.province
					]
				})]
			}), typeof activeJobCount === "number" && /* @__PURE__ */ jsxs("span", {
				className: "font-semibold text-[#082B65] dark:text-blue-400 whitespace-nowrap tabular-nums",
				children: [activeJobCount, " lowongan aktif"]
			})]
		})]
	});
}
// src/hooks/useRealtimeNow.ts
var listeners = /* @__PURE__ */ new Set();
var currentNow = Date.now();
var sharedTimer = null;
var visibilityBound = false;
function broadcastTick() {
	currentNow = Date.now();
	listeners.forEach((cb) => cb());
}
function handleVisibilityChange() {
	if (typeof document !== "undefined" && document.visibilityState === "visible") broadcastTick();
}
function subscribe(cb) {
	listeners.add(cb);
	if (typeof window !== "undefined") {
		if (!sharedTimer) sharedTimer = setInterval(broadcastTick, 15e3);
		if (!visibilityBound && typeof document !== "undefined") {
			document.addEventListener("visibilitychange", handleVisibilityChange);
			visibilityBound = true;
		}
	}
	return () => {
		listeners.delete(cb);
		if (listeners.size === 0) {
			if (sharedTimer) {
				clearInterval(sharedTimer);
				sharedTimer = null;
			}
			if (visibilityBound && typeof document !== "undefined") {
				document.removeEventListener("visibilitychange", handleVisibilityChange);
				visibilityBound = false;
			}
		}
	};
}
function useRealtimeNow() {
	const [now, setNow] = useState(() => Date.now());
	useEffect(() => {
		setNow(Date.now());
		return subscribe(() => {
			setNow(currentNow);
		});
	}, []);
	return now;
}
// src/components/jobs/JobCard.tsx
function JobCard({ job, layout = "row" }) {
	const nowMs = useRealtimeNow();
	const logoSrc = optimizeCloudinaryUrl(job.companyLogoUrl, {
		width: 96,
		height: 96,
		crop: "fit"
	});
	const uploadIso = job.publishedAt || job.createdAt;
	const relativeUploadTime = job.status === "approved" ? formatRelativeUploadTime(job.publishedAt, job.createdAt, new Date(nowMs)) : "";
	const widthClass = layout === "row" ? "w-[248px] sm:w-[276px] lg:w-[292px] shrink-0 snap-start" : "w-full";
	return /* @__PURE__ */ jsxs(Link, {
		to: `/lowongan/${job.slug}`,
		"aria-label": `${job.title} di ${job.companyName}`,
		className: `group ${widthClass} border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-3.5 sm:p-4 hover:border-[#082B65]/50 dark:hover:border-blue-500/50 hover:shadow-sm active:scale-[0.99] transition-all flex flex-col justify-between gap-3 focus-visible:outline-2 focus-visible:outline-[#082B65]`,
		children: [/* @__PURE__ */ jsxs("div", { children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-2.5 sm:gap-3",
				children: [logoSrc ? /* @__PURE__ */ jsx("img", {
					src: logoSrc,
					alt: `Logo ${job.companyName}`,
					className: "w-10 h-10 rounded-lg object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1 shrink-0",
					referrerPolicy: "no-referrer"
				}) : /* @__PURE__ */ jsx("div", {
					className: "w-10 h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
					children: /* @__PURE__ */ jsx(Building2, { className: "w-4 h-4" })
				}), /* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-sm sm:text-[15px] font-bold text-[#182338] dark:text-white group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors line-clamp-2 leading-snug",
						children: job.title
					}), /* @__PURE__ */ jsxs("div", {
						className: "mt-0.5 flex items-center gap-1 text-xs text-[#687386] dark:text-slate-400",
						children: [/* @__PURE__ */ jsx("span", {
							className: "truncate font-medium text-[#182338] dark:text-slate-200",
							children: job.companyName
						}), job.companyVerified && /* @__PURE__ */ jsx(ShieldCheck, {
							className: "w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0",
							"aria-label": "Perusahaan terverifikasi"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 space-y-1 text-xs text-[#687386] dark:text-slate-400",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ jsx(MapPin, {
						className: "w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0",
						"aria-hidden": "true"
					}), /* @__PURE__ */ jsxs("span", {
						className: "truncate",
						children: [
							job.city,
							", ",
							job.province
						]
					})]
				}), /* @__PURE__ */ jsx("p", {
					className: "text-xs text-[#182338] dark:text-slate-200 font-semibold tabular-nums truncate",
					children: formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-2.5 flex items-center flex-wrap gap-x-1.5 gap-y-1 text-[11px] text-[#687386] dark:text-slate-400",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "font-medium text-[#082B65] dark:text-blue-300 bg-[#F3F6FA] dark:bg-slate-800 px-2 py-0.5 rounded-md",
						children: job.jobType
					}),
					/* @__PURE__ */ jsx("span", {
						className: "font-medium text-[#687386] dark:text-slate-300 bg-[#F3F6FA] dark:bg-slate-800 px-2 py-0.5 rounded-md",
						children: job.workSystem
					}),
					/* @__PURE__ */ jsxs("span", {
						className: "truncate",
						children: ["Min. ", job.minEducation]
					})
				]
			}),
			relativeUploadTime && /* @__PURE__ */ jsxs("p", {
				className: "mt-2 flex items-center gap-1 text-[11px] font-medium text-[#082B65] dark:text-blue-400 tabular-nums",
				title: uploadIso ? `Diunggah pada ${formatIndonesianDate(uploadIso)}` : void 0,
				children: [/* @__PURE__ */ jsx(Clock, {
					className: "w-3 h-3 shrink-0",
					"aria-hidden": "true"
				}), /* @__PURE__ */ jsxs("span", {
					suppressHydrationWarning: true,
					children: ["Diunggah ", relativeUploadTime]
				})]
			})
		] }), /* @__PURE__ */ jsxs("div", {
			className: "pt-2.5 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-2 text-[11px] text-[#687386] dark:text-slate-400",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "tabular-nums truncate",
				children: ["Batas: ", formatIndonesianDate(job.deadline)]
			}), /* @__PURE__ */ jsx(ChevronRight, {
				className: "w-4 h-4 text-[#687386] dark:text-slate-400 group-hover:text-[#FF8A00] group-hover:translate-x-0.5 transition-all shrink-0",
				"aria-hidden": "true"
			})]
		})]
	});
}
// src/components/jobs/HorizontalJobSection.tsx
function HorizontalJobSection({ title, subtitle, jobs, actionTo, actionLabel = "Lihat Semua" }) {
	const scrollRef = useRef(null);
	if (jobs.length === 0) return null;
	const handleScroll = (direction) => {
		const el = scrollRef.current;
		if (!el) return;
		const distance = Math.max(260, Math.round(el.clientWidth * .78));
		el.scrollBy({
			left: direction === "right" ? distance : -distance,
			behavior: "smooth"
		});
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [(title || actionTo) && /* @__PURE__ */ jsxs("div", {
			className: "flex items-end justify-between gap-3",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "min-w-0",
				children: [title && /* @__PURE__ */ jsx("h3", {
					className: "text-lg sm:text-xl font-bold text-[#082B65] dark:text-white leading-snug",
					children: title
				}), subtitle && /* @__PURE__ */ jsx("p", {
					className: "text-xs sm:text-sm text-[#687386] dark:text-slate-400 mt-0.5",
					children: subtitle
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2 shrink-0",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "hidden md:flex items-center gap-1.5",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => handleScroll("left"),
						"aria-label": "Geser ke kiri",
						className: "inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 transition-colors",
						children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-4 h-4" })
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => handleScroll("right"),
						"aria-label": "Geser ke kanan",
						className: "inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 transition-colors",
						children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })
					})]
				}), actionTo && /* @__PURE__ */ jsxs(Link, {
					to: actionTo,
					className: "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors whitespace-nowrap",
					children: [/* @__PURE__ */ jsx("span", { children: actionLabel }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-3.5 h-3.5" })]
				})]
			})]
		}), /* @__PURE__ */ jsx("div", {
			ref: scrollRef,
			className: "flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0",
			children: jobs.map((job) => /* @__PURE__ */ jsx(JobCard, {
				job,
				layout: "row"
			}, job.id))
		})]
	});
}
// src/components/jobs/SearchBar.tsx
function SearchBar({ initialQuery = "", initialProvince = "", onSearch }) {
	const [query, setQuery] = useState(initialQuery);
	const [province, setProvince] = useState(initialProvince);
	const handleSubmit = (e) => {
		e.preventDefault();
		onSearch({
			query: query.trim(),
			province
		});
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: handleSubmit,
		className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-2 sm:p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2 shadow-xs",
		role: "search",
		"aria-label": "Pencarian lowongan pekerjaan",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex-1 flex items-center gap-2.5 px-3 py-2",
				children: [
					/* @__PURE__ */ jsx(Search, {
						className: "w-5 h-5 text-[#687386] dark:text-slate-400 shrink-0",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ jsx("label", {
						htmlFor: "hero-search-query",
						className: "sr-only",
						children: "Kata kunci posisi atau perusahaan"
					}),
					/* @__PURE__ */ jsx("input", {
						id: "hero-search-query",
						type: "text",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Cari posisi, lowongan, atau perusahaan",
						className: "w-full text-sm text-[#182338] dark:text-white placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none bg-transparent"
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "hidden md:block w-px h-7 bg-[#E5EAF1] dark:bg-slate-700",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "md:w-56 flex items-center gap-2.5 px-3 py-2 border-t md:border-t-0 border-[#E5EAF1] dark:border-slate-700",
				children: [
					/* @__PURE__ */ jsx(MapPin, {
						className: "w-5 h-5 text-[#687386] dark:text-slate-400 shrink-0",
						"aria-hidden": "true"
					}),
					/* @__PURE__ */ jsx("label", {
						htmlFor: "hero-search-province",
						className: "sr-only",
						children: "Filter Provinsi"
					}),
					/* @__PURE__ */ jsxs("select", {
						id: "hero-search-province",
						value: province,
						onChange: (e) => setProvince(e.target.value),
						className: "w-full text-sm text-[#182338] dark:text-white focus:outline-none bg-transparent dark:bg-slate-900",
						children: [/* @__PURE__ */ jsx("option", {
							value: "",
							children: "Semua Provinsi"
						}), INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsx("option", {
							value: prov,
							children: prov
						}, prov))]
					})
				]
			}),
			/* @__PURE__ */ jsx("button", {
				type: "submit",
				className: "px-6 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap shrink-0",
				children: "Cari Lowongan"
			})
		]
	});
}
// src/pages/HomePage.tsx
var sectionActionBtnCls = "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs sm:text-sm font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors whitespace-nowrap shrink-0";
var FALLBACK_CATEGORIES$1 = DEFAULT_JOB_CATEGORIES.map((c, idx) => ({
	id: c.slug,
	name: c.name,
	slug: c.slug,
	iconName: c.iconName,
	subcategories: [...c.subcategories],
	isActive: true,
	order: idx + 1,
	createdAt: "",
	updatedAt: ""
}));
function HomePage() {
	const navigate = useNavigate();
	const ssrData = useSsrData();
	const hasSsrHome = Boolean(ssrData && Array.isArray(ssrData.jobs));
	const [loading, setLoading] = useState(!hasSsrHome);
	const [jobs, setJobs] = useState(() => ssrData?.jobs || []);
	const [companies, setCompanies] = useState(() => ssrData?.companies || []);
	const [categories, setCategories] = useState(() => ssrData?.categories && ssrData.categories.length > 0 ? ssrData.categories : FALLBACK_CATEGORIES$1);
	const [categoryCounts, setCategoryCounts] = useState(() => ssrData?.categoryCounts || {});
	const [categorySearch, setCategorySearch] = useState("");
	const [showAllCategories, setShowAllCategories] = useState(false);
	const [articles, setArticles] = useState(() => ssrData?.articles || []);
	const [newsList, setNewsList] = useState(() => ssrData?.newsList || []);
	const [announcements, setAnnouncements] = useState(() => ssrData?.announcements || []);
	const [settings, setSettings] = useState(() => ssrData?.siteSettings ?? null);
	useEffect(() => {
		let active = true;
		async function loadHomeData() {
			const results = await Promise.allSettled([
				getPublicJobs({ pageSize: 36 }),
				getPublicCompanies({
					verifiedOnly: true,
					pageLimit: 6
				}),
				getActiveCategories(),
				getPublishedArticles(3),
				getPublishedAnnouncements(3),
				getSiteSettings(),
				getPublishedNews(3),
				getCategoryJobCounts()
			]);
			if (!active) return;
			if (results[0].status === "fulfilled") setJobs(results[0].value.jobs);
			if (results[1].status === "fulfilled") setCompanies(results[1].value);
			if (results[2].status === "fulfilled" && results[2].value.length > 0) setCategories(results[2].value);
			if (results[3].status === "fulfilled") setArticles(results[3].value);
			if (results[4].status === "fulfilled") setAnnouncements(results[4].value);
			if (results[5].status === "fulfilled") setSettings(results[5].value);
			if (results[6].status === "fulfilled") setNewsList(results[6].value);
			if (results[7].status === "fulfilled") setCategoryCounts(results[7].value.counts);
			setLoading(false);
		}
		loadHomeData();
		return () => {
			active = false;
		};
	}, []);
	const filteredHomeCategories = useMemo(() => {
		const q = categorySearch.trim().toLowerCase();
		if (!q) return categories;
		return categories.filter((cat) => {
			if (cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q)) return true;
			return (cat.subcategories || []).some((sub) => sub.toLowerCase().includes(q));
		});
	}, [categories, categorySearch]);
	const visibleHomeCategories = categorySearch.trim() || showAllCategories ? filteredHomeCategories : filteredHomeCategories.slice(0, 15);
	const jobSections = useMemo(() => {
		if (jobs.length === 0) return [];
		const flexibleJobs = jobs.filter((j) => j.workSystem === "WFH" || j.workSystem === "Hybrid" || j.jobType === "Freelance" || j.jobType === "Part Time").slice(0, 8);
		const entryLevelJobs = jobs.filter((j) => /sma|smk|smp/i.test(j.minEducation)).slice(0, 8);
		const hasThematicRows = flexibleJobs.length > 0 || entryLevelJobs.length > 0;
		const primaryCount = jobs.length > 6 ? 6 : !hasThematicRows && jobs.length >= 4 ? Math.ceil(jobs.length / 2) : jobs.length;
		const sections = [{
			id: "latest",
			title: "Lowongan Terbaru",
			subtitle: "Lowongan aktif terbaru yang telah melalui proses moderasi.",
			items: jobs.slice(0, primaryCount),
			actionTo: "/lowongan",
			actionLabel: "Semua Lowongan"
		}];
		if (flexibleJobs.length > 0) sections.push({
			id: "flexible",
			title: "Kerja Online, WFH & Fleksibel",
			subtitle: "Peluang kerja remote, hybrid, part time, dan freelance.",
			items: flexibleJobs,
			actionTo: "/lowongan",
			actionLabel: "Lihat Semua"
		});
		if (entryLevelJobs.length > 0) sections.push({
			id: "entry-level",
			title: "Lulusan SMA/SMK & Umum",
			subtitle: "Lowongan kerja terbuka untuk lulusan SMA, SMK, maupun sederajat.",
			items: entryLevelJobs,
			actionTo: "/lowongan",
			actionLabel: "Lihat Semua"
		});
		const remainingJobs = jobs.slice(primaryCount, primaryCount + 10);
		if (remainingJobs.length > 0) sections.push({
			id: "more-jobs",
			title: "Peluang Karir Lainnya",
			subtitle: "Pilihan lowongan kerja aktif lainnya dari berbagai bidang dan kota.",
			items: remainingJobs,
			actionTo: "/lowongan",
			actionLabel: "Buka Semua Loker"
		});
		return sections;
	}, [jobs]);
	const organizationLd = {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: SITE_CONFIG.name,
		url: SITE_CONFIG.domain,
		logo: `${SITE_CONFIG.domain}/favicon-192x192.png`,
		email: SITE_CONFIG.email,
		address: {
			"@type": "PostalAddress",
			addressLocality: "Indramayu",
			addressRegion: "Jawa Barat",
			addressCountry: "ID"
		}
	};
	const webSiteLd = {
		"@context": "https://schema.org",
		"@type": "WebSite",
		name: SITE_CONFIG.name,
		url: SITE_CONFIG.domain,
		inLanguage: "id-ID",
		potentialAction: {
			"@type": "SearchAction",
			target: `${SITE_CONFIG.domain}/lowongan?q={search_term_string}`,
			"query-input": "required name=search_term_string"
		}
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "CariKerjaan.web.id — Info Loker Terbaru & Lowongan Kerja Indonesia",
			description: "Cari loker terbaru 2026–2027 di seluruh Indonesia: kerjaan online WFH, loker lulusan SMA/SMK, fresh graduate, dan profesional. Lamar langsung tanpa perantara.",
			canonicalPath: "/beranda",
			structuredData: [organizationLd, webSiteLd]
		}),
		settings?.announcementBanner && /* @__PURE__ */ jsx("div", {
			className: "bg-[#082B65] text-white text-xs sm:text-sm py-2.5 px-4 text-center",
			children: /* @__PURE__ */ jsx("p", {
				className: "max-w-7xl mx-auto font-medium",
				children: settings.announcementBanner
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 text-center",
				children: [
					/* @__PURE__ */ jsxs("h1", {
						className: "font-hero text-[2.125rem] sm:text-5xl lg:text-[3.375rem] font-extrabold text-[#082B65] dark:text-white tracking-[-0.025em] leading-[1.12] max-w-3xl mx-auto",
						children: [
							"Temukan Peluang Kerja, Bangun",
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "bg-gradient-to-r from-[#FF8A00] via-[#FF6B00] to-[#F59E0B] bg-clip-text text-transparent",
								children: "Masa Depan."
							})
						]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "mt-4 sm:mt-5 font-display text-base sm:text-[1.125rem] font-medium text-[#526077] dark:text-slate-300 leading-relaxed max-w-2xl mx-auto",
						children: "Jelajahi berbagai peluang pekerjaan dari perusahaan dan penerbit lowongan di seluruh Indonesia melalui CariKerjaan.web.id secara transparan dan langsung terhubung ke tim rekrutmen."
					}),
					/* @__PURE__ */ jsx("div", {
						className: "mt-8 max-w-3xl mx-auto text-left",
						children: /* @__PURE__ */ jsx(SearchBar, { onSearch: ({ query, province }) => {
							const params = new URLSearchParams();
							if (query) params.set("q", query);
							if (province) params.set("provinsi", province);
							navigate(`/lowongan${params.toString() ? `?${params.toString()}` : ""}`);
						} })
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "home"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsx("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 space-y-10",
				children: loading ? /* @__PURE__ */ jsxs("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-end justify-between gap-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "text-2xl font-bold text-[#082B65] dark:text-white",
							children: "Lowongan Terbaru"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
							children: "Daftar lowongan aktif yang telah melalui proses moderasi."
						})] }), /* @__PURE__ */ jsxs(Link, {
							to: "/lowongan",
							className: sectionActionBtnCls,
							children: [/* @__PURE__ */ jsx("span", { children: "Semua Lowongan" }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
						})]
					}), /* @__PURE__ */ jsx(LoadingSkeleton, {
						rows: 3,
						variant: "cards",
						label: "Memuat lowongan kerja terbaru..."
					})]
				}) : jobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					title: "Belum Ada Lowongan Tersedia",
					description: "Saat ini belum ada lowongan aktif yang diterbitkan. Perusahaan dapat mendaftar dan mempublikasikan lowongan baru melalui portal penerbit.",
					actionLabel: "Pasang Lowongan Perusahaan",
					actionTo: "/daftar"
				}) : jobSections.map((section) => /* @__PURE__ */ jsx(HorizontalJobSection, {
					title: section.title,
					subtitle: section.subtitle,
					jobs: section.items,
					actionTo: section.actionTo,
					actionLabel: section.actionLabel
				}, section.id))
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "text-2xl font-bold text-[#082B65] dark:text-white",
							children: "Kategori Pekerjaan"
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
							children: [
								"Pilih atau cari dari ",
								categories.length,
								" bidang karir yang sesuai dengan keahlian Anda."
							]
						})] }), /* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-3 flex-wrap",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "relative w-full sm:w-72",
								children: [
									/* @__PURE__ */ jsx(Search, {
										className: "w-4 h-4 text-[#687386] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
										"aria-hidden": "true"
									}),
									/* @__PURE__ */ jsx("input", {
										type: "text",
										value: categorySearch,
										onChange: (e) => setCategorySearch(e.target.value),
										placeholder: "Cari kategori atau bidang...",
										"aria-label": "Cari kategori pekerjaan",
										className: "w-full pl-9 pr-8 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
									}),
									categorySearch && /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => setCategorySearch(""),
										"aria-label": "Hapus pencarian kategori",
										className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-[#687386] hover:text-[#182338] dark:text-slate-400 dark:hover:text-white",
										children: /* @__PURE__ */ jsx(X, { className: "w-3.5 h-3.5" })
									})
								]
							}), /* @__PURE__ */ jsxs(Link, {
								to: "/kategori",
								className: sectionActionBtnCls,
								children: [/* @__PURE__ */ jsx("span", { children: "Semua Kategori" }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
							})]
						})]
					}),
					visibleHomeCategories.length === 0 ? /* @__PURE__ */ jsxs("p", {
						className: "py-6 text-sm text-[#687386] dark:text-slate-400",
						children: [
							"Tidak ditemukan kategori yang cocok dengan \"",
							categorySearch,
							"\".",
							" ",
							/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => setCategorySearch(""),
								className: "font-semibold text-[#082B65] dark:text-blue-400 hover:underline",
								children: "Reset pencarian"
							})
						]
					}) : /* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8",
						children: visibleHomeCategories.map((cat) => {
							const normKey = normalizeCategoryKey(cat.name);
							const count = categoryCounts[normKey] ?? categoryCounts[cat.slug.toLowerCase()] ?? categoryCounts[cat.name.toLowerCase()] ?? 0;
							return /* @__PURE__ */ jsxs(Link, {
								to: `/kategori/${cat.slug}`,
								className: "group py-3 border-b border-[#E5EAF1] dark:border-slate-800 hover:border-[#082B65] dark:hover:border-blue-400 transition-colors flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ jsxs("span", {
									className: "inline-flex items-center gap-2.5 min-w-0",
									children: [/* @__PURE__ */ jsx(CategoryIcon, {
										iconName: cat.iconName,
										className: "w-4 h-4 text-[#082B65] dark:text-blue-400 group-hover:text-[#FF8A00] transition-colors shrink-0"
									}), /* @__PURE__ */ jsx("span", {
										className: "text-sm font-medium text-[#182338] dark:text-slate-100 group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors truncate",
										children: cat.name
									})]
								}), /* @__PURE__ */ jsxs("span", {
									className: "text-xs text-[#687386] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0",
									children: [count, " lowongan"]
								})]
							}, cat.id);
						})
					}),
					!categorySearch.trim() && filteredHomeCategories.length > 15 && /* @__PURE__ */ jsxs("div", {
						className: "mt-6 flex items-center justify-between flex-wrap gap-3",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setShowAllCategories((prev) => !prev),
							className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] transition-colors",
							children: showAllCategories ? "Tampilkan lebih ringkas" : `Tampilkan semua ${filteredHomeCategories.length} kategori`
						}), /* @__PURE__ */ jsxs(Link, {
							to: "/kategori",
							className: sectionActionBtnCls,
							children: [/* @__PURE__ */ jsx("span", { children: "Direktori Kategori" }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
						})]
					})
				]
			})
		}),
		newsList.length > 0 && /* @__PURE__ */ jsx("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-end justify-between gap-4 mb-8",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
						className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8A00] mb-1",
						children: [/* @__PURE__ */ jsx(Newspaper, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "CariKabar" })]
					}), /* @__PURE__ */ jsx("h2", {
						className: "text-2xl font-bold text-[#082B65] dark:text-white",
						children: "Berita & Kabar Terkini"
					})] }), /* @__PURE__ */ jsxs(Link, {
						to: "/carikabar",
						className: sectionActionBtnCls,
						children: [/* @__PURE__ */ jsx("span", { children: "Semua Berita" }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-5",
					children: newsList.map((n) => /* @__PURE__ */ jsx("article", {
						className: `border border-[#E5EAF1] dark:border-slate-800 ${n.imageUrl ? "rounded-t-none rounded-b-xl" : "rounded-xl"} bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`,
						children: /* @__PURE__ */ jsxs("div", { children: [n.imageUrl && /* @__PURE__ */ jsx(Link, {
							to: `/carikabar/${n.slug}`,
							className: "block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800",
							children: /* @__PURE__ */ jsx("img", {
								src: n.imageUrl,
								alt: n.title,
								className: "w-full h-auto object-contain rounded-none",
								referrerPolicy: "no-referrer"
							})
						}), /* @__PURE__ */ jsxs("div", {
							className: "p-4",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[#687386] dark:text-slate-400",
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#082B65] dark:text-blue-300",
											children: n.categoryName
										}),
										" ",
										"· ",
										formatIndonesianDate(n.publishedAt || n.createdAt)
									]
								}),
								/* @__PURE__ */ jsx(Link, {
									to: `/carikabar/${n.slug}`,
									className: "block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5 leading-snug",
									children: n.title
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-400 mt-1.5 line-clamp-2",
									children: n.summary
								})
							]
						})] })
					}, n.id))
				})]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-end justify-between gap-4 mb-8",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						className: "text-2xl font-bold text-[#082B65] dark:text-white",
						children: "Perusahaan Terverifikasi"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Profil instansi dan perusahaan yang telah diverifikasi identitasnya oleh tim kami."
					})] }), /* @__PURE__ */ jsxs(Link, {
						to: "/perusahaan",
						className: sectionActionBtnCls,
						children: [/* @__PURE__ */ jsx("span", { children: "Daftar Perusahaan" }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
					})]
				}), loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
					rows: 3,
					variant: "cards"
				}) : companies.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					title: "Belum Ada Perusahaan Terverifikasi",
					description: "Perusahaan yang telah mendaftar dan lolos verifikasi administrator akan tampil di sini.",
					actionLabel: "Lihat Semua Perusahaan",
					actionTo: "/perusahaan"
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
					children: companies.map((company) => /* @__PURE__ */ jsx(CompanyCard, { company }, company.uid))
				})]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsx("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-5",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-2xl font-bold text-[#082B65] dark:text-white",
							children: "Cara Menggunakan CariKerjaan.web.id"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
							children: "Dirancang agar pencari kerja dan penerbit lowongan dapat terhubung secara cepat, terstruktur, dan aman."
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-7 divide-y divide-[#E5EAF1] dark:divide-slate-800 border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "p-5 flex items-start gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-slate-800 border border-[#BFDBFE]/60 dark:border-slate-700 text-[#082B65] dark:text-[#FF8A00] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ jsx(Search, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Cari Lowongan Sesuai Keahlian & Lokasi"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Gunakan filter provinsi, kabupaten/kota, pendidikan, jenis pekerjaan, dan sistem kerja tanpa harus login terlebih dahulu."
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "p-5 flex items-start gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-slate-800 border border-[#BFDBFE]/60 dark:border-slate-700 text-[#082B65] dark:text-[#FF8A00] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ jsx(UserCheck, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Daftar & Lengkapi Profil Kerja"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Daftar dengan Google, lengkapi data diri dan foto formal, serta simpan CV secara privat tanpa biaya apa pun."
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "p-5 flex items-start gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "w-10 h-10 rounded-xl bg-[#EFF6FF] dark:bg-slate-800 border border-[#BFDBFE]/60 dark:border-slate-700 text-[#082B65] dark:text-[#FF8A00] flex items-center justify-center shrink-0",
									children: /* @__PURE__ */ jsx(Send, {
										className: "w-5 h-5",
										"aria-hidden": "true"
									})
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Lamar Langsung ke Perusahaan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Tekan Lamar Sekarang pada detail lowongan untuk mengirim lamaran terstruktur langsung menuju kontak WhatsApp, email, atau formulir resmi perusahaan."
								})] })]
							})
						]
					})]
				})
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#082B65] text-white",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "max-w-2xl",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00] mb-2",
							children: [/* @__PURE__ */ jsx(Building2, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Untuk Perusahaan & Penerbit Lowongan" })]
						}),
						/* @__PURE__ */ jsx("h2", {
							className: "text-2xl sm:text-3xl font-bold leading-snug",
							children: "Rekrut Talenta Terbaik di Seluruh Indonesia"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm sm:text-base text-white/80 leading-relaxed",
							children: "Dapatkan ID perusahaan CKWI unik, kelola seluruh lowongan dalam satu dashboard terpusat, dan jangkau kandidat yang siap bekerja."
						})
					]
				}), /* @__PURE__ */ jsx("div", {
					className: "flex items-center gap-3 shrink-0",
					children: /* @__PURE__ */ jsxs(Link, {
						to: "/daftar",
						className: "inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap",
						children: [/* @__PURE__ */ jsx("span", {
							className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ jsx(GoogleLogo, { className: "w-3.5 h-3.5" })
						}), /* @__PURE__ */ jsx("span", { children: "Daftar & Pasang Lowongan" })]
					})
				})]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-7",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between mb-6",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-xl font-bold text-[#082B65] dark:text-white",
							children: "Artikel Karir Terbaru"
						}), /* @__PURE__ */ jsxs(Link, {
							to: "/artikel",
							className: sectionActionBtnCls,
							children: [/* @__PURE__ */ jsx("span", { children: "Semua Artikel" }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
						})]
					}), articles.length === 0 ? /* @__PURE__ */ jsx("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-6 bg-[#F3F6FA] dark:bg-slate-900 text-sm text-[#687386] dark:text-slate-400",
						children: "Belum ada artikel yang diterbitkan saat ini."
					}) : /* @__PURE__ */ jsx("div", {
						className: "space-y-4",
						children: articles.map((art) => /* @__PURE__ */ jsxs("article", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start gap-4 bg-white dark:bg-slate-900",
							children: [art.thumbnailUrl && /* @__PURE__ */ jsx("img", {
								src: art.thumbnailUrl,
								alt: art.title,
								className: "w-full sm:w-44 h-auto object-contain rounded-none border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800 shrink-0",
								referrerPolicy: "no-referrer"
							}), /* @__PURE__ */ jsxs("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: [
											art.author,
											" · ",
											formatIndonesianDate(art.publishedAt || art.createdAt)
										]
									}),
									/* @__PURE__ */ jsx(Link, {
										to: `/artikel/${art.slug}`,
										className: "block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1",
										children: art.title
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-sm text-[#687386] dark:text-slate-400 mt-1 line-clamp-2",
										children: art.summary
									})
								]
							})]
						}, art.id))
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-5",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between mb-6",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Pengumuman Terbaru"
							}), /* @__PURE__ */ jsxs(Link, {
								to: "/pengumuman",
								className: sectionActionBtnCls,
								children: [/* @__PURE__ */ jsx("span", { children: "Semua Pengumuman" }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
							})]
						}),
						announcements.length === 0 ? /* @__PURE__ */ jsx("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-6 bg-[#F3F6FA] dark:bg-slate-900 text-sm text-[#687386] dark:text-slate-400",
							children: "Belum ada pengumuman resmi terbaru."
						}) : /* @__PURE__ */ jsx("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl divide-y divide-[#E5EAF1] dark:divide-slate-800 bg-white dark:bg-slate-900",
							children: announcements.map((ann) => /* @__PURE__ */ jsxs("div", {
								className: "p-4",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-2 text-xs text-[#687386] dark:text-slate-400",
									children: [
										/* @__PURE__ */ jsx(Megaphone, { className: "w-3.5 h-3.5 text-[#FF8A00]" }),
										/* @__PURE__ */ jsxs("span", {
											className: "capitalize font-semibold text-[#082B65] dark:text-blue-300",
											children: ["Prioritas ", ann.priority]
										}),
										/* @__PURE__ */ jsx("span", {
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ jsx("span", { children: formatIndonesianDate(ann.publishedAt || ann.createdAt) })
									]
								}), /* @__PURE__ */ jsx(Link, {
									to: `/pengumuman/${ann.slug}`,
									className: "block text-sm font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5",
									children: ann.title
								})]
							}, ann.id))
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-6 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 bg-[#F3F6FA] dark:bg-slate-900",
							children: /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-3",
								children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("h3", {
										className: "text-sm font-bold text-[#182338] dark:text-white",
										children: "Waspada Penipuan Rekrutmen"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
										children: "Jangan pernah membayar biaya administrasi atau transfer uang dalam proses rekrutmen. Laporkan lowongan mencurigakan secara langsung."
									}),
									/* @__PURE__ */ jsx(Link, {
										to: "/laporan",
										className: "inline-block mt-2.5 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
										children: "Buka Halaman Pelaporan"
									})
								] })]
							})
						})
					]
				})]
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "home"
		})
	] });
}
// src/components/common/Breadcrumb.tsx
function Breadcrumb({ items }) {
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "Breadcrumb",
		className: "flex items-center flex-wrap gap-1.5 text-xs text-[#687386] dark:text-slate-400 mb-5",
		children: items.map((item, index) => {
			const isLast = index === items.length - 1;
			return /* @__PURE__ */ jsxs("span", {
				className: "inline-flex items-center gap-1.5",
				children: [index > 0 && /* @__PURE__ */ jsx(ChevronRight, {
					className: "w-3.5 h-3.5 text-[#687386] dark:text-slate-500",
					"aria-hidden": "true"
				}), item.to && !isLast ? /* @__PURE__ */ jsx(Link, {
					to: item.to,
					className: "hover:text-[#082B65] dark:hover:text-sky-300 transition-colors",
					children: item.label
				}) : /* @__PURE__ */ jsx("span", {
					className: isLast ? "text-[#182338] dark:text-slate-100 font-medium" : "",
					children: item.label
				})]
			}, `${item.label}-${index}`);
		})
	});
}
// src/components/common/ErrorState.tsx
function ErrorState({ title = "Gagal Memuat Data", message, onRetry }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "border border-[#FECACA] dark:border-red-900/60 rounded-xl bg-[#FEF2F2] dark:bg-red-950/30 p-6 text-center max-w-xl mx-auto",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "w-10 h-10 rounded-lg bg-white dark:bg-slate-900 border border-[#FECACA] dark:border-red-800/60 text-[#B91C1C] dark:text-red-400 flex items-center justify-center mx-auto mb-3",
				children: /* @__PURE__ */ jsx(AlertCircle, { className: "w-5 h-5" })
			}),
			/* @__PURE__ */ jsx("h3", {
				className: "text-base font-bold text-[#991B1B] dark:text-red-300 mb-1",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#7F1D1D] dark:text-red-200/80 mb-4",
				children: message
			}),
			onRetry && /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: onRetry,
				className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-sm font-semibold hover:bg-[#991B1B] transition-colors",
				children: [/* @__PURE__ */ jsx(RotateCcw, { className: "w-4 h-4" }), "Coba Lagi"]
			})
		]
	});
}
// src/components/common/Pagination.tsx
function Pagination({ currentPage, hasPrev, hasNext, onPrev, onNext, loading = false }) {
	if (!hasPrev && !hasNext && currentPage <= 1) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center justify-between pt-6 border-t border-[#E5EAF1] dark:border-slate-800",
		children: [/* @__PURE__ */ jsxs("span", {
			className: "text-sm text-[#687386] dark:text-slate-400 tabular-nums",
			children: ["Halaman ", currentPage]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsxs("button", {
				type: "button",
				disabled: !hasPrev || loading,
				onClick: onPrev,
				className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors",
				children: [/* @__PURE__ */ jsx(ChevronLeft, { className: "w-4 h-4" }), "Sebelumnya"]
			}), /* @__PURE__ */ jsxs("button", {
				type: "button",
				disabled: !hasNext || loading,
				onClick: onNext,
				className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors",
				children: ["Berikutnya", /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
			})]
		})]
	});
}
// src/components/jobs/FilterPanel.tsx
var fieldCls = "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm text-[#182338] dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$7 = "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
function FilterPanel({ filters, categories, categoryItems, onChange, onReset }) {
	const updateField = (key, value) => {
		onChange({
			...filters,
			[key]: value
		});
	};
	const activeSubcategories = (filters.category ? (categoryItems || []).find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(filters.category || "")) || DEFAULT_JOB_CATEGORIES.find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(filters.category || "")) : void 0)?.subcategories || [];
	return /* @__PURE__ */ jsxs("aside", {
		className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 space-y-5",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1] dark:border-slate-800",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2 text-sm font-bold text-[#082B65] dark:text-white",
				children: [/* @__PURE__ */ jsx(Filter, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Filter Lowongan" })]
			}), /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: onReset,
				className: "inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A00] hover:text-[#E67C00] whitespace-nowrap",
				children: [/* @__PURE__ */ jsx(RotateCcw, { className: "w-3.5 h-3.5" }), "Reset Filter"]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-province",
					className: labelCls$7,
					children: "Provinsi"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-province",
					value: filters.province || "",
					onChange: (e) => updateField("province", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "Semua Provinsi"
					}), INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsx("option", {
						value: prov,
						children: prov
					}, prov))]
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-city",
					className: labelCls$7,
					children: "Kabupaten / Kota"
				}), /* @__PURE__ */ jsx("input", {
					id: "filter-city",
					type: "text",
					value: filters.city || "",
					onChange: (e) => updateField("city", e.target.value),
					placeholder: "Contoh: Indramayu, Bandung",
					className: fieldCls
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-category",
					className: labelCls$7,
					children: "Kategori Pekerjaan"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-category",
					value: filters.category || "",
					onChange: (e) => onChange({
						...filters,
						category: e.target.value,
						subcategory: ""
					}),
					className: fieldCls,
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "Semua Kategori"
					}), categories.map((cat) => /* @__PURE__ */ jsx("option", {
						value: cat,
						children: cat
					}, cat))]
				})] }),
				activeSubcategories.length > 0 && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-subcategory",
					className: labelCls$7,
					children: "Subkategori Pekerjaan"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-subcategory",
					value: filters.subcategory || "",
					onChange: (e) => updateField("subcategory", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "Semua Subkategori"
					}), activeSubcategories.map((sub) => /* @__PURE__ */ jsx("option", {
						value: sub,
						children: sub
					}, sub))]
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-education",
					className: labelCls$7,
					children: "Pendidikan Minimal"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-education",
					value: filters.education || "",
					onChange: (e) => updateField("education", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "Semua Pendidikan"
					}), EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsx("option", {
						value: lvl,
						children: lvl
					}, lvl))]
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-jobType",
					className: labelCls$7,
					children: "Jenis Pekerjaan"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-jobType",
					value: filters.jobType || "",
					onChange: (e) => updateField("jobType", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "Semua Jenis"
					}), JOB_TYPES.map((t) => /* @__PURE__ */ jsx("option", {
						value: t,
						children: t
					}, t))]
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-workSystem",
					className: labelCls$7,
					children: "Sistem Kerja"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-workSystem",
					value: filters.workSystem || "",
					onChange: (e) => updateField("workSystem", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "Semua Sistem"
					}), WORK_SYSTEMS.map((ws) => /* @__PURE__ */ jsx("option", {
						value: ws,
						children: ws
					}, ws))]
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-salary",
					className: labelCls$7,
					children: "Gaji Minimal (IDR)"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-salary",
					value: filters.minSalary || 0,
					onChange: (e) => updateField("minSalary", Number(e.target.value)),
					className: fieldCls,
					children: [
						/* @__PURE__ */ jsx("option", {
							value: 0,
							children: "Semua Kisaran Gaji"
						}),
						/* @__PURE__ */ jsx("option", {
							value: 25e5,
							children: "Minimal Rp 2.500.000"
						}),
						/* @__PURE__ */ jsx("option", {
							value: 4e6,
							children: "Minimal Rp 4.000.000"
						}),
						/* @__PURE__ */ jsx("option", {
							value: 6e6,
							children: "Minimal Rp 6.000.000"
						}),
						/* @__PURE__ */ jsx("option", {
							value: 1e7,
							children: "Minimal Rp 10.000.000"
						})
					]
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-date",
					className: labelCls$7,
					children: "Tanggal Publikasi"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-date",
					value: filters.publishedWithinDays || 0,
					onChange: (e) => updateField("publishedWithinDays", Number(e.target.value)),
					className: fieldCls,
					children: [
						/* @__PURE__ */ jsx("option", {
							value: 0,
							children: "Kapan Saja"
						}),
						/* @__PURE__ */ jsx("option", {
							value: 1,
							children: "24 Jam Terakhir"
						}),
						/* @__PURE__ */ jsx("option", {
							value: 7,
							children: "7 Hari Terakhir"
						}),
						/* @__PURE__ */ jsx("option", {
							value: 30,
							children: "30 Hari Terakhir"
						})
					]
				})] })
			]
		})]
	});
}
// src/pages/StaticAndLegalPages.tsx
function AboutPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Tentang Kami — CariKerjaan.web.id",
			description: "Mengenal CariKerjaan.web.id, platform portal lowongan kerja Indonesia yang dibangun oleh Denis di Indramayu, Jawa Barat untuk menghubungkan pencari kerja dan perusahaan terpercaya.",
			canonicalPath: "/tentang-kami"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Tentang Kami" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl sm:text-4xl font-bold text-[#082B65] dark:text-white",
						children: "Tentang CariKerjaan.web.id"
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "text-base text-[#687386] dark:text-slate-300 mt-2 max-w-2xl leading-relaxed",
						children: [SITE_CONFIG.slogan, " Platform rekrutmen digital yang transparan, tertib moderasi, dan mudah diakses di seluruh Indonesia."]
					})
				]
			})
		}),
		/* @__PURE__ */ jsxs("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-8 items-start",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "text-xl font-bold text-[#082B65] dark:text-white",
							children: "Visi & Latar Belakang Platform"
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#182338] dark:text-slate-200 leading-relaxed",
							children: [
								"CariKerjaan.web.id didirikan dan dikembangkan oleh",
								" ",
								/* @__PURE__ */ jsx(Link, {
									to: "/founder",
									className: "font-bold text-[#082B65] dark:text-blue-400 hover:underline",
									children: "Logis Denis Prabowo"
								}),
								" ",
								"yang berbasis di ",
								/* @__PURE__ */ jsx("strong", { children: SITE_CONFIG.location }),
								". Platform ini hadir untuk menjawab kebutuhan masyarakat Indonesia akan portal informasi lowongan kerja yang bersih dari iklan penipuan, jelas identitas perusahaannya, serta mudah menghubungkan pelamar langsung kepada pihak rekrutmen resmi."
							]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
							children: [
								"Setiap perusahaan yang bergabung memperoleh ID perusahaan unik berformat ",
								/* @__PURE__ */ jsx("span", {
									className: "font-mono font-semibold text-[#082B65] dark:text-blue-400",
									children: "CKWI-XXXXXXXX"
								}),
								" yang memudahkan pelacakan akuntabilitas, verifikasi profil instansi, dan perlindungan pelamar dari praktik rekrutmen ilegal."
							]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-6 space-y-4",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: "Standar Keamanan & Moderasi"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "space-y-3 text-sm text-[#182338] dark:text-slate-200",
						children: [
							/* @__PURE__ */ jsxs("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: "Setiap lowongan melewati peninjauan administrator sebelum tayang ke publik." })]
							}),
							/* @__PURE__ */ jsxs("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: "Data pribadi pelamar dan berkas CV tersimpan terpisah dan tidak dibuka untuk publik." })]
							}),
							/* @__PURE__ */ jsxs("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(UserCheck, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: "Pemisahan peran akun antara Pencari Kerja dan Penerbit Lowongan secara permanen." })]
							})
						]
					})]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "border-t border-[#E5EAF1] dark:border-slate-800 pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					className: "text-lg font-bold text-[#082B65] dark:text-white",
					children: "Mulai Langkah Karir atau Rekrutmen Anda"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
					children: "Jelajahi lowongan aktif atau daftarkan profil perusahaan Anda secara resmi."
				})] }), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center flex-wrap gap-3",
					children: [/* @__PURE__ */ jsxs(Link, {
						to: "/lowongan",
						className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors",
						children: [/* @__PURE__ */ jsx(Search, { className: "w-4 h-4" }), "Cari Lowongan"]
					}), /* @__PURE__ */ jsxs(Link, {
						to: "/daftar",
						className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
						children: [/* @__PURE__ */ jsx("span", {
							className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ jsx(GoogleLogo, { className: "w-3.5 h-3.5" })
						}), "Daftar Sekarang"]
					})]
				})]
			})]
		})
	] });
}
function ContactPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Hubungi Kami — CariKerjaan.web.id",
			description: "Kontak resmi administrator CariKerjaan.web.id di Indramayu, Jawa Barat melalui email carikerjaan.web.id@gmail.com atau WhatsApp resmi.",
			canonicalPath: "/kontak"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kontak" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Hubungi Kami"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-2 max-w-2xl",
						children: "Tim layanan CariKerjaan.web.id siap membantu pertanyaan mengenai akun, verifikasi perusahaan, moderasi lowongan, maupun pelaporan pelanggaran."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-6",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsx("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center",
								children: /* @__PURE__ */ jsx(MessageCircle, { className: "w-5 h-5" })
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "WhatsApp Resmi Admin"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 tabular-nums",
								children: SITE_CONFIG.whatsappLocal
							}),
							/* @__PURE__ */ jsxs("a", {
								href: buildContactAdminWhatsappUrl(),
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF8A00] hover:underline",
								children: [/* @__PURE__ */ jsx("span", { children: "Kirim Pesan WhatsApp" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsx("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center",
								children: /* @__PURE__ */ jsx(Mail, { className: "w-5 h-5" })
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "Email Resmi"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 break-all",
								children: SITE_CONFIG.email
							}),
							/* @__PURE__ */ jsxs("a", {
								href: `mailto:${SITE_CONFIG.email}`,
								className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline",
								children: [/* @__PURE__ */ jsx("span", { children: "Kirim Email" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsx("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center",
								children: /* @__PURE__ */ jsx(MapPin, { className: "w-5 h-5" })
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "Lokasi Operasional"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] dark:text-slate-400",
								children: SITE_CONFIG.location
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: ["Pengelola: ", SITE_CONFIG.creator]
							})
						]
					})
				]
			})
		})
	] });
}
function PrivacyPolicyPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Kebijakan Privasi — CariKerjaan.web.id",
			description: "Kebijakan privasi pengelolaan data pencari kerja, perusahaan penerbit lowongan, dan keamanan berkas CV di CariKerjaan.web.id.",
			canonicalPath: "/privacy-policy"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kebijakan Privasi" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Kebijakan Privasi"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Berlaku untuk seluruh pengguna CariKerjaan.web.id"
					})
				]
			})
		}),
		/* @__PURE__ */ jsxs("article", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial",
			children: [
				/* @__PURE__ */ jsx("h2", { children: "1. Informasi yang Kami Kumpulkan" }),
				/* @__PURE__ */ jsx("p", { children: "CariKerjaan.web.id mengumpulkan data yang Anda berikan secara sadar saat masuk menggunakan Google Sign-In serta saat melengkapi profil Pencari Kerja atau Penerbit Lowongan, meliputi nama lengkap, alamat email, nomor WhatsApp, riwayat pendidikan, keahlian, dokumen CV, maupun identitas perusahaan." }),
				/* @__PURE__ */ jsx("h2", { children: "2. Perlindungan Data Pribadi & Berkas CV" }),
				/* @__PURE__ */ jsx("p", { children: "Data sensitif Pencari Kerja seperti tanggal lahir, alamat domisili lengkap, nomor WhatsApp pribadi, dan dokumen CV disimpan dengan kontrol akses ketat dan tidak dipublikasikan ke halaman publik. Berkas CV disimpan sebagai aset terautentikasi dan hanya dapat diakses oleh pemilik akun atau administrator resmi untuk keperluan layanan." }),
				/* @__PURE__ */ jsx("h2", { children: "3. Informasi Publik Perusahaan & Lowongan" }),
				/* @__PURE__ */ jsx("p", { children: "Profil perusahaan (nama perusahaan, logo, ID CKWI, lokasi, kontak rekrutmen, serta deskripsi) dan lowongan pekerjaan yang telah lolos moderasi akan ditampilkan kepada publik agar pelamar dapat memverifikasi keabsahan rekrutmen dan mengirim lamaran langsung." }),
				/* @__PURE__ */ jsx("h2", { children: "4. Penghapusan Akun" }),
				/* @__PURE__ */ jsxs("p", { children: [
					"Pengguna dapat menghapus akun dan data profilnya kapan saja melalui menu Pengaturan Akun di dashboard masing-masing, atau menghubungi administrator melalui ",
					SITE_CONFIG.email,
					"."
				] })
			]
		})
	] });
}
function TermsPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Syarat & Ketentuan — CariKerjaan.web.id",
			description: "Syarat dan ketentuan penggunaan platform pencarian kerja dan penerbitan lowongan CariKerjaan.web.id.",
			canonicalPath: "/terms-and-conditions"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Syarat & Ketentuan" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Syarat & Ketentuan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Aturan penggunaan layanan CariKerjaan.web.id"
					})
				]
			})
		}),
		/* @__PURE__ */ jsxs("article", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial",
			children: [
				/* @__PURE__ */ jsx("h2", { children: "1. Ketentuan Akun & Peran" }),
				/* @__PURE__ */ jsx("p", { children: "Setiap pengguna wajib memilih satu jenis peran sebelum menyelesaikan pendaftaran: Pencari Kerja atau Penerbit Lowongan. Satu akun Google hanya berlaku untuk satu peran secara permanen dan tidak dapat ditukar secara mandiri." }),
				/* @__PURE__ */ jsx("h2", { children: "2. Kewajiban Penerbit Lowongan" }),
				/* @__PURE__ */ jsxs("ul", { children: [
					/* @__PURE__ */ jsx("li", { children: "Menyampaikan informasi perusahaan, lokasi kerja, dan deskripsi posisi secara jujur dan akurat." }),
					/* @__PURE__ */ jsx("li", { children: "Dilarang keras memungut biaya administrasi, uang jaminan, atau pembayaran dalam bentuk apa pun kepada pelamar." }),
					/* @__PURE__ */ jsx("li", { children: "Mematuhi proses moderasi administrator sebelum lowongan tayang ke publik." })
				] }),
				/* @__PURE__ */ jsx("h2", { children: "3. Sanksi Pelanggaran" }),
				/* @__PURE__ */ jsx("p", { children: "Administrator CariKerjaan.web.id berhak menolak, menangguhkan lowongan, mencabut status verifikasi perusahaan, atau memblokir akun apabila ditemukan indikasi penipuan atau pelanggaran hukum yang berlaku di Indonesia." })
			]
		})
	] });
}
function DisclaimerPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Disclaimer — CariKerjaan.web.id",
			description: "Penyangkalan tanggung jawab dan panduan kehati-hatian melamar kerja di CariKerjaan.web.id.",
			canonicalPath: "/disclaimer"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Disclaimer" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Disclaimer"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Informasi batas tanggung jawab platform"
					})
				]
			})
		}),
		/* @__PURE__ */ jsxs("article", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial",
			children: [
				/* @__PURE__ */ jsx("h2", { children: "1. Peran Platform" }),
				/* @__PURE__ */ jsx("p", { children: "CariKerjaan.web.id berfungsi sebagai portal penghubung informasi lowongan kerja antara perusahaan penerbit lowongan dan pencari kerja. Keputusan seleksi, wawancara, kontrak kerja, serta hubungan industrial sepenuhnya berada di antara pelamar dan perusahaan terkait." }),
				/* @__PURE__ */ jsx("h2", { children: "2. Kewaspadaan Terhadap Penipuan" }),
				/* @__PURE__ */ jsx("p", { children: "Meskipun tim kami memoderasi setiap lowongan dan menyediakan verifikasi profil perusahaan, pelamar tetap wajib berhati-hati. Proses rekrutmen yang sah tidak pernah meminta biaya pendaftaran, biaya seragam, biaya tes, maupun transfer dana akomodasi terlebih dahulu." })
			]
		})
	] });
}
function ReportingPolicyPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Kebijakan Pelaporan — CariKerjaan.web.id",
			description: "Prosedur resmi melaporkan lowongan palsu, indikasi penipuan, atau penyalahgunaan data menggunakan ID CKWI di CariKerjaan.web.id.",
			canonicalPath: "/kebijakan-pelaporan"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kebijakan Pelaporan" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Kebijakan Pelaporan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Mekanisme penanganan aduan pelanggaran dan penipuan"
					})
				]
			})
		}),
		/* @__PURE__ */ jsxs("article", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial",
			children: [
				/* @__PURE__ */ jsx("h2", { children: "1. Syarat Pengajuan Laporan" }),
				/* @__PURE__ */ jsxs("p", { children: [
					"Pelapor wajib mencantumkan ID Perusahaan (",
					/* @__PURE__ */ jsx("span", {
						className: "font-mono",
						children: "CKWI-XXXXXXXX"
					}),
					") yang tertera pada halaman detail lowongan atau profil perusahaan, memilih kategori pelanggaran, menjelaskan kronologi secara faktual, serta dapat melampirkan bukti tangkapan layar."
				] }),
				/* @__PURE__ */ jsx("h2", { children: "2. Alur Penanganan Administrator" }),
				/* @__PURE__ */ jsxs("ol", { children: [
					/* @__PURE__ */ jsx("li", { children: "Laporan masuk ke Inbox Laporan administrator dengan status Baru." }),
					/* @__PURE__ */ jsx("li", { children: "Tim memeriksa keabsahan laporan dan bukti pendukung." }),
					/* @__PURE__ */ jsx("li", { children: "Jika terbukti melanggar, lowongan ditangguhkan, verifikasi perusahaan dicabut, atau akun diblokir." })
				] }),
				/* @__PURE__ */ jsx("p", {
					className: "mt-6",
					children: /* @__PURE__ */ jsx(Link, {
						to: "/laporan",
						className: "text-[#FF8A00] font-semibold",
						children: "Buka Halaman Formulir Pelaporan"
					})
				})
			]
		})
	] });
}
function NotFoundPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Halaman Tidak Ditemukan (404)",
		description: "Halaman yang Anda cari tidak tersedia atau telah dipindahkan di CariKerjaan.web.id.",
		canonicalPath: "/404",
		noindex: true
	}), /* @__PURE__ */ jsxs("section", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-sm font-mono font-bold text-[#FF8A00]",
				children: "404"
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "text-3xl font-bold text-[#082B65] dark:text-white",
				children: "Halaman Tidak Ditemukan"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#687386] dark:text-slate-400 max-w-md mx-auto leading-relaxed",
				children: "Maaf, tautan yang Anda tuju tidak tersedia atau lowongan tersebut telah ditutup. Silakan kembali ke beranda atau telusuri lowongan aktif."
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-center gap-3 pt-2",
				children: [/* @__PURE__ */ jsx(Link, {
					to: "/beranda",
					className: "px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors",
					children: "Kembali ke Beranda"
				}), /* @__PURE__ */ jsx(Link, {
					to: "/lowongan",
					className: "px-5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-white text-sm font-semibold hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
					children: "Cari Lowongan"
				})]
			})
		]
	})] });
}
// src/pages/JobsPage.tsx
var FILTER_QUERY_KEYS = [
	"q",
	"provinsi",
	"kategori",
	"sub",
	"kota",
	"pendidikan",
	"tipe",
	"sistem",
	"gaji",
	"hari",
	"page"
];
function JobsPage() {
	const { slug: locationSlug } = useParams();
	const [searchParams, setSearchParams] = useSearchParams();
	const ssrData = useSsrData();
	const matchedLocationProvince = useMemo(() => {
		if (!locationSlug) return null;
		const normalized = decodeURIComponent(locationSlug).toLowerCase();
		return INDONESIAN_PROVINCES.find((p) => generateSlug(p) === normalized) || null;
	}, [locationSlug]);
	const isInvalidLocationSlug = Boolean(locationSlug && !matchedLocationProvince);
	const hasFilterParams = useMemo(() => {
		return FILTER_QUERY_KEYS.some((key) => Boolean(searchParams.get(key)?.trim()));
	}, [searchParams]);
	const canUseSsrJobs = Boolean(!isInvalidLocationSlug && !hasFilterParams && ssrData && Array.isArray(ssrData.jobs));
	const [filters, setFilters] = useState(() => ({
		query: searchParams.get("q") || "",
		province: matchedLocationProvince || searchParams.get("provinsi") || "",
		category: searchParams.get("kategori") || "",
		subcategory: searchParams.get("sub") || ""
	}));
	const [categoryItems, setCategoryItems] = useState(() => ssrData?.categories || []);
	const [categories, setCategories] = useState(() => ssrData?.categories ? ssrData.categories.map((c) => c.name) : []);
	const [jobs, setJobs] = useState(() => canUseSsrJobs ? ssrData?.jobs || [] : []);
	const [loading, setLoading] = useState(!canUseSsrJobs);
	const [error, setError] = useState(null);
	const [cursorStack, setCursorStack] = useState([null]);
	const [currentPage, setCurrentPage] = useState(1);
	const [hasMore, setHasMore] = useState(false);
	const prevLocationSlugRef = useRef(locationSlug);
	const skipInitialSkeletonRef = useRef(canUseSsrJobs);
	useEffect(() => {
		if (prevLocationSlugRef.current === locationSlug) return;
		prevLocationSlugRef.current = locationSlug;
		if (isInvalidLocationSlug) return;
		setCurrentPage(1);
		setCursorStack([null]);
		setFilters({
			query: searchParams.get("q") || "",
			province: matchedLocationProvince || searchParams.get("provinsi") || "",
			category: searchParams.get("kategori") || "",
			subcategory: searchParams.get("sub") || ""
		});
	}, [
		locationSlug,
		matchedLocationProvince,
		isInvalidLocationSlug,
		searchParams
	]);
	useEffect(() => {
		getActiveCategories().then((list) => {
			setCategoryItems(list);
			setCategories(list.map((c) => c.name));
		}).catch(() => {});
	}, []);
	const loadJobs = useCallback(async (pageIdx, cursor, activeFilters, silent = false) => {
		if (!silent) setLoading(true);
		setError(null);
		try {
			const res = await getPublicJobs({
				pageSize: 12,
				cursor,
				filters: activeFilters
			});
			setJobs(res.jobs);
			setHasMore(res.hasMore);
			if (res.lastCursor) {
				const nextCursor = res.lastCursor;
				setCursorStack((prev) => prev.length === pageIdx ? [...prev, nextCursor] : prev);
			}
		} catch (err) {
			if (!silent) setError(err instanceof Error ? err.message : "Gagal memuat daftar lowongan.");
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		if (isInvalidLocationSlug) return;
		const isSilent = skipInitialSkeletonRef.current;
		skipInitialSkeletonRef.current = false;
		loadJobs(1, null, filters, isSilent);
	}, [
		filters,
		isInvalidLocationSlug,
		loadJobs
	]);
	const handleFilterChange = (next) => {
		setCurrentPage(1);
		setCursorStack([null]);
		setFilters(next);
		const params = new URLSearchParams();
		if (next.query) params.set("q", next.query);
		if (next.province && next.province !== matchedLocationProvince) params.set("provinsi", next.province);
		if (next.category) params.set("kategori", next.category);
		if (next.subcategory) params.set("sub", next.subcategory);
		setSearchParams(params);
	};
	const handleReset = () => {
		setCurrentPage(1);
		setCursorStack([null]);
		setFilters(matchedLocationProvince ? { province: matchedLocationProvince } : {});
		setSearchParams({});
	};
	const handleNext = () => {
		const nextPage = currentPage + 1;
		const nextCursor = cursorStack[nextPage - 1] || null;
		setCurrentPage(nextPage);
		loadJobs(nextPage, nextCursor, filters);
	};
	const handlePrev = () => {
		if (currentPage <= 1) return;
		const prevPage = currentPage - 1;
		const prevCursor = cursorStack[prevPage - 1] || null;
		setCurrentPage(prevPage);
		loadJobs(prevPage, prevCursor, filters);
	};
	const groupedJobRows = useMemo(() => {
		if (jobs.length === 0) return [];
		const rows = [];
		if (!filters.category) {
			const byCat = /* @__PURE__ */ new Map();
			for (const job of jobs) {
				const key = job.category || "Lainnya";
				const list = byCat.get(key) || [];
				list.push(job);
				byCat.set(key, list);
			}
			const misc = [];
			for (const [catName, list] of byCat.entries()) if (list.length >= 2) for (let i = 0; i < list.length; i += 6) rows.push({
				id: `cat-${catName}-${i}`,
				title: i === 0 ? catName : `${catName} (Lanjutan)`,
				items: list.slice(i, i + 6),
				actionTo: `/kategori/${generateSlug(catName)}`,
				actionLabel: "Lihat Kategori"
			});
			else misc.push(...list);
			if (misc.length > 0) for (let i = 0; i < misc.length; i += 6) rows.push({
				id: `misc-${i}`,
				title: rows.length === 0 ? "Lowongan Tersedia" : "Bidang Pekerjaan Lainnya",
				items: misc.slice(i, i + 6)
			});
			return rows;
		}
		for (let i = 0; i < jobs.length; i += 6) rows.push({
			id: `filtered-${i}`,
			title: i === 0 ? filters.category : `${filters.category} (Lainnya)`,
			items: jobs.slice(i, i + 6)
		});
		return rows;
	}, [jobs, filters.category]);
	if (isInvalidLocationSlug) return /* @__PURE__ */ jsx(NotFoundPage, {});
	const canonicalPath = matchedLocationProvince ? `/lowongan/lokasi/${generateSlug(matchedLocationProvince)}` : "/lowongan";
	const seoTitle = matchedLocationProvince ? `Info Loker ${matchedLocationProvince} Terbaru — CariKerjaan.web.id` : "Info Loker Terbaru 2026–2027 SMA/SMK, S1 & Kerja Online — CariKerjaan.web.id";
	const seoDescription = matchedLocationProvince ? `Daftar lowongan kerja terbaru di ${matchedLocationProvince} untuk lulusan SMA/SMK, D3/S1, part time, hingga kerja online WFH di CariKerjaan.web.id.` : "Daftar lowongan kerja terbaru di Indonesia untuk lulusan SMA/SMK, D3/S1, usia minimal 18 tahun, part time, hingga kerja online WFH dari perusahaan terkurasi.";
	const structuredData = [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: matchedLocationProvince ? `Lowongan Kerja di ${matchedLocationProvince}` : "Daftar Lowongan Kerja Terbaru Indonesia",
		url: `${SITE_CONFIG.domain}${canonicalPath}`,
		description: seoDescription,
		inLanguage: "id-ID"
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: matchedLocationProvince ? [
			{
				"@type": "ListItem",
				position: 1,
				name: "Beranda",
				item: `${SITE_CONFIG.domain}/beranda`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Lowongan Kerja",
				item: `${SITE_CONFIG.domain}/lowongan`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: matchedLocationProvince,
				item: `${SITE_CONFIG.domain}${canonicalPath}`
			}
		] : [{
			"@type": "ListItem",
			position: 1,
			name: "Beranda",
			item: `${SITE_CONFIG.domain}/beranda`
		}, {
			"@type": "ListItem",
			position: 2,
			name: "Lowongan Kerja",
			item: `${SITE_CONFIG.domain}/lowongan`
		}]
	}];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: seoTitle,
			description: seoDescription,
			keywords: matchedLocationProvince ? `loker ${matchedLocationProvince}, lowongan kerja ${matchedLocationProvince}, loker terbaru ${matchedLocationProvince}, kerja di ${matchedLocationProvince}, carikerjaan` : void 0,
			canonicalPath,
			noindex: hasFilterParams,
			structuredData
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: matchedLocationProvince ? [
						{
							label: "Beranda",
							to: "/beranda"
						},
						{
							label: "Lowongan Kerja",
							to: "/lowongan"
						},
						{ label: matchedLocationProvince }
					] : [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Lowongan Kerja" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: matchedLocationProvince ? `Lowongan Kerja di ${matchedLocationProvince}` : "Cari Lowongan Pekerjaan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-1 mb-6",
						children: matchedLocationProvince ? `Temukan peluang karir aktif di ${matchedLocationProvince} dari perusahaan resmi dan terkurasi.` : "Gunakan kata kunci dan filter di bawah untuk menyaring peluang kerja yang paling sesuai."
					}),
					/* @__PURE__ */ jsx(SearchBar, {
						initialQuery: filters.query || "",
						initialProvince: filters.province || "",
						onSearch: ({ query, province }) => handleFilterChange({
							...filters,
							query,
							province
						})
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(RealLoadingBar, { active: loading }),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "jobs"
		}),
		/* @__PURE__ */ jsxs("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsx("div", {
					className: "lg:col-span-3",
					children: /* @__PURE__ */ jsx(FilterPanel, {
						filters,
						categories,
						categoryItems,
						onChange: handleFilterChange,
						onReset: handleReset
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-9 space-y-6",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between flex-wrap gap-2",
						children: [/* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 tabular-nums",
							children: [
								"Menampilkan ",
								jobs.length,
								" lowongan aktif terverifikasi moderasi"
							]
						}), /* @__PURE__ */ jsxs(Link, {
							to: "/kategori",
							className: "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#082B65] hover:text-white hover:border-[#082B65] dark:hover:bg-blue-600 dark:hover:border-blue-600 transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ jsx("span", { children: "Lihat 40 Kategori" }), /* @__PURE__ */ jsx(ChevronRight, { className: "w-3.5 h-3.5" })]
						})]
					}), error ? /* @__PURE__ */ jsx(ErrorState, {
						message: error,
						onRetry: () => loadJobs(currentPage, cursorStack[currentPage - 1] || null, filters)
					}) : loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
						rows: 6,
						variant: "cards"
					}) : jobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
						title: "Lowongan Tidak Ditemukan",
						description: "Tidak ada lowongan aktif yang cocok dengan kriteria pencarian saat ini. Coba ubah atau atur ulang filter.",
						actionLabel: "Reset Semua Filter",
						onAction: handleReset
					}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
						className: "space-y-8",
						children: groupedJobRows.map((row) => /* @__PURE__ */ jsx(HorizontalJobSection, {
							title: row.title,
							jobs: row.items,
							actionTo: row.actionTo,
							actionLabel: row.actionLabel
						}, row.id))
					}), /* @__PURE__ */ jsx(Pagination, {
						currentPage,
						hasPrev: currentPage > 1,
						hasNext: hasMore,
						onPrev: handlePrev,
						onNext: handleNext,
						loading
					})] })]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-12 pt-8 border-t border-[#E5EAF1] dark:border-slate-800",
				children: [/* @__PURE__ */ jsx("h2", {
					className: "text-base font-bold text-[#082B65] dark:text-white mb-3",
					children: "Jelajahi Lowongan Berdasarkan Provinsi"
				}), /* @__PURE__ */ jsx("div", {
					className: "flex flex-wrap gap-2",
					children: INDONESIAN_PROVINCES.map((prov) => {
						const provSlug = generateSlug(prov);
						const isCurrent = matchedLocationProvince === prov;
						return /* @__PURE__ */ jsx(Link, {
							to: `/lowongan/lokasi/${provSlug}`,
							className: `px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${isCurrent ? "bg-[#082B65] text-white border-[#082B65]" : "border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900 text-[#182338] dark:text-slate-300 hover:border-[#082B65] hover:text-[#082B65] dark:hover:text-blue-300"}`,
							children: prov
						}, prov);
					})
				})]
			})]
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "jobs"
		})
	] });
}
// src/pages/JobDetailPage.tsx
function JobDetailPage() {
	const { slug } = useParams();
	const navigate = useNavigate();
	const { firebaseUser, userAccount, jobSeekerProfile } = useAuth();
	const ssrData = useSsrData();
	const hasSsrResolution = Boolean(ssrData && (ssrData.job || ssrData.notFound || ssrData.fetchFailed));
	const [job, setJob] = useState(() => ssrData?.job ?? null);
	const [related, setRelated] = useState(() => ssrData?.relatedJobs || []);
	const [saved, setSaved] = useState(false);
	const [loading, setLoading] = useState(!hasSsrResolution);
	const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
	const [fetchError, setFetchError] = useState(() => ssrData?.fetchFailed ? "Gagal memuat detail lowongan. Silakan muat ulang halaman." : null);
	const [savingJob, setSavingJob] = useState(false);
	const [feedback, setFeedback] = useState(null);
	const [reloadTick, setReloadTick] = useState(0);
	useEffect(() => {
		let active = true;
		async function loadDetail() {
			if (!slug) {
				setLoading(false);
				setNotFound(true);
				return;
			}
			if (!ssrData?.job && !ssrData?.notFound) setLoading(true);
			setFetchError(null);
			try {
				const found = await getJobBySlug(slug);
				if (!active) return;
				if (!found) {
					setJob(null);
					setRelated([]);
					setNotFound(true);
					return;
				}
				setNotFound(false);
				setJob(found);
				fetch(`/api/jobs/${found.id}/view`, { method: "POST" }).catch(() => {});
				const rel = await getRelatedJobs(found.category, found.id);
				if (active) setRelated(rel);
			} catch (err) {
				if (!active) return;
				if (!ssrData?.job) setFetchError(err instanceof Error ? err.message : "Gagal memuat detail lowongan. Silakan coba lagi.");
			} finally {
				if (active) setLoading(false);
			}
		}
		loadDetail();
		return () => {
			active = false;
		};
	}, [
		slug,
		reloadTick,
		ssrData
	]);
	useEffect(() => {
		if (!job || !firebaseUser) {
			setSaved(false);
			return;
		}
		isJobSavedByUser(firebaseUser.uid, job.id).then(setSaved).catch(() => {});
		if (userAccount?.role === "job_seeker") recordJobView(firebaseUser.uid, job).catch(() => {});
	}, [
		job,
		firebaseUser,
		userAccount
	]);
	const handleToggleSave = async () => {
		if (!job || savingJob) return;
		if (!firebaseUser) {
			navigate(`/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
			return;
		}
		setSavingJob(true);
		try {
			const nextState = await toggleSaveJob(firebaseUser.uid, job);
			setSaved(nextState);
			setFeedback(nextState ? "Lowongan disimpan ke daftar Anda." : "Lowongan dihapus dari daftar simpan.");
		} catch (err) {
			let friendly = "Gagal memperbarui status simpan lowongan. Silakan coba lagi.";
			if (err instanceof Error && err.message) try {
				const parsed = JSON.parse(err.message);
				if (parsed?.error) friendly = parsed.error.toLowerCase().includes("permission") ? "Anda belum memiliki izin atau akun Anda sedang dibatasi untuk menyimpan lowongan." : parsed.error;
			} catch {
				friendly = err.message;
			}
			setFeedback(friendly);
		} finally {
			setSavingJob(false);
		}
	};
	const handleShare = async () => {
		if (!job) return;
		const shareUrl = `${SITE_CONFIG.domain}/lowongan/${job.slug}`;
		if (navigator.share) await navigator.share({
			title: job.title,
			text: `Lowongan ${job.position} di ${job.companyName}`,
			url: window.location.href
		}).catch(() => {});
		else if (navigator.clipboard) {
			await navigator.clipboard.writeText(shareUrl);
			setFeedback("Tautan lowongan disalin ke papan klip.");
		}
	};
	const resolveApplyMethod = (targetJob) => {
		if (targetJob.applyMethod === "email" && isValidEmail(targetJob.applyEmail)) return "email";
		if (targetJob.applyMethod === "link" && isSafeHttpUrl(targetJob.applyUrl)) return "link";
		return "whatsapp";
	};
	const handleApply = () => {
		if (!job) return;
		const method = resolveApplyMethod(job);
		if (userAccount?.role === "employer") {
			setFeedback("Akun Penerbit Lowongan tidak dapat melamar pekerjaan. Gunakan akun Pencari Kerja.");
			return;
		}
		if (method === "link") {
			if (!isSafeHttpUrl(job.applyUrl)) {
				setFeedback("Tautan lamaran tidak valid.");
				return;
			}
			window.open(job.applyUrl, "_blank", "noopener,noreferrer");
			return;
		}
		if (!firebaseUser) {
			navigate(`/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
			return;
		}
		if (!jobSeekerProfile) {
			navigate(`/onboarding/pencari-kerja?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
			return;
		}
		if (method === "email") {
			const targetEmail = (job.applyEmail || "").trim();
			const mailtoUrl = buildJobApplicationMailtoUrl({
				targetEmail,
				applicantName: jobSeekerProfile.fullName,
				applicantBirthDate: jobSeekerProfile.birthDate,
				applicantAddress: jobSeekerProfile.address,
				applicantEducation: jobSeekerProfile.education,
				positionName: job.position,
				companyName: job.companyName,
				companyId: job.companyId
			});
			if (!mailtoUrl) {
				setFeedback("Alamat email tujuan lamaran tidak valid.");
				return;
			}
			setFeedback(`Membuka aplikasi email ke ${targetEmail}...`);
			window.location.href = mailtoUrl;
			return;
		}
		const whatsappUrl = buildJobApplicationWhatsappUrl({
			targetWhatsapp: job.whatsappNumber || "",
			applicantName: jobSeekerProfile.fullName,
			applicantBirthDate: jobSeekerProfile.birthDate,
			applicantAddress: jobSeekerProfile.address,
			applicantEducation: jobSeekerProfile.education,
			positionName: job.position,
			companyName: job.companyName,
			companyId: job.companyId
		});
		window.open(whatsappUrl, "_blank", "noopener,noreferrer");
	};
	const handleCopyEmail = async (email) => {
		if (!email) return;
		await navigator.clipboard?.writeText(email).catch(() => {});
		setFeedback(`Alamat email ${email} disalin ke papan klip.`);
	};
	if (loading && !job && !notFound) return /* @__PURE__ */ jsx("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { variant: "detail" })
	});
	if (fetchError && !job) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Info Lowongan Kerja — CariKerjaan.web.id",
			description: "Informasi lowongan kerja terbaru di CariKerjaan.web.id.",
			canonicalPath: `/lowongan/${slug || ""}`,
			noindex: false
		}), /* @__PURE__ */ jsx(ErrorState, {
			message: fetchError,
			onRetry: () => setReloadTick((prev) => prev + 1)
		})]
	});
	if (notFound || !job) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Lowongan Tidak Ditemukan",
			description: "Lowongan yang Anda cari tidak tersedia atau telah melewati batas waktu lamaran.",
			canonicalPath: `/lowongan/${slug || ""}`,
			noindex: true
		}), /* @__PURE__ */ jsx(EmptyState, {
			title: "Lowongan Tidak Tersedia",
			description: "Lowongan ini mungkin telah ditutup, kedaluwarsa, atau belum disetujui untuk publik.",
			actionLabel: "Cari Lowongan Lain",
			actionTo: "/lowongan"
		})]
	});
	const logoSrc = optimizeCloudinaryUrl(job.companyLogoUrl, {
		width: 160,
		height: 160,
		crop: "fit"
	});
	const cleanDeadline = (job.deadline || "").trim().slice(0, 10);
	const hiringOrg = {
		"@type": "Organization",
		name: job.companyName
	};
	if (job.companyLogoUrl) hiringOrg.logo = job.companyLogoUrl;
	if (job.companySlug) hiringOrg.sameAs = `${SITE_CONFIG.domain}/perusahaan/${job.companySlug}`;
	const jobPostingSchema = {
		"@context": "https://schema.org",
		"@type": "JobPosting",
		title: job.title,
		description: `${job.description}\n\nPersyaratan:\n${job.requirements}`,
		datePosted: (job.publishedAt || job.createdAt).slice(0, 10),
		...cleanDeadline ? { validThrough: `${cleanDeadline}T23:59:59+07:00` } : {},
		employmentType: mapSchemaJobType(job.jobType),
		hiringOrganization: hiringOrg,
		jobLocation: {
			"@type": "Place",
			address: {
				"@type": "PostalAddress",
				streetAddress: job.workAddress,
				addressLocality: job.city,
				addressRegion: job.province,
				addressCountry: "ID"
			}
		},
		...job.workSystem === "WFH" ? { jobLocationType: "TELECOMMUTE" } : {},
		...!job.hideSalary && (job.salaryMin || job.salaryMax) ? { baseSalary: {
			"@type": "MonetaryAmount",
			currency: "IDR",
			value: {
				"@type": "QuantitativeValue",
				minValue: job.salaryMin || job.salaryMax,
				maxValue: job.salaryMax || job.salaryMin,
				unitText: "MONTH"
			}
		} } : {}
	};
	const breadcrumbSchema = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Beranda",
				item: `${SITE_CONFIG.domain}/beranda`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Lowongan Kerja",
				item: `${SITE_CONFIG.domain}/lowongan`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: job.title,
				item: `${SITE_CONFIG.domain}/lowongan/${job.slug}`
			}
		]
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: `${job.title} di ${job.companyName}`,
			description: `Lowongan ${job.position} di ${job.companyName}, ${job.city}, ${job.province}. Pendidikan minimal ${job.minEducation}.${cleanDeadline ? ` Batas lamaran ${formatIndonesianDate(cleanDeadline)}.` : ""}`,
			canonicalPath: `/lowongan/${job.slug}`,
			ogType: "article",
			image: job.companyLogoUrl || void 0,
			structuredData: [jobPostingSchema, breadcrumbSchema]
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "job_detail"
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12",
			children: [/* @__PURE__ */ jsx(Breadcrumb, { items: [
				{
					label: "Beranda",
					to: "/beranda"
				},
				{
					label: "Lowongan",
					to: "/lowongan"
				},
				{ label: job.title }
			] }), /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-8 space-y-6",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-8",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-4",
									children: [logoSrc ? /* @__PURE__ */ jsx("img", {
										src: logoSrc,
										alt: `Logo ${job.companyName}`,
										className: "w-16 h-16 rounded-xl object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1.5 shrink-0",
										referrerPolicy: "no-referrer"
									}) : /* @__PURE__ */ jsx("div", {
										className: "w-16 h-16 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
										children: /* @__PURE__ */ jsx(Building2, { className: "w-7 h-7" })
									}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
										className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white leading-snug",
										children: job.title
									}), /* @__PURE__ */ jsxs("div", {
										className: "mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-sm",
										children: [
											/* @__PURE__ */ jsxs(Link, {
												to: `/perusahaan/${job.companySlug}`,
												className: "font-semibold text-[#182338] dark:text-slate-100 hover:text-[#082B65] dark:hover:text-blue-300 inline-flex items-center gap-1",
												children: [/* @__PURE__ */ jsx("span", { children: job.companyName }), job.companyVerified && /* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400" })]
											}),
											/* @__PURE__ */ jsx("span", {
												className: "text-[#687386] dark:text-slate-500",
												"aria-hidden": "true",
												children: "·"
											}),
											/* @__PURE__ */ jsx("span", {
												className: "font-mono text-xs text-[#687386] dark:text-slate-400",
												children: job.companyId
											})
										]
									})] })]
								}), /* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ jsxs("button", {
										type: "button",
										disabled: savingJob,
										onClick: handleToggleSave,
										className: `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-60 ${saved ? "border-[#082B65] bg-[#082B65] text-white" : "border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700"}`,
										children: [/* @__PURE__ */ jsx(Bookmark, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: savingJob ? "Menyimpan..." : saved ? "Tersimpan" : "Simpan" })]
									}), /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: handleShare,
										className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700",
										children: [/* @__PURE__ */ jsx(Share2, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Bagikan" })]
									})]
								})]
							}),
							feedback && /* @__PURE__ */ jsx("div", {
								className: "mt-4 px-4 py-2.5 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#082B65] dark:text-blue-300",
								children: feedback
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-[#E5EAF1] dark:border-slate-800 text-sm",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [
											/* @__PURE__ */ jsx("span", {
												className: "text-xs text-[#687386] dark:text-slate-400 block",
												children: "Lokasi Kerja"
											}),
											/* @__PURE__ */ jsxs("span", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: [
													job.district,
													", ",
													job.city,
													", ",
													job.province
												]
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
												children: job.workAddress
											})
										] })]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx(Briefcase, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Jenis & Sistem Kerja"
										}), /* @__PURE__ */ jsxs("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: [
												job.jobType,
												" · ",
												job.workSystem
											]
										})] })]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx(GraduationCap, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Pendidikan & Rentang Umur"
										}), /* @__PURE__ */ jsxs("span", {
											className: "font-semibold text-[#182338] dark:text-white tabular-nums",
											children: [
												"Min. ",
												job.minEducation,
												" · ",
												job.minAge,
												"–",
												job.maxAge,
												" tahun"
											]
										})] })]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx(Calendar, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Publikasi & Batas Lamaran"
										}), /* @__PURE__ */ jsxs("span", {
											className: "font-semibold text-[#182338] dark:text-white tabular-nums",
											children: [
												formatIndonesianDate(job.publishedAt || job.createdAt),
												" — s/d ",
												formatIndonesianDate(job.deadline)
											]
										})] })]
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx(Clock, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Estimasi Gaji"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#082B65] dark:text-blue-300 tabular-nums",
											children: formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)
										})] })]
									}),
									job.headcount && /* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx(Users, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Kebutuhan Tenaga Kerja"
										}), /* @__PURE__ */ jsxs("span", {
											className: "font-semibold text-[#182338] dark:text-white tabular-nums",
											children: [job.headcount, " orang"]
										})] })]
									}),
									job.category && /* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx(FolderTree, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Kategori Pekerjaan"
										}), (() => {
											const matchedCat = DEFAULT_JOB_CATEGORIES.find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(job.category));
											const catSlug = matchedCat?.slug || generateSlug(job.category);
											return /* @__PURE__ */ jsxs("div", {
												className: "font-semibold text-[#082B65] dark:text-blue-300 flex flex-wrap items-center gap-x-1.5",
												children: [/* @__PURE__ */ jsx(Link, {
													to: `/kategori/${catSlug}`,
													className: "hover:underline",
													children: matchedCat?.name || job.category
												}), job.subcategory && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
													className: "text-[#687386] dark:text-slate-500",
													"aria-hidden": "true",
													children: "/"
												}), /* @__PURE__ */ jsx(Link, {
													to: `/kategori/${catSlug}?sub=${encodeURIComponent(job.subcategory)}`,
													className: "text-[#182338] dark:text-slate-200 hover:underline",
													children: job.subcategory
												})] })]
											});
										})()] })]
									})
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "pt-6 space-y-6",
								children: [
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white mb-2.5",
										children: "Deskripsi Pekerjaan"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed",
										children: job.description
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white mb-2.5",
										children: "Persyaratan Pelamar"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed",
										children: job.requirements
									})] }),
									job.experience && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white mb-1.5",
										children: "Pengalaman Kerja"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-sm text-[#182338] dark:text-slate-200",
										children: job.experience
									})] })
								]
							})
						]
					}), related.length > 0 && /* @__PURE__ */ jsxs("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-xl font-bold text-[#082B65] dark:text-white",
							children: "Lowongan Terkait"
						}), /* @__PURE__ */ jsx("div", {
							className: "flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0",
							children: related.map((relJob) => /* @__PURE__ */ jsx(JobCard, {
								job: relJob,
								layout: "row"
							}, relJob.id))
						})]
					})]
				}), /* @__PURE__ */ jsxs("aside", {
					className: "lg:col-span-4 space-y-5 lg:sticky lg:top-24",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4",
						children: [
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#082B65] dark:text-white",
								children: "Lamar Pekerjaan Ini"
							}),
							(() => {
								const activeMethod = resolveApplyMethod(job);
								if (activeMethod === "email") return /* @__PURE__ */ jsxs(Fragment, { children: [
									/* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] dark:text-slate-300 leading-relaxed",
										children: [
											"Lamaran dikirim langsung ke email resmi perusahaan (",
											/* @__PURE__ */ jsx("span", {
												className: "font-semibold text-[#182338] dark:text-white break-all",
												children: job.applyEmail
											}),
											") dengan format biodata otomatis dari profil CariKerjaan.web.id Anda."
										]
									}),
									/* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: handleApply,
										className: "w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
										children: [/* @__PURE__ */ jsx(Mail, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Lamar Sekarang via Email" })]
									}),
									job.applyEmail && /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => handleCopyEmail(job.applyEmail || ""),
										className: "w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
										children: [/* @__PURE__ */ jsx(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Salin Alamat Email" })]
									})
								] });
								if (activeMethod === "link") return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-300 leading-relaxed",
									children: "Anda akan diarahkan ke tautan formulir atau halaman rekrutmen resmi yang disediakan oleh perusahaan."
								}), /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: handleApply,
									className: "w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
									children: [/* @__PURE__ */ jsx(ExternalLink, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Lamar Sekarang via Link" })]
								})] });
								return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-300 leading-relaxed",
									children: "Lamaran dikirim langsung ke WhatsApp resmi perusahaan dengan format biodata otomatis dari profil CariKerjaan.web.id Anda."
								}), /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: handleApply,
									className: "w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
									children: [/* @__PURE__ */ jsx(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Lamar Sekarang via WhatsApp" })]
								})] });
							})(),
							!firebaseUser && /* @__PURE__ */ jsxs(Link, {
								to: `/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`,
								className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-white hover:bg-[#E5EAF1] dark:hover:bg-slate-700 transition-colors",
								children: [/* @__PURE__ */ jsx(GoogleLogo, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Masuk / Daftar Pelamar" })]
							}),
							/* @__PURE__ */ jsxs(Link, {
								to: `/laporan?companyId=${encodeURIComponent(job.companyId)}&jobId=${encodeURIComponent(job.id)}`,
								className: "w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors",
								children: [/* @__PURE__ */ jsx(Flag, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Laporkan Lowongan Bermasalah" })]
							})
						]
					}), /* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 space-y-3",
						children: [
							/* @__PURE__ */ jsx("h3", {
								className: "text-sm font-bold text-[#182338] dark:text-white",
								children: "Informasi Perusahaan"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm font-semibold text-[#082B65] dark:text-blue-300",
								children: job.companyName
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-xs font-mono text-[#687386] dark:text-slate-400",
								children: ["ID: ", job.companyId]
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: [
									"Status Verifikasi:",
									" ",
									/* @__PURE__ */ jsx("strong", {
										className: "text-[#182338] dark:text-white",
										children: job.companyVerified ? "Terverifikasi" : "Belum Terverifikasi"
									})
								]
							}),
							/* @__PURE__ */ jsx(Link, {
								to: `/perusahaan/${job.companySlug}`,
								className: "inline-block text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
								children: "Lihat Profil Perusahaan"
							})
						]
					})]
				})]
			})]
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "job_detail"
		})
	] });
}
// src/pages/CategoriesPage.tsx
var FALLBACK_CATEGORIES = DEFAULT_JOB_CATEGORIES.map((c, idx) => ({
	id: c.slug,
	name: c.name,
	slug: c.slug,
	iconName: c.iconName,
	subcategories: [...c.subcategories],
	isActive: true,
	order: idx + 1,
	createdAt: "",
	updatedAt: ""
}));
function lookupCategoryCount(counts, cat) {
	return counts[normalizeCategoryKey(cat.name)] ?? counts[cat.slug.toLowerCase()] ?? counts[cat.name.toLowerCase()] ?? 0;
}
function CategoriesPage() {
	const ssrData = useSsrData();
	const hasSsrCategories = Boolean(ssrData && Array.isArray(ssrData.categories));
	const [categories, setCategories] = useState(() => ssrData?.categories && ssrData.categories.length > 0 ? ssrData.categories : FALLBACK_CATEGORIES);
	const [jobCounts, setJobCounts] = useState(() => ssrData?.categoryCounts || {});
	const [totalActiveJobs, setTotalActiveJobs] = useState(() => ssrData?.totalActiveJobs || 0);
	const [searchTerm, setSearchTerm] = useState("");
	const [loading, setLoading] = useState(!hasSsrCategories);
	useEffect(() => {
		let active = true;
		Promise.all([getActiveCategories(), getCategoryJobCounts()]).then(([cats, countResult]) => {
			if (!active) return;
			if (cats.length > 0) setCategories(cats);
			setJobCounts(countResult.counts);
			setTotalActiveJobs(countResult.totalActiveJobs);
		}).catch(() => {}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const filteredCategories = useMemo(() => {
		const q = searchTerm.trim().toLowerCase();
		if (!q) return categories;
		return categories.filter((cat) => {
			if (cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q)) return true;
			return (cat.subcategories || []).some((sub) => sub.toLowerCase().includes(q));
		});
	}, [categories, searchTerm]);
	const structuredData = {
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Kategori Pekerjaan Indonesia — CariKerjaan.web.id",
		url: `${SITE_CONFIG.domain}/kategori`,
		description: "Direktori lengkap 40+ kategori dan subkategori pekerjaan profesional di Indonesia beserta jumlah lowongan aktif."
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Semua Kategori Pekerjaan Indonesia — CariKerjaan.web.id",
			description: "Telusuri 40 kategori pekerjaan profesional di Indonesia lengkap dengan subkategori dan jumlah lowongan aktif terbaru.",
			canonicalPath: "/kategori",
			structuredData
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8 lg:py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kategori Pekerjaan" }] }),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
							className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
							children: "Direktori Kategori Pekerjaan"
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#687386] dark:text-slate-300 mt-1.5 max-w-2xl",
							children: [
								"Temukan lowongan berdasarkan ",
								categories.length,
								" bidang pekerjaan utama dan subkategori profesi di seluruh Indonesia."
							]
						})] }), /* @__PURE__ */ jsxs("p", {
							className: "text-xs font-semibold text-[#082B65] dark:text-blue-300 tabular-nums",
							children: [totalActiveJobs, " lowongan aktif tersedia"]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-6 max-w-xl relative",
						children: [
							/* @__PURE__ */ jsx(Search, {
								className: "w-4 h-4 text-[#687386] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ jsx("input", {
								type: "text",
								value: searchTerm,
								onChange: (e) => setSearchTerm(e.target.value),
								placeholder: "Cari kategori atau subkategori (misal: IT, Akuntansi, Barista, Admin)...",
								"aria-label": "Cari kategori pekerjaan",
								className: "w-full pl-10 pr-10 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
							}),
							searchTerm && /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => setSearchTerm(""),
								"aria-label": "Hapus pencarian kategori",
								className: "absolute right-3 top-1/2 -translate-y-1/2 text-[#687386] hover:text-[#182338] dark:text-slate-400 dark:hover:text-white",
								children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
							})
						]
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(RealLoadingBar, { active: loading }),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "jobs"
		}),
		/* @__PURE__ */ jsxs("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between gap-4 pb-4 border-b border-[#E5EAF1] dark:border-slate-800 mb-2",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "text-xs text-[#687386] dark:text-slate-400 tabular-nums",
					children: [
						"Menampilkan ",
						filteredCategories.length,
						" dari ",
						categories.length,
						" kategori pekerjaan"
					]
				}), /* @__PURE__ */ jsxs(Link, {
					to: "/lowongan",
					className: "inline-flex items-center gap-1 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
					children: [/* @__PURE__ */ jsx("span", { children: "Lihat Semua Lowongan" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-3.5 h-3.5" })]
				})]
			}), filteredCategories.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "Kategori Tidak Ditemukan",
				description: `Tidak ada kategori atau subkategori yang cocok dengan kata kunci "${searchTerm}".`,
				actionLabel: "Tampilkan Semua Kategori",
				onAction: () => setSearchTerm("")
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8",
				children: filteredCategories.map((cat) => {
					const count = lookupCategoryCount(jobCounts, cat);
					const subs = cat.subcategories || [];
					return /* @__PURE__ */ jsxs("div", {
						className: "py-4 border-b border-[#E5EAF1] dark:border-slate-800 flex flex-col justify-between gap-2",
						children: [/* @__PURE__ */ jsxs(Link, {
							to: `/kategori/${cat.slug}`,
							className: "group flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-2.5 min-w-0",
								children: [/* @__PURE__ */ jsx(CategoryIcon, {
									iconName: cat.iconName,
									className: "w-4 h-4 text-[#082B65] dark:text-blue-400 group-hover:text-[#FF8A00] transition-colors shrink-0"
								}), /* @__PURE__ */ jsx("span", {
									className: "text-sm font-semibold text-[#182338] dark:text-slate-100 group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors truncate",
									children: cat.name
								})]
							}), /* @__PURE__ */ jsxs("span", {
								className: "text-xs font-medium text-[#687386] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0",
								children: [count, " lowongan"]
							})]
						}), subs.length > 0 && /* @__PURE__ */ jsx("div", {
							className: "pl-6.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#687386] dark:text-slate-400",
							children: subs.slice(0, 4).map((sub, idx) => /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-2",
								children: [/* @__PURE__ */ jsx(Link, {
									to: `/kategori/${cat.slug}?sub=${encodeURIComponent(sub)}`,
									className: "hover:text-[#082B65] dark:hover:text-blue-300 hover:underline transition-colors",
									children: sub
								}), idx < Math.min(subs.length, 4) - 1 && /* @__PURE__ */ jsx("span", {
									"aria-hidden": "true",
									className: "text-[#CBD5E1] dark:text-slate-700",
									children: "·"
								})]
							}, sub))
						})]
					}, cat.id);
				})
			})]
		})
	] });
}
function CategoryDetailPage() {
	const { slug = "" } = useParams();
	const [searchParams, setSearchParams] = useSearchParams();
	const ssrData = useSsrData();
	const hasFilterParams = useMemo(() => {
		return [
			"q",
			"provinsi",
			"sub",
			"kota",
			"pendidikan",
			"tipe",
			"sistem",
			"gaji",
			"hari",
			"page"
		].some((k) => Boolean(searchParams.get(k)?.trim()));
	}, [searchParams]);
	const initialCategory = useMemo(() => {
		if (ssrData?.category) return ssrData.category;
		if (ssrData?.notFound) return null;
		return FALLBACK_CATEGORIES.find((c) => c.slug === slug) || null;
	}, [ssrData, slug]);
	const [category, setCategory] = useState(initialCategory);
	const [allCategories, setAllCategories] = useState(() => ssrData?.categories && ssrData.categories.length > 0 ? ssrData.categories : FALLBACK_CATEGORIES);
	const [catLoading, setCatLoading] = useState(() => !ssrData?.category && !ssrData?.notFound);
	const [catFetchError, setCatFetchError] = useState(null);
	const [catNotFound, setCatNotFound] = useState(() => Boolean(ssrData?.notFound));
	const [filters, setFilters] = useState(() => ({
		query: searchParams.get("q") || "",
		province: searchParams.get("provinsi") || "",
		category: initialCategory?.name || "",
		subcategory: searchParams.get("sub") || ""
	}));
	const hasSsrCatJobs = Boolean(!hasFilterParams && ssrData && Array.isArray(ssrData.jobs));
	const [jobs, setJobs] = useState(() => hasSsrCatJobs ? ssrData?.jobs || [] : []);
	const [loadingJobs, setLoadingJobs] = useState(!hasSsrCatJobs);
	const [error, setError] = useState(null);
	const [cursorStack, setCursorStack] = useState([null]);
	const [currentPage, setCurrentPage] = useState(1);
	const [hasMore, setHasMore] = useState(false);
	useEffect(() => {
		let active = true;
		if (!ssrData?.category && !ssrData?.notFound) setCatLoading(true);
		setCatFetchError(null);
		Promise.all([getCategoryBySlug(slug), getActiveCategories()]).then(([found, cats]) => {
			if (!active) return;
			if (cats.length > 0) setAllCategories(cats);
			if (!found) {
				setCategory(null);
				setCatNotFound(true);
			} else {
				setCatNotFound(false);
				setCategory(found);
				setFilters((prev) => ({
					...prev,
					category: found.name
				}));
			}
		}).catch((err) => {
			if (!active) return;
			if (!ssrData?.category) setCatFetchError(err instanceof Error ? err.message : "Gagal memuat informasi kategori.");
		}).finally(() => {
			if (active) setCatLoading(false);
		});
		return () => {
			active = false;
		};
	}, [slug, ssrData]);
	useEffect(() => {
		const urlSub = searchParams.get("sub") || "";
		const urlQ = searchParams.get("q") || "";
		const urlProv = searchParams.get("provinsi") || "";
		setFilters((prev) => {
			if (prev.subcategory === urlSub && prev.query === urlQ && prev.province === urlProv) return prev;
			return {
				...prev,
				query: urlQ,
				province: urlProv,
				subcategory: urlSub
			};
		});
	}, [searchParams]);
	const loadJobs = useCallback(async (pageIdx, cursor, activeFilters) => {
		if (!activeFilters.category) {
			setJobs([]);
			setLoadingJobs(false);
			return;
		}
		setLoadingJobs(true);
		setError(null);
		try {
			const res = await getPublicJobs({
				pageSize: 12,
				cursor,
				filters: activeFilters
			});
			setJobs(res.jobs);
			setHasMore(res.hasMore);
			if (res.lastCursor) {
				const nextCursor = res.lastCursor;
				setCursorStack((prev) => prev.length === pageIdx ? [...prev, nextCursor] : prev);
			}
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal memuat daftar lowongan kategori.");
		} finally {
			setLoadingJobs(false);
		}
	}, []);
	useEffect(() => {
		if (!category) return;
		loadJobs(1, null, {
			...filters,
			category: category.name
		});
	}, [
		category,
		filters,
		loadJobs
	]);
	const handleFilterChange = (next) => {
		setCurrentPage(1);
		setCursorStack([null]);
		const enforced = {
			...next,
			category: next.category || category?.name || ""
		};
		setFilters(enforced);
		const params = new URLSearchParams();
		if (enforced.query) params.set("q", enforced.query);
		if (enforced.province) params.set("provinsi", enforced.province);
		if (enforced.subcategory) params.set("sub", enforced.subcategory);
		setSearchParams(params);
	};
	const handleSelectSubcategory = (subName) => {
		const nextSub = filters.subcategory === subName ? "" : subName;
		handleFilterChange({
			...filters,
			subcategory: nextSub
		});
	};
	const handleReset = () => {
		setCurrentPage(1);
		setCursorStack([null]);
		setFilters({
			category: category?.name || "",
			subcategory: ""
		});
		setSearchParams({});
	};
	if (catFetchError && !category) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Kategori Pekerjaan — CariKerjaan.web.id",
			description: "Informasi lowongan berdasarkan kategori pekerjaan di CariKerjaan.web.id.",
			canonicalPath: `/kategori/${slug}`,
			noindex: false
		}), /* @__PURE__ */ jsx(ErrorState, {
			message: catFetchError,
			onRetry: () => window.location.reload()
		})]
	});
	if (!catLoading && !category || catNotFound) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Kategori Pekerjaan Tidak Ditemukan",
			description: "Kategori pekerjaan yang Anda cari tidak tersedia atau sudah dinonaktifkan.",
			canonicalPath: `/kategori/${slug}`,
			noindex: true
		}), /* @__PURE__ */ jsx(EmptyState, {
			title: "Kategori Pekerjaan Tidak Ditemukan",
			description: "Kategori yang Anda tuju tidak tersedia atau sudah dinonaktifkan.",
			actionLabel: "Lihat Semua Kategori",
			actionTo: "/kategori"
		})]
	});
	const activeCategoryName = category?.name || "Kategori Pekerjaan";
	const activeSubcategories = category?.subcategories || [];
	const structuredData = [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: `Lowongan Kerja ${activeCategoryName}`,
		url: `${SITE_CONFIG.domain}/kategori/${category?.slug || slug}`,
		description: `Daftar lowongan kerja terbaru bidang ${activeCategoryName} di Indonesia dari perusahaan resmi dan terkurasi.`
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Beranda",
				item: `${SITE_CONFIG.domain}/beranda`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Kategori Pekerjaan",
				item: `${SITE_CONFIG.domain}/kategori`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: activeCategoryName,
				item: `${SITE_CONFIG.domain}/kategori/${category?.slug || slug}`
			}
		]
	}];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: `Lowongan Kerja ${activeCategoryName} Terbaru`,
			description: `Temukan lowongan kerja bidang ${activeCategoryName}${activeSubcategories.length > 0 ? ` (${activeSubcategories.slice(0, 3).join(", ")})` : ""} terbaru di seluruh Indonesia melalui CariKerjaan.web.id.`,
			canonicalPath: `/kategori/${category?.slug || generateSlug(activeCategoryName)}`,
			noindex: hasFilterParams,
			structuredData
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [
						{
							label: "Beranda",
							to: "/beranda"
						},
						{
							label: "Kategori",
							to: "/kategori"
						},
						{ label: activeCategoryName }
					] }),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ jsx(CategoryIcon, {
								iconName: category?.iconName,
								className: "w-7 h-7 text-[#082B65] dark:text-blue-400 mt-1 shrink-0"
							}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h1", {
								className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
								children: ["Lowongan ", activeCategoryName]
							}), /* @__PURE__ */ jsxs("p", {
								className: "text-sm text-[#687386] dark:text-slate-300 mt-1",
								children: [
									"Jelajahi peluang karir aktif bidang ",
									activeCategoryName,
									" dari perusahaan resmi di seluruh Indonesia."
								]
							})] })]
						}), /* @__PURE__ */ jsxs(Link, {
							to: "/kategori",
							className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
							children: [/* @__PURE__ */ jsx(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Semua Kategori" })]
						})]
					}),
					activeSubcategories.length > 0 && /* @__PURE__ */ jsxs("div", {
						className: "mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#E5EAF1] dark:border-slate-800 pb-3",
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "text-xs font-semibold text-[#687386] dark:text-slate-400",
								children: "Subkategori:"
							}),
							/* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => handleSelectSubcategory(""),
								className: `text-xs font-semibold pb-0.5 border-b-2 transition-colors ${!filters.subcategory ? "border-[#FF8A00] text-[#082B65] dark:text-white" : "border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white"}`,
								children: "Semua"
							}),
							activeSubcategories.map((sub) => {
								const activeSub = filters.subcategory?.toLowerCase() === sub.toLowerCase();
								return /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => handleSelectSubcategory(sub),
									className: `text-xs font-medium pb-0.5 border-b-2 transition-colors ${activeSub ? "border-[#FF8A00] text-[#082B65] dark:text-white font-semibold" : "border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white"}`,
									children: sub
								}, sub);
							})
						]
					}),
					/* @__PURE__ */ jsx(SearchBar, {
						initialQuery: filters.query || "",
						initialProvince: filters.province || "",
						onSearch: ({ query, province }) => handleFilterChange({
							...filters,
							query,
							province
						})
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(RealLoadingBar, { active: loadingJobs || catLoading }),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "jobs"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsx("div", {
					className: "lg:col-span-3",
					children: /* @__PURE__ */ jsx(FilterPanel, {
						filters,
						categories: allCategories.map((c) => c.name),
						categoryItems: allCategories,
						onChange: handleFilterChange,
						onReset: handleReset
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-9 space-y-6",
					children: [/* @__PURE__ */ jsx("div", {
						className: "flex items-center justify-between flex-wrap gap-2",
						children: /* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 tabular-nums",
							children: [
								"Menampilkan ",
								jobs.length,
								" lowongan aktif untuk",
								" ",
								/* @__PURE__ */ jsx("span", {
									className: "font-semibold text-[#182338] dark:text-white",
									children: activeCategoryName
								}),
								filters.subcategory ? ` (${filters.subcategory})` : ""
							]
						})
					}), error ? /* @__PURE__ */ jsx(ErrorState, {
						message: error,
						onRetry: () => loadJobs(currentPage, cursorStack[currentPage - 1] || null, {
							...filters,
							category: activeCategoryName
						})
					}) : loadingJobs ? /* @__PURE__ */ jsx(LoadingSkeleton, {
						rows: 6,
						variant: "cards"
					}) : jobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
						title: `Belum Ada Lowongan ${activeCategoryName}`,
						description: filters.subcategory ? `Belum ada lowongan aktif untuk subkategori "${filters.subcategory}". Coba tampilkan semua subkategori atau cari di kategori lainnya.` : `Saat ini belum ada lowongan aktif pada kategori ${activeCategoryName}. Coba lihat semua lowongan atau pilih kategori lain.`,
						actionLabel: filters.subcategory ? "Tampilkan Semua Subkategori" : "Lihat Semua Lowongan",
						onAction: filters.subcategory ? handleReset : void 0,
						actionTo: filters.subcategory ? void 0 : "/lowongan"
					}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
						className: "space-y-6",
						children: Array.from({ length: Math.ceil(jobs.length / 6) }, (_, rowIdx) => /* @__PURE__ */ jsx("div", {
							className: "flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0",
							children: jobs.slice(rowIdx * 6, rowIdx * 6 + 6).map((job) => /* @__PURE__ */ jsx(JobCard, {
								job,
								layout: "row"
							}, job.id))
						}, rowIdx))
					}), /* @__PURE__ */ jsx(Pagination, {
						currentPage,
						hasPrev: currentPage > 1,
						hasNext: hasMore,
						onPrev: () => {
							if (currentPage <= 1) return;
							const prevPage = currentPage - 1;
							setCurrentPage(prevPage);
							loadJobs(prevPage, cursorStack[prevPage - 1] || null, {
								...filters,
								category: activeCategoryName
							});
						},
						onNext: () => {
							const nextPage = currentPage + 1;
							setCurrentPage(nextPage);
							loadJobs(nextPage, cursorStack[nextPage - 1] || null, {
								...filters,
								category: activeCategoryName
							});
						},
						loading: loadingJobs
					})] })]
				})]
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "jobs"
		})
	] });
}
// src/components/common/StatusBadge.tsx
var STATUS_MAP = {
	draft: {
		label: "Draf",
		colorClass: "text-[#687386] dark:text-slate-300 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700",
		Icon: FileEdit
	},
	pending: {
		label: "Menunggu Moderasi",
		colorClass: "text-[#B45309] dark:text-amber-300 bg-[#FFFBEB] dark:bg-amber-950/50 border-[#FDE68A] dark:border-amber-800/60",
		Icon: Clock
	},
	approved: {
		label: "Disetujui",
		colorClass: "text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/60",
		Icon: CheckCircle2
	},
	published: {
		label: "Diterbitkan",
		colorClass: "text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/60",
		Icon: CheckCircle2
	},
	rejected: {
		label: "Ditolak",
		colorClass: "text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60",
		Icon: XCircle
	},
	ditolak: {
		label: "Ditolak",
		colorClass: "text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60",
		Icon: XCircle
	},
	suspended: {
		label: "Ditangguhkan",
		colorClass: "text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60",
		Icon: Ban
	},
	closed: {
		label: "Ditutup",
		colorClass: "text-[#475569] dark:text-slate-300 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700",
		Icon: XCircle
	},
	expired: {
		label: "Kedaluwarsa",
		colorClass: "text-[#687386] dark:text-slate-400 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700",
		Icon: Clock
	},
	verified: {
		label: "Terverifikasi",
		colorClass: "text-[#082B65] dark:text-sky-300 bg-[#EFF6FF] dark:bg-sky-950/50 border-[#BFDBFE] dark:border-sky-800/60",
		Icon: ShieldCheck
	},
	revoked: {
		label: "Verifikasi Dicabut",
		colorClass: "text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60",
		Icon: AlertCircle
	},
	active: {
		label: "Aktif",
		colorClass: "text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/60",
		Icon: CheckCircle2
	},
	blocked: {
		label: "Diblokir",
		colorClass: "text-[#B91C1C] dark:text-red-300 bg-[#FEF2F2] dark:bg-red-950/50 border-[#FECACA] dark:border-red-800/60",
		Icon: Ban
	},
	baru: {
		label: "Baru",
		colorClass: "text-[#082B65] dark:text-sky-300 bg-[#EFF6FF] dark:bg-sky-950/50 border-[#BFDBFE] dark:border-sky-800/60",
		Icon: AlertCircle
	},
	sedang_diperiksa: {
		label: "Sedang Diperiksa",
		colorClass: "text-[#B45309] dark:text-amber-300 bg-[#FFFBEB] dark:bg-amber-950/50 border-[#FDE68A] dark:border-amber-800/60",
		Icon: Clock
	},
	ditindaklanjuti: {
		label: "Ditindaklanjuti",
		colorClass: "text-[#082B65] dark:text-sky-300 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700",
		Icon: ShieldCheck
	},
	selesai: {
		label: "Selesai",
		colorClass: "text-[#15803D] dark:text-emerald-300 bg-[#F0FDF4] dark:bg-emerald-950/50 border-[#BBF7D0] dark:border-emerald-800/60",
		Icon: CheckCircle2
	}
};
function StatusBadge({ status }) {
	const entry = STATUS_MAP[status] || {
		label: status,
		colorClass: "text-[#687386] dark:text-slate-300 bg-[#F3F6FA] dark:bg-slate-800 border-[#E5EAF1] dark:border-slate-700",
		Icon: AlertCircle
	};
	const { Icon } = entry;
	return /* @__PURE__ */ jsxs("span", {
		className: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${entry.colorClass}`,
		children: [/* @__PURE__ */ jsx(Icon, {
			className: "w-3.5 h-3.5 shrink-0",
			"aria-hidden": "true"
		}), /* @__PURE__ */ jsx("span", { children: entry.label })]
	});
}
// src/pages/CompaniesPage.tsx
function CompaniesPage() {
	const ssrData = useSsrData();
	const hasSsrCompanies = Boolean(ssrData && Array.isArray(ssrData.companies));
	const [companies, setCompanies] = useState(() => ssrData?.companies || []);
	const [loading, setLoading] = useState(!hasSsrCompanies);
	const [queryText, setQueryText] = useState("");
	const [province, setProvince] = useState("");
	useEffect(() => {
		let active = true;
		const isFiltering = Boolean(queryText.trim() || province);
		if (!hasSsrCompanies || isFiltering) setLoading(true);
		getPublicCompanies({
			queryText,
			province,
			pageLimit: 60
		}).then((res) => {
			if (active) setCompanies(res);
		}).catch(() => {
			if (active && isFiltering) setCompanies([]);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		queryText,
		province,
		hasSsrCompanies
	]);
	const companiesSchema = [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Daftar Perusahaan & Penerbit Lowongan Indonesia",
		url: `${SITE_CONFIG.domain}/perusahaan`,
		description: "Telusuri profil perusahaan dan penerbit lowongan kerja resmi di seluruh Indonesia beserta ID CKWI dan status verifikasinya."
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Beranda",
			item: `${SITE_CONFIG.domain}/beranda`
		}, {
			"@type": "ListItem",
			position: 2,
			name: "Perusahaan",
			item: `${SITE_CONFIG.domain}/perusahaan`
		}]
	}];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Daftar Perusahaan & Penerbit Lowongan",
			description: "Telusuri profil perusahaan dan penerbit lowongan kerja resmi di seluruh Indonesia beserta ID CKWI dan status verifikasinya.",
			canonicalPath: "/perusahaan",
			structuredData: companiesSchema
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Perusahaan" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Daftar Perusahaan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-1 mb-6",
						children: "Periksa profil perusahaan, lokasi, ID CKWI, dan lowongan aktif yang tersedia."
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-2.5 flex flex-col sm:flex-row gap-2",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex-1 flex items-center gap-2 px-3 py-2",
							children: [/* @__PURE__ */ jsx(Search, { className: "w-4 h-4 text-[#687386] dark:text-slate-400" }), /* @__PURE__ */ jsx("input", {
								type: "text",
								value: queryText,
								onChange: (e) => setQueryText(e.target.value),
								placeholder: "Cari nama perusahaan atau ID CKWI...",
								"aria-label": "Cari nama perusahaan atau ID CKWI",
								className: "w-full text-sm text-[#182338] dark:text-white placeholder:text-[#687386] dark:placeholder:text-slate-400 bg-transparent focus:outline-none"
							})]
						}), /* @__PURE__ */ jsxs("select", {
							value: province,
							onChange: (e) => setProvince(e.target.value),
							"aria-label": "Filter wilayah provinsi",
							className: "sm:w-56 px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm bg-white dark:bg-slate-900 text-[#182338] dark:text-white",
							children: [/* @__PURE__ */ jsx("option", {
								value: "",
								children: "Semua Provinsi"
							}), INDONESIAN_PROVINCES.map((p) => /* @__PURE__ */ jsx("option", {
								value: p,
								children: p
							}, p))]
						})]
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(RealLoadingBar, { active: loading }),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "companies"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
				rows: 6,
				variant: "cards"
			}) : companies.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "Belum Ada Perusahaan Ditemukan",
				description: "Belum ada profil perusahaan yang sesuai dengan filter wilayah atau kata kunci tersebut."
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
				children: companies.map((c) => /* @__PURE__ */ jsx(CompanyCard, { company: c }, c.uid))
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "companies"
		})
	] });
}
function CompanyDetailPage() {
	const { slug } = useParams();
	const ssrData = useSsrData();
	const hasSsrResolution = Boolean(ssrData && (ssrData.company || ssrData.notFound || ssrData.fetchFailed));
	const [company, setCompany] = useState(() => ssrData?.company ?? null);
	const [jobs, setJobs] = useState(() => ssrData?.jobs || []);
	const [loading, setLoading] = useState(!hasSsrResolution);
	const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
	const [fetchError, setFetchError] = useState(() => ssrData?.fetchFailed ? "Gagal memuat profil perusahaan. Silakan coba lagi." : null);
	const [reloadTick, setReloadTick] = useState(0);
	useEffect(() => {
		let active = true;
		if (!slug) {
			setLoading(false);
			setNotFound(true);
			return;
		}
		if (!ssrData?.company && !ssrData?.notFound) setLoading(true);
		setFetchError(null);
		getCompanyBySlug(slug).then((res) => {
			if (!active) return;
			if (!res?.company) {
				setCompany(null);
				setJobs([]);
				setNotFound(true);
			} else {
				setNotFound(false);
				setCompany(res.company);
				setJobs(res.jobs || []);
			}
		}).catch((err) => {
			if (!active) return;
			if (!ssrData?.company) setFetchError(err instanceof Error ? err.message : "Gagal memuat profil perusahaan. Silakan coba lagi.");
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		slug,
		reloadTick,
		ssrData
	]);
	if (loading && !company && !notFound) return /* @__PURE__ */ jsx("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { variant: "detail" })
	});
	if (fetchError && !company) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Profil Perusahaan — CariKerjaan.web.id",
			description: "Profil resmi perusahaan dan daftar lowongan aktif di CariKerjaan.web.id.",
			canonicalPath: `/perusahaan/${slug || ""}`,
			noindex: false
		}), /* @__PURE__ */ jsx(ErrorState, {
			message: fetchError,
			onRetry: () => setReloadTick((prev) => prev + 1)
		})]
	});
	if (notFound || !company) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Perusahaan Tidak Ditemukan",
			description: "Profil perusahaan yang Anda cari tidak tersedia.",
			canonicalPath: `/perusahaan/${slug || ""}`,
			noindex: true
		}), /* @__PURE__ */ jsx(EmptyState, {
			title: "Perusahaan Tidak Ditemukan",
			description: "Profil perusahaan ini mungkin tidak aktif atau alamat URL tidak valid.",
			actionLabel: "Kembali ke Daftar Perusahaan",
			actionTo: "/perusahaan"
		})]
	});
	const logoSrc = optimizeCloudinaryUrl(company.logoUrl, {
		width: 180,
		height: 180,
		crop: "fit"
	});
	const socialLinks = [
		{
			label: "Instagram",
			url: company.instagram
		},
		{
			label: "TikTok",
			url: company.tiktok
		},
		{
			label: "Facebook",
			url: company.facebook
		},
		{
			label: "X / Twitter",
			url: company.twitter
		}
	].filter((item) => isSafeHttpUrl(item.url));
	const companyOrgSchema = {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: company.companyName,
		identifier: company.companyId,
		url: `${SITE_CONFIG.domain}/perusahaan/${company.slug}`,
		...company.logoUrl ? { logo: company.logoUrl } : {},
		address: {
			"@type": "PostalAddress",
			streetAddress: company.address,
			addressLocality: company.city,
			addressRegion: company.province,
			addressCountry: "ID"
		}
	};
	const breadcrumbSchema = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Beranda",
				item: `${SITE_CONFIG.domain}/beranda`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Perusahaan",
				item: `${SITE_CONFIG.domain}/perusahaan`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: company.companyName,
				item: `${SITE_CONFIG.domain}/perusahaan/${company.slug}`
			}
		]
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: `${company.companyName} (${company.companyId})`,
			description: `Profil resmi ${company.companyName} di ${company.city}, ${company.province}. Cek status verifikasi dan daftar lowongan kerja aktif.`,
			canonicalPath: `/perusahaan/${company.slug}`,
			image: company.logoUrl || void 0,
			structuredData: [companyOrgSchema, breadcrumbSchema]
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "companies"
		}),
		/* @__PURE__ */ jsxs("div", {
			className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8",
			children: [
				/* @__PURE__ */ jsx(Breadcrumb, { items: [
					{
						label: "Beranda",
						to: "/beranda"
					},
					{
						label: "Perusahaan",
						to: "/perusahaan"
					},
					{ label: company.companyName }
				] }),
				/* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-8",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-start gap-4",
							children: [logoSrc ? /* @__PURE__ */ jsx("img", {
								src: logoSrc,
								alt: `Logo ${company.companyName}`,
								className: "w-20 h-20 rounded-xl object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1.5 shrink-0",
								referrerPolicy: "no-referrer"
							}) : /* @__PURE__ */ jsx("div", {
								className: "w-20 h-20 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400",
								children: /* @__PURE__ */ jsx(Building2, { className: "w-8 h-8" })
							}), /* @__PURE__ */ jsxs("div", { children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center flex-wrap gap-2",
									children: [/* @__PURE__ */ jsx("h1", {
										className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
										children: company.companyName
									}), company.verificationStatus === "verified" && /* @__PURE__ */ jsx(ShieldCheck, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400" })]
								}),
								/* @__PURE__ */ jsxs("p", {
									className: "text-sm font-mono text-[#687386] dark:text-slate-400 mt-1",
									children: [
										"ID Perusahaan:",
										" ",
										/* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: company.companyId
										})
									]
								}),
								/* @__PURE__ */ jsx("div", {
									className: "mt-2",
									children: /* @__PURE__ */ jsx(StatusBadge, { status: company.verificationStatus })
								})
							] })]
						}), /* @__PURE__ */ jsx(Link, {
							to: `/laporan?companyId=${encodeURIComponent(company.companyId)}`,
							className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:text-[#B91C1C] hover:border-[#FECACA] self-start sm:self-center",
							children: "Laporkan Perusahaan Ini"
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 md:grid-cols-3 gap-6 pt-6",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "md:col-span-2 space-y-4",
							children: [/* @__PURE__ */ jsx("h2", {
								className: "text-lg font-bold text-[#182338] dark:text-white",
								children: "Tentang Perusahaan"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed",
								children: company.description
							})]
						}), /* @__PURE__ */ jsxs("div", {
							className: "space-y-4 bg-[#F3F6FA] dark:bg-slate-800/70 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-5 text-sm",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-2.5",
									children: [/* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [
										/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Lokasi"
										}),
										/* @__PURE__ */ jsxs("span", {
											className: "font-medium text-[#182338] dark:text-white",
											children: [
												company.district,
												", ",
												company.city,
												", ",
												company.province
											]
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
											children: company.address
										})
									] })]
								}),
								isSafeHttpUrl(company.website) && /* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-2.5",
									children: [/* @__PURE__ */ jsx(Globe, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Website Resmi"
									}), /* @__PURE__ */ jsx("a", {
										href: company.website,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline break-all",
										children: company.website
									})] })]
								}),
								socialLinks.length > 0 && /* @__PURE__ */ jsxs("div", {
									className: "pt-2 border-t border-[#E5EAF1] dark:border-slate-700",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block mb-2",
										children: "Media Sosial"
									}), /* @__PURE__ */ jsx("div", {
										className: "flex flex-wrap gap-2",
										children: socialLinks.map((soc) => /* @__PURE__ */ jsx("a", {
											href: soc.url,
											target: "_blank",
											rel: "noopener noreferrer",
											className: "px-3 py-1 rounded-md bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#082B65] hover:text-white transition-colors",
											children: soc.label
										}, soc.label))
									})]
								})
							]
						})]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ jsxs("h2", {
						className: "text-xl font-bold text-[#082B65] dark:text-white",
						children: [
							"Lowongan Aktif (",
							jobs.length,
							")"
						]
					}), jobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
						title: "Belum Ada Lowongan Aktif",
						description: "Perusahaan ini belum memiliki lowongan aktif yang sedang dibuka saat ini."
					}) : /* @__PURE__ */ jsx("div", {
						className: "flex items-stretch gap-3 sm:gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-1 -mx-4 px-4 sm:mx-0 sm:px-0",
						children: jobs.map((job) => /* @__PURE__ */ jsx(JobCard, {
							job,
							layout: "row"
						}, job.id))
					})]
				})
			]
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "companies"
		})
	] });
}
// src/pages/ArticlesPage.tsx
function ArticlesPage() {
	const ssrData = useSsrData();
	const hasSsrArticles = Boolean(ssrData && Array.isArray(ssrData.articles));
	const [articles, setArticles] = useState(() => ssrData?.articles || []);
	const [loading, setLoading] = useState(!hasSsrArticles);
	useEffect(() => {
		let active = true;
		getPublishedArticles(30).then((res) => {
			if (active) setArticles(res);
		}).catch(() => {}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const articlesSchema = [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Artikel & Panduan Karir CariKerjaan.web.id",
		url: `${SITE_CONFIG.domain}/artikel`,
		description: "Kumpulan artikel karir, panduan melamar kerja, persiapan wawancara, dan tips profesional dari CariKerjaan.web.id."
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Beranda",
			item: `${SITE_CONFIG.domain}/beranda`
		}, {
			"@type": "ListItem",
			position: 2,
			name: "Artikel",
			item: `${SITE_CONFIG.domain}/artikel`
		}]
	}];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Artikel & Panduan Karir",
			description: "Kumpulan artikel karir, panduan melamar kerja, persiapan wawancara, dan tips profesional dari CariKerjaan.web.id.",
			canonicalPath: "/artikel",
			structuredData: articlesSchema
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Artikel" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Artikel & Panduan Karir"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Wawasan seputar dunia kerja, penyusunan lamaran, dan pengembangan profesional."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "articles"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
				rows: 3,
				variant: "cards",
				label: "Memuat artikel karir..."
			}) : articles.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "Belum Ada Artikel Diterbitkan",
				description: "Artikel panduan karir yang diterbitkan melalui CMS admin akan muncul di halaman ini."
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
				children: articles.map((art) => /* @__PURE__ */ jsxs("article", {
					className: `border border-[#E5EAF1] dark:border-slate-800 ${art.thumbnailUrl ? "rounded-t-none rounded-b-xl" : "rounded-xl"} bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`,
					children: [/* @__PURE__ */ jsxs("div", { children: [art.thumbnailUrl && /* @__PURE__ */ jsx(Link, {
						to: `/artikel/${art.slug}`,
						className: "block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800",
						children: /* @__PURE__ */ jsx("img", {
							src: art.thumbnailUrl,
							alt: art.title,
							className: "w-full h-auto object-contain rounded-none",
							referrerPolicy: "no-referrer"
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ jsxs("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: [
									art.author,
									" · ",
									formatIndonesianDate(art.publishedAt || art.createdAt)
								]
							}),
							/* @__PURE__ */ jsx(Link, {
								to: `/artikel/${art.slug}`,
								className: "block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-2 leading-snug",
								children: art.title
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed",
								children: art.summary
							})
						]
					})] }), /* @__PURE__ */ jsx("div", {
						className: "px-5 pb-5",
						children: /* @__PURE__ */ jsx(Link, {
							to: `/artikel/${art.slug}`,
							className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
							children: "Baca Selengkapnya"
						})
					})]
				}, art.id))
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "articles"
		})
	] });
}
function ArticleDetailPage() {
	const { slug } = useParams();
	const ssrData = useSsrData();
	const hasSsrResolution = Boolean(ssrData && (ssrData.article || ssrData.notFound || ssrData.fetchFailed));
	const [article, setArticle] = useState(() => ssrData?.article ?? null);
	const [loading, setLoading] = useState(!hasSsrResolution);
	const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
	const [fetchError, setFetchError] = useState(() => ssrData?.fetchFailed ? "Gagal memuat artikel. Silakan coba lagi." : null);
	const [reloadTick, setReloadTick] = useState(0);
	useEffect(() => {
		let active = true;
		if (!slug) {
			setLoading(false);
			setNotFound(true);
			return;
		}
		if (!ssrData?.article && !ssrData?.notFound) setLoading(true);
		setFetchError(null);
		getArticleBySlug(slug).then((found) => {
			if (!active) return;
			if (!found) {
				setArticle(null);
				setNotFound(true);
			} else {
				setNotFound(false);
				setArticle(found);
			}
		}).catch((err) => {
			if (!active) return;
			if (!ssrData?.article) setFetchError(err instanceof Error ? err.message : "Gagal memuat artikel. Silakan coba lagi.");
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		slug,
		reloadTick,
		ssrData
	]);
	if (loading && !article && !notFound) return /* @__PURE__ */ jsx("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat artikel..."
		})
	});
	if (fetchError && !article) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Artikel Karir — CariKerjaan.web.id",
			description: "Artikel karir dan panduan melamar kerja di CariKerjaan.web.id.",
			canonicalPath: `/artikel/${slug || ""}`,
			noindex: false
		}), /* @__PURE__ */ jsx(ErrorState, {
			message: fetchError,
			onRetry: () => setReloadTick((prev) => prev + 1)
		})]
	});
	if (notFound || !article) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Artikel Tidak Ditemukan",
			description: "Artikel yang Anda cari tidak tersedia.",
			canonicalPath: `/artikel/${slug || ""}`,
			noindex: true
		}), /* @__PURE__ */ jsx(EmptyState, {
			title: "Artikel Tidak Ditemukan",
			description: "Artikel tersebut mungkin belum diterbitkan atau sudah dihapus.",
			actionLabel: "Lihat Daftar Artikel",
			actionTo: "/artikel"
		})]
	});
	const articleSchema = {
		"@context": "https://schema.org",
		"@type": "Article",
		headline: article.metaTitle || article.title,
		description: article.metaDescription || article.summary,
		...article.thumbnailUrl ? { image: article.thumbnailUrl } : {},
		datePublished: article.publishedAt || article.createdAt,
		dateModified: article.updatedAt || article.publishedAt || article.createdAt,
		author: {
			"@type": "Person",
			name: article.author
		},
		publisher: {
			"@type": "Organization",
			name: SITE_CONFIG.name,
			logo: {
				"@type": "ImageObject",
				url: `${SITE_CONFIG.domain}/favicon-192x192.png`
			}
		},
		mainEntityOfPage: `${SITE_CONFIG.domain}/artikel/${article.slug}`
	};
	const breadcrumbSchema = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Beranda",
				item: `${SITE_CONFIG.domain}/beranda`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Artikel",
				item: `${SITE_CONFIG.domain}/artikel`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: article.title,
				item: `${SITE_CONFIG.domain}/artikel/${article.slug}`
			}
		]
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: article.metaTitle || article.title,
		description: article.metaDescription || article.summary,
		keywords: article.keywords,
		canonicalPath: `/artikel/${article.slug}`,
		ogType: "article",
		ogImage: article.thumbnailUrl || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`,
		structuredData: [articleSchema, breadcrumbSchema]
	}), /* @__PURE__ */ jsxs("article", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12",
		children: [
			/* @__PURE__ */ jsx(Breadcrumb, { items: [
				{
					label: "Beranda",
					to: "/beranda"
				},
				{
					label: "Artikel",
					to: "/artikel"
				},
				{ label: article.title }
			] }),
			/* @__PURE__ */ jsxs("header", {
				className: "space-y-3 pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
				children: [
					/* @__PURE__ */ jsxs("p", {
						className: "text-xs text-[#687386] dark:text-slate-400",
						children: [
							article.author,
							" · ",
							formatIndonesianDate(article.publishedAt || article.createdAt)
						]
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white leading-tight",
						children: article.title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-base text-[#687386] dark:text-slate-300 leading-relaxed",
						children: article.summary
					})
				]
			}),
			article.thumbnailUrl && /* @__PURE__ */ jsx("div", {
				className: "my-6 rounded-none overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900",
				children: /* @__PURE__ */ jsx("img", {
					src: article.thumbnailUrl,
					alt: article.title,
					className: "w-full h-auto object-contain mx-auto rounded-none",
					referrerPolicy: "no-referrer"
				})
			}),
			(() => {
				const cleanHtml = sanitizeRichHtml(article.content);
				const parts = splitHtmlAtParagraph(cleanHtml, 2);
				if (!parts) return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
					className: "mt-6 prose-editorial",
					dangerouslySetInnerHTML: { __html: cleanHtml }
				}), /* @__PURE__ */ jsx(InArticleScrollAd, { pageKey: "articles" })] });
				return /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx("div", {
						className: "mt-6 prose-editorial",
						dangerouslySetInnerHTML: { __html: parts.before }
					}),
					/* @__PURE__ */ jsx(InArticleScrollAd, { pageKey: "articles" }),
					/* @__PURE__ */ jsx("div", {
						className: "prose-editorial",
						dangerouslySetInnerHTML: { __html: parts.after }
					})
				] });
			})()
		]
	})] });
}
// src/pages/CariKabarPage.tsx
function CariKabarPage() {
	const ssrData = useSsrData();
	const hasSsrNews = Boolean(ssrData && Array.isArray(ssrData.newsList));
	const [newsList, setNewsList] = useState(() => ssrData?.newsList || []);
	const [categories, setCategories] = useState(() => ssrData?.newsCategories || []);
	const [selectedCategory, setSelectedCategory] = useState("all");
	const [searchQuery, setSearchQuery] = useState("");
	const [loading, setLoading] = useState(!hasSsrNews);
	useEffect(() => {
		let active = true;
		Promise.all([getPublishedNews(50).catch(() => null), getActiveNewsCategories().catch(() => null)]).then(([newsData, catData]) => {
			if (!active) return;
			if (newsData) setNewsList(newsData);
			if (catData) setCategories(catData);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const filteredNews = useMemo(() => {
		return newsList.filter((item) => {
			if (selectedCategory !== "all" && item.categoryId !== selectedCategory) return false;
			if (searchQuery.trim()) {
				const needle = searchQuery.toLowerCase();
				if (!`${item.title} ${item.summary} ${item.categoryName} ${item.author}`.toLowerCase().includes(needle)) return false;
			}
			return true;
		});
	}, [
		newsList,
		selectedCategory,
		searchQuery
	]);
	const cariKabarSchema = [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "CariKabar — Portal Berita Indonesia",
		url: `${SITE_CONFIG.domain}/carikabar`,
		description: "Baca berita terbaru, kabar ketenagakerjaan, ekonomi, dan informasi pilihan di portal berita CariKabar CariKerjaan.web.id."
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Beranda",
			item: `${SITE_CONFIG.domain}/beranda`
		}, {
			"@type": "ListItem",
			position: 2,
			name: "CariKabar",
			item: `${SITE_CONFIG.domain}/carikabar`
		}]
	}];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "CariKabar — Berita Terkini, Dunia Kerja & Informasi Indonesia",
			description: "Baca berita terbaru, kabar ketenagakerjaan, ekonomi, dan informasi pilihan di portal berita CariKabar CariKerjaan.web.id.",
			keywords: "carikabar, berita terbaru, berita indonesia, kabar kerja, informasi terkini, carikerjaan",
			canonicalPath: "/carikabar",
			structuredData: cariKabarSchema
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "CariKabar" }] }),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsxs("div", {
								className: "inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00] mb-1",
								children: [/* @__PURE__ */ jsx(Newspaper, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Portal Berita Resmi CariKerjaan.web.id" })]
							}),
							/* @__PURE__ */ jsx("h1", {
								className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
								children: "CariKabar — Berita & Informasi Terkini"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
								children: "Kabar terbaru seputar dunia kerja, ekonomi, pendidikan, teknologi, dan informasi publik Indonesia."
							})
						] }), /* @__PURE__ */ jsx("div", {
							className: "w-full md:w-72",
							children: /* @__PURE__ */ jsx("input", {
								type: "search",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Cari berita CariKabar...",
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#182338] dark:text-slate-100"
							})
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 overflow-x-auto pb-1",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setSelectedCategory("all"),
							className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${selectedCategory === "all" ? "bg-[#082B65] text-white" : "bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-300 hover:border-[#082B65]/40"}`,
							children: "Semua Kategori"
						}), categories.map((cat) => /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setSelectedCategory(cat.id),
							className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${selectedCategory === cat.id ? "bg-[#082B65] text-white" : "bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-300 hover:border-[#082B65]/40"}`,
							children: cat.name
						}, cat.id))]
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
				rows: 3,
				variant: "cards",
				label: "Memuat berita CariKabar..."
			}) : filteredNews.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "Belum Ada Berita di Kategori Ini",
				description: "Berita yang diterbitkan oleh administrator melalui CMS CariKabar akan muncul di sini."
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
				children: filteredNews.map((item) => /* @__PURE__ */ jsxs("article", {
					className: `border border-[#E5EAF1] dark:border-slate-800 ${item.imageUrl ? "rounded-t-none rounded-b-xl" : "rounded-xl"} bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`,
					children: [/* @__PURE__ */ jsxs("div", { children: [item.imageUrl && /* @__PURE__ */ jsx(Link, {
						to: `/carikabar/${item.slug}`,
						className: "block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800",
						children: /* @__PURE__ */ jsx("img", {
							src: item.imageUrl,
							alt: item.title,
							className: "w-full h-auto object-contain rounded-none",
							referrerPolicy: "no-referrer"
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ jsxs("span", {
									className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 font-semibold",
									children: [/* @__PURE__ */ jsx(Tag, { className: "w-3 h-3" }), item.categoryName]
								}), /* @__PURE__ */ jsx("span", {
									className: "text-[#687386] dark:text-slate-400",
									children: formatIndonesianDate(item.publishedAt || item.createdAt)
								})]
							}),
							/* @__PURE__ */ jsx(Link, {
								to: `/carikabar/${item.slug}`,
								className: "block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-2.5 leading-snug",
								children: item.title
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed",
								children: item.summary
							})
						]
					})] }), /* @__PURE__ */ jsxs("div", {
						className: "px-5 pb-5 flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-[#687386] dark:text-slate-400",
							children: item.author
						}), /* @__PURE__ */ jsx(Link, {
							to: `/carikabar/${item.slug}`,
							className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
							children: "Baca Berita"
						})]
					})]
				}, item.id))
			})
		})
	] });
}
function CariKabarDetailPage() {
	const { slug } = useParams();
	const ssrData = useSsrData();
	const hasSsrResolution = Boolean(ssrData && (ssrData.newsItem || ssrData.notFound || ssrData.fetchFailed));
	const [newsItem, setNewsItem] = useState(() => ssrData?.newsItem ?? null);
	const [loading, setLoading] = useState(!hasSsrResolution);
	const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
	const [fetchError, setFetchError] = useState(() => ssrData?.fetchFailed ? "Gagal memuat berita CariKabar. Silakan coba lagi." : null);
	const [reloadTick, setReloadTick] = useState(0);
	const [copied, setCopied] = useState(false);
	useEffect(() => {
		let active = true;
		if (!slug) {
			setLoading(false);
			setNotFound(true);
			return;
		}
		if (!ssrData?.newsItem && !ssrData?.notFound) setLoading(true);
		setFetchError(null);
		getNewsBySlug(slug).then((found) => {
			if (!active) return;
			if (!found) {
				setNewsItem(null);
				setNotFound(true);
			} else {
				setNotFound(false);
				setNewsItem(found);
			}
		}).catch((err) => {
			if (!active) return;
			if (!ssrData?.newsItem) setFetchError(err instanceof Error ? err.message : "Gagal memuat berita CariKabar. Silakan coba lagi.");
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		slug,
		reloadTick,
		ssrData
	]);
	if (loading && !newsItem && !notFound) return /* @__PURE__ */ jsx("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat berita CariKabar..."
		})
	});
	if (fetchError && !newsItem) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Berita CariKabar — CariKerjaan.web.id",
			description: "Berita terbaru dan informasi dunia kerja di CariKabar CariKerjaan.web.id.",
			canonicalPath: `/carikabar/${slug || ""}`,
			noindex: false
		}), /* @__PURE__ */ jsx(ErrorState, {
			message: fetchError,
			onRetry: () => setReloadTick((prev) => prev + 1)
		})]
	});
	if (notFound || !newsItem) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Berita Tidak Ditemukan",
			description: "Berita CariKabar yang Anda cari tidak tersedia.",
			canonicalPath: `/carikabar/${slug || ""}`,
			noindex: true
		}), /* @__PURE__ */ jsx(EmptyState, {
			title: "Berita Tidak Ditemukan",
			description: "Berita tersebut mungkin belum diterbitkan atau alamat URL berubah.",
			actionLabel: "Kembali ke CariKabar",
			actionTo: "/carikabar"
		})]
	});
	const shareUrl = `${SITE_CONFIG.domain}/carikabar/${newsItem.slug}`;
	const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${newsItem.title}\n\nBaca selengkapnya di CariKabar:\n${shareUrl}`)}`;
	const newsSchema = {
		"@context": "https://schema.org",
		"@type": "NewsArticle",
		headline: newsItem.metaTitle || newsItem.title,
		description: newsItem.metaDescription || newsItem.summary,
		articleSection: newsItem.categoryName,
		...newsItem.imageUrl ? { image: [newsItem.imageUrl] } : {},
		datePublished: newsItem.publishedAt || newsItem.createdAt,
		dateModified: newsItem.updatedAt || newsItem.publishedAt || newsItem.createdAt,
		author: {
			"@type": "Person",
			name: newsItem.author
		},
		publisher: {
			"@type": "Organization",
			name: SITE_CONFIG.name,
			logo: {
				"@type": "ImageObject",
				url: `${SITE_CONFIG.domain}/favicon-192x192.png`
			}
		},
		mainEntityOfPage: shareUrl
	};
	const breadcrumbSchema = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Beranda",
				item: `${SITE_CONFIG.domain}/beranda`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "CariKabar",
				item: `${SITE_CONFIG.domain}/carikabar`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: newsItem.title,
				item: shareUrl
			}
		]
	};
	const handleCopy = () => {
		if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).then(() => {
			setCopied(true);
			setTimeout(() => setCopied(false), 2500);
		});
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: newsItem.metaTitle || newsItem.title,
		description: newsItem.metaDescription || newsItem.summary,
		keywords: newsItem.keywords || `${newsItem.title}, ${newsItem.categoryName}, carikabar, carikerjaan`,
		canonicalPath: `/carikabar/${newsItem.slug}`,
		ogType: "article",
		ogImage: newsItem.imageUrl || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`,
		structuredData: [newsSchema, breadcrumbSchema]
	}), /* @__PURE__ */ jsxs("article", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12",
		children: [
			/* @__PURE__ */ jsx(Breadcrumb, { items: [
				{
					label: "Beranda",
					to: "/beranda"
				},
				{
					label: "CariKabar",
					to: "/carikabar"
				},
				{ label: newsItem.title }
			] }),
			/* @__PURE__ */ jsxs("header", {
				className: "space-y-3 pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 flex-wrap text-xs",
						children: [/* @__PURE__ */ jsx("span", {
							className: "px-2.5 py-1 rounded-md bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 font-semibold",
							children: newsItem.categoryName
						}), /* @__PURE__ */ jsxs("span", {
							className: "text-[#687386] dark:text-slate-400",
							children: [
								newsItem.author,
								" · ",
								formatIndonesianDate(newsItem.publishedAt || newsItem.createdAt)
							]
						})]
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white leading-tight",
						children: newsItem.title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-base text-[#687386] dark:text-slate-300 leading-relaxed",
						children: newsItem.summary
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2.5 flex-wrap pt-2",
						children: [/* @__PURE__ */ jsxs("a", {
							href: whatsappShareUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:opacity-90",
							children: [/* @__PURE__ */ jsx(Share2, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Bagikan ke WhatsApp" })]
						}), /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: handleCopy,
							className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700",
							children: [copied ? /* @__PURE__ */ jsx(Check, { className: "w-3.5 h-3.5 text-[#15803D]" }) : /* @__PURE__ */ jsx(Copy, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: copied ? "Tautan Tersalin" : "Salin URL Berita" })]
						})]
					})
				]
			}),
			newsItem.imageUrl && /* @__PURE__ */ jsx("div", {
				className: "my-6 rounded-none overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900",
				children: /* @__PURE__ */ jsx("img", {
					src: newsItem.imageUrl,
					alt: newsItem.title,
					className: "w-full h-auto object-contain mx-auto rounded-none",
					referrerPolicy: "no-referrer"
				})
			}),
			(() => {
				const cleanHtml = sanitizeRichHtml(newsItem.content);
				const parts = splitHtmlAtParagraph(cleanHtml, 2);
				if (!parts) return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("div", {
					className: "mt-6 prose-editorial",
					dangerouslySetInnerHTML: { __html: cleanHtml }
				}), /* @__PURE__ */ jsx(InArticleScrollAd, { pageKey: "carikabar" })] });
				return /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsx("div", {
						className: "mt-6 prose-editorial",
						dangerouslySetInnerHTML: { __html: parts.before }
					}),
					/* @__PURE__ */ jsx(InArticleScrollAd, { pageKey: "carikabar" }),
					/* @__PURE__ */ jsx("div", {
						className: "prose-editorial",
						dangerouslySetInnerHTML: { __html: parts.after }
					})
				] });
			})()
		]
	})] });
}
// src/pages/CariAiPage.tsx
var STORAGE_KEY = "ckwi_cariai_sessions_v1";
var CARIAI_LOGO_PATH = "/assets/aistudio/20261213_013833_0aa78bde.png";
var QUICK_PROMPTS = [
	"Apakah ada lowongan operator produksi di Karawang?",
	"Ada lowongan kerja di Karawang untuk lulusan SMK?",
	"Info lowongan kerja WFH / remote terbaru",
	"Tips membuat CV agar cepat dipanggil interview HRD"
];
function createSessionId() {
	return `chat_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}
function loadSessionsFromStorage() {
	if (typeof window === "undefined") return [];
	try {
		const raw = window.localStorage.getItem(STORAGE_KEY);
		if (!raw) return [];
		const parsed = JSON.parse(raw);
		if (!Array.isArray(parsed)) return [];
		return parsed.filter((s) => Boolean(s && typeof s.id === "string" && Array.isArray(s.messages))).slice(0, 20);
	} catch {
		return [];
	}
}
function saveSessionsToStorage(sessions) {
	if (typeof window === "undefined") return;
	try {
		window.localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions.slice(0, 20)));
	} catch {}
}
function formatSessionTime(iso) {
	if (!iso) return "";
	try {
		return new Intl.DateTimeFormat("id-ID", {
			day: "numeric",
			month: "short",
			hour: "2-digit",
			minute: "2-digit"
		}).format(new Date(iso));
	} catch {
		return "";
	}
}
function renderFormattedInline(text) {
	const tokenRegex = /(\*\*[^*]+\*\*|https?:\/\/carikerjaan\.web\.id\/(?:lowongan|perusahaan|carikabar|artikel|laporan|carishop|cariai)[^\s),]*|\/(?:lowongan|perusahaan|carikabar|artikel|laporan|carishop|cariai)(?:\/[a-zA-Z0-9_-]+)?)/g;
	const parts = [];
	let lastIdx = 0;
	let match;
	let keyCounter = 0;
	while ((match = tokenRegex.exec(text)) !== null) {
		if (match.index > lastIdx) parts.push(text.slice(lastIdx, match.index));
		const token = match[0];
		keyCounter += 1;
		if (token.startsWith("**") && token.endsWith("**")) parts.push(/* @__PURE__ */ jsx("strong", {
			className: "font-semibold text-[#082B65] dark:text-white",
			children: token.slice(2, -2)
		}, `b_${keyCounter}`));
		else if (token.startsWith("http")) {
			const pathOnly = token.replace(/^https?:\/\/carikerjaan\.web\.id/i, "") || "/";
			parts.push(/* @__PURE__ */ jsx(Link, {
				to: pathOnly,
				className: "font-semibold text-[#FF8A00] hover:underline break-all",
				children: pathOnly
			}, `l_${keyCounter}`));
		} else parts.push(/* @__PURE__ */ jsx(Link, {
			to: token,
			className: "font-semibold text-[#FF8A00] hover:underline break-all",
			children: token
		}, `p_${keyCounter}`));
		lastIdx = match.index + token.length;
	}
	if (lastIdx < text.length) parts.push(text.slice(lastIdx));
	return parts;
}
function AssistantMessageText({ content }) {
	const lines = content.split("\n");
	return /* @__PURE__ */ jsx("div", {
		className: "space-y-1.5 text-sm leading-relaxed text-[#182338] dark:text-slate-100",
		children: lines.map((line, idx) => {
			if (!line.trim()) return /* @__PURE__ */ jsx("div", { className: "h-1" }, idx);
			return /* @__PURE__ */ jsx("p", {
				className: "break-words",
				children: renderFormattedInline(line)
			}, idx);
		})
	});
}
function JobRecommendationCard({ job }) {
	const locationText = [job.city, job.province].filter(Boolean).join(", ");
	const salaryText = !job.hideSalary && (job.salaryMin || job.salaryMax) ? job.salaryMin && job.salaryMax ? `${formatRupiah(job.salaryMin)} – ${formatRupiah(job.salaryMax)}` : formatRupiah(job.salaryMin || job.salaryMax) : "";
	return /* @__PURE__ */ jsxs("article", {
		className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/70 p-4 flex flex-col justify-between gap-3 hover:border-[#FF8A00]/60 transition-colors",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "space-y-2",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-start justify-between gap-2",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ jsx("h4", {
						className: "text-sm font-bold text-[#082B65] dark:text-white leading-snug",
						children: job.title
					}), /* @__PURE__ */ jsxs("p", {
						className: "text-xs font-medium text-[#475569] dark:text-slate-300 mt-0.5 inline-flex items-center gap-1",
						children: [/* @__PURE__ */ jsx("span", {
							className: "truncate",
							children: job.companyName
						}), job.companyVerified && /* @__PURE__ */ jsx(BadgeCheck, {
							className: "w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0",
							"aria-label": "Perusahaan Terverifikasi"
						})]
					})]
				}), /* @__PURE__ */ jsx("span", {
					className: "text-[11px] font-bold text-emerald-700 dark:text-emerald-400 shrink-0",
					children: "Aktif"
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-[#687386] dark:text-slate-300",
				children: [
					/* @__PURE__ */ jsxs("p", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ jsx(MapPin, { className: "w-3.5 h-3.5 text-[#FF8A00] shrink-0" }), /* @__PURE__ */ jsx("span", {
							className: "truncate",
							children: locationText || "Indonesia"
						})]
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "flex items-center gap-1.5",
						children: [/* @__PURE__ */ jsx(GraduationCap, { className: "w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0" }), /* @__PURE__ */ jsx("span", {
							className: "truncate",
							children: job.minEducation || "Sesuai Persyaratan"
						})]
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "flex items-center gap-1.5 sm:col-span-2",
						children: [/* @__PURE__ */ jsx(Briefcase, { className: "w-3.5 h-3.5 text-[#687386] dark:text-slate-400 shrink-0" }), /* @__PURE__ */ jsxs("span", { children: [
							job.jobType,
							" · ",
							job.workSystem,
							salaryText ? ` · ${salaryText}` : ""
						] })]
					})
				]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "pt-2 border-t border-[#E5EAF1] dark:border-slate-700 flex items-center justify-between gap-2",
			children: [/* @__PURE__ */ jsx("span", {
				className: "text-[11px] text-[#687386] dark:text-slate-400",
				children: job.deadline ? `Batas: ${job.deadline}` : "Lowongan aktif"
			}), /* @__PURE__ */ jsxs(Link, {
				to: job.url || `/lowongan/${job.slug}`,
				className: "inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-semibold transition-colors whitespace-nowrap",
				children: [/* @__PURE__ */ jsx("span", { children: "Lihat Lowongan" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-3.5 h-3.5" })]
			})]
		})]
	});
}
function CariAiPage() {
	const [sessions, setSessions] = useState([]);
	const [activeSessionId, setActiveSessionId] = useState("");
	const [inputText, setInputText] = useState("");
	const [sending, setSending] = useState(false);
	const [loadingStage, setLoadingStage] = useState("searching");
	const [lastFailedPrompt, setLastFailedPrompt] = useState(null);
	const [errorBanner, setErrorBanner] = useState(null);
	const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
	const feedEndRef = useRef(null);
	const inputRef = useRef(null);
	useEffect(() => {
		const saved = loadSessionsFromStorage();
		if (saved.length > 0) {
			setSessions(saved);
			setActiveSessionId(saved[0].id);
		} else {
			const initialId = createSessionId();
			const fresh = {
				id: initialId,
				title: "Percakapan Baru",
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				messages: []
			};
			setSessions([fresh]);
			setActiveSessionId(initialId);
		}
	}, []);
	const activeSession = useMemo(() => sessions.find((s) => s.id === activeSessionId) || sessions[0] || null, [sessions, activeSessionId]);
	const messages = activeSession?.messages || [];
	useEffect(() => {
		feedEndRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "end"
		});
	}, [messages.length, sending]);
	useEffect(() => {
		if (!sending) {
			setLoadingStage("searching");
			return;
		}
		const timer = window.setTimeout(() => {
			setLoadingStage("composing");
		}, 1100);
		return () => window.clearTimeout(timer);
	}, [sending]);
	const persistSessions = (next) => {
		setSessions(next);
		saveSessionsToStorage(next);
	};
	const handleNewChat = () => {
		if (sending) return;
		setErrorBanner(null);
		setLastFailedPrompt(null);
		if (activeSession && activeSession.messages.length === 0) {
			setMobileHistoryOpen(false);
			inputRef.current?.focus();
			return;
		}
		const newId = createSessionId();
		const next = [{
			id: newId,
			title: "Percakapan Baru",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			messages: []
		}, ...sessions].slice(0, 20);
		persistSessions(next);
		setActiveSessionId(newId);
		setMobileHistoryOpen(false);
		inputRef.current?.focus();
	};
	const handleDeleteSession = (id) => {
		if (sending) return;
		const remaining = sessions.filter((s) => s.id !== id);
		if (remaining.length === 0) {
			const fresh = {
				id: createSessionId(),
				title: "Percakapan Baru",
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				messages: []
			};
			persistSessions([fresh]);
			setActiveSessionId(fresh.id);
			return;
		}
		persistSessions(remaining);
		if (activeSessionId === id) setActiveSessionId(remaining[0].id);
	};
	const sendMessage = async (rawPrompt) => {
		const text = rawPrompt.trim();
		if (!text || sending) return;
		setErrorBanner(null);
		setLastFailedPrompt(null);
		const targetSessionId = activeSession?.id || createSessionId();
		const userMsg = {
			id: `u_${Date.now()}`,
			role: "user",
			content: text,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		const existingMessages = activeSession?.messages || [];
		const historyForApi = existingMessages.filter((m) => !m.error).slice(-10).map((m) => ({
			role: m.role,
			content: m.content
		}));
		const updatedWithUser = {
			id: targetSessionId,
			title: existingMessages.length === 0 ? text.slice(0, 48) + (text.length > 48 ? "..." : "") : activeSession?.title || "Percakapan Baru",
			updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
			messages: [...existingMessages, userMsg]
		};
		const nextSessionsAfterUser = sessions.some((s) => s.id === targetSessionId) ? [updatedWithUser, ...sessions.filter((s) => s.id !== targetSessionId)] : [updatedWithUser, ...sessions];
		persistSessions(nextSessionsAfterUser);
		setActiveSessionId(targetSessionId);
		setInputText("");
		setSending(true);
		try {
			const resp = await fetch("/api/cariai/chat", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					message: text,
					history: historyForApi
				})
			});
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok || !data.ok || !data.reply) {
				const errText = data.error || "Gagal terhubung ke server CARI AI. Silakan coba beberapa saat lagi.";
				setErrorBanner(errText);
				setLastFailedPrompt(text);
				return;
			}
			const aiMsg = {
				id: `a_${Date.now()}`,
				role: "assistant",
				content: data.reply,
				jobs: Array.isArray(data.jobs) ? data.jobs : [],
				createdAt: (/* @__PURE__ */ new Date()).toISOString()
			};
			const finalized = {
				...updatedWithUser,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				messages: [...updatedWithUser.messages, aiMsg]
			};
			persistSessions([finalized, ...nextSessionsAfterUser.filter((s) => s.id !== targetSessionId)]);
		} catch {
			setErrorBanner("Koneksi ke server CARI AI terputus. Periksa jaringan internet Anda lalu coba lagi.");
			setLastFailedPrompt(text);
		} finally {
			setSending(false);
		}
	};
	const handleFormSubmit = (e) => {
		e.preventDefault();
		sendMessage(inputText);
	};
	const handleTextareaKeyDown = (e) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			sendMessage(inputText);
		}
	};
	const cariAiSchema = [{
		"@context": "https://schema.org",
		"@type": "WebApplication",
		name: "CARI AI — AI For Ask About Jobs",
		url: `${SITE_CONFIG.domain}/cariai`,
		applicationCategory: "BusinessApplication",
		operatingSystem: "All",
		inLanguage: "id-ID",
		description: "Asisten AI pencarian lowongan kerja aktif CariKerjaan.web.id berbasis Google Gemini yang terhubung langsung ke database lowongan pekerjaan Indonesia.",
		image: `${SITE_CONFIG.domain}${CARIAI_LOGO_PATH}`
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Beranda",
			item: `${SITE_CONFIG.domain}/beranda`
		}, {
			"@type": "ListItem",
			position: 2,
			name: "CariAI",
			item: `${SITE_CONFIG.domain}/cariai`
		}]
	}];
	const renderSessionList = () => /* @__PURE__ */ jsx("div", {
		className: "space-y-1.5",
		children: sessions.map((session) => {
			const isCurrent = session.id === activeSession?.id;
			return /* @__PURE__ */ jsxs("div", {
				className: `group flex items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors ${isCurrent ? "border-[#FF8A00] bg-[#FFF7ED] dark:bg-amber-950/30 text-[#082B65] dark:text-white font-semibold" : "border-transparent hover:bg-[#F3F6FA] dark:hover:bg-slate-800 text-[#475569] dark:text-slate-300"}`,
				children: [/* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => {
						setActiveSessionId(session.id);
						setErrorBanner(null);
						setMobileHistoryOpen(false);
					},
					className: "flex-1 text-left min-w-0",
					children: [/* @__PURE__ */ jsx("p", {
						className: "truncate",
						children: session.title
					}), /* @__PURE__ */ jsxs("p", {
						className: "text-[10px] text-[#94A3B8] dark:text-slate-400 font-normal mt-0.5",
						children: [
							session.messages.length,
							" pesan · ",
							formatSessionTime(session.updatedAt)
						]
					})]
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => handleDeleteSession(session.id),
					"aria-label": `Hapus riwayat ${session.title}`,
					className: "p-1 rounded text-[#94A3B8] hover:text-red-600 dark:hover:text-red-400 transition-colors shrink-0",
					children: /* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" })
				})]
			}, session.id);
		})
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "CariAI — Asisten AI Pencarian Lowongan Kerja",
			description: "Tanya CariAI (AI For Ask About Jobs) untuk mencari lowongan kerja aktif terbaru di CariKerjaan.web.id berdasarkan lokasi, jabatan, pendidikan, dan perusahaan, serta tips CV & interview.",
			canonicalPath: "/cariai",
			ogImage: `${SITE_CONFIG.domain}${CARIAI_LOGO_PATH}`,
			structuredData: cariAiSchema
		}),
		/* @__PURE__ */ jsxs("main", {
			className: "max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] dark:border-slate-800 rounded-t-2xl bg-white dark:bg-slate-900 px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [/* @__PURE__ */ jsx("div", {
						className: "bg-white rounded-lg px-2 py-1 border border-[#E5EAF1] dark:border-slate-700 shrink-0",
						children: /* @__PURE__ */ jsx("img", {
							src: CARIAI_LOGO_PATH,
							alt: "CariAI — AI For Ask About Jobs",
							className: "h-8 sm:h-10 w-auto object-contain"
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "min-w-0 hidden sm:block",
						children: [/* @__PURE__ */ jsx("h1", {
							className: "text-sm sm:text-base font-bold text-[#082B65] dark:text-white truncate",
							children: "CARI AI · Asisten Pencari Kerja"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#687386] dark:text-slate-400 truncate",
							children: "Terhubung langsung ke database lowongan aktif CariKerjaan.web.id"
						})]
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => setMobileHistoryOpen(true),
						className: "lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 transition-colors",
						children: [/* @__PURE__ */ jsx(History, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Riwayat" })]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: handleNewChat,
						disabled: sending,
						className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60",
						children: [/* @__PURE__ */ jsx(MessageSquarePlus, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Percakapan Baru" })]
					})]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "border-x border-b border-[#E5EAF1] dark:border-slate-800 rounded-b-2xl bg-[#F8FAFC] dark:bg-slate-950 grid grid-cols-1 lg:grid-cols-12 min-h-[70vh] lg:h-[calc(100vh-210px)] lg:min-h-[540px] overflow-hidden",
				children: [/* @__PURE__ */ jsxs("aside", {
					className: "hidden lg:flex lg:col-span-3 flex-col border-r border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "px-4 py-3 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between",
							children: [/* @__PURE__ */ jsx("span", {
								className: "text-xs font-bold uppercase tracking-wider text-[#687386] dark:text-slate-400",
								children: "Riwayat Percakapan"
							}), /* @__PURE__ */ jsx("span", {
								className: "text-[11px] font-semibold text-[#94A3B8] tabular-nums",
								children: sessions.length
							})]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "flex-1 overflow-y-auto p-3",
							children: renderSessionList()
						}),
						/* @__PURE__ */ jsx("div", {
							className: "p-3.5 border-t border-[#E5EAF1] dark:border-slate-800 text-[11px] text-[#687386] dark:text-slate-400 leading-relaxed bg-[#F8FAFC] dark:bg-slate-900/60",
							children: "Data lowongan berasal dari database real-time CariKerjaan.web.id. Melamar kerja tidak dipungut biaya apa pun."
						})
					]
				}), /* @__PURE__ */ jsxs("section", {
					className: "lg:col-span-9 flex flex-col min-h-[65vh] lg:h-full overflow-hidden",
					children: [/* @__PURE__ */ jsx("div", {
						className: "flex-1 overflow-y-auto px-3.5 sm:px-6 py-5 space-y-5",
						children: messages.length === 0 ? /* @__PURE__ */ jsxs("div", {
							className: "max-w-2xl mx-auto py-4 sm:py-8 space-y-6",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl p-5 sm:p-7 space-y-4 text-center",
								children: [/* @__PURE__ */ jsx("div", {
									className: "inline-flex bg-white rounded-xl px-4 py-2 border border-[#E5EAF1] dark:border-slate-700",
									children: /* @__PURE__ */ jsx("img", {
										src: CARIAI_LOGO_PATH,
										alt: "CariAI",
										className: "h-12 sm:h-14 w-auto object-contain"
									})
								}), /* @__PURE__ */ jsxs("div", {
									className: "space-y-1.5",
									children: [/* @__PURE__ */ jsx("h2", {
										className: "text-lg sm:text-xl font-bold text-[#082B65] dark:text-white",
										children: "Halo! Tanya apa saja tentang lowongan kerja"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-xs sm:text-sm text-[#475569] dark:text-slate-300 leading-relaxed",
										children: "CARI AI membantu mencarikan lowongan aktif di CariKerjaan.web.id berdasarkan lokasi, posisi, pendidikan, perusahaan, serta tips CV & interview HRD."
									})]
								})]
							}), /* @__PURE__ */ jsxs("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold text-[#687386] dark:text-slate-400",
									children: "Coba tanyakan ke CARI AI:"
								}), /* @__PURE__ */ jsx("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
									children: QUICK_PROMPTS.map((prompt) => /* @__PURE__ */ jsxs("button", {
										type: "button",
										disabled: sending,
										onClick: () => void sendMessage(prompt),
										className: "text-left p-3.5 rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#FF8A00] text-xs sm:text-sm font-medium text-[#182338] dark:text-slate-200 transition-colors flex items-center justify-between gap-2",
										children: [/* @__PURE__ */ jsx("span", { children: prompt }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4 text-[#FF8A00] shrink-0" })]
									}, prompt))
								})]
							})]
						}) : /* @__PURE__ */ jsxs("div", {
							className: "max-w-3xl mx-auto space-y-5",
							children: [
								messages.map((msg) => msg.role === "user" ? /* @__PURE__ */ jsx("div", {
									className: "flex justify-end",
									children: /* @__PURE__ */ jsx("div", {
										className: "max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-tr-sm bg-[#082B65] text-white px-4 py-3 text-sm leading-relaxed",
										children: /* @__PURE__ */ jsx("p", {
											className: "whitespace-pre-wrap break-words",
											children: msg.content
										})
									})
								}, msg.id) : /* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-2.5 sm:gap-3",
									children: [/* @__PURE__ */ jsx("div", {
										className: "w-8 h-8 rounded-lg bg-[#FFF7ED] dark:bg-slate-800 border border-[#FED7AA] dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5",
										children: /* @__PURE__ */ jsx("span", {
											className: "text-[11px] font-extrabold text-[#FF8A00]",
											children: "AI"
										})
									}), /* @__PURE__ */ jsxs("div", {
										className: "flex-1 min-w-0 space-y-3",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 px-4 py-3.5",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-[11px] font-bold text-[#FF8A00] mb-1.5",
												children: "CARI AI"
											}), /* @__PURE__ */ jsx(AssistantMessageText, { content: msg.content })]
										}), msg.jobs && msg.jobs.length > 0 && /* @__PURE__ */ jsxs("div", {
											className: "space-y-2.5",
											children: [/* @__PURE__ */ jsxs("p", {
												className: "text-xs font-bold text-[#082B65] dark:text-slate-200",
												children: [
													"Lowongan Aktif Ditemukan (",
													msg.jobs.length,
													")"
												]
											}), /* @__PURE__ */ jsx("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-3",
												children: msg.jobs.map((job) => /* @__PURE__ */ jsx(JobRecommendationCard, { job }, job.id))
											})]
										})]
									})]
								}, msg.id)),
								sending && /* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-2.5 sm:gap-3",
									children: [/* @__PURE__ */ jsx("div", {
										className: "w-8 h-8 rounded-lg bg-[#FFF7ED] dark:bg-slate-800 border border-[#FED7AA] dark:border-slate-700 flex items-center justify-center shrink-0",
										children: /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 text-[#FF8A00] animate-spin" })
									}), /* @__PURE__ */ jsx("div", {
										className: "rounded-2xl rounded-tl-sm bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 px-4 py-3 text-xs sm:text-sm text-[#475569] dark:text-slate-300",
										children: loadingStage === "searching" ? "Mencari lowongan aktif di database CariKerjaan..." : "Menyusun jawaban CARI AI..."
									})]
								}),
								errorBanner && /* @__PURE__ */ jsxs("div", {
									className: "rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-2 text-xs sm:text-sm text-red-700 dark:text-red-300",
										children: [/* @__PURE__ */ jsx(AlertCircle, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: errorBanner })]
									}), lastFailedPrompt && /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => void sendMessage(lastFailedPrompt),
										className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shrink-0 self-start sm:self-auto",
										children: [/* @__PURE__ */ jsx(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Coba Lagi" })]
									})]
								}),
								/* @__PURE__ */ jsx("div", { ref: feedEndRef })
							]
						})
					}), /* @__PURE__ */ jsxs("form", {
						onSubmit: handleFormSubmit,
						className: "border-t border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 p-3 sm:p-4",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "max-w-3xl mx-auto flex items-end gap-2.5",
							children: [/* @__PURE__ */ jsx("textarea", {
								ref: inputRef,
								rows: 1,
								value: inputText,
								onChange: (e) => setInputText(e.target.value),
								onKeyDown: handleTextareaKeyDown,
								placeholder: "Tanya lowongan kerja, lokasi, lulusan SMK/S1, atau tips CV...",
								"aria-label": "Tulis pertanyaan untuk CARI AI",
								disabled: sending,
								maxLength: 1e3,
								className: "flex-1 resize-none rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 px-3.5 py-2.5 text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#94A3B8] focus:outline-none focus:border-[#FF8A00] min-h-[44px] max-h-32"
							}), /* @__PURE__ */ jsxs("button", {
								type: "submit",
								disabled: sending || !inputText.trim(),
								"aria-label": "Kirim pertanyaan ke CARI AI",
								className: "inline-flex items-center justify-center gap-1.5 h-11 px-4 sm:px-5 rounded-xl bg-[#FF8A00] hover:bg-[#E67C00] text-white text-sm font-semibold transition-colors disabled:opacity-50 shrink-0",
								children: [sending ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ jsx(Send, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", {
									className: "hidden sm:inline",
									children: "Kirim"
								})]
							})]
						}), /* @__PURE__ */ jsxs("p", {
							className: "max-w-3xl mx-auto mt-1.5 text-[11px] text-[#94A3B8] dark:text-slate-500 flex items-center justify-between gap-2",
							children: [/* @__PURE__ */ jsx("span", { children: "Tekan Enter untuk mengirim, Shift + Enter untuk baris baru." }), /* @__PURE__ */ jsx(Link, {
								to: "/lowongan",
								className: "text-[#082B65] dark:text-blue-400 hover:underline shrink-0",
								children: "Lihat semua loker →"
							})]
						})]
					})]
				})]
			})]
		}),
		mobileHistoryOpen && /* @__PURE__ */ jsxs("div", {
			className: "fixed inset-0 z-50 lg:hidden flex",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Riwayat Percakapan CARI AI",
			children: [/* @__PURE__ */ jsx("div", {
				className: "fixed inset-0 bg-[#182338]/60",
				onClick: () => setMobileHistoryOpen(false)
			}), /* @__PURE__ */ jsxs("div", {
				className: "relative z-10 w-80 max-w-[85vw] bg-white dark:bg-slate-900 h-full flex flex-col border-r border-[#E5EAF1] dark:border-slate-800",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "px-4 py-3.5 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-sm font-bold text-[#082B65] dark:text-white",
							children: "Riwayat Percakapan"
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setMobileHistoryOpen(false),
							"aria-label": "Tutup riwayat",
							className: "p-1.5 rounded-lg text-[#687386] hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
							children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
						})]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "p-3 border-b border-[#E5EAF1] dark:border-slate-800",
						children: /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: handleNewChat,
							className: "w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs font-semibold",
							children: [/* @__PURE__ */ jsx(MessageSquarePlus, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Percakapan Baru" })]
						})
					}),
					/* @__PURE__ */ jsx("div", {
						className: "flex-1 overflow-y-auto p-3",
						children: renderSessionList()
					})
				]
			})]
		})
	] });
}
// src/components/carishop/CariShopProductCard.tsx
function CariShopProductCard({ product, categoryLabel }) {
	const [imgError, setImgError] = useState(false);
	const hasValidPrice = typeof product.price === "number" && product.price > 0;
	const hasDiscount = hasValidPrice && typeof product.originalPrice === "number" && product.originalPrice > (product.price || 0);
	const safeTargetUrl = isSafeHttpUrl(product.affiliateUrl) ? product.affiliateUrl : "#";
	const safeImageUrl = !imgError && isSafeHttpUrl(product.imageUrl) ? product.imageUrl : "";
	const badgeText = product.label?.trim() || (product.isFeatured ? "Produk Pilihan" : "");
	return /* @__PURE__ */ jsxs("article", {
		className: "group flex flex-col border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden hover:border-[#082B65]/40 dark:hover:border-blue-500/40 hover:shadow-md transition-all duration-200",
		children: [/* @__PURE__ */ jsxs(Link, {
			to: `/carishop/${product.slug}`,
			className: "relative aspect-square w-full bg-[#F6F8FB] dark:bg-slate-800 overflow-hidden block",
			children: [safeImageUrl ? /* @__PURE__ */ jsx("img", {
				src: safeImageUrl,
				alt: product.name,
				loading: "lazy",
				referrerPolicy: "no-referrer",
				onError: () => setImgError(true),
				className: "w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
			}) : /* @__PURE__ */ jsxs("div", {
				className: "w-full h-full flex flex-col items-center justify-center text-[#94A3B8] dark:text-slate-500 gap-1.5 px-3 text-center",
				children: [/* @__PURE__ */ jsx(ShoppingBag, { className: "w-8 h-8 stroke-[1.5]" }), /* @__PURE__ */ jsx("span", {
					className: "text-[11px] font-medium",
					children: "Foto Produk"
				})]
			}), badgeText && /* @__PURE__ */ jsxs("span", {
				className: `absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold shadow-sm ${product.isFeatured && !product.label?.trim() ? "bg-[#FF8A00] text-white" : "bg-[#082B65] text-white"}`,
				children: [product.isFeatured && /* @__PURE__ */ jsx(Sparkles, { className: "w-3 h-3 shrink-0" }), /* @__PURE__ */ jsx("span", {
					className: "truncate max-w-[130px]",
					children: badgeText
				})]
			})]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex-1 flex flex-col justify-between p-3 sm:p-4 gap-3",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "space-y-1.5",
				children: [
					categoryLabel && /* @__PURE__ */ jsx("p", {
						className: "text-[11px] font-medium text-[#687386] dark:text-slate-400 truncate",
						children: categoryLabel
					}),
					/* @__PURE__ */ jsx(Link, {
						to: `/carishop/${product.slug}`,
						className: "block",
						children: /* @__PURE__ */ jsx("h3", {
							className: "text-sm font-semibold text-[#182338] dark:text-slate-100 leading-snug line-clamp-2 group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors",
							children: product.name
						})
					}),
					hasValidPrice ? /* @__PURE__ */ jsxs("div", {
						className: "pt-0.5 flex flex-wrap items-baseline gap-x-2 gap-y-0.5",
						children: [/* @__PURE__ */ jsx("span", {
							className: "text-sm sm:text-base font-bold text-[#082B65] dark:text-white tabular-nums",
							children: formatRupiah(product.price)
						}), hasDiscount && /* @__PURE__ */ jsx("span", {
							className: "text-xs text-[#94A3B8] dark:text-slate-500 line-through tabular-nums",
							children: formatRupiah(product.originalPrice)
						})]
					}) : /* @__PURE__ */ jsx("p", {
						className: "pt-0.5 text-xs text-[#687386] dark:text-slate-400",
						children: "Lihat harga terbaru di TikTok Shop"
					})
				]
			}), /* @__PURE__ */ jsxs("a", {
				href: safeTargetUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				onClick: () => recordCarishopClick(product.id),
				className: "w-full inline-flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white text-xs sm:text-sm font-semibold hover:bg-[#FF8A00] dark:hover:bg-[#FF8A00] transition-colors min-h-[40px]",
				children: [/* @__PURE__ */ jsx("span", { children: "Beli Sekarang" }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5 shrink-0" })]
			})]
		})]
	});
}
// src/pages/CariShopDetailPage.tsx
function CariShopDetailPage() {
	const { slug = "" } = useParams();
	const ssrData = useSsrData();
	const hasSsrResolution = Boolean(ssrData && (ssrData.carishopProduct || ssrData.notFound || ssrData.fetchFailed));
	const [product, setProduct] = useState(() => ssrData?.carishopProduct ?? null);
	const [categories, setCategories] = useState(() => ssrData?.carishopCategories || []);
	const [relatedProducts, setRelatedProducts] = useState(() => ssrData?.carishopRelated || []);
	const [loading, setLoading] = useState(!hasSsrResolution);
	const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
	const [error, setError] = useState(() => ssrData?.fetchFailed ? "Gagal memuat detail produk CariShop." : null);
	const [imgError, setImgError] = useState(false);
	const loadDetail = useCallback(async (silent = false) => {
		if (!slug) {
			setLoading(false);
			setNotFound(true);
			return;
		}
		if (!silent) setLoading(true);
		setError(null);
		setImgError(false);
		try {
			const [found, cats, allPublished] = await Promise.all([
				getCarishopProductBySlug(slug),
				getPublicCarishopCategories(),
				getPublicCarishopProducts(24)
			]);
			setCategories(cats);
			if (!found) {
				setProduct(null);
				setRelatedProducts([]);
				setNotFound(true);
			} else {
				setNotFound(false);
				setProduct(found);
				const sameCategory = allPublished.filter((p) => p.id !== found.id && p.categoryId === found.categoryId);
				const others = allPublished.filter((p) => p.id !== found.id && p.categoryId !== found.categoryId);
				setRelatedProducts([...sameCategory, ...others].slice(0, 5));
			}
		} catch (err) {
			if (!silent) setError(err instanceof Error ? err.message : "Gagal memuat detail produk CariShop.");
		} finally {
			setLoading(false);
		}
	}, [slug]);
	useEffect(() => {
		loadDetail(Boolean(ssrData?.carishopProduct));
	}, [loadDetail, ssrData]);
	const categoryNameMap = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const c of categories) map.set(c.id, c.name);
		return map;
	}, [categories]);
	if (loading && !product && !notFound) return /* @__PURE__ */ jsx("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 4 })
	});
	if (error && !product) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Produk Pilihan — CariShop TikTok Shop Picks",
			description: "Produk kurasi pilihan di CariShop CariKerjaan.web.id.",
			canonicalPath: `/carishop/${slug}`,
			ogImage: `${SITE_CONFIG.domain}/assets/aistudio/20261211_234749_87a942fb.png`,
			noindex: false
		}), /* @__PURE__ */ jsx(ErrorState, {
			message: error,
			onRetry: () => loadDetail(false)
		})]
	});
	if (notFound || !product) return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Produk Tidak Ditemukan — CariShop",
		description: "Produk yang Anda cari tidak tersedia atau telah disembunyikan.",
		canonicalPath: `/carishop/${slug}`,
		ogImage: `${SITE_CONFIG.domain}/assets/aistudio/20261211_234749_87a942fb.png`,
		noindex: true
	}), /* @__PURE__ */ jsx("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
		children: /* @__PURE__ */ jsx(EmptyState, {
			title: "Produk Tidak Ditemukan",
			description: "Produk yang Anda cari mungkin sudah tidak tersedia atau tautannya telah diperbarui.",
			actionLabel: "Kembali ke CariShop",
			actionTo: "/carishop"
		})
	})] });
	const categoryLabel = categoryNameMap.get(product.categoryId) || product.categoryName || "Produk Pilihan";
	const hasValidPrice = typeof product.price === "number" && product.price > 0;
	const hasDiscount = hasValidPrice && typeof product.originalPrice === "number" && product.originalPrice > (product.price || 0);
	const safeTargetUrl = isSafeHttpUrl(product.affiliateUrl) ? product.affiliateUrl : "#";
	const safeImageUrl = !imgError && isSafeHttpUrl(product.imageUrl) ? product.imageUrl : "";
	const productSchema = {
		"@context": "https://schema.org",
		"@type": "Product",
		name: product.name,
		description: product.description || `${product.name} — Rekomendasi produk pilihan CariShop di CariKerjaan.web.id.`,
		url: `${SITE_CONFIG.domain}/carishop/${product.slug}`,
		...product.imageUrl ? { image: [product.imageUrl] } : {},
		...categoryLabel ? { category: categoryLabel } : {},
		...hasValidPrice ? { offers: {
			"@type": "Offer",
			priceCurrency: "IDR",
			price: product.price,
			availability: "https://schema.org/InStock",
			url: `${SITE_CONFIG.domain}/carishop/${product.slug}`
		} } : {}
	};
	const breadcrumbSchema = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Beranda",
				item: `${SITE_CONFIG.domain}/beranda`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "CariShop",
				item: `${SITE_CONFIG.domain}/carishop`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: product.name,
				item: `${SITE_CONFIG.domain}/carishop/${product.slug}`
			}
		]
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: `${product.name} — CariShop TikTok Shop Picks`,
			description: product.description?.slice(0, 160) || `${product.name} — Pilihan produk menarik dari TikTok Shop di CariShop CariKerjaan.web.id.`,
			canonicalPath: `/carishop/${product.slug}`,
			ogImage: product.imageUrl || `${SITE_CONFIG.domain}/assets/aistudio/20261211_234749_87a942fb.png`,
			structuredData: [productSchema, breadcrumbSchema]
		}),
		/* @__PURE__ */ jsx("div", {
			className: "bg-white dark:bg-slate-950 border-b border-[#E5EAF1] dark:border-slate-800",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-3",
				children: [/* @__PURE__ */ jsx("div", {
					className: "flex justify-center",
					children: /* @__PURE__ */ jsx(Link, {
						to: "/carishop",
						"aria-label": "CariShop — TikTok Shop Picks",
						className: "inline-flex items-center justify-center dark:bg-white dark:px-4 dark:py-2 dark:rounded-xl",
						children: /* @__PURE__ */ jsx("img", {
							src: "/assets/aistudio/20261211_234749_87a942fb.png",
							alt: "CariShop — TikTok Shop Picks",
							className: "h-20 sm:h-28 md:h-32 w-auto max-w-[90vw] object-contain mx-auto"
						})
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between gap-3",
					children: [/* @__PURE__ */ jsxs(Link, {
						to: "/carishop",
						className: "inline-flex items-center gap-2 text-sm font-semibold text-[#082B65] dark:text-blue-300 hover:text-[#FF8A00] transition-colors",
						children: [/* @__PURE__ */ jsx(ArrowLeft, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Kembali ke Katalog CariShop" })]
					}), /* @__PURE__ */ jsx(Link, {
						to: "/beranda",
						className: "text-xs font-medium text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white",
						children: "CariKerjaan.web.id"
					})]
				})]
			})
		}),
		/* @__PURE__ */ jsxs("main", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-12",
			children: [
				/* @__PURE__ */ jsx(Breadcrumb, { items: [
					{
						label: "Beranda",
						to: "/beranda"
					},
					{
						label: "CariShop",
						to: "/carishop"
					},
					{ label: product.name }
				] }),
				/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
					children: [/* @__PURE__ */ jsx("div", {
						className: "lg:col-span-5 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-[#F8FAFC] dark:bg-slate-900 overflow-hidden aspect-square flex items-center justify-center",
						children: safeImageUrl ? /* @__PURE__ */ jsx("img", {
							src: safeImageUrl,
							alt: product.name,
							referrerPolicy: "no-referrer",
							onError: () => setImgError(true),
							className: "w-full h-full object-cover"
						}) : /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col items-center justify-center text-[#94A3B8] dark:text-slate-500 gap-2 p-8",
							children: [/* @__PURE__ */ jsx(ShoppingBag, { className: "w-14 h-14 stroke-[1.4]" }), /* @__PURE__ */ jsx("span", {
								className: "text-sm font-medium",
								children: "Foto Produk Belum Tersedia"
							})]
						})
					}), /* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-7 space-y-6",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-2.5",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-2.5 flex-wrap text-xs font-semibold",
									children: [
										/* @__PURE__ */ jsx("span", {
											className: "text-[#082B65] dark:text-blue-300",
											children: categoryLabel
										}),
										product.label?.trim() && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
											className: "text-[#CBD5E1] dark:text-slate-700",
											children: "·"
										}), /* @__PURE__ */ jsx("span", {
											className: "px-2.5 py-0.5 rounded bg-[#082B65] text-white",
											children: product.label.trim()
										})] }),
										product.isFeatured && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
											className: "text-[#CBD5E1] dark:text-slate-700",
											children: "·"
										}), /* @__PURE__ */ jsxs("span", {
											className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded bg-[#FFF7ED] dark:bg-amber-950/50 text-[#C2410C] dark:text-amber-300 border border-[#FED7AA] dark:border-amber-800",
											children: [/* @__PURE__ */ jsx(Sparkles, { className: "w-3.5 h-3.5 text-[#FF8A00]" }), "Produk Pilihan"]
										})] })
									]
								}), /* @__PURE__ */ jsx("h1", {
									className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white leading-tight",
									children: product.name
								})]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "border-y border-[#E5EAF1] dark:border-slate-800 py-4",
								children: hasValidPrice ? /* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap items-baseline gap-3",
									children: [/* @__PURE__ */ jsx("span", {
										className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white tabular-nums",
										children: formatRupiah(product.price)
									}), hasDiscount && /* @__PURE__ */ jsx("span", {
										className: "text-base text-[#94A3B8] dark:text-slate-500 line-through tabular-nums",
										children: formatRupiah(product.originalPrice)
									})]
								}) : /* @__PURE__ */ jsx("p", {
									className: "text-sm font-medium text-[#475569] dark:text-slate-300",
									children: "Harga terbaru dapat dilihat langsung pada halaman TikTok Shop produk ini."
								})
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-3",
								children: [/* @__PURE__ */ jsxs("a", {
									href: safeTargetUrl,
									target: "_blank",
									rel: "noopener noreferrer",
									onClick: () => recordCarishopClick(product.id),
									className: "w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#FF8A00] text-white text-sm sm:text-base font-bold hover:bg-[#E67C00] transition-colors shadow-sm",
									children: [
										/* @__PURE__ */ jsx(ShoppingBag, { className: "w-5 h-5" }),
										/* @__PURE__ */ jsx("span", { children: "Beli Sekarang di TikTok Shop" }),
										/* @__PURE__ */ jsx(ExternalLink, { className: "w-4 h-4" })
									]
								}), /* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-400",
									children: "Tombol ini akan membuka tautan produk di tab baru sehingga Anda tetap dapat menjelajahi CariShop."
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-2 pt-2",
								children: [/* @__PURE__ */ jsx("h2", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Deskripsi Produk"
								}), product.description ? /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#475569] dark:text-slate-300 leading-relaxed whitespace-pre-line",
									children: product.description
								}) : /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400",
									children: "Detail spesifikasi lengkap tersedia pada halaman resmi penjual di TikTok Shop."
								})]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F8FAFC] dark:bg-slate-900/60 p-4 text-xs text-[#687386] dark:text-slate-400 leading-relaxed",
								children: "Tautan produk di atas merupakan tautan afiliasi rekomendasi CariShop. CariShop tidak berafiliasi secara resmi dengan TikTok, dan harga/stok mengikuti informasi penjual saat transaksi berlangsung."
							})
						]
					})]
				}),
				relatedProducts.length > 0 && /* @__PURE__ */ jsxs("section", {
					className: "space-y-5 pt-4 border-t border-[#E5EAF1] dark:border-slate-800",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-lg sm:text-xl font-bold text-[#082B65] dark:text-white",
							children: "Produk Pilihan Lainnya"
						}), /* @__PURE__ */ jsx(Link, {
							to: "/carishop",
							className: "text-xs sm:text-sm font-semibold text-[#FF8A00] hover:underline",
							children: "Lihat Semua Produk"
						})]
					}), /* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5",
						children: relatedProducts.map((item) => /* @__PURE__ */ jsx(CariShopProductCard, {
							product: item,
							categoryLabel: categoryNameMap.get(item.categoryId) || item.categoryName || ""
						}, item.id))
					})]
				})
			]
		})
	] });
}
// src/pages/CariShopPage.tsx
function CariShopPage() {
	const ssrData = useSsrData();
	const hasSsrCarishop = Boolean(ssrData && Array.isArray(ssrData.carishopProducts));
	const [categories, setCategories] = useState(() => ssrData?.carishopCategories || []);
	const [products, setProducts] = useState(() => ssrData?.carishopProducts || []);
	const [loading, setLoading] = useState(!hasSsrCarishop);
	const [error, setError] = useState(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [selectedCategoryId, setSelectedCategoryId] = useState("all");
	const [sortBy, setSortBy] = useState("terbaru");
	const [onlyFeatured, setOnlyFeatured] = useState(false);
	const loadStorefrontData = useCallback(async (silent = false) => {
		if (!silent) setLoading(true);
		setError(null);
		try {
			const [cats, prods] = await Promise.all([getPublicCarishopCategories(), getPublicCarishopProducts(200)]);
			setCategories(cats);
			setProducts(prods);
		} catch (err) {
			if (!silent) setError(err instanceof Error ? err.message : "Gagal memuat daftar produk CariShop. Silakan coba lagi.");
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		loadStorefrontData(hasSsrCarishop);
	}, [loadStorefrontData, hasSsrCarishop]);
	const categoryNameMap = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const c of categories) map.set(c.id, c.name);
		return map;
	}, [categories]);
	const filteredProducts = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		const list = products.filter((item) => {
			if (selectedCategoryId !== "all" && item.categoryId !== selectedCategoryId) return false;
			if (onlyFeatured && !item.isFeatured) return false;
			if (q) {
				if (!`${item.name} ${item.label || ""} ${item.categoryName || ""}`.toLowerCase().includes(q)) return false;
			}
			return true;
		});
		if (sortBy === "unggulan") return [...list].sort((a, b) => {
			if (a.isFeatured !== b.isFeatured) return a.isFeatured ? -1 : 1;
			return (b.createdAt || "").localeCompare(a.createdAt || "");
		});
		if (sortBy === "harga_terendah") return [...list].sort((a, b) => {
			const priceA = typeof a.price === "number" && a.price > 0 ? a.price : Number.POSITIVE_INFINITY;
			const priceB = typeof b.price === "number" && b.price > 0 ? b.price : Number.POSITIVE_INFINITY;
			if (priceA !== priceB) return priceA - priceB;
			return (b.createdAt || "").localeCompare(a.createdAt || "");
		});
		return [...list].sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""));
	}, [
		products,
		searchQuery,
		selectedCategoryId,
		onlyFeatured,
		sortBy
	]);
	const featuredProducts = useMemo(() => products.filter((p) => p.isFeatured), [products]);
	const resetFilters = () => {
		setSearchQuery("");
		setSelectedCategoryId("all");
		setOnlyFeatured(false);
		setSortBy("terbaru");
	};
	const carishopSchema = [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "CariShop — TikTok Shop Picks",
		url: `${SITE_CONFIG.domain}/carishop`,
		description: "Temukan Produk Menarik Pilihan Kami. Berbagai pilihan produk menarik dari TikTok Shop, dikurasi oleh CariKerjaan.web.id."
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Beranda",
			item: `${SITE_CONFIG.domain}/beranda`
		}, {
			"@type": "ListItem",
			position: 2,
			name: "CariShop",
			item: `${SITE_CONFIG.domain}/carishop`
		}]
	}];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "CariShop — TikTok Shop Picks & Produk Pilihan",
			description: "Temukan Produk Menarik Pilihan Kami. Berbagai pilihan produk menarik dari TikTok Shop, dikurasi untuk kamu di CariKerjaan.web.id.",
			canonicalPath: "/carishop",
			ogImage: `${SITE_CONFIG.domain}/assets/aistudio/20261211_234749_87a942fb.png`,
			structuredData: carishopSchema
		}),
		/* @__PURE__ */ jsx("div", {
			className: "bg-white dark:bg-slate-950 border-b border-[#E5EAF1] dark:border-slate-800",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-5 flex flex-col gap-4",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col items-center text-center",
						children: [/* @__PURE__ */ jsx(Link, {
							to: "/carishop",
							"aria-label": "CariShop — TikTok Shop Picks",
							className: "inline-flex items-center justify-center dark:bg-white dark:px-4 dark:py-2 dark:rounded-xl",
							children: /* @__PURE__ */ jsx("img", {
								src: "/assets/aistudio/20261211_234749_87a942fb.png",
								alt: "CariShop — TikTok Shop Picks",
								className: "h-24 sm:h-32 md:h-36 w-auto max-w-[90vw] object-contain mx-auto"
							})
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs sm:text-sm text-[#687386] dark:text-slate-400 mt-1.5",
							children: "Temukan Produk Menarik Pilihan Kami."
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "relative flex-1 sm:max-w-md",
							children: [
								/* @__PURE__ */ jsx(Search, { className: "w-4 h-4 text-[#687386] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }),
								/* @__PURE__ */ jsx("input", {
									type: "search",
									value: searchQuery,
									onChange: (e) => setSearchQuery(e.target.value),
									placeholder: "Cari nama produk...",
									"aria-label": "Cari nama produk di CariShop",
									className: "w-full pl-9 pr-8 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-900 text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#94A3B8] focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
								}),
								searchQuery && /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setSearchQuery(""),
									"aria-label": "Hapus kata kunci pencarian",
									className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-[#687386] hover:text-[#182338] dark:hover:text-white",
									children: /* @__PURE__ */ jsx(X, { className: "w-3.5 h-3.5" })
								})
							]
						}), /* @__PURE__ */ jsxs(Link, {
							to: "/beranda",
							className: "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ jsx(ArrowLeft, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Kembali ke CariKerjaan" })]
						})]
					}),
					/* @__PURE__ */ jsxs("nav", {
						"aria-label": "Kategori produk CariShop",
						className: "flex items-center gap-2 overflow-x-auto no-scrollbar pb-1",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setSelectedCategoryId("all"),
							className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${selectedCategoryId === "all" ? "bg-[#082B65] dark:bg-blue-700 text-white" : "bg-[#F3F6FA] dark:bg-slate-900 text-[#475569] dark:text-slate-300 hover:text-[#082B65] dark:hover:text-white"}`,
							children: "Semua Produk"
						}), categories.map((cat) => /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setSelectedCategoryId(cat.id),
							className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${selectedCategoryId === cat.id ? "bg-[#082B65] dark:bg-blue-700 text-white" : "bg-[#F3F6FA] dark:bg-slate-900 text-[#475569] dark:text-slate-300 hover:text-[#082B65] dark:hover:text-white"}`,
							children: cat.name
						}, cat.id))]
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "relative overflow-hidden bg-gradient-to-br from-[#F7F9FC] via-white to-[#FFF7ED] dark:from-slate-900 dark:via-slate-950 dark:to-slate-900 border-b border-[#E5EAF1] dark:border-slate-800",
			children: /* @__PURE__ */ jsx("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14",
				children: /* @__PURE__ */ jsxs("div", {
					className: "max-w-2xl space-y-3",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-xs font-semibold uppercase tracking-wider text-[#FF8A00]",
							children: "CariShop · TikTok Shop Picks"
						}),
						/* @__PURE__ */ jsxs("h1", {
							className: "text-2xl sm:text-4xl font-bold text-[#082B65] dark:text-white tracking-tight leading-tight",
							children: ["Temukan Produk ", /* @__PURE__ */ jsx("span", {
								className: "text-[#FF8A00]",
								children: "Favoritmu."
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm sm:text-base text-[#475569] dark:text-slate-300 leading-relaxed",
							children: "Berbagai pilihan produk menarik dari TikTok Shop, dikurasi untuk kamu."
						})
					]
				})
			})
		}),
		/* @__PURE__ */ jsxs("main", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E5EAF1] dark:border-slate-800",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3 flex-wrap",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-sm font-semibold text-[#182338] dark:text-slate-200 tabular-nums",
							children: loading ? "Memuat katalog produk..." : `${filteredProducts.length} produk ditampilkan`
						}), featuredProducts.length > 0 && /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => setOnlyFeatured((prev) => !prev),
							className: `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${onlyFeatured ? "bg-[#FFF7ED] dark:bg-amber-950/50 border-[#FF8A00] text-[#C2410C] dark:text-amber-300" : "bg-white dark:bg-slate-900 border-[#E5EAF1] dark:border-slate-700 text-[#475569] dark:text-slate-300 hover:border-[#082B65]/40"}`,
							children: [/* @__PURE__ */ jsx(Sparkles, { className: "w-3.5 h-3.5 text-[#FF8A00]" }), /* @__PURE__ */ jsxs("span", { children: [
								"Produk Unggulan (",
								featuredProducts.length,
								")"
							] })]
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ jsx(ArrowUpDown, { className: "w-4 h-4 text-[#687386] dark:text-slate-400 shrink-0" }),
							/* @__PURE__ */ jsx("label", {
								htmlFor: "carishop-sort",
								className: "text-xs font-medium text-[#687386] dark:text-slate-400",
								children: "Urutkan:"
							}),
							/* @__PURE__ */ jsxs("select", {
								id: "carishop-sort",
								value: sortBy,
								onChange: (e) => setSortBy(e.target.value),
								className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs sm:text-sm font-medium text-[#182338] dark:text-slate-100 focus:outline-none focus:border-[#082B65]",
								children: [
									/* @__PURE__ */ jsx("option", {
										value: "terbaru",
										children: "Produk Terbaru"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "harga_terendah",
										children: "Harga Terendah"
									}),
									/* @__PURE__ */ jsx("option", {
										value: "unggulan",
										children: "Produk Unggulan"
									})
								]
							})
						]
					})]
				}),
				error ? /* @__PURE__ */ jsx(ErrorState, {
					message: error,
					onRetry: loadStorefrontData
				}) : loading ? /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5",
					children: Array.from({ length: 10 }).map((_, idx) => /* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden animate-pulse",
						children: [/* @__PURE__ */ jsx("div", { className: "aspect-square bg-[#E5EAF1] dark:bg-slate-800" }), /* @__PURE__ */ jsxs("div", {
							className: "p-3 sm:p-4 space-y-2.5",
							children: [
								/* @__PURE__ */ jsx("div", { className: "h-3 w-1/3 bg-[#E5EAF1] dark:bg-slate-800 rounded" }),
								/* @__PURE__ */ jsx("div", { className: "h-4 w-5/6 bg-[#E5EAF1] dark:bg-slate-800 rounded" }),
								/* @__PURE__ */ jsx("div", { className: "h-4 w-1/2 bg-[#E5EAF1] dark:bg-slate-800 rounded" }),
								/* @__PURE__ */ jsx("div", { className: "h-9 w-full bg-[#E5EAF1] dark:bg-slate-800 rounded-lg mt-2" })
							]
						})]
					}, idx))
				}) : filteredProducts.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					title: "Belum ada produk yang cocok",
					description: products.length === 0 ? "Katalog CariShop sedang dikurasi oleh tim kami. Silakan kembali beberapa saat lagi." : "Tidak ditemukan produk sesuai kata kunci atau kategori yang dipilih.",
					actionLabel: products.length > 0 ? "Reset Filter Produk" : "Kembali ke Beranda",
					onAction: products.length > 0 ? resetFilters : void 0
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5",
					children: filteredProducts.map((product) => /* @__PURE__ */ jsx(CariShopProductCard, {
						product,
						categoryLabel: categoryNameMap.get(product.categoryId) || product.categoryName || ""
					}, product.id))
				}),
				/* @__PURE__ */ jsxs("aside", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F8FAFC] dark:bg-slate-900/70 p-4 sm:p-5 text-xs text-[#687386] dark:text-slate-400 leading-relaxed",
					children: [/* @__PURE__ */ jsx("p", {
						className: "font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "Informasi Katalog & Tautan Produk"
					}), /* @__PURE__ */ jsx("p", { children: "CariShop merupakan fitur kurasi rekomendasi produk pilihan dari CariKerjaan.web.id dan bukan bagian atau layanan resmi dari TikTok. Beberapa tautan produk mengarah ke halaman TikTok Shop melalui tautan afiliasi. Harga, ketersediaan stok, dan promo akhir mengikuti halaman resmi penjual di TikTok Shop saat pembelian dilakukan." })]
				})
			]
		})
	] });
}
// src/pages/AnnouncementsPage.tsx
function AnnouncementsPage() {
	const ssrData = useSsrData();
	const hasSsrAnnouncements = Boolean(ssrData && Array.isArray(ssrData.announcements));
	const [items, setItems] = useState(() => ssrData?.announcements || []);
	const [loading, setLoading] = useState(!hasSsrAnnouncements);
	useEffect(() => {
		let active = true;
		getPublishedAnnouncements(30).then((res) => {
			if (active) setItems(res);
		}).catch(() => {}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, []);
	const announcementsSchema = [{
		"@context": "https://schema.org",
		"@type": "CollectionPage",
		name: "Pengumuman Resmi CariKerjaan.web.id",
		url: `${SITE_CONFIG.domain}/pengumuman`,
		description: "Informasi dan pengumuman resmi terbaru dari pengelola CariKerjaan.web.id."
	}, {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [{
			"@type": "ListItem",
			position: 1,
			name: "Beranda",
			item: `${SITE_CONFIG.domain}/beranda`
		}, {
			"@type": "ListItem",
			position: 2,
			name: "Pengumuman",
			item: `${SITE_CONFIG.domain}/pengumuman`
		}]
	}];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Pengumuman Resmi",
			description: "Informasi dan pengumuman resmi terbaru dari pengelola CariKerjaan.web.id.",
			canonicalPath: "/pengumuman",
			structuredData: announcementsSchema
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Pengumuman" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Pengumuman Resmi"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Pemberitahuan penting terkait operasional layanan, pembaruan sistem, dan informasi rekrutmen."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "announcements"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
				rows: 3,
				variant: "cards",
				label: "Memuat pengumuman resmi..."
			}) : items.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "Belum Ada Pengumuman",
				description: "Pengumuman resmi yang diterbitkan administrator akan tampil di sini."
			}) : /* @__PURE__ */ jsx("div", {
				className: "space-y-4",
				children: items.map((item) => /* @__PURE__ */ jsxs("article", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start gap-5",
					children: [item.imageUrl && /* @__PURE__ */ jsx("img", {
						src: item.imageUrl,
						alt: item.title,
						className: "w-full sm:w-52 h-auto object-contain rounded-lg border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800 shrink-0",
						referrerPolicy: "no-referrer"
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-2 text-xs text-[#687386] dark:text-slate-400",
								children: [
									/* @__PURE__ */ jsx(Megaphone, { className: "w-3.5 h-3.5 text-[#FF8A00]" }),
									/* @__PURE__ */ jsxs("span", {
										className: "capitalize font-semibold text-[#082B65] dark:text-blue-300",
										children: ["Prioritas ", item.priority]
									}),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ jsx("span", { children: formatIndonesianDate(item.publishedAt || item.createdAt) })
								]
							}),
							/* @__PURE__ */ jsx(Link, {
								to: `/pengumuman/${item.slug}`,
								className: "block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5",
								children: item.title
							}),
							/* @__PURE__ */ jsx(Link, {
								to: `/pengumuman/${item.slug}`,
								className: "inline-block mt-3 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
								children: "Baca Pengumuman"
							})
						]
					})]
				}, item.id))
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "announcements"
		})
	] });
}
function AnnouncementDetailPage() {
	const { slug } = useParams();
	const ssrData = useSsrData();
	const hasSsrResolution = Boolean(ssrData && (ssrData.announcement || ssrData.notFound || ssrData.fetchFailed));
	const [item, setItem] = useState(() => ssrData?.announcement ?? null);
	const [loading, setLoading] = useState(!hasSsrResolution);
	const [notFound, setNotFound] = useState(() => Boolean(ssrData?.notFound));
	const [fetchError, setFetchError] = useState(() => ssrData?.fetchFailed ? "Gagal memuat pengumuman. Silakan coba lagi." : null);
	const [reloadTick, setReloadTick] = useState(0);
	useEffect(() => {
		let active = true;
		if (!slug) {
			setLoading(false);
			setNotFound(true);
			return;
		}
		if (!ssrData?.announcement && !ssrData?.notFound) setLoading(true);
		setFetchError(null);
		getAnnouncementBySlug(slug).then((found) => {
			if (!active) return;
			if (!found) {
				setItem(null);
				setNotFound(true);
			} else {
				setNotFound(false);
				setItem(found);
			}
		}).catch((err) => {
			if (!active) return;
			if (!ssrData?.announcement) setFetchError(err instanceof Error ? err.message : "Gagal memuat pengumuman. Silakan coba lagi.");
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [
		slug,
		reloadTick,
		ssrData
	]);
	if (loading && !item && !notFound) return /* @__PURE__ */ jsx("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat pengumuman..."
		})
	});
	if (fetchError && !item) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Pengumuman Resmi — CariKerjaan.web.id",
			description: "Pengumuman resmi CariKerjaan.web.id.",
			canonicalPath: `/pengumuman/${slug || ""}`,
			noindex: false
		}), /* @__PURE__ */ jsx(ErrorState, {
			message: fetchError,
			onRetry: () => setReloadTick((prev) => prev + 1)
		})]
	});
	if (notFound || !item) return /* @__PURE__ */ jsxs("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsx(SeoHead, {
			title: "Pengumuman Tidak Ditemukan",
			description: "Pengumuman tidak tersedia.",
			canonicalPath: `/pengumuman/${slug || ""}`,
			noindex: true
		}), /* @__PURE__ */ jsx(EmptyState, {
			title: "Pengumuman Tidak Ditemukan",
			description: "Pengumuman yang Anda cari tidak tersedia atau telah berakhir.",
			actionLabel: "Lihat Semua Pengumuman",
			actionTo: "/pengumuman"
		})]
	});
	const breadcrumbSchema = {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: [
			{
				"@type": "ListItem",
				position: 1,
				name: "Beranda",
				item: `${SITE_CONFIG.domain}/beranda`
			},
			{
				"@type": "ListItem",
				position: 2,
				name: "Pengumuman",
				item: `${SITE_CONFIG.domain}/pengumuman`
			},
			{
				"@type": "ListItem",
				position: 3,
				name: item.title,
				item: `${SITE_CONFIG.domain}/pengumuman/${item.slug}`
			}
		]
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: item.title,
		description: `Pengumuman resmi CariKerjaan.web.id: ${item.title}`,
		canonicalPath: `/pengumuman/${item.slug}`,
		ogType: "article",
		ogImage: item.imageUrl || void 0,
		structuredData: breadcrumbSchema
	}), /* @__PURE__ */ jsxs("article", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12",
		children: [
			/* @__PURE__ */ jsx(Breadcrumb, { items: [
				{
					label: "Beranda",
					to: "/beranda"
				},
				{
					label: "Pengumuman",
					to: "/pengumuman"
				},
				{ label: item.title }
			] }),
			/* @__PURE__ */ jsxs("header", {
				className: "pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "text-xs font-semibold text-[#FF8A00] capitalize",
					children: [
						"Prioritas ",
						item.priority,
						" · ",
						formatIndonesianDate(item.publishedAt || item.createdAt)
					]
				}), /* @__PURE__ */ jsx("h1", {
					className: "text-2xl sm:text-3xl font-extrabold text-[#082B65] dark:text-white mt-2",
					children: item.title
				})]
			}),
			item.imageUrl && /* @__PURE__ */ jsx("div", {
				className: "my-6 rounded-xl overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900",
				children: /* @__PURE__ */ jsx("img", {
					src: item.imageUrl,
					alt: item.title,
					className: "w-full h-auto object-contain mx-auto",
					referrerPolicy: "no-referrer"
				})
			}),
			/* @__PURE__ */ jsx("div", {
				className: "mt-6 prose-editorial",
				dangerouslySetInnerHTML: { __html: sanitizeRichHtml(item.content) }
			})
		]
	})] });
}
// src/services/cloudinaryService.ts
function uploadFormDataWithProgress(endpoint, formData, fallbackError, onProgress) {
	return new Promise((resolve, reject) => {
		const xhr = new XMLHttpRequest();
		xhr.open("POST", endpoint, true);
		xhr.upload.onprogress = (event) => {
			if (event.lengthComputable && onProgress) onProgress(Math.min(99, Math.max(1, Math.round(event.loaded / event.total * 100))));
		};
		xhr.onload = () => {
			let parsed = {};
			try {
				parsed = JSON.parse(xhr.responseText || "{}");
			} catch {
				parsed = {};
			}
			if (xhr.status >= 200 && xhr.status < 300) {
				onProgress?.(100);
				resolve(parsed);
			} else {
				const errObj = parsed.error;
				reject(new Error(errObj?.message || fallbackError));
			}
		};
		xhr.onerror = () => {
			reject(new Error(fallbackError));
		};
		xhr.send(formData);
	});
}
async function uploadPublicImageToCloudinary(fileOrBlob, subFolder, onProgress) {
	if (fileOrBlob instanceof File) {
		const validationError = validatePublicImageFile(fileOrBlob);
		if (validationError) throw new Error(validationError);
	} else if (fileOrBlob.size > CLOUDINARY_CONFIG.maxImageSizeBytes) throw new Error("Ukuran gambar maksimal 5 MB.");
	const formData = new FormData();
	formData.append("file", fileOrBlob);
	formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
	formData.append("tags", subFolder);
	const data = await uploadFormDataWithProgress(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`, formData, "Gagal mengunggah gambar ke Cloudinary.", onProgress);
	return {
		secureUrl: String(data.secure_url || ""),
		publicId: String(data.public_id || ""),
		resourceType: String(data.resource_type || "image"),
		format: String(data.format || "jpg")
	};
}
async function uploadCvToCloudinary(file, onProgress) {
	const validationError = validateCvFile(file);
	if (validationError) throw new Error(validationError);
	const resourceType = file.type === "application/pdf" ? "raw" : "image";
	const formData = new FormData();
	formData.append("file", file);
	formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
	formData.append("tags", "cv");
	const uploadData = await uploadFormDataWithProgress(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/${resourceType}/upload`, formData, "Gagal mengunggah dokumen CV ke Cloudinary.", onProgress);
	if (!uploadData.secure_url) throw new Error("Gagal mengunggah dokumen CV ke Cloudinary.");
	return {
		cvUrl: String(uploadData.secure_url),
		cvPublicId: String(uploadData.public_id || ""),
		cvFileName: file.name,
		cvResourceType: String(uploadData.resource_type || resourceType),
		cvFormat: String(uploadData.format || (file.type === "application/pdf" ? "pdf" : "jpg"))
	};
}
// src/components/common/ImageCropperModal.tsx
function ImageCropperModal({ open, file, circular = false, squareCrop = false, title = "Sesuaikan Gambar", onCancel, onCropped }) {
	const [imageUrl, setImageUrl] = useState("");
	const [zoom, setZoom] = useState(1);
	const [offset, setOffset] = useState({
		x: 0,
		y: 0
	});
	const [dragging, setDragging] = useState(false);
	const dragStartRef = useRef({
		x: 0,
		y: 0
	});
	const imgRef = useRef(null);
	const previewCanvasRef = useRef(null);
	useEffect(() => {
		if (!file || !open) {
			setImageUrl("");
			return;
		}
		const url = URL.createObjectURL(file);
		setImageUrl(url);
		setZoom(1);
		setOffset({
			x: 0,
			y: 0
		});
		return () => URL.revokeObjectURL(url);
	}, [file, open]);
	useEffect(() => {
		if (!imageUrl || !open) return;
		const img = new Image();
		img.onload = () => {
			imgRef.current = img;
			drawPreview();
		};
		img.src = imageUrl;
	}, [imageUrl, open]);
	const drawPreview = () => {
		const canvas = previewCanvasRef.current;
		const img = imgRef.current;
		if (!canvas || !img) return;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const size = 280;
		canvas.width = size;
		canvas.height = size;
		ctx.clearRect(0, 0, size, size);
		ctx.fillStyle = squareCrop ? "#FFFFFF" : "#F3F6FA";
		ctx.fillRect(0, 0, size, size);
		const finalScale = Math.max(size / img.width, size / img.height) * zoom;
		const drawW = img.width * finalScale;
		const drawH = img.height * finalScale;
		const drawX = (size - drawW) / 2 + offset.x;
		const drawY = (size - drawH) / 2 + offset.y;
		ctx.save();
		if (circular) {
			ctx.beginPath();
			ctx.arc(size / 2, size / 2, size / 2 - 4, 0, Math.PI * 2);
			ctx.clip();
		}
		ctx.drawImage(img, drawX, drawY, drawW, drawH);
		ctx.restore();
	};
	useEffect(() => {
		drawPreview();
	}, [
		zoom,
		offset,
		circular,
		squareCrop
	]);
	if (!open || !file) return null;
	const handlePointerDown = (e) => {
		setDragging(true);
		dragStartRef.current = {
			x: e.clientX - offset.x,
			y: e.clientY - offset.y
		};
	};
	const handlePointerMove = (e) => {
		if (!dragging) return;
		setOffset({
			x: Math.max(-240, Math.min(240, e.clientX - dragStartRef.current.x)),
			y: Math.max(-240, Math.min(240, e.clientY - dragStartRef.current.y))
		});
	};
	const handlePointerUp = () => setDragging(false);
	const handleFitSquare = () => {
		const img = imgRef.current;
		if (!img) return;
		const size = 280;
		const coverScale = Math.max(size / img.width, size / img.height);
		const containScale = Math.min(size / img.width, size / img.height);
		const fitZoom = Math.max(.35, Math.min(1, Number((containScale / coverScale).toFixed(2))));
		setZoom(fitZoom);
		setOffset({
			x: 0,
			y: 0
		});
	};
	const handleResetCrop = () => {
		setZoom(1);
		setOffset({
			x: 0,
			y: 0
		});
	};
	const handleExport = () => {
		const img = imgRef.current;
		if (!img) return;
		const outputSize = 512;
		const outCanvas = document.createElement("canvas");
		outCanvas.width = outputSize;
		outCanvas.height = outputSize;
		const ctx = outCanvas.getContext("2d");
		if (!ctx) return;
		ctx.fillStyle = "#FFFFFF";
		ctx.fillRect(0, 0, outputSize, outputSize);
		const ratio = outputSize / 280;
		const finalScale = Math.max(280 / img.width, 280 / img.height) * zoom * ratio;
		const drawW = img.width * finalScale;
		const drawH = img.height * finalScale;
		const drawX = (outputSize - drawW) / 2 + offset.x * ratio;
		const drawY = (outputSize - drawH) / 2 + offset.y * ratio;
		ctx.drawImage(img, drawX, drawY, drawW, drawH);
		outCanvas.toBlob((blob) => {
			if (blob) onCropped(blob);
		}, "image/jpeg", .92);
	};
	return /* @__PURE__ */ jsx("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/75",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": title,
		children: /* @__PURE__ */ jsxs("div", {
			className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1] dark:border-slate-800",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
						className: "text-base font-bold text-[#182338] dark:text-slate-100",
						children: title
					}), squareCrop && /* @__PURE__ */ jsx("p", {
						className: "text-[11px] font-semibold text-[#082B65] dark:text-blue-400 mt-0.5",
						children: "Crop Wajib Rasio 1:1 Kotak (512×512 px)"
					})] }), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onCancel,
						className: "w-8 h-8 rounded-lg flex items-center justify-center text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						"aria-label": "Tutup editor gambar",
						children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-xs text-[#687386] dark:text-slate-400 mt-3 mb-4",
					children: squareCrop ? "Sesuaikan logo ke dalam bingkai kotak 1:1 sebelum konfirmasi. Geser gambar atau atur pembesaran di bawah." : "Geser gambar untuk memposisikan area terbaik dan gunakan penggeser pembesaran di bawah."
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex justify-center",
					children: /* @__PURE__ */ jsxs("div", {
						className: "relative inline-block",
						children: [/* @__PURE__ */ jsx("canvas", {
							ref: previewCanvasRef,
							onPointerDown: handlePointerDown,
							onPointerMove: handlePointerMove,
							onPointerUp: handlePointerUp,
							onPointerLeave: handlePointerUp,
							className: `w-[280px] h-[280px] border-2 border-[#082B65]/40 dark:border-blue-400/50 cursor-grab active:cursor-grabbing touch-none ${circular ? "rounded-full" : squareCrop ? "rounded-none" : "rounded-xl"}`
						}), squareCrop && /* @__PURE__ */ jsx("div", {
							"aria-hidden": "true",
							className: "pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3",
							children: Array.from({ length: 9 }).map((_, idx) => /* @__PURE__ */ jsx("div", { className: "border border-[#082B65]/15" }, idx))
						})]
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-5 flex items-center gap-3",
					children: [
						/* @__PURE__ */ jsx(ZoomOut, { className: "w-4 h-4 text-[#687386] dark:text-slate-400" }),
						/* @__PURE__ */ jsx("input", {
							type: "range",
							min: squareCrop ? "0.35" : "1",
							max: "3",
							step: "0.05",
							value: zoom,
							onChange: (e) => setZoom(Number(e.target.value)),
							"aria-label": "Pembesaran gambar",
							className: "flex-1 accent-[#082B65] dark:accent-sky-500"
						}),
						/* @__PURE__ */ jsx(ZoomIn, { className: "w-4 h-4 text-[#687386] dark:text-slate-400" })
					]
				}),
				squareCrop && /* @__PURE__ */ jsxs("div", {
					className: "mt-3 flex items-center justify-center gap-2",
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: handleFitSquare,
						className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: [/* @__PURE__ */ jsx(Maximize2, { className: "w-3.5 h-3.5" }), "Muat Penuh 1:1"]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: handleResetCrop,
						className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: [/* @__PURE__ */ jsx(RotateCcw, { className: "w-3.5 h-3.5" }), "Reset"]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-6 flex items-center justify-end gap-3",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onCancel,
						className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Batal"
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: handleExport,
						className: "inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500",
						children: [/* @__PURE__ */ jsx(Check, { className: "w-4 h-4" }), squareCrop ? "Konfirmasi Crop 1:1" : "Gunakan Gambar"]
					})]
				})
			]
		})
	});
}
// src/components/common/FileUploadField.tsx
function ImageUploadField({ label, helperText, valueUrl, circular = false, squareCrop = false, subFolder, enableCrop = true, onUploaded }) {
	const inputRef = useRef(null);
	const [cropFile, setCropFile] = useState(null);
	const [uploading, setUploading] = useState(false);
	const [progress, setProgress] = useState(0);
	const [error, setError] = useState(null);
	const handleFileChange = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setError(null);
		const validationError = validatePublicImageFile(file);
		if (validationError) {
			setError(validationError);
			return;
		}
		if (enableCrop) {
			setCropFile(file);
			return;
		}
		await uploadBlob(file);
	};
	const uploadBlob = async (blob) => {
		setUploading(true);
		setProgress(5);
		setError(null);
		try {
			const res = await uploadPublicImageToCloudinary(blob, subFolder, (pct) => {
				setProgress(pct);
			});
			onUploaded({
				secureUrl: res.secureUrl,
				publicId: res.publicId
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
		} finally {
			setUploading(false);
			setProgress(0);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ jsx("label", {
				className: "block text-sm font-semibold text-[#182338] dark:text-slate-200",
				children: label
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-4 flex-wrap",
				children: [valueUrl ? /* @__PURE__ */ jsx("img", {
					src: valueUrl,
					alt: label,
					className: `${circular ? "w-20 h-20 rounded-full object-cover" : squareCrop ? "w-20 h-20 rounded-none object-cover bg-white" : "max-w-[180px] max-h-28 w-auto h-auto rounded-xl object-contain bg-[#F3F6FA] dark:bg-slate-800"} border border-[#E5EAF1] dark:border-slate-700`,
					referrerPolicy: "no-referrer"
				}) : /* @__PURE__ */ jsx("div", {
					className: `w-20 h-20 border border-dashed border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-xs text-[#687386] dark:text-slate-400 ${circular ? "rounded-full" : squareCrop ? "rounded-none" : "rounded-xl"}`,
					children: squareCrop ? "1:1" : "Kosong"
				}), /* @__PURE__ */ jsxs("div", {
					className: "space-y-2 min-w-[200px]",
					children: [
						/* @__PURE__ */ jsx("input", {
							ref: inputRef,
							type: "file",
							accept: "image/jpeg,image/png,image/webp",
							onChange: handleFileChange,
							className: "hidden"
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							disabled: uploading,
							onClick: () => inputRef.current?.click(),
							className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 transition-colors disabled:opacity-60",
							children: [/* @__PURE__ */ jsx(Upload, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: uploading ? `Mengunggah ${progress}%` : valueUrl ? "Ganti Gambar" : "Pilih Gambar" })]
						}),
						uploading && /* @__PURE__ */ jsx("div", {
							className: "w-48 h-2 rounded-full bg-[#E5EAF1] dark:bg-slate-700 overflow-hidden",
							children: /* @__PURE__ */ jsx("div", {
								className: "h-full bg-[#082B65] dark:bg-blue-500 transition-all duration-150",
								style: { width: `${progress}%` }
							})
						}),
						helperText && /* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#687386] dark:text-slate-400",
							children: helperText
						})
					]
				})]
			}),
			error && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-[#B91C1C] dark:text-red-400 font-medium",
				children: error
			}),
			/* @__PURE__ */ jsx(ImageCropperModal, {
				open: Boolean(cropFile),
				file: cropFile,
				circular,
				squareCrop,
				title: label,
				onCancel: () => setCropFile(null),
				onCropped: (blob) => {
					setCropFile(null);
					uploadBlob(blob);
				}
			})
		]
	});
}
function CvUploadField({ currentFileName, onUploaded }) {
	const inputRef = useRef(null);
	const [uploading, setUploading] = useState(false);
	const [progress, setProgress] = useState(0);
	const [error, setError] = useState(null);
	const handleCvChange = async (e) => {
		const file = e.target.files?.[0];
		e.target.value = "";
		if (!file) return;
		setError(null);
		const validationError = validateCvFile(file);
		if (validationError) {
			setError(validationError);
			return;
		}
		setUploading(true);
		setProgress(5);
		try {
			onUploaded(await uploadCvToCloudinary(file, (pct) => setProgress(pct)));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal mengunggah dokumen CV.");
		} finally {
			setUploading(false);
			setProgress(0);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ jsx("label", {
				className: "block text-sm font-semibold text-[#182338] dark:text-slate-200",
				children: "Unggah Dokumen CV (Opsional, Privat di Profil)"
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70 space-y-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-1",
							children: [currentFileName ? /* @__PURE__ */ jsxs("p", {
								className: "text-sm font-medium text-[#15803D] dark:text-emerald-400 flex items-center gap-1.5",
								children: [/* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsxs("span", { children: ["CV tersimpan: ", currentFileName] })]
							}) : /* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#182338] dark:text-slate-200",
								children: "Belum ada file CV diunggah."
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: "Format PDF, JPG, atau PNG (maksimal 10 MB). Data CV hanya ditampilkan di profil pribadi Anda dan admin resmi."
							})]
						}),
						/* @__PURE__ */ jsx("input", {
							ref: inputRef,
							type: "file",
							accept: ".pdf,image/jpeg,image/png",
							onChange: handleCvChange,
							className: "hidden"
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							disabled: uploading,
							onClick: () => inputRef.current?.click(),
							className: "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60",
							children: [/* @__PURE__ */ jsx(Upload, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: uploading ? `Mengunggah CV ${progress}%` : currentFileName ? "Perbarui CV" : "Pilih File CV" })]
						})
					]
				}), uploading && /* @__PURE__ */ jsx("div", {
					className: "w-full h-2 rounded-full bg-[#E5EAF1] dark:bg-slate-700 overflow-hidden",
					children: /* @__PURE__ */ jsx("div", {
						className: "h-full bg-[#082B65] dark:bg-blue-500 transition-all duration-150",
						style: { width: `${progress}%` }
					})
				})]
			}),
			error && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-[#B91C1C] dark:text-red-400 font-medium",
				children: error
			})
		]
	});
}
// src/pages/ReportPage.tsx
var inputCls$6 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$6 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
function ReportPage() {
	const [searchParams] = useSearchParams();
	const { firebaseUser, userAccount } = useAuth();
	const [companyId, setCompanyId] = useState(searchParams.get("companyId") || "");
	const [jobId, setJobId] = useState(searchParams.get("jobId") || "");
	const [reporterName, setReporterName] = useState(userAccount?.displayName || "");
	const [reporterEmail, setReporterEmail] = useState(firebaseUser?.email || "");
	const [category, setCategory] = useState(REPORT_CATEGORIES[0]);
	const [description, setDescription] = useState("");
	const [evidenceUrl, setEvidenceUrl] = useState("");
	const [mathAnswer, setMathAnswer] = useState("");
	const [honeypot, setHoneypot] = useState("");
	const [submitting, setSubmitting] = useState(false);
	const [error, setError] = useState(null);
	const [reportId, setReportId] = useState(null);
	const mathChallenge = useMemo(() => ({
		a: 7,
		b: 5,
		sum: 12
	}), []);
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		if (honeypot.trim() !== "") {
			setError("Permintaan tidak valid.");
			return;
		}
		const normalizedCkwi = companyId.trim().toUpperCase();
		if (!isValidCkwiId(normalizedCkwi)) {
			setError("ID perusahaan harus menggunakan format CKWI-XXXXXXXX (8 digit angka).");
			return;
		}
		if (reporterName.trim().length < 2) {
			setError("Nama pelapor wajib diisi.");
			return;
		}
		if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(reporterEmail.trim())) {
			setError("Alamat email pelapor tidak valid.");
			return;
		}
		if (description.trim().length < 20) {
			setError("Kronologi atau deskripsi laporan minimal 20 karakter.");
			return;
		}
		if (Number(mathAnswer.trim()) !== mathChallenge.sum) {
			setError("Jawaban verifikasi keamanan belum benar.");
			return;
		}
		setSubmitting(true);
		try {
			const checkRes = await fetch("/api/reports/verify", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					companyId: normalizedCkwi,
					reporterEmail: reporterEmail.trim()
				})
			});
			if (!checkRes.ok) {
				const checkData = await checkRes.json().catch(() => ({}));
				throw new Error(checkData.error || "Terlalu banyak pengiriman laporan. Coba lagi nanti.");
			}
			const id = await submitReport({
				companyId: normalizedCkwi,
				jobId: jobId.trim(),
				reporterUid: firebaseUser?.uid || "",
				reporterName: reporterName.trim(),
				reporterEmail: reporterEmail.trim(),
				category,
				description: description.trim(),
				evidenceUrl
			});
			setReportId(id);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal mengirim laporan.");
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Laporkan Dugaan Penipuan atau Lowongan Bermasalah",
			description: "Laporkan indikasi lowongan palsu, penipuan biaya administrasi, atau penyalahgunaan data kepada tim moderasi CariKerjaan.web.id.",
			canonicalPath: "/laporan"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Pelaporan" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Sistem Pelaporan & Keamanan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-1",
						children: "Bantu kami menjaga keamanan ekosistem kerja dengan melaporkan dugaan penipuan atau perusahaan bermasalah."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: reportId ? /* @__PURE__ */ jsxs("div", {
				className: "border border-[#BBF7D0] dark:border-emerald-800 rounded-xl bg-[#F0FDF4] dark:bg-emerald-950/40 p-8 text-center space-y-3",
				children: [
					/* @__PURE__ */ jsx(CheckCircle2, { className: "w-10 h-10 text-[#15803D] dark:text-emerald-400 mx-auto" }),
					/* @__PURE__ */ jsx("h2", {
						className: "text-xl font-bold text-[#15803D] dark:text-emerald-300",
						children: "Laporan Berhasil Diterima"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#182338] dark:text-slate-200",
						children: "Terima kasih telah melaporkan. Tim administrator akan meninjau laporan Anda dengan nomor referensi:"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-base font-mono font-bold text-[#082B65] dark:text-blue-300",
						children: reportId
					})
				]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800 flex items-start gap-3",
					children: [/* @__PURE__ */ jsx(ShieldAlert, { className: "w-5 h-5 text-[#FF8A00] shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("p", {
						className: "text-xs text-[#687386] dark:text-slate-300 leading-relaxed",
						children: "Laporan yang masuk bersifat rahasia dan hanya dapat ditinjau oleh administrator resmi CariKerjaan.web.id untuk kepentingan investigasi serta penindakan akun."
					})]
				}), /* @__PURE__ */ jsxs("form", {
					onSubmit: handleSubmit,
					className: "space-y-5",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "hidden",
							"aria-hidden": "true",
							children: /* @__PURE__ */ jsx("input", {
								type: "text",
								tabIndex: -1,
								autoComplete: "off",
								value: honeypot,
								onChange: (e) => setHoneypot(e.target.value)
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-companyId",
									className: labelCls$6,
									children: "ID Perusahaan (CKWI-XXXXXXXX) *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-companyId",
									type: "text",
									required: true,
									value: companyId,
									onChange: (e) => setCompanyId(e.target.value.toUpperCase()),
									placeholder: "CKWI-12345678",
									className: `${inputCls$6} font-mono`
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-jobId",
									className: labelCls$6,
									children: "ID Lowongan (Opsional)"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-jobId",
									type: "text",
									value: jobId,
									onChange: (e) => setJobId(e.target.value),
									placeholder: "ID lowongan terkait jika ada",
									className: inputCls$6
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-name",
									className: labelCls$6,
									children: "Nama Pelapor *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-name",
									type: "text",
									required: true,
									value: reporterName,
									onChange: (e) => setReporterName(e.target.value),
									className: inputCls$6
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-email",
									className: labelCls$6,
									children: "Email Pelapor *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-email",
									type: "email",
									required: true,
									value: reporterEmail,
									onChange: (e) => setReporterEmail(e.target.value),
									className: inputCls$6
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "rep-category",
							className: labelCls$6,
							children: "Kategori Laporan *"
						}), /* @__PURE__ */ jsx("select", {
							id: "rep-category",
							value: category,
							onChange: (e) => setCategory(e.target.value),
							className: inputCls$6,
							children: REPORT_CATEGORIES.map((cat) => /* @__PURE__ */ jsx("option", {
								value: cat,
								children: cat
							}, cat))
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "rep-desc",
							className: labelCls$6,
							children: "Deskripsi Laporan & Kronologi *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "rep-desc",
							rows: 5,
							required: true,
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "Jelaskan kronologi kejadian, bukti percakapan, atau ketidaksesuaian informasi secara rinci...",
							className: inputCls$6
						})] }),
						/* @__PURE__ */ jsx(ImageUploadField, {
							label: "Bukti Gambar (Opsional)",
							helperText: "Unggah tangkapan layar bukti percakapan atau dokumen pendukung (maksimal 5 MB).",
							valueUrl: evidenceUrl,
							subFolder: "reports",
							enableCrop: false,
							onUploaded: ({ secureUrl }) => setEvidenceUrl(secureUrl)
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "max-w-xs",
							children: [/* @__PURE__ */ jsxs("label", {
								htmlFor: "rep-math",
								className: labelCls$6,
								children: [
									"Verifikasi Keamanan: Berapa ",
									mathChallenge.a,
									" + ",
									mathChallenge.b,
									"? *"
								]
							}), /* @__PURE__ */ jsx("input", {
								id: "rep-math",
								type: "number",
								required: true,
								value: mathAnswer,
								onChange: (e) => setMathAnswer(e.target.value),
								className: `${inputCls$6} tabular-nums`
							})]
						}),
						error && /* @__PURE__ */ jsx("p", {
							className: "text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3",
							children: error
						}),
						/* @__PURE__ */ jsx("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ jsx("button", {
								type: "submit",
								disabled: submitting,
								className: "px-6 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60 transition-colors",
								children: submitting ? "Mengirim Laporan..." : "Kirim Laporan"
							})
						})
					]
				})]
			})
		})
	] });
}
// src/pages/FounderPage.tsx
var FOUNDER_WHATSAPP_URL = "https://wa.me/6282379474173?text=" + encodeURIComponent("Halo Logis Denis Prabowo, saya ingin menghubungi terkait kerja sama dengan carikerjaan.web.id.");
function FounderPage() {
	const founderSchema = [{
		"@context": "https://schema.org",
		"@type": "ProfilePage",
		url: `${SITE_CONFIG.domain}/founder`,
		name: "Profil Founder CariKerjaan.web.id — Logis Denis Prabowo",
		mainEntity: {
			"@type": "Person",
			name: "Logis Denis Prabowo",
			birthDate: "2008-02-08",
			birthPlace: {
				"@type": "Place",
				name: "Indramayu, Jawa Barat, Indonesia"
			},
			jobTitle: "Founder & Pengembang",
			worksFor: {
				"@type": "Organization",
				name: "CariKerjaan.web.id",
				url: SITE_CONFIG.domain
			},
			url: `${SITE_CONFIG.domain}/founder`,
			image: `${SITE_CONFIG.domain}/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png`,
			sameAs: [SITE_CONFIG.domain, FOUNDER_WHATSAPP_URL]
		}
	}];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Founder CariKerjaan.web.id — Logis Denis Prabowo",
			description: "Profil resmi Logis Denis Prabowo (Indramayu, 08 Februari 2008), Founder dan pengembang platform portal lowongan kerja Indonesia carikerjaan.web.id. Hubungi kerja sama via WhatsApp.",
			keywords: "Logis Denis Prabowo, founder carikerjaan.web.id, pendiri carikerjaan, pembuat carikerjaan, kerja sama carikerjaan, Indramayu",
			canonicalPath: "/founder",
			ogImage: `${SITE_CONFIG.domain}/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png`,
			structuredData: founderSchema
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10 transition-colors",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Founder" }] }),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs font-semibold text-[#FF8A00] mb-1",
						children: "Profil Pendiri & Pengembang Platform"
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl sm:text-4xl font-bold text-[#082B65] dark:text-white",
						children: "Logis Denis Prabowo"
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "text-base text-[#687386] dark:text-slate-300 mt-2 max-w-2xl leading-relaxed",
						children: [
							"Founder dan pengembang di balik portal lowongan kerja serta berita ketenagakerjaan Indonesia",
							" ",
							/* @__PURE__ */ jsx("strong", {
								className: "text-[#182338] dark:text-white",
								children: "carikerjaan.web.id"
							}),
							"."
						]
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsx("div", {
					className: "md:col-span-5",
					children: /* @__PURE__ */ jsx("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-[#F3F6FA] dark:bg-slate-900 overflow-hidden",
						children: /* @__PURE__ */ jsx("img", {
							src: "/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png",
							alt: "Logis Denis Prabowo — Founder carikerjaan.web.id",
							className: "w-full h-auto object-contain block"
						})
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "md:col-span-7 space-y-6",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-xl font-bold text-[#082B65] dark:text-white",
							children: "Identitas & Kontak Kerja Sama"
						}), /* @__PURE__ */ jsxs("dl", {
							className: "divide-y divide-[#E5EAF1] dark:divide-slate-800 text-sm",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1",
									children: [/* @__PURE__ */ jsxs("dt", {
										className: "text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium",
										children: [/* @__PURE__ */ jsx(UserCheck, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Nama" })]
									}), /* @__PURE__ */ jsx("dd", {
										className: "font-bold text-[#182338] dark:text-white",
										children: "Logis Denis Prabowo"
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1",
									children: [/* @__PURE__ */ jsxs("dt", {
										className: "text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium",
										children: [/* @__PURE__ */ jsx(Calendar, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Tempat, Tanggal Lahir" })]
									}), /* @__PURE__ */ jsx("dd", {
										className: "font-semibold text-[#182338] dark:text-white",
										children: "Indramayu, 08 Februari 2008"
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1",
									children: [/* @__PURE__ */ jsxs("dt", {
										className: "text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium",
										children: [/* @__PURE__ */ jsx(Globe, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Founder" })]
									}), /* @__PURE__ */ jsx("dd", {
										className: "font-semibold text-[#082B65] dark:text-blue-400",
										children: /* @__PURE__ */ jsx(Link, {
											to: "/beranda",
											className: "hover:underline",
											children: "carikerjaan.web.id"
										})
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsxs("dt", {
										className: "text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium",
										children: [/* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Asal Daerah" })]
									}), /* @__PURE__ */ jsx("dd", {
										className: "font-semibold text-[#182338] dark:text-white",
										children: "Indramayu, Jawa Barat, Indonesia"
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("dt", {
										className: "text-[#687386] dark:text-slate-400 font-medium",
										children: "Kerja Sama"
									}), /* @__PURE__ */ jsx("dd", {
										className: "text-base font-bold text-[#182338] dark:text-white tabular-nums mt-0.5",
										children: "082379474173"
									})] }), /* @__PURE__ */ jsxs("a", {
										href: FOUNDER_WHATSAPP_URL,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap",
										children: [/* @__PURE__ */ jsx(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "WhatsApp" })]
									})]
								})
							]
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-[#F3F6FA] dark:bg-slate-900 p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "inline-flex items-center gap-2 text-xs font-semibold text-[#082B65] dark:text-blue-400",
								children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4 text-[#FF8A00]" }), /* @__PURE__ */ jsx("span", { children: "Misi Membangun carikerjaan.web.id" })]
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-sm text-[#182338] dark:text-slate-200 leading-relaxed",
								children: [
									/* @__PURE__ */ jsx("strong", { children: "carikerjaan.web.id" }),
									" dibangun oleh Logis Denis Prabowo untuk menghadirkan akses informasi lowongan kerja Indonesia yang transparan, aman dari penipuan rekrutmen, terverifikasi melalui ID perusahaan CKWI, serta terintegrasi langsung dengan portal berita ketenagakerjaan ",
									/* @__PURE__ */ jsx("strong", { children: "CariKabar" }),
									"."
								]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "pt-2 flex flex-wrap gap-3",
								children: [/* @__PURE__ */ jsxs(Link, {
									to: "/lowongan",
									className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors",
									children: [/* @__PURE__ */ jsx("span", { children: "Jelajahi Lowongan" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-3.5 h-3.5" })]
								}), /* @__PURE__ */ jsx(Link, {
									to: "/tentang-kami",
									className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:border-[#082B65]/40 transition-colors",
									children: /* @__PURE__ */ jsx("span", { children: "Tentang Platform" })
								})]
							})
						]
					})]
				})]
			})
		})
	] });
}
// src/components/common/FloatingCariShopButton.tsx
function FloatingCariShopButton() {
	const { pathname } = useLocation();
	if (pathname.startsWith("/admin") || pathname.startsWith("/dashboard") || pathname.startsWith("/onboarding") || pathname.startsWith("/carishop")) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "fixed bottom-5 right-4 sm:bottom-6 sm:right-6 z-40",
		children: /* @__PURE__ */ jsxs(Link, {
			to: "/carishop",
			"aria-label": "Buka CariShop — Produk Pilihan TikTok Shop",
			className: "group relative inline-flex items-center gap-2.5 h-12 px-4 rounded-full bg-[#082B65] dark:bg-blue-700 text-white shadow-lg shadow-[#082B65]/25 hover:bg-[#FF8A00] dark:hover:bg-[#FF8A00] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF8A00]",
			children: [
				/* @__PURE__ */ jsx(ShoppingBag, { className: "w-5 h-5 shrink-0 transition-transform duration-200 group-hover:scale-105" }),
				/* @__PURE__ */ jsx("span", {
					className: "text-xs sm:text-sm font-semibold tracking-tight whitespace-nowrap",
					children: "CariShop"
				}),
				/* @__PURE__ */ jsx("span", {
					role: "tooltip",
					className: "pointer-events-none hidden sm:block absolute bottom-full right-0 mb-2 px-2.5 py-1 rounded-md bg-[#182338] text-white text-[11px] font-medium whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 shadow-md",
					children: "CariShop · TikTok Shop Picks"
				})
			]
		})
	});
}
// src/components/forms/JobSeekerProfileForm.tsx
var inputCls$5 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$5 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
function JobSeekerProfileForm({ initialProfile, defaultName = "", onSave, submitLabel = "Simpan Profil Pencari Kerja" }) {
	const [fullName, setFullName] = useState(initialProfile?.fullName || defaultName);
	const [birthPlace, setBirthPlace] = useState(initialProfile?.birthPlace || "");
	const [birthDate, setBirthDate] = useState(initialProfile?.birthDate || "");
	const [gender, setGender] = useState(initialProfile?.gender || "Laki-laki");
	const [education, setEducation] = useState(initialProfile?.education || EDUCATION_LEVELS[1]);
	const [address, setAddress] = useState(initialProfile?.address || "");
	const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp || "");
	const [photoUrl, setPhotoUrl] = useState(initialProfile?.photoUrl || "");
	const [photoPublicId, setPhotoPublicId] = useState(initialProfile?.photoPublicId || "");
	const [workExperience, setWorkExperience] = useState(initialProfile?.workExperience || "");
	const [internshipExperience, setInternshipExperience] = useState(initialProfile?.internshipExperience || "");
	const [skillsText, setSkillsText] = useState((initialProfile?.skills || []).join(", "));
	const [bio, setBio] = useState(initialProfile?.bio || "");
	const [cvUrl, setCvUrl] = useState(initialProfile?.cvUrl || "");
	const [cvPublicId, setCvPublicId] = useState(initialProfile?.cvPublicId || "");
	const [cvFileName, setCvFileName] = useState(initialProfile?.cvFileName || "");
	const [cvResourceType, setCvResourceType] = useState(initialProfile?.cvResourceType || "");
	const [cvFormat, setCvFormat] = useState(initialProfile?.cvFormat || "");
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);
	const [successMessage, setSuccessMessage] = useState(null);
	const computedAge = useMemo(() => calculateAge(birthDate), [birthDate]);
	const skillsArray = useMemo(() => skillsText.split(",").map((s) => s.trim()).filter(Boolean).slice(0, 20), [skillsText]);
	const completeness = useMemo(() => calculateProfileCompleteness({
		fullName,
		birthPlace,
		birthDate,
		gender,
		education,
		address,
		whatsapp,
		photoUrl,
		workExperience,
		skills: skillsArray,
		bio,
		cvUrl,
		cvPublicId
	}), [
		fullName,
		birthPlace,
		birthDate,
		gender,
		education,
		address,
		whatsapp,
		photoUrl,
		workExperience,
		skillsArray,
		bio,
		cvUrl,
		cvPublicId
	]);
	const performSave = async () => {
		setSaving(true);
		setError(null);
		try {
			await onSave({
				fullName: fullName.trim(),
				birthPlace: birthPlace.trim(),
				birthDate,
				gender,
				education,
				address: address.trim(),
				whatsapp: whatsapp.trim(),
				photoUrl,
				photoPublicId,
				workExperience: workExperience.trim(),
				internshipExperience: internshipExperience.trim(),
				skills: skillsArray,
				bio: bio.trim(),
				cvUrl,
				cvPublicId,
				cvFileName,
				cvResourceType,
				cvFormat
			});
			setSuccessMessage("Profil pencari kerja berhasil disimpan.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan profil.");
		} finally {
			setSaving(false);
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setSuccessMessage(null);
		if (fullName.trim().length < 2) {
			setError("Nama lengkap wajib diisi minimal 2 karakter.");
			return;
		}
		if (birthPlace.trim().length < 2) {
			setError("Tempat lahir wajib diisi.");
			return;
		}
		if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || computedAge < 15 || computedAge > 90) {
			setError("Tanggal lahir tidak valid (usia minimal 15 tahun).");
			return;
		}
		if (address.trim().length < 5) {
			setError("Alamat domisili wajib diisi minimal 5 karakter.");
			return;
		}
		const normalizedWa = normalizeWhatsappNumber(whatsapp);
		if (normalizedWa.length < 10 || !normalizedWa.startsWith("628")) {
			setError("Nomor WhatsApp Indonesia tidak valid. Gunakan awalan 08xx atau 628xx.");
			return;
		}
		if (!photoUrl) {
			setError("Foto profil formal wajib diunggah.");
			return;
		}
		await performSave();
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: handleSubmit,
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between text-sm mb-2",
						children: [/* @__PURE__ */ jsx("span", {
							className: "font-semibold text-[#182338] dark:text-white",
							children: "Kelengkapan Profil"
						}), /* @__PURE__ */ jsxs("span", {
							className: "font-bold text-[#082B65] dark:text-blue-400 tabular-nums",
							children: [completeness, "%"]
						})]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "w-full h-2.5 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-full overflow-hidden",
						children: /* @__PURE__ */ jsx("div", {
							className: "h-full bg-[#FF8A00] transition-all duration-300",
							style: { width: `${completeness}%` }
						})
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-[#687386] dark:text-slate-400 mt-2",
						children: "Data pribadi Anda (tanggal lahir, alamat lengkap, nomor WhatsApp, dan CV) dijaga privasinya dan tidak dipublikasikan ke pengunjung umum."
					})
				]
			}),
			/* @__PURE__ */ jsx(ImageUploadField, {
				label: "Foto Profil Formal *",
				helperText: "Format JPG, PNG, atau WebP. Akan dipotong berbentuk lingkaran.",
				valueUrl: photoUrl,
				circular: true,
				subFolder: "profiles",
				enableCrop: true,
				onUploaded: ({ secureUrl, publicId }) => {
					setPhotoUrl(secureUrl);
					setPhotoPublicId(publicId);
				}
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-fullName",
						className: labelCls$5,
						children: "Nama Lengkap *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-fullName",
						type: "text",
						required: true,
						value: fullName,
						onChange: (e) => setFullName(e.target.value),
						className: inputCls$5
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-gender",
						className: labelCls$5,
						children: "Jenis Kelamin *"
					}), /* @__PURE__ */ jsxs("select", {
						id: "js-gender",
						value: gender,
						onChange: (e) => setGender(e.target.value),
						className: inputCls$5,
						children: [/* @__PURE__ */ jsx("option", {
							value: "Laki-laki",
							children: "Laki-laki"
						}), /* @__PURE__ */ jsx("option", {
							value: "Perempuan",
							children: "Perempuan"
						})]
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-birthPlace",
						className: labelCls$5,
						children: "Tempat Lahir *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-birthPlace",
						type: "text",
						required: true,
						value: birthPlace,
						onChange: (e) => setBirthPlace(e.target.value),
						className: inputCls$5
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-3 gap-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "col-span-2",
							children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "js-birthDate",
								className: labelCls$5,
								children: "Tanggal Lahir *"
							}), /* @__PURE__ */ jsx("input", {
								id: "js-birthDate",
								type: "date",
								required: true,
								value: birthDate,
								onChange: (e) => setBirthDate(e.target.value),
								className: `${inputCls$5} tabular-nums`
							})]
						}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "js-age",
							className: labelCls$5,
							children: "Umur"
						}), /* @__PURE__ */ jsx("input", {
							id: "js-age",
							type: "text",
							readOnly: true,
							value: computedAge > 0 ? `${computedAge} th` : "-",
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800/70 text-sm text-[#687386] dark:text-slate-300 tabular-nums"
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-education",
						className: labelCls$5,
						children: "Pendidikan Terakhir *"
					}), /* @__PURE__ */ jsx("select", {
						id: "js-education",
						value: education,
						onChange: (e) => setEducation(e.target.value),
						className: inputCls$5,
						children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsx("option", {
							value: lvl,
							children: lvl
						}, lvl))
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-whatsapp",
						className: labelCls$5,
						children: "Nomor WhatsApp Aktif *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-whatsapp",
						type: "tel",
						required: true,
						value: whatsapp,
						onChange: (e) => setWhatsapp(e.target.value),
						placeholder: "08xxxxxxxxxx",
						className: `${inputCls$5} tabular-nums`
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "js-address",
							className: labelCls$5,
							children: "Alamat Domisili Lengkap *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "js-address",
							rows: 2,
							required: true,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							className: inputCls$5
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "pt-4 border-t border-[#E5EAF1] dark:border-slate-800 space-y-4",
				children: [
					/* @__PURE__ */ jsx("h3", {
						className: "text-sm font-bold text-[#082B65] dark:text-blue-400",
						children: "Informasi Tambahan (Opsional)"
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-skills",
						className: labelCls$5,
						children: "Keahlian (pisahkan dengan koma)"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-skills",
						type: "text",
						value: skillsText,
						onChange: (e) => setSkillsText(e.target.value),
						placeholder: "Contoh: Microsoft Excel, Administrasi Perkantoran, Akuntansi Dasar",
						className: inputCls$5
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-workExp",
						className: labelCls$5,
						children: "Pengalaman Kerja"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-workExp",
						rows: 3,
						value: workExperience,
						onChange: (e) => setWorkExperience(e.target.value),
						placeholder: "Tuliskan pengalaman kerja sebelumnya beserta jabatan dan durasi...",
						className: inputCls$5
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-internExp",
						className: labelCls$5,
						children: "Pengalaman Magang"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-internExp",
						rows: 2,
						value: internshipExperience,
						onChange: (e) => setInternshipExperience(e.target.value),
						placeholder: "Tuliskan pengalaman magang atau praktik kerja jika ada...",
						className: inputCls$5
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-bio",
						className: labelCls$5,
						children: "Deskripsi Singkat Diri"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-bio",
						rows: 3,
						value: bio,
						onChange: (e) => setBio(e.target.value),
						placeholder: "Ringkasan profil singkat mengenai minat dan kesiapan kerja Anda...",
						className: inputCls$5
					})] }),
					/* @__PURE__ */ jsx(CvUploadField, {
						currentFileName: cvFileName,
						onUploaded: (res) => {
							setCvUrl(res.cvUrl);
							setCvPublicId(res.cvPublicId);
							setCvFileName(res.cvFileName);
							setCvResourceType(res.cvResourceType);
							setCvFormat(res.cvFormat);
						}
					})
				]
			}),
			error && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3",
				children: error
			}),
			successMessage && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#15803D] dark:text-emerald-300 font-medium bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 rounded-lg px-4 py-3",
				children: successMessage
			}),
			/* @__PURE__ */ jsx("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ jsx("button", {
					type: "submit",
					disabled: saving,
					className: "px-6 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60 transition-colors",
					children: saving ? "Menyimpan..." : submitLabel
				})
			})
		]
	});
}
// src/components/forms/EmployerProfileForm.tsx
var inputCls$4 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$4 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
function EmployerProfileForm({ initialProfile, onSave, submitLabel = "Simpan Profil Perusahaan" }) {
	const [companyName, setCompanyName] = useState(initialProfile?.companyName || "");
	const [address, setAddress] = useState(initialProfile?.address || "");
	const [province, setProvince] = useState(initialProfile?.province || INDONESIAN_PROVINCES[11]);
	const [city, setCity] = useState(initialProfile?.city || "");
	const [district, setDistrict] = useState(initialProfile?.district || "");
	const [phone, setPhone] = useState(initialProfile?.phone || "");
	const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp || "");
	const [website, setWebsite] = useState(initialProfile?.website || "");
	const [instagram, setInstagram] = useState(initialProfile?.instagram || "");
	const [tiktok, setTiktok] = useState(initialProfile?.tiktok || "");
	const [facebook, setFacebook] = useState(initialProfile?.facebook || "");
	const [twitter, setTwitter] = useState(initialProfile?.twitter || "");
	const [logoUrl, setLogoUrl] = useState(initialProfile?.logoUrl || "");
	const [logoPublicId, setLogoPublicId] = useState(initialProfile?.logoPublicId || "");
	const [description, setDescription] = useState(initialProfile?.description || "");
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);
	const [successMessage, setSuccessMessage] = useState(null);
	const performSave = async () => {
		setSaving(true);
		setError(null);
		try {
			await onSave({
				companyName: companyName.trim(),
				address: address.trim(),
				province,
				city: city.trim(),
				district: district.trim(),
				phone: phone.trim(),
				whatsapp: whatsapp.trim(),
				website: website.trim(),
				instagram: instagram.trim(),
				tiktok: tiktok.trim(),
				facebook: facebook.trim(),
				twitter: twitter.trim(),
				logoUrl,
				logoPublicId,
				description: description.trim()
			});
			setSuccessMessage("Profil perusahaan berhasil disimpan.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan profil perusahaan.");
		} finally {
			setSaving(false);
		}
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		setError(null);
		setSuccessMessage(null);
		if (companyName.trim().length < 2) {
			setError("Nama perusahaan wajib diisi.");
			return;
		}
		if (address.trim().length < 5) {
			setError("Alamat lengkap perusahaan wajib diisi.");
			return;
		}
		if (!province || !city.trim() || !district.trim()) {
			setError("Provinsi, Kabupaten/Kota, dan Kecamatan wajib diisi.");
			return;
		}
		if (phone.replace(/\D/g, "").length < 6) {
			setError("Nomor telepon perusahaan tidak valid.");
			return;
		}
		const normalizedWa = normalizeWhatsappNumber(whatsapp);
		if (normalizedWa.length < 10 || !normalizedWa.startsWith("628")) {
			setError("Nomor WhatsApp perusahaan tidak valid. Gunakan awalan 08xx atau 628xx.");
			return;
		}
		if (!logoUrl) {
			setError("Logo perusahaan wajib diunggah.");
			return;
		}
		if (description.trim().length < 10) {
			setError("Deskripsi profil perusahaan minimal 10 karakter.");
			return;
		}
		await performSave();
	};
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: handleSubmit,
		className: "space-y-6",
		children: [
			initialProfile?.companyId && /* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70 flex items-center justify-between flex-wrap gap-2",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
					className: "text-xs text-[#687386] dark:text-slate-400 block",
					children: "ID Perusahaan Unik"
				}), /* @__PURE__ */ jsx("span", {
					className: "text-base font-mono font-bold text-[#082B65] dark:text-blue-400",
					children: initialProfile.companyId
				})] }), /* @__PURE__ */ jsx("span", {
					className: "text-xs text-[#687386] dark:text-slate-400",
					children: "ID perusahaan dibuat otomatis dan bersifat permanen."
				})]
			}),
			/* @__PURE__ */ jsx(ImageUploadField, {
				label: "Logo Perusahaan *",
				helperText: "Format JPG, PNG, atau WebP maksimal 5 MB. Wajib crop rasio 1:1 (kotak) sebelum konfirmasi.",
				valueUrl: logoUrl,
				circular: false,
				squareCrop: true,
				subFolder: "logos",
				enableCrop: true,
				onUploaded: ({ secureUrl, publicId }) => {
					setLogoUrl(secureUrl);
					setLogoPublicId(publicId);
				}
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "emp-name",
							className: labelCls$4,
							children: "Nama Perusahaan / Instansi *"
						}), /* @__PURE__ */ jsx("input", {
							id: "emp-name",
							type: "text",
							required: true,
							value: companyName,
							onChange: (e) => setCompanyName(e.target.value),
							className: inputCls$4
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "emp-address",
							className: labelCls$4,
							children: "Alamat Lengkap *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "emp-address",
							rows: 2,
							required: true,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							className: inputCls$4
						})]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-province",
						className: labelCls$4,
						children: "Provinsi *"
					}), /* @__PURE__ */ jsx("select", {
						id: "emp-province",
						value: province,
						onChange: (e) => setProvince(e.target.value),
						className: inputCls$4,
						children: INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsx("option", {
							value: prov,
							children: prov
						}, prov))
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-city",
						className: labelCls$4,
						children: "Kabupaten / Kota *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-city",
						type: "text",
						required: true,
						value: city,
						onChange: (e) => setCity(e.target.value),
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-district",
						className: labelCls$4,
						children: "Kecamatan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-district",
						type: "text",
						required: true,
						value: district,
						onChange: (e) => setDistrict(e.target.value),
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-phone",
						className: labelCls$4,
						children: "Nomor Telepon Perusahaan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-phone",
						type: "tel",
						required: true,
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						className: `${inputCls$4} tabular-nums`
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-whatsapp",
						className: labelCls$4,
						children: "Nomor WhatsApp Perusahaan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-whatsapp",
						type: "tel",
						required: true,
						value: whatsapp,
						onChange: (e) => setWhatsapp(e.target.value),
						placeholder: "08xxxxxxxxxx",
						className: `${inputCls$4} tabular-nums`
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-website",
						className: labelCls$4,
						children: "Website Perusahaan (Opsional)"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-website",
						type: "url",
						value: website,
						onChange: (e) => setWebsite(e.target.value),
						placeholder: "https://perusahaan.co.id",
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "emp-desc",
							className: labelCls$4,
							children: "Deskripsi Profil Perusahaan *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "emp-desc",
							rows: 4,
							required: true,
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "Jelaskan bidang usaha, budaya kerja, dan profil singkat perusahaan...",
							className: inputCls$4
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "pt-4 border-t border-[#E5EAF1] dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ jsx("h3", {
						className: "md:col-span-2 text-sm font-bold text-[#082B65] dark:text-blue-400",
						children: "Media Sosial Perusahaan (Opsional)"
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-ig",
						className: "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "Instagram"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-ig",
						type: "text",
						value: instagram,
						onChange: (e) => setInstagram(e.target.value),
						placeholder: "https://instagram.com/...",
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-tt",
						className: "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "TikTok"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-tt",
						type: "text",
						value: tiktok,
						onChange: (e) => setTiktok(e.target.value),
						placeholder: "https://tiktok.com/@...",
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-fb",
						className: "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "Facebook"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-fb",
						type: "text",
						value: facebook,
						onChange: (e) => setFacebook(e.target.value),
						placeholder: "https://facebook.com/...",
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-x",
						className: "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "X / Twitter"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-x",
						type: "text",
						value: twitter,
						onChange: (e) => setTwitter(e.target.value),
						placeholder: "https://x.com/...",
						className: inputCls$4
					})] })
				]
			}),
			error && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3",
				children: error
			}),
			successMessage && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#15803D] dark:text-emerald-300 font-medium bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 rounded-lg px-4 py-3",
				children: successMessage
			}),
			/* @__PURE__ */ jsx("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ jsx("button", {
					type: "submit",
					disabled: saving,
					className: "px-6 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60 transition-colors",
					children: saving ? "Menyimpan..." : submitLabel
				})
			})
		]
	});
}
// src/pages/AuthPages.tsx
function GoogleButton({ label, disabled, loading, onClick }) {
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		disabled: disabled || loading,
		onClick,
		className: "w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors",
		children: [/* @__PURE__ */ jsx("span", {
			className: "w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0",
			children: /* @__PURE__ */ jsx(GoogleLogo, { className: "w-4 h-4" })
		}), /* @__PURE__ */ jsx("span", { children: loading ? "Menghubungkan ke Google..." : label })]
	});
}
function LoginPage() {
	const navigate = useNavigate();
	const { firebaseUser, userAccount, isAdmin, signInWithGoogle, authError, clearAuthError } = useAuth();
	const [submitting, setSubmitting] = useState(false);
	useEffect(() => {
		clearAuthError();
	}, [clearAuthError]);
	useEffect(() => {
		if (!firebaseUser) return;
		if (isAdmin) navigate("/admin", { replace: true });
		else if (userAccount?.role === "employer") navigate(userAccount.profileCompleted ? "/dashboard/penerbit" : "/onboarding/penerbit", { replace: true });
		else if (userAccount?.role === "job_seeker") navigate(userAccount.profileCompleted ? "/dashboard/pencari-kerja" : "/onboarding/pencari-kerja", { replace: true });
	}, [
		firebaseUser,
		userAccount,
		isAdmin,
		navigate
	]);
	const handleLogin = async () => {
		setSubmitting(true);
		try {
			const res = await signInWithGoogle();
			if (res.isAdmin) navigate("/admin", { replace: true });
			else if (res.role === "employer") navigate(res.needsOnboarding ? "/onboarding/penerbit" : "/dashboard/penerbit", { replace: true });
			else if (res.role === "job_seeker") navigate(res.needsOnboarding ? "/onboarding/pencari-kerja" : "/dashboard/pencari-kerja", { replace: true });
		} catch {
			return;
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Masuk ke Akun Anda — CariKerjaan.web.id",
		description: "Masuk ke akun Pencari Kerja atau Penerbit Lowongan CariKerjaan.web.id menggunakan Google Sign-In.",
		canonicalPath: "/login",
		noindex: true
	}), /* @__PURE__ */ jsx("section", {
		className: "max-w-lg mx-auto px-4 sm:px-6 py-14",
		children: /* @__PURE__ */ jsxs("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsx("h1", {
						className: "text-2xl font-bold text-[#082B65] dark:text-white",
						children: "Masuk ke CariKerjaan.web.id"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
						children: "Masuk menggunakan akun Google yang sudah terdaftar sebagai Pencari Kerja atau Penerbit Lowongan."
					})]
				}),
				/* @__PURE__ */ jsx(GoogleButton, {
					label: "Masuk dengan Google",
					loading: submitting,
					onClick: handleLogin
				}),
				authError && /* @__PURE__ */ jsx("div", {
					className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/60 rounded-lg p-4 text-sm text-[#B91C1C] dark:text-red-300",
					children: authError
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "border-t border-[#E5EAF1] dark:border-slate-800 pt-5 space-y-3 text-sm text-[#687386] dark:text-slate-400",
					children: [/* @__PURE__ */ jsxs("p", { children: [
						"Belum punya akun?",
						" ",
						/* @__PURE__ */ jsx(Link, {
							to: "/daftar",
							className: "font-semibold text-[#FF8A00] hover:underline",
							children: "Daftar dan pilih jenis akun terlebih dahulu"
						})
					] }), /* @__PURE__ */ jsx("p", {
						className: "text-xs leading-relaxed",
						children: "Peran Pencari Kerja dan Penerbit Lowongan terpisah secara permanen demi keamanan data pelamar dan validitas perusahaan."
					})]
				})
			]
		})
	})] });
}
function RegisterPage() {
	const navigate = useNavigate();
	const { firebaseUser, userAccount, isAdmin, signInWithGoogle, authError, clearAuthError } = useAuth();
	const [selectedRole, setSelectedRole] = useState(null);
	const [submitting, setSubmitting] = useState(false);
	useEffect(() => {
		clearAuthError();
	}, [clearAuthError]);
	useEffect(() => {
		if (!firebaseUser) return;
		if (isAdmin) navigate("/admin", { replace: true });
		else if (userAccount?.role === "employer") navigate(userAccount.profileCompleted ? "/dashboard/penerbit" : "/onboarding/penerbit", { replace: true });
		else if (userAccount?.role === "job_seeker") navigate(userAccount.profileCompleted ? "/dashboard/pencari-kerja" : "/onboarding/pencari-kerja", { replace: true });
	}, [
		firebaseUser,
		userAccount,
		isAdmin,
		navigate
	]);
	const handleRegister = async () => {
		if (!selectedRole) return;
		setSubmitting(true);
		try {
			const res = await signInWithGoogle({ selectedRole });
			if (res.role === "employer") navigate(res.needsOnboarding ? "/onboarding/penerbit" : "/dashboard/penerbit", { replace: true });
			else if (res.role === "job_seeker") navigate(res.needsOnboarding ? "/onboarding/pencari-kerja" : "/dashboard/pencari-kerja", { replace: true });
		} catch {
			return;
		} finally {
			setSubmitting(false);
		}
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Daftar Akun Baru — CariKerjaan.web.id",
		description: "Pilih peran Anda sebagai Pencari Kerja atau Penerbit Lowongan dan daftar mudah dengan Google di CariKerjaan.web.id.",
		canonicalPath: "/daftar"
	}), /* @__PURE__ */ jsx("section", {
		className: "max-w-2xl mx-auto px-4 sm:px-6 py-12",
		children: /* @__PURE__ */ jsxs("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Daftar Akun CariKerjaan.web.id"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
						children: "Langkah 1: Pilih peran akun Anda terlebih dahulu. Satu email Google hanya dapat terdaftar untuk satu peran secara permanen."
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					role: "radiogroup",
					"aria-label": "Pilih jenis akun",
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						role: "radio",
						"aria-checked": selectedRole === "job_seeker",
						onClick: () => setSelectedRole("job_seeker"),
						className: `text-left border rounded-xl p-5 transition-colors ${selectedRole === "job_seeker" ? "border-[#082B65] bg-[#F3F6FA] dark:bg-slate-800 ring-2 ring-[#082B65]/20" : "border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#082B65]/40"}`,
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between mb-3",
								children: [/* @__PURE__ */ jsx("div", {
									className: "w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-blue-400 flex items-center justify-center",
									children: /* @__PURE__ */ jsx(Briefcase, { className: "w-5 h-5" })
								}), selectedRole === "job_seeker" && /* @__PURE__ */ jsx(CheckCircle2, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400" })]
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "Pencari Kerja"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] dark:text-slate-400 mt-1.5 leading-relaxed",
								children: "Lengkapi profil pribadi, unggah CV privat, dan lamar langsung via WhatsApp perusahaan."
							})
						]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						role: "radio",
						"aria-checked": selectedRole === "employer",
						onClick: () => setSelectedRole("employer"),
						className: `text-left border rounded-xl p-5 transition-colors ${selectedRole === "employer" ? "border-[#FF8A00] bg-[#FFF8F0] dark:bg-amber-950/30 ring-2 ring-[#FF8A00]/20" : "border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#FF8A00]/50"}`,
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between mb-3",
								children: [/* @__PURE__ */ jsx("div", {
									className: "w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#FF8A00] flex items-center justify-center",
									children: /* @__PURE__ */ jsx(Building2, { className: "w-5 h-5" })
								}), selectedRole === "employer" && /* @__PURE__ */ jsx(CheckCircle2, { className: "w-5 h-5 text-[#FF8A00]" })]
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "Penerbit Lowongan"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] dark:text-slate-400 mt-1.5 leading-relaxed",
								children: "Dapatkan ID perusahaan unik CKWI, pasang lowongan kerja, dan kelola pelamar."
							})
						]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-3 pt-2",
					children: [/* @__PURE__ */ jsx("p", {
						className: "text-xs font-semibold text-[#182338] dark:text-slate-200",
						children: "Langkah 2: Lanjutkan otentikasi Google"
					}), /* @__PURE__ */ jsx(GoogleButton, {
						label: selectedRole === "job_seeker" ? "Daftar Pencari Kerja dengan Google" : selectedRole === "employer" ? "Daftar Penerbit Lowongan dengan Google" : "Pilih Jenis Akun Terlebih Dahulu",
						disabled: !selectedRole,
						loading: submitting,
						onClick: handleRegister
					})]
				}),
				authError && /* @__PURE__ */ jsx("div", {
					className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/60 rounded-lg p-4 text-sm text-[#B91C1C] dark:text-red-300",
					children: authError
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "border-t border-[#E5EAF1] dark:border-slate-800 pt-4 flex items-center justify-between flex-wrap gap-2 text-xs text-[#687386] dark:text-slate-400",
					children: [/* @__PURE__ */ jsxs("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400" }), "Login aman menggunakan Google OAuth"]
					}), /* @__PURE__ */ jsx(Link, {
						to: "/login",
						className: "text-[#082B65] dark:text-blue-400 font-semibold hover:underline",
						children: "Sudah punya akun? Masuk di sini"
					})]
				})
			]
		})
	})] });
}
function JobSeekerOnboardingPage() {
	const navigate = useNavigate();
	const { firebaseUser, userAccount, jobSeekerProfile, loading, refreshProfile } = useAuth();
	useEffect(() => {
		if (loading) return;
		if (!firebaseUser) {
			navigate("/login", { replace: true });
			return;
		}
		if (userAccount?.role === "employer") {
			navigate("/dashboard/penerbit", { replace: true });
			return;
		}
		if (userAccount?.profileCompleted && jobSeekerProfile) navigate("/dashboard/pencari-kerja", { replace: true });
	}, [
		loading,
		firebaseUser,
		userAccount,
		jobSeekerProfile,
		navigate
	]);
	if (loading || !firebaseUser) return /* @__PURE__ */ jsx("div", {
		className: "max-w-3xl mx-auto px-4 py-12",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { variant: "detail" })
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Lengkapi Profil Pencari Kerja",
		description: "Lengkapi biodata pencari kerja Anda untuk mulai melamar lowongan kerja di CariKerjaan.web.id.",
		canonicalPath: "/onboarding/pencari-kerja",
		noindex: true
	}), /* @__PURE__ */ jsxs("section", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-5",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-xs font-semibold text-[#FF8A00]",
					children: "Langkah Terakhir Pendaftaran"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white mt-1",
					children: "Lengkapi Profil Pencari Kerja"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
					children: "Isi biodata lengkap Anda agar proses lamaran ke perusahaan berjalan cepat dan profesional."
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8",
			children: /* @__PURE__ */ jsx(JobSeekerProfileForm, {
				initialProfile: jobSeekerProfile,
				defaultName: firebaseUser.displayName || "",
				submitLabel: "Simpan & Buka Dashboard",
				onSave: async (payload) => {
					await saveJobSeekerProfile(firebaseUser.uid, payload);
					const fresh = await refreshProfile();
					if (fresh.account?.profileCompleted && fresh.jobSeekerProfile) navigate("/dashboard/pencari-kerja", { replace: true });
				}
			})
		})]
	})] });
}
function EmployerOnboardingPage() {
	const navigate = useNavigate();
	const { firebaseUser, userAccount, employerProfile, loading, refreshProfile } = useAuth();
	useEffect(() => {
		if (loading) return;
		if (!firebaseUser) {
			navigate("/login", { replace: true });
			return;
		}
		if (userAccount?.role === "job_seeker") {
			navigate("/dashboard/pencari-kerja", { replace: true });
			return;
		}
		if (userAccount?.profileCompleted && employerProfile) navigate("/dashboard/penerbit", { replace: true });
	}, [
		loading,
		firebaseUser,
		userAccount,
		employerProfile,
		navigate
	]);
	if (loading || !firebaseUser) return /* @__PURE__ */ jsx("div", {
		className: "max-w-3xl mx-auto px-4 py-12",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { variant: "detail" })
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Lengkapi Profil Perusahaan",
		description: "Lengkapi data perusahaan untuk memperoleh ID CKWI unik dan mulai memasang lowongan di CariKerjaan.web.id.",
		canonicalPath: "/onboarding/penerbit",
		noindex: true
	}), /* @__PURE__ */ jsxs("section", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-5",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-xs font-semibold text-[#FF8A00]",
					children: "Registrasi Penerbit Lowongan"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white mt-1",
					children: "Lengkapi Profil Perusahaan"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
					children: "Setelah simpan profil, sistem akan membuatkan ID Perusahaan unik (CKWI-XXXXXXXX) untuk perusahaan Anda."
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8",
			children: /* @__PURE__ */ jsx(EmployerProfileForm, {
				initialProfile: employerProfile,
				submitLabel: "Simpan & Buat ID Perusahaan",
				onSave: async (payload) => {
					await registerOrUpdateEmployerProfile(firebaseUser.uid, payload);
					const fresh = await refreshProfile();
					if (fresh.account?.profileCompleted && fresh.employerProfile) navigate("/dashboard/penerbit", { replace: true });
				}
			})
		})]
	})] });
}
// src/components/common/ConfirmationDialog.tsx
function ConfirmationDialog({ open, title, description, confirmLabel = "Konfirmasi", cancelLabel = "Batal", destructive = false, loading = false, onConfirm, onCancel }) {
	if (!open) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/50 dark:bg-black/70",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "confirm-dialog-title",
		children: /* @__PURE__ */ jsxs("div", {
			className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-lg",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ jsx("div", {
					className: `w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${destructive ? "bg-[#FEF2F2] dark:bg-red-950/60 text-[#B91C1C] dark:text-red-400" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-sky-300"}`,
					children: /* @__PURE__ */ jsx(AlertTriangle, { className: "w-5 h-5" })
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					id: "confirm-dialog-title",
					className: "text-base font-bold text-[#182338] dark:text-slate-100",
					children: title
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1.5 text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
					children: description
				})] })]
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-6 flex items-center justify-end gap-3",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: loading,
					onClick: onCancel,
					className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
					children: cancelLabel
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: loading,
					onClick: onConfirm,
					className: `px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors ${destructive ? "bg-[#B91C1C] hover:bg-[#991B1B]" : "bg-[#082B65] dark:bg-sky-600 hover:bg-[#06204C] dark:hover:bg-sky-500"}`,
					children: loading ? "Memproses..." : confirmLabel
				})]
			})]
		})
	});
}
// src/components/common/NotificationCenter.tsx
function NotificationCenter({ notifications, onMarkRead }) {
	if (notifications.length === 0) return /* @__PURE__ */ jsx(EmptyState, {
		title: "Belum Ada Notifikasi",
		description: "Pemberitahuan penting terkait akun, lamaran, atau moderasi akan muncul di sini."
	});
	return /* @__PURE__ */ jsx("div", {
		className: "divide-y divide-[#E5EAF1] dark:divide-slate-800 border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden",
		children: notifications.map((item) => /* @__PURE__ */ jsxs("div", {
			className: `p-4 sm:p-5 flex items-start justify-between gap-4 ${item.isRead ? "bg-white dark:bg-slate-900" : "bg-[#F3F6FA] dark:bg-slate-800/70"}`,
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ jsx("div", {
					className: "w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#082B65] dark:text-sky-300 shrink-0",
					children: /* @__PURE__ */ jsx(Bell, { className: "w-4 h-4" })
				}), /* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 flex-wrap",
						children: [/* @__PURE__ */ jsx("h4", {
							className: "text-sm font-semibold text-[#182338] dark:text-slate-100",
							children: item.title
						}), !item.isRead && /* @__PURE__ */ jsx("span", {
							className: "text-xs font-semibold text-[#FF8A00]",
							children: "Baru"
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
						children: item.message
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-2 flex items-center gap-3 text-xs text-[#687386] dark:text-slate-400",
						children: [/* @__PURE__ */ jsx("span", { children: formatIndonesianDate(item.createdAt) }), item.link && /* @__PURE__ */ jsxs(Link, {
							to: item.link,
							className: "inline-flex items-center gap-1 text-[#082B65] dark:text-sky-300 font-medium hover:underline",
							children: [/* @__PURE__ */ jsx("span", { children: "Lihat Tautan" }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 h-3" })]
						})]
					})
				] })]
			}), !item.isRead && /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => onMarkRead(item.id),
				className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 whitespace-nowrap shrink-0",
				children: [/* @__PURE__ */ jsx(Check, { className: "w-3.5 h-3.5" }), "Tandai Dibaca"]
			})]
		}, item.id))
	});
}
// src/pages/JobSeekerDashboard.tsx
var VALID_SEEKER_TABS = /* @__PURE__ */ new Set([
	"ringkasan",
	"profil",
	"edit_profil",
	"upload_cv",
	"tersimpan",
	"riwayat",
	"notifikasi",
	"pengaturan"
]);
function JobSeekerDashboard() {
	const navigate = useNavigate();
	const [searchParams, setSearchParams] = useSearchParams();
	const { firebaseUser, userAccount, jobSeekerProfile, loading, refreshProfile, logout } = useAuth();
	const { isActivePremium, subscription: prioritySubscription, activeInvoice: priorityActiveInvoice, openModal: openPriorityModal } = usePriority();
	const initialTabParam = searchParams.get("tab");
	const [activeTab, setActiveTab] = useState(initialTabParam && VALID_SEEKER_TABS.has(initialTabParam) ? initialTabParam : "ringkasan");
	const [savedJobs, setSavedJobs] = useState([]);
	const [jobViews, setJobViews] = useState([]);
	const [notifications, setNotifications] = useState([]);
	const [dataLoading, setDataLoading] = useState(true);
	const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
	const [deletingAccount, setDeletingAccount] = useState(false);
	const syncedAfterMountRef = useRef(false);
	const selectTab = useCallback((nextTab) => {
		setActiveTab(nextTab);
		if (nextTab === "ringkasan") {
			if (searchParams.has("tab")) {
				const next = new URLSearchParams(searchParams);
				next.delete("tab");
				setSearchParams(next, { replace: true });
			}
		} else if (searchParams.get("tab") !== nextTab) {
			const next = new URLSearchParams(searchParams);
			next.set("tab", nextTab);
			setSearchParams(next, { replace: true });
		}
	}, [searchParams, setSearchParams]);
	useEffect(() => {
		const tabParam = searchParams.get("tab");
		if (tabParam && VALID_SEEKER_TABS.has(tabParam)) setActiveTab(tabParam);
		else if (!tabParam) setActiveTab("ringkasan");
	}, [searchParams]);
	const loadDashboardData = useCallback(async (uid) => {
		setDataLoading(true);
		try {
			const [saved, views, notifs] = await Promise.all([
				getSavedJobs(uid),
				getJobViews(uid),
				getUserNotifications(uid)
			]);
			setSavedJobs(saved);
			setJobViews(views);
			setNotifications(notifs);
		} finally {
			setDataLoading(false);
		}
	}, []);
	useEffect(() => {
		if (loading) return;
		if (!firebaseUser) {
			navigate("/login", { replace: true });
			return;
		}
		if (userAccount?.role === "employer") {
			navigate("/dashboard/penerbit", { replace: true });
			return;
		}
		if (!userAccount?.profileCompleted || !jobSeekerProfile) {
			if (!syncedAfterMountRef.current) {
				syncedAfterMountRef.current = true;
				refreshProfile().then((fresh) => {
					if (!fresh.account?.profileCompleted || !fresh.jobSeekerProfile) navigate("/onboarding/pencari-kerja", { replace: true });
				});
				return;
			}
			navigate("/onboarding/pencari-kerja", { replace: true });
			return;
		}
		loadDashboardData(firebaseUser.uid);
	}, [
		loading,
		firebaseUser,
		userAccount,
		jobSeekerProfile,
		navigate,
		loadDashboardData,
		refreshProfile
	]);
	const handleRemoveSaved = async (savedId) => {
		await removeSavedJob(savedId);
		setSavedJobs((prev) => prev.filter((item) => item.id !== savedId));
	};
	const handleMarkRead = async (notificationId) => {
		await markNotificationAsRead(notificationId);
		setNotifications((prev) => prev.map((n) => n.id === notificationId ? {
			...n,
			isRead: true
		} : n));
	};
	const handleDeleteAccount = async () => {
		if (!firebaseUser || !userAccount) return;
		setDeletingAccount(true);
		try {
			await deleteUserAccountData(firebaseUser.uid, userAccount.role);
			await logout();
			navigate("/beranda", { replace: true });
		} finally {
			setDeletingAccount(false);
			setDeleteConfirmOpen(false);
		}
	};
	if (loading || !firebaseUser || !jobSeekerProfile) return /* @__PURE__ */ jsx("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, {
			rows: 4,
			variant: "cards"
		})
	});
	const unreadCount = notifications.filter((n) => !n.isRead).length;
	const menuItems = [
		{
			id: "ringkasan",
			label: "Ringkasan",
			Icon: LayoutDashboard
		},
		{
			id: "profil",
			label: "Profil Saya",
			Icon: User
		},
		{
			id: "edit_profil",
			label: "Edit Profil",
			Icon: UserCog
		},
		{
			id: "upload_cv",
			label: "Upload CV",
			Icon: Upload
		},
		{
			id: "tersimpan",
			label: "Lowongan Tersimpan",
			Icon: Bookmark,
			badge: savedJobs.length
		},
		{
			id: "riwayat",
			label: "Riwayat Lowongan Dilihat",
			Icon: History
		},
		{
			id: "notifikasi",
			label: "Notifikasi",
			Icon: Bell,
			badge: unreadCount
		},
		{
			id: "pengaturan",
			label: "Pengaturan Akun",
			Icon: Settings
		}
	];
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Dashboard Pencari Kerja — CariKerjaan.web.id",
			description: "Kelola profil pencari kerja, unggah CV privat, dan pantau lowongan tersimpan Anda.",
			canonicalPath: "/dashboard/pencari-kerja",
			noindex: true
		}),
		/* @__PURE__ */ jsx(RealLoadingBar, { active: dataLoading }),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col lg:flex-row gap-8 items-start",
				children: [/* @__PURE__ */ jsxs("aside", {
					className: "w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 space-y-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3 p-2.5 border-b border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsx("img", {
							src: jobSeekerProfile.photoUrl,
							alt: jobSeekerProfile.fullName,
							className: "w-11 h-11 rounded-full object-cover border border-[#E5EAF1] dark:border-slate-700",
							referrerPolicy: "no-referrer"
						}), /* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-sm font-bold text-[#182338] dark:text-white truncate",
								children: jobSeekerProfile.fullName
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] dark:text-slate-400 truncate",
								children: "Pencari Kerja"
							})]
						})]
					}), /* @__PURE__ */ jsxs("nav", {
						"aria-label": "Menu Pencari Kerja",
						className: "space-y-1",
						children: [
							menuItems.map((item) => {
								const Icon = item.Icon;
								const active = activeTab === item.id;
								return /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: () => selectTab(item.id),
									className: `w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${active ? "bg-[#082B65] dark:bg-blue-700 text-white font-semibold" : "text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
									children: [/* @__PURE__ */ jsxs("span", {
										className: "flex items-center gap-2.5 truncate",
										children: [/* @__PURE__ */ jsx(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", {
											className: "truncate",
											children: item.label
										})]
									}), typeof item.badge === "number" && item.badge > 0 && /* @__PURE__ */ jsx("span", {
										className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${active ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300"}`,
										children: item.badge
									})]
								}, item.id);
							}),
							/* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => setDeleteConfirmOpen(true),
								className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors text-left",
								children: [/* @__PURE__ */ jsx(Trash2, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Hapus Akun" })]
							}),
							/* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: async () => {
									await logout();
									navigate("/beranda", { replace: true });
								},
								className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors text-left",
								children: [/* @__PURE__ */ jsx(LogOut, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Logout" })]
							})
						]
					})]
				}), /* @__PURE__ */ jsxs("main", {
					className: "flex-1 min-w-0 w-full space-y-6",
					children: [
						activeTab === "ringkasan" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-6",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h1", {
										className: "text-2xl font-bold text-[#082B65] dark:text-white",
										children: ["Selamat Datang, ", jobSeekerProfile.fullName]
									}), /* @__PURE__ */ jsx("p", {
										className: "text-sm text-[#687386] dark:text-slate-400 mt-0.5",
										children: "Kelola kesiapan profil Anda sebelum melamar lowongan kerja."
									})] }), /* @__PURE__ */ jsx(Link, {
										to: "/lowongan",
										className: "inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
										children: "Cari Lowongan Sekarang"
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5",
											children: [
												/* @__PURE__ */ jsx("p", {
													className: "text-xs font-medium text-[#687386] dark:text-slate-400",
													children: "Kelengkapan Profil"
												}),
												/* @__PURE__ */ jsxs("p", {
													className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
													children: [jobSeekerProfile.completeness, "%"]
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
													children: jobSeekerProfile.completeness === 100 ? "Profil sudah lengkap" : "Lengkapi CV & pengalaman"
												})
											]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5",
											children: [
												/* @__PURE__ */ jsx("p", {
													className: "text-xs font-medium text-[#687386] dark:text-slate-400",
													children: "Lowongan Tersimpan"
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
													children: savedJobs.length
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
													children: "Siap dilamar kapan saja"
												})
											]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5",
											children: [
												/* @__PURE__ */ jsx("p", {
													className: "text-xs font-medium text-[#687386] dark:text-slate-400",
													children: "Status Dokumen CV"
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-base font-bold text-[#182338] dark:text-white mt-2",
													children: jobSeekerProfile.cvUrl || jobSeekerProfile.cvPublicId ? "Tersimpan di Profil" : "Belum Diunggah"
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
													children: jobSeekerProfile.cvFileName || "Unggah PDF/JPG/PNG di menu Upload CV"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: `border rounded-xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${isActivePremium ? "border-[#FDE68A] dark:border-amber-700/80 bg-[#FFFBEB] dark:bg-amber-950/30" : "border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900"}`,
									children: [/* @__PURE__ */ jsxs("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsx("span", {
											className: `inline-flex items-center justify-center w-10 h-10 rounded-lg shrink-0 ${isActivePremium ? "bg-[#082B65] text-[#FCD34D]" : "bg-[#FEF3C7] dark:bg-amber-950/60 text-[#B45309] dark:text-amber-300"}`,
											children: /* @__PURE__ */ jsx(Crown, { className: "w-5 h-5" })
										}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
											className: "flex items-center gap-2 flex-wrap",
											children: [/* @__PURE__ */ jsx("h2", {
												className: "text-base font-bold text-[#082B65] dark:text-white",
												children: "CariKerjaan PRIORITY"
											}), isActivePremium ? /* @__PURE__ */ jsxs("span", {
												className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#F0FDF4] dark:bg-emerald-950/60 border border-[#BBF7D0] dark:border-emerald-800 text-[#15803D] dark:text-emerald-300 text-[11px] font-bold",
												children: [/* @__PURE__ */ jsx(CheckCircle2, { className: "w-3 h-3" }), "PREMIUM AKTIF"]
											}) : priorityActiveInvoice?.status === "WP" ? /* @__PURE__ */ jsx("span", {
												className: "inline-flex items-center px-2 py-0.5 rounded-md bg-[#FFFBEB] dark:bg-amber-950/60 border border-[#FDE68A] dark:border-amber-700 text-[#B45309] dark:text-amber-300 text-[11px] font-bold",
												children: "Menunggu Pembayaran QRIS"
											}) : /* @__PURE__ */ jsx("span", {
												className: "inline-flex items-center px-2 py-0.5 rounded-md bg-[#F3F6FA] dark:bg-slate-800 text-[#687386] dark:text-slate-300 text-[11px] font-semibold",
												children: "Belum Aktif"
											})]
										}), isActivePremium && prioritySubscription ? /* @__PURE__ */ jsxs("p", {
											className: "text-xs text-[#182338] dark:text-slate-200 mt-1",
											children: [
												"Masa aktif ",
												formatIndonesianDate(prioritySubscription.startDate),
												" –",
												" ",
												formatIndonesianDate(prioritySubscription.endDate),
												" · Notifikasi WhatsApp ke",
												" ",
												/* @__PURE__ */ jsx("span", {
													className: "font-semibold tabular-nums",
													children: prioritySubscription.whatsapp || jobSeekerProfile.whatsapp
												})
											]
										}) : /* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
											children: priorityActiveInvoice?.status === "WP" ? "Tagihan QRIS Force Pay Anda masih menunggu pembayaran Rp12.700 (berlaku 3 bulan)." : "Dapatkan info lowongan kerja terbaru langsung via WhatsApp dari admin CariKerjaan selama 3 bulan (Rp12.700)."
										})] })]
									}), /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: openPriorityModal,
										className: `shrink-0 px-4 py-2 rounded-lg text-xs font-bold transition-colors ${isActivePremium ? "bg-[#082B65] text-white hover:bg-[#06204C]" : "bg-[#D97706] hover:bg-[#B45309] text-white"}`,
										children: isActivePremium ? "Lihat Detail Paket" : priorityActiveInvoice?.status === "WP" ? "Lanjutkan Pembayaran QRIS" : "Aktifkan PRIORITY"
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										className: "text-base font-bold text-[#082B65] dark:text-white",
										children: "Riwayat Lowongan Dilihat"
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
										children: [jobViews.length, " lowongan terakhir yang pernah Anda buka."]
									})] }), /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => selectTab("riwayat"),
										className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline",
										children: "Lihat Semua Riwayat"
									})]
								})
							]
						}),
						activeTab === "profil" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between flex-wrap gap-4 pb-5 border-b border-[#E5EAF1] dark:border-slate-800",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-4",
									children: [/* @__PURE__ */ jsx("img", {
										src: jobSeekerProfile.photoUrl,
										alt: jobSeekerProfile.fullName,
										className: "w-20 h-20 rounded-full object-cover border border-[#E5EAF1] dark:border-slate-700",
										referrerPolicy: "no-referrer"
									}), /* @__PURE__ */ jsxs("div", { children: [
										/* @__PURE__ */ jsx("h1", {
											className: "text-xl font-bold text-[#082B65] dark:text-white",
											children: jobSeekerProfile.fullName
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-sm text-[#687386] dark:text-slate-400",
											children: userAccount?.email
										}),
										/* @__PURE__ */ jsxs("p", {
											className: "text-xs font-semibold text-[#FF8A00] mt-1",
											children: [
												"Kelengkapan Profil: ",
												jobSeekerProfile.completeness,
												"%"
											]
										})
									] })]
								}), /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => selectTab("edit_profil"),
									className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C]",
									children: "Edit Profil"
								})]
							}), /* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm",
								children: [
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Tempat, Tanggal Lahir"
									}), /* @__PURE__ */ jsxs("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: [
											jobSeekerProfile.birthPlace,
											", ",
											formatIndonesianDate(jobSeekerProfile.birthDate),
											" (",
											calculateAge(jobSeekerProfile.birthDate),
											" tahun)"
										]
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Jenis Kelamin"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: jobSeekerProfile.gender
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Pendidikan Terakhir"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: jobSeekerProfile.education
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Nomor WhatsApp"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] dark:text-white tabular-nums",
										children: jobSeekerProfile.whatsapp
									})] }),
									/* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Alamat Domisili"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-medium text-[#182338] dark:text-white",
											children: jobSeekerProfile.address
										})]
									}),
									jobSeekerProfile.skills && jobSeekerProfile.skills.length > 0 && /* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block mb-1.5",
											children: "Keahlian"
										}), /* @__PURE__ */ jsx("div", {
											className: "flex flex-wrap gap-2",
											children: jobSeekerProfile.skills.map((skill) => /* @__PURE__ */ jsx("span", {
												className: "px-2.5 py-1 rounded-md bg-[#F3F6FA] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#182338] dark:text-slate-200",
												children: skill
											}, skill))
										})]
									}),
									jobSeekerProfile.workExperience && /* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block mb-1",
											children: "Pengalaman Kerja"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line",
											children: jobSeekerProfile.workExperience
										})]
									}),
									jobSeekerProfile.internshipExperience && /* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block mb-1",
											children: "Pengalaman Magang"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line",
											children: jobSeekerProfile.internshipExperience
										})]
									}),
									jobSeekerProfile.bio && /* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block mb-1",
											children: "Tentang Saya"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line",
											children: jobSeekerProfile.bio
										})]
									})
								]
							})]
						}),
						activeTab === "edit_profil" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white mb-5",
								children: "Edit Profil Pencari Kerja"
							}), /* @__PURE__ */ jsx(JobSeekerProfileForm, {
								initialProfile: jobSeekerProfile,
								onSave: async (payload) => {
									await saveJobSeekerProfile(firebaseUser.uid, payload);
									await refreshProfile();
								}
							})]
						}),
						activeTab === "upload_cv" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: "Dokumen CV Saya"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
									children: "CV disimpan di profil pribadi Anda (hanya dapat dilihat oleh Anda sendiri dan administrator resmi)."
								})] }),
								/* @__PURE__ */ jsx(CvUploadField, {
									currentFileName: jobSeekerProfile.cvFileName,
									onUploaded: async (res) => {
										await saveJobSeekerProfile(firebaseUser.uid, {
											fullName: jobSeekerProfile.fullName,
											birthPlace: jobSeekerProfile.birthPlace,
											birthDate: jobSeekerProfile.birthDate,
											gender: jobSeekerProfile.gender,
											education: jobSeekerProfile.education,
											address: jobSeekerProfile.address,
											whatsapp: jobSeekerProfile.whatsapp,
											photoUrl: jobSeekerProfile.photoUrl,
											photoPublicId: jobSeekerProfile.photoPublicId,
											workExperience: jobSeekerProfile.workExperience,
											internshipExperience: jobSeekerProfile.internshipExperience,
											skills: jobSeekerProfile.skills,
											bio: jobSeekerProfile.bio,
											cvUrl: res.cvUrl,
											cvPublicId: res.cvPublicId,
											cvFileName: res.cvFileName,
											cvResourceType: res.cvResourceType,
											cvFormat: res.cvFormat
										});
										await refreshProfile();
									}
								}),
								(jobSeekerProfile.cvUrl || jobSeekerProfile.cvPublicId) && /* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 flex items-center justify-between flex-wrap gap-3",
									children: [/* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ jsx(FileText, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
											className: "text-sm font-semibold text-[#182338] dark:text-white",
											children: jobSeekerProfile.cvFileName || "Dokumen CV"
										}), /* @__PURE__ */ jsxs("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: [
												"Format: ",
												(jobSeekerProfile.cvFormat || "pdf").toUpperCase(),
												" · Terhubung ke Profil Pribadi"
											]
										})] })]
									}), jobSeekerProfile.cvUrl ? /* @__PURE__ */ jsxs("a", {
										href: jobSeekerProfile.cvUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
										children: [/* @__PURE__ */ jsx("span", { children: "Buka Dokumen CV" }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
									}) : /* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "Silakan unggah ulang CV untuk memperbarui tautan dokumen."
									})]
								})
							]
						}),
						activeTab === "tersimpan" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Lowongan Tersimpan"
							}), dataLoading ? /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 3 }) : savedJobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
								title: "Belum Ada Lowongan Tersimpan",
								description: "Simpan lowongan yang menarik perhatian Anda agar mudah dibuka kembali.",
								actionLabel: "Telusuri Lowongan",
								actionTo: "/lowongan"
							}) : /* @__PURE__ */ jsx("div", {
								className: "space-y-3",
								children: savedJobs.map((item) => /* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4 flex-wrap",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Link, {
										to: `/lowongan/${item.jobSlug}`,
										className: "text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300",
										children: item.jobTitle
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
										children: [
											item.companyName,
											" · ",
											item.city,
											", ",
											item.province,
											" · ",
											item.jobType,
											" (",
											item.workSystem,
											")"
										]
									})] }), /* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ jsx(Link, {
											to: `/lowongan/${item.jobSlug}`,
											className: "px-3.5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
											children: "Lihat Detail"
										}), /* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: () => handleRemoveSaved(item.id),
											className: "px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40",
											children: "Hapus"
										})]
									})]
								}, item.id))
							})]
						}),
						activeTab === "riwayat" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Riwayat Lowongan Dilihat"
							}), dataLoading ? /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 3 }) : jobViews.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
								title: "Belum Ada Riwayat Penelusuran",
								description: "Lowongan yang Anda buka saat masuk akun akan tercatat otomatis di sini.",
								actionLabel: "Cari Lowongan",
								actionTo: "/lowongan"
							}) : /* @__PURE__ */ jsx("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y divide-[#E5EAF1] dark:divide-slate-800",
								children: jobViews.map((v) => /* @__PURE__ */ jsxs("div", {
									className: "p-4 flex items-center justify-between gap-4 flex-wrap",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Link, {
										to: `/lowongan/${v.jobSlug}`,
										className: "text-sm font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300",
										children: v.jobTitle
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
										children: [
											v.companyName,
											" · ",
											v.city,
											", ",
											v.province,
											" · Dilihat ",
											formatIndonesianDate(v.updatedAt)
										]
									})] }), /* @__PURE__ */ jsx(Link, {
										to: `/lowongan/${v.jobSlug}`,
										className: "text-xs font-semibold text-[#FF8A00] hover:underline",
										children: "Buka Lowongan"
									})]
								}, v.id))
							})]
						}),
						activeTab === "notifikasi" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Notifikasi"
							}), /* @__PURE__ */ jsx(NotificationCenter, {
								notifications,
								onMarkRead: handleMarkRead
							})]
						}),
						activeTab === "pengaturan" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: "Pengaturan Akun"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
									children: "Informasi akun Google dan kontrol penghapusan data pribadi."
								})] }),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Email Google"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: userAccount?.email
									})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Jenis Akun (Permanen)"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-semibold text-[#082B65] dark:text-blue-400",
										children: "Pencari Kerja"
									})] })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 rounded-xl p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsx("h2", {
											className: "text-base font-bold text-[#B91C1C] dark:text-red-300",
											children: "Hapus Akun Permanen"
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#182338] dark:text-slate-200 leading-relaxed",
											children: "Menghapus akun akan menghapus seluruh data profil pencari kerja Anda dari basis data CariKerjaan.web.id dan tidak dapat dibatalkan."
										}),
										/* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: () => setDeleteConfirmOpen(true),
											className: "px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]",
											children: "Hapus Akun Saya"
										})
									]
								})
							]
						})
					]
				})]
			})
		}),
		/* @__PURE__ */ jsx(ConfirmationDialog, {
			open: deleteConfirmOpen,
			title: "Konfirmasi Penghapusan Akun",
			description: "Apakah Anda yakin ingin menghapus akun Pencari Kerja dan seluruh profil Anda secara permanen? Tindakan ini tidak dapat dibatalkan.",
			confirmLabel: "Ya, Hapus Akun",
			destructive: true,
			loading: deletingAccount,
			onCancel: () => setDeleteConfirmOpen(false),
			onConfirm: handleDeleteAccount
		})
	] });
}
// src/components/jobs/JobForm.tsx
var inputCls$3 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$3 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
function JobForm({ employer, initialJob, categories, categoryItems, onSubmit, onCancel }) {
	const categoryOptions = categories && categories.length > 0 ? categories : DEFAULT_JOB_CATEGORIES.map((c) => c.name);
	const [title, setTitle] = useState(initialJob?.title || "");
	const [position, setPosition] = useState(initialJob?.position || "");
	const [category, setCategory] = useState(initialJob?.category || categoryOptions[0]);
	const [subcategory, setSubcategory] = useState(initialJob?.subcategory || "");
	const currentSubcategoryOptions = (categoryItems || []).find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(category))?.subcategories || DEFAULT_JOB_CATEGORIES.find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(category))?.subcategories || [];
	const [description, setDescription] = useState(initialJob?.description || "");
	const [requirements, setRequirements] = useState(initialJob?.requirements || "");
	const [salaryMin, setSalaryMin] = useState(initialJob?.salaryMin ? String(initialJob.salaryMin) : "");
	const [salaryMax, setSalaryMax] = useState(initialJob?.salaryMax ? String(initialJob.salaryMax) : "");
	const [hideSalary, setHideSalary] = useState(initialJob?.hideSalary || false);
	const [workAddress, setWorkAddress] = useState(initialJob?.workAddress || employer.address);
	const [province, setProvince] = useState(initialJob?.province || employer.province);
	const [city, setCity] = useState(initialJob?.city || employer.city);
	const [district, setDistrict] = useState(initialJob?.district || employer.district);
	const [minEducation, setMinEducation] = useState(initialJob?.minEducation || EDUCATION_LEVELS[1]);
	const [minAge, setMinAge] = useState(String(initialJob?.minAge || 18));
	const [maxAge, setMaxAge] = useState(String(initialJob?.maxAge || 40));
	const [experience, setExperience] = useState(initialJob?.experience || "");
	const [headcount, setHeadcount] = useState(initialJob?.headcount ? String(initialJob.headcount) : "1");
	const [jobType, setJobType] = useState(initialJob?.jobType || "Full Time");
	const [workSystem, setWorkSystem] = useState(initialJob?.workSystem || "WFO");
	const [applyMethod, setApplyMethod] = useState(initialJob?.applyMethod || "whatsapp");
	const [whatsappNumber, setWhatsappNumber] = useState(initialJob?.whatsappNumber || employer.whatsapp || "");
	const [applyEmail, setApplyEmail] = useState(initialJob?.applyEmail || "");
	const [applyUrl, setApplyUrl] = useState(initialJob?.applyUrl || "");
	const [deadline, setDeadline] = useState(initialJob?.deadline || "");
	const [showPreview, setShowPreview] = useState(false);
	const [error, setError] = useState(null);
	const [submitting, setSubmitting] = useState(false);
	const validate = () => {
		if (title.trim().length < 3) return "Judul lowongan minimal 3 karakter.";
		if (position.trim().length < 2) return "Nama posisi wajib diisi.";
		if (description.trim().length < 20) return "Deskripsi pekerjaan minimal 20 karakter.";
		if (requirements.trim().length < 10) return "Persyaratan pekerjaan minimal 10 karakter.";
		if (workAddress.trim().length < 3) return "Alamat lokasi kerja wajib diisi.";
		if (!province || !city.trim() || !district.trim()) return "Provinsi, Kabupaten/Kota, dan Kecamatan wajib diisi.";
		if (Number(minAge) < 15 || Number(maxAge) < Number(minAge)) return "Rentang umur tidak valid.";
		if (applyMethod === "whatsapp" && whatsappNumber.replace(/\D/g, "").length < 8) return "Nomor WhatsApp tujuan tidak valid.";
		if (applyMethod === "email" && !isValidEmail(applyEmail)) return "Alamat email tujuan lamaran tidak valid.";
		if (applyMethod === "link" && !isSafeHttpUrl(applyUrl.trim())) return "Link / URL formulir lamaran harus diawali https:// atau http://.";
		if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return "Tanggal batas akhir lamaran wajib dipilih.";
		if (deadline < getTodayIsoDate()) return "Tanggal batas akhir lamaran tidak boleh di masa lalu.";
		return null;
	};
	const handleSave = async (targetStatus) => {
		const errMsg = validate();
		if (errMsg) {
			setError(errMsg);
			return;
		}
		setError(null);
		setSubmitting(true);
		try {
			await onSubmit({
				id: initialJob?.id,
				title: title.trim(),
				position: position.trim(),
				category,
				subcategory: subcategory.trim() || void 0,
				description: description.trim(),
				requirements: requirements.trim(),
				salaryMin: salaryMin ? Number(salaryMin) : void 0,
				salaryMax: salaryMax ? Number(salaryMax) : void 0,
				hideSalary,
				workAddress: workAddress.trim(),
				province,
				city: city.trim(),
				district: district.trim(),
				minEducation,
				minAge: Number(minAge),
				maxAge: Number(maxAge),
				experience: experience.trim(),
				headcount: headcount ? Number(headcount) : void 0,
				jobType,
				workSystem,
				applyMethod,
				whatsappNumber: applyMethod === "whatsapp" ? whatsappNumber.trim() : "",
				applyEmail: applyMethod === "email" ? applyEmail.trim() : "",
				applyUrl: applyMethod === "link" ? applyUrl.trim() : "",
				deadline,
				targetStatus
			});
			setShowPreview(false);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan lowongan.");
		} finally {
			setSubmitting(false);
		}
	};
	const handlePreviewClick = (e) => {
		e.preventDefault();
		const errMsg = validate();
		if (errMsg) {
			setError(errMsg);
			return;
		}
		setError(null);
		setShowPreview(true);
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70 flex items-center gap-3.5",
				children: [/* @__PURE__ */ jsx("img", {
					src: employer.logoUrl,
					alt: employer.companyName,
					className: "w-12 h-12 rounded-lg object-contain bg-white border border-[#E5EAF1] dark:border-slate-700 p-1",
					referrerPolicy: "no-referrer"
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "text-sm font-bold text-[#182338] dark:text-white",
					children: employer.companyName
				}), /* @__PURE__ */ jsxs("p", {
					className: "text-xs text-[#687386] dark:text-slate-300",
					children: [
						"ID Perusahaan: ",
						/* @__PURE__ */ jsx("span", {
							className: "font-mono font-semibold",
							children: employer.companyId
						}),
						" — Logo otomatis diambil dari profil perusahaan."
					]
				})] })]
			}),
			/* @__PURE__ */ jsxs("form", {
				onSubmit: handlePreviewClick,
				className: "space-y-5",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: [
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-title",
								className: labelCls$3,
								children: "Judul Lowongan *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-title",
								type: "text",
								required: true,
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: "Contoh: Lowongan Staff Administrasi",
								className: inputCls$3
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-position",
								className: labelCls$3,
								children: "Nama Posisi *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-position",
								type: "text",
								required: true,
								value: position,
								onChange: (e) => setPosition(e.target.value),
								placeholder: "Contoh: Staff Administrasi",
								className: inputCls$3
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-category",
								className: labelCls$3,
								children: "Kategori Pekerjaan *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-category",
								required: true,
								value: category,
								onChange: (e) => {
									setCategory(e.target.value);
									setSubcategory("");
								},
								className: inputCls$3,
								children: categoryOptions.map((cat) => /* @__PURE__ */ jsx("option", {
									value: cat,
									children: cat
								}, cat))
							})] }),
							currentSubcategoryOptions.length > 0 && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-subcategory",
								className: labelCls$3,
								children: "Subkategori Pekerjaan"
							}), /* @__PURE__ */ jsxs("select", {
								id: "job-subcategory",
								value: subcategory,
								onChange: (e) => setSubcategory(e.target.value),
								className: inputCls$3,
								children: [/* @__PURE__ */ jsx("option", {
									value: "",
									children: "Umum / Sesuai Kategori Utama"
								}), currentSubcategoryOptions.map((sub) => /* @__PURE__ */ jsx("option", {
									value: sub,
									children: sub
								}, sub))]
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-education",
								className: labelCls$3,
								children: "Pendidikan Minimal *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-education",
								value: minEducation,
								onChange: (e) => setMinEducation(e.target.value),
								className: inputCls$3,
								children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsx("option", {
									value: lvl,
									children: lvl
								}, lvl))
							})] })
						]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "job-description",
						className: labelCls$3,
						children: "Deskripsi Pekerjaan *"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "job-description",
						rows: 5,
						required: true,
						value: description,
						onChange: (e) => setDescription(e.target.value),
						placeholder: "Jelaskan tanggung jawab harian, ruang lingkup pekerjaan, dan detail posisi...",
						className: inputCls$3
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "job-requirements",
						className: labelCls$3,
						children: "Persyaratan Pekerjaan *"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "job-requirements",
						rows: 4,
						required: true,
						value: requirements,
						onChange: (e) => setRequirements(e.target.value),
						placeholder: "Tuliskan kualifikasi, keterampilan, dan syarat pelamar...",
						className: inputCls$3
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 space-y-4",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between flex-wrap gap-2",
							children: [/* @__PURE__ */ jsx("h4", {
								className: "text-sm font-bold text-[#182338] dark:text-white",
								children: "Informasi Gaji (Opsional)"
							}), /* @__PURE__ */ jsxs("label", {
								className: "inline-flex items-center gap-2 text-sm text-[#182338] dark:text-slate-200 cursor-pointer",
								children: [/* @__PURE__ */ jsx("input", {
									type: "checkbox",
									checked: hideSalary,
									onChange: (e) => setHideSalary(e.target.checked),
									className: "accent-[#082B65] w-4 h-4"
								}), /* @__PURE__ */ jsx("span", { children: "Sembunyikan nominal gaji" })]
							})]
						}), !hideSalary && /* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-salary-min",
								className: "block text-xs font-semibold text-[#687386] dark:text-slate-400 mb-1",
								children: "Gaji Minimum (IDR)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-salary-min",
								type: "number",
								min: 0,
								value: salaryMin,
								onChange: (e) => setSalaryMin(e.target.value),
								placeholder: "Contoh: 3500000",
								className: `${inputCls$3} tabular-nums`
							})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-salary-max",
								className: "block text-xs font-semibold text-[#687386] dark:text-slate-400 mb-1",
								children: "Gaji Maksimum (IDR)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-salary-max",
								type: "number",
								min: 0,
								value: salaryMax,
								onChange: (e) => setSalaryMax(e.target.value),
								placeholder: "Contoh: 5500000",
								className: `${inputCls$3} tabular-nums`
							})] })]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "md:col-span-2",
								children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "job-address",
									className: labelCls$3,
									children: "Alamat Lokasi Kerja *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-address",
									type: "text",
									required: true,
									value: workAddress,
									onChange: (e) => setWorkAddress(e.target.value),
									className: inputCls$3
								})]
							}),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-province",
								className: labelCls$3,
								children: "Provinsi *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-province",
								value: province,
								onChange: (e) => setProvince(e.target.value),
								className: inputCls$3,
								children: INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsx("option", {
									value: prov,
									children: prov
								}, prov))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-city",
								className: labelCls$3,
								children: "Kabupaten / Kota *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-city",
								type: "text",
								required: true,
								value: city,
								onChange: (e) => setCity(e.target.value),
								className: inputCls$3
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-district",
								className: labelCls$3,
								children: "Kecamatan *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-district",
								type: "text",
								required: true,
								value: district,
								onChange: (e) => setDistrict(e.target.value),
								className: inputCls$3
							})] }),
							/* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "job-minAge",
									className: labelCls$3,
									children: "Umur Min. *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-minAge",
									type: "number",
									min: 15,
									max: 80,
									required: true,
									value: minAge,
									onChange: (e) => setMinAge(e.target.value),
									className: `${inputCls$3} tabular-nums`
								})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "job-maxAge",
									className: labelCls$3,
									children: "Umur Maks. *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-maxAge",
									type: "number",
									min: 15,
									max: 99,
									required: true,
									value: maxAge,
									onChange: (e) => setMaxAge(e.target.value),
									className: `${inputCls$3} tabular-nums`
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-experience",
								className: labelCls$3,
								children: "Pengalaman Kerja (Opsional)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-experience",
								type: "text",
								value: experience,
								onChange: (e) => setExperience(e.target.value),
								placeholder: "Contoh: Minimal 1 tahun / Fresh graduate dipersilakan",
								className: inputCls$3
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-headcount",
								className: labelCls$3,
								children: "Jumlah Tenaga Kerja (Opsional)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-headcount",
								type: "number",
								min: 1,
								max: 1e3,
								value: headcount,
								onChange: (e) => setHeadcount(e.target.value),
								className: `${inputCls$3} tabular-nums`
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-type",
								className: labelCls$3,
								children: "Jenis Pekerjaan *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-type",
								value: jobType,
								onChange: (e) => setJobType(e.target.value),
								className: inputCls$3,
								children: JOB_TYPES.map((t) => /* @__PURE__ */ jsx("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-workSystem",
								className: labelCls$3,
								children: "Sistem Kerja *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-workSystem",
								value: workSystem,
								onChange: (e) => setWorkSystem(e.target.value),
								className: inputCls$3,
								children: WORK_SYSTEMS.map((ws) => /* @__PURE__ */ jsx("option", {
									value: ws,
									children: ws
								}, ws))
							})] }),
							/* @__PURE__ */ jsxs("div", {
								className: "md:col-span-2 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 space-y-3 bg-[#F3F6FA]/50 dark:bg-slate-800/40",
								children: [
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: labelCls$3,
										children: "Tujuan Pengiriman Lamaran *"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "Pilih satu saluran tujuan lamaran yang akan digunakan pelamar: WhatsApp, Email, atau Link Formulir eksternal."
									})] }),
									/* @__PURE__ */ jsx("div", {
										className: "grid grid-cols-3 gap-2",
										children: [
											{
												id: "whatsapp",
												label: "WhatsApp",
												Icon: MessageCircle
											},
											{
												id: "email",
												label: "Email",
												Icon: Mail
											},
											{
												id: "link",
												label: "Link Formulir",
												Icon: Link2
											}
										].map((opt) => {
											const Icon = opt.Icon;
											const active = applyMethod === opt.id;
											return /* @__PURE__ */ jsxs("button", {
												type: "button",
												onClick: () => setApplyMethod(opt.id),
												className: `flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg border text-xs sm:text-sm font-semibold transition-colors ${active ? "border-[#082B65] bg-[#082B65] text-white" : "border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700"}`,
												children: [/* @__PURE__ */ jsx(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: opt.label })]
											}, opt.id);
										})
									}),
									applyMethod === "whatsapp" && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										htmlFor: "job-whatsapp",
										className: labelCls$3,
										children: "Nomor WhatsApp Tujuan Lamaran *"
									}), /* @__PURE__ */ jsx("input", {
										id: "job-whatsapp",
										type: "tel",
										required: true,
										value: whatsappNumber,
										onChange: (e) => setWhatsappNumber(e.target.value),
										placeholder: "08xxxxxxxxxx",
										className: `${inputCls$3} tabular-nums`
									})] }),
									applyMethod === "email" && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										htmlFor: "job-apply-email",
										className: labelCls$3,
										children: "Alamat Email Tujuan Lamaran *"
									}), /* @__PURE__ */ jsx("input", {
										id: "job-apply-email",
										type: "email",
										required: true,
										value: applyEmail,
										onChange: (e) => setApplyEmail(e.target.value),
										placeholder: "hrd@perusahaan.co.id",
										className: inputCls$3
									})] }),
									applyMethod === "link" && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										htmlFor: "job-apply-url",
										className: labelCls$3,
										children: "Link / URL Formulir Lamaran *"
									}), /* @__PURE__ */ jsx("input", {
										id: "job-apply-url",
										type: "url",
										required: true,
										value: applyUrl,
										onChange: (e) => setApplyUrl(e.target.value),
										placeholder: "https://forms.gle/... atau https://karir.perusahaan.co.id",
										className: inputCls$3
									})] })
								]
							}),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-deadline",
								className: labelCls$3,
								children: "Tanggal Batas Akhir Lamaran *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-deadline",
								type: "date",
								required: true,
								min: getTodayIsoDate(),
								value: deadline,
								onChange: (e) => setDeadline(e.target.value),
								className: `${inputCls$3} tabular-nums`
							})] })
						]
					}),
					error && /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3",
						children: error
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-end flex-wrap gap-3 pt-4 border-t border-[#E5EAF1] dark:border-slate-800",
						children: [
							onCancel && /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: onCancel,
								className: "px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
								children: "Batal"
							}),
							/* @__PURE__ */ jsxs("button", {
								type: "button",
								disabled: submitting,
								onClick: () => handleSave("draft"),
								className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
								children: [/* @__PURE__ */ jsx(Save, { className: "w-4 h-4" }), "Simpan Draf"]
							}),
							/* @__PURE__ */ jsxs("button", {
								type: "submit",
								disabled: submitting,
								className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00]",
								children: [/* @__PURE__ */ jsx(Eye, { className: "w-4 h-4" }), "Pratinjau & Kirim Moderasi"]
							})
						]
					})
				]
			}),
			showPreview && /* @__PURE__ */ jsx("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/70",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Pratinjau Lowongan",
				children: /* @__PURE__ */ jsxs("div", {
					className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1] dark:border-slate-800",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-lg font-bold text-[#082B65] dark:text-white",
								children: "Pratinjau Lowongan Sebelum Kirim"
							}), /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => setShowPreview(false),
								className: "w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F3F6FA] dark:hover:bg-slate-800 dark:text-slate-300",
								"aria-label": "Tutup pratinjau",
								children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
									className: "text-xl font-bold text-[#182338] dark:text-white",
									children: title
								}), /* @__PURE__ */ jsxs("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
									children: [
										employer.companyName,
										" · ",
										city,
										", ",
										province,
										" · ",
										jobType,
										" (",
										workSystem,
										")"
									]
								})] }),
								/* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-2 gap-3 text-sm bg-[#F3F6FA] dark:bg-slate-800 p-4 rounded-xl",
									children: [
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Posisi"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: position
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Gaji"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#182338] dark:text-white tabular-nums",
											children: formatSalaryRange(salaryMin ? Number(salaryMin) : void 0, salaryMax ? Number(salaryMax) : void 0, hideSalary)
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Pendidikan & Umur"
										}), /* @__PURE__ */ jsxs("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: [
												minEducation,
												" · ",
												minAge,
												"–",
												maxAge,
												" tahun"
											]
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Batas Lamaran"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: formatIndonesianDate(deadline)
										})] }),
										/* @__PURE__ */ jsxs("div", {
											className: "col-span-2",
											children: [/* @__PURE__ */ jsx("span", {
												className: "text-xs text-[#687386] dark:text-slate-400 block",
												children: "Tujuan Lamaran"
											}), /* @__PURE__ */ jsx("span", {
												className: "font-semibold text-[#182338] dark:text-white break-all",
												children: applyMethod === "email" ? `Email: ${applyEmail}` : applyMethod === "link" ? `Link: ${applyUrl}` : `WhatsApp: ${whatsappNumber}`
											})]
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h5", {
									className: "text-sm font-bold text-[#182338] dark:text-white mb-1",
									children: "Deskripsi Pekerjaan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-300 whitespace-pre-line leading-relaxed",
									children: description
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h5", {
									className: "text-sm font-bold text-[#182338] dark:text-white mb-1",
									children: "Persyaratan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-300 whitespace-pre-line leading-relaxed",
									children: requirements
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "pt-4 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-end gap-3",
							children: [/* @__PURE__ */ jsx("button", {
								type: "button",
								disabled: submitting,
								onClick: () => setShowPreview(false),
								className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200",
								children: "Kembali Edit"
							}), /* @__PURE__ */ jsxs("button", {
								type: "button",
								disabled: submitting,
								onClick: () => handleSave("pending"),
								className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C]",
								children: [/* @__PURE__ */ jsx(Send, { className: "w-4 h-4" }), submitting ? "Mengirim..." : "Kirim ke Antrean Moderasi"]
							})]
						})
					]
				})
			})
		]
	});
}
// src/pages/EmployerDashboard.tsx
function EmployerDashboard() {
	const navigate = useNavigate();
	const { firebaseUser, userAccount, employerProfile, loading, refreshProfile, logout } = useAuth();
	const [activeTab, setActiveTab] = useState("ringkasan");
	const [jobs, setJobs] = useState([]);
	const [categories, setCategories] = useState([]);
	const [categoryItems, setCategoryItems] = useState([]);
	const [notifications, setNotifications] = useState([]);
	const [dataLoading, setDataLoading] = useState(true);
	const [editingJob, setEditingJob] = useState(null);
	const [copiedId, setCopiedId] = useState(false);
	const [deleteTargetJob, setDeleteTargetJob] = useState(null);
	const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
	const [busyAction, setBusyAction] = useState(false);
	const syncedAfterMountRef = useRef(false);
	const loadEmployerData = useCallback(async (uid) => {
		setDataLoading(true);
		try {
			const [jobList, catList, notifList] = await Promise.all([
				getEmployerJobs(uid),
				getActiveCategories(),
				getUserNotifications(uid)
			]);
			setJobs(jobList);
			setCategoryItems(catList);
			setCategories(catList.map((c) => c.name));
			setNotifications(notifList);
		} finally {
			setDataLoading(false);
		}
	}, []);
	useEffect(() => {
		if (loading) return;
		if (!firebaseUser) {
			navigate("/login", { replace: true });
			return;
		}
		if (userAccount?.role === "job_seeker") {
			navigate("/dashboard/pencari-kerja", { replace: true });
			return;
		}
		if (!userAccount?.profileCompleted || !employerProfile) {
			if (!syncedAfterMountRef.current) {
				syncedAfterMountRef.current = true;
				refreshProfile().then((fresh) => {
					if (!fresh.account?.profileCompleted || !fresh.employerProfile) navigate("/onboarding/penerbit", { replace: true });
				});
				return;
			}
			navigate("/onboarding/penerbit", { replace: true });
			return;
		}
		loadEmployerData(firebaseUser.uid);
	}, [
		loading,
		firebaseUser,
		userAccount,
		employerProfile,
		navigate,
		loadEmployerData,
		refreshProfile
	]);
	const counts = useMemo(() => {
		return {
			all: jobs.length,
			pending: jobs.filter((j) => j.status === "pending").length,
			approved: jobs.filter((j) => j.status === "approved").length,
			rejected: jobs.filter((j) => j.status === "rejected").length,
			closed: jobs.filter((j) => j.status === "closed").length,
			expired: jobs.filter((j) => j.status === "expired").length,
			totalViews: jobs.reduce((acc, j) => acc + (j.viewsCount || 0), 0),
			totalSaved: jobs.reduce((acc, j) => acc + (j.savedCount || 0), 0)
		};
	}, [jobs]);
	const filteredJobs = useMemo(() => {
		if (activeTab === "pending") return jobs.filter((j) => j.status === "pending");
		if (activeTab === "approved") return jobs.filter((j) => j.status === "approved");
		if (activeTab === "rejected") return jobs.filter((j) => j.status === "rejected");
		if (activeTab === "closed") return jobs.filter((j) => j.status === "closed");
		if (activeTab === "expired") return jobs.filter((j) => j.status === "expired");
		return jobs;
	}, [jobs, activeTab]);
	const handleCloseJob = async (job) => {
		if (!employerProfile) return;
		setBusyAction(true);
		try {
			await createOrUpdateJob(employerProfile, {
				id: job.id,
				title: job.title,
				position: job.position,
				category: job.category,
				subcategory: job.subcategory,
				description: job.description,
				requirements: job.requirements,
				salaryMin: job.salaryMin,
				salaryMax: job.salaryMax,
				hideSalary: job.hideSalary,
				workAddress: job.workAddress,
				province: job.province,
				city: job.city,
				district: job.district,
				minEducation: job.minEducation,
				minAge: job.minAge,
				maxAge: job.maxAge,
				experience: job.experience,
				headcount: job.headcount,
				jobType: job.jobType,
				workSystem: job.workSystem,
				applyMethod: job.applyMethod || "whatsapp",
				whatsappNumber: job.whatsappNumber || "",
				applyEmail: job.applyEmail || "",
				applyUrl: job.applyUrl || "",
				deadline: job.deadline,
				targetStatus: "closed"
			});
			await loadEmployerData(employerProfile.uid);
		} finally {
			setBusyAction(false);
		}
	};
	const handleConfirmDeleteJob = async () => {
		if (!deleteTargetJob || !employerProfile) return;
		setBusyAction(true);
		try {
			await deleteEmployerJob(deleteTargetJob.id);
			setDeleteTargetJob(null);
			await loadEmployerData(employerProfile.uid);
		} finally {
			setBusyAction(false);
		}
	};
	const handleCopyId = async () => {
		if (!employerProfile?.companyId) return;
		await navigator.clipboard.writeText(employerProfile.companyId).catch(() => {});
		setCopiedId(true);
		setTimeout(() => setCopiedId(false), 2e3);
	};
	const handleMarkRead = async (id) => {
		await markNotificationAsRead(id);
		setNotifications((prev) => prev.map((n) => n.id === id ? {
			...n,
			isRead: true
		} : n));
	};
	const handleDeleteAccount = async () => {
		if (!firebaseUser || !userAccount) return;
		setBusyAction(true);
		try {
			await deleteUserAccountData(firebaseUser.uid, userAccount.role);
			await logout();
			navigate("/beranda", { replace: true });
		} finally {
			setBusyAction(false);
			setDeleteAccountOpen(false);
		}
	};
	if (loading || !firebaseUser || !employerProfile) return /* @__PURE__ */ jsx("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, {
			rows: 4,
			variant: "cards"
		})
	});
	const unreadNotifs = notifications.filter((n) => !n.isRead).length;
	const menuItems = [
		{
			id: "ringkasan",
			label: "Ringkasan",
			Icon: LayoutDashboard
		},
		{
			id: "profil",
			label: "Profil Perusahaan",
			Icon: Building2
		},
		{
			id: "id_ckwi",
			label: "ID CKWI",
			Icon: Fingerprint
		},
		{
			id: "verifikasi",
			label: "Status Verifikasi",
			Icon: ShieldCheck
		},
		{
			id: "tambah",
			label: "Tambah Lowongan",
			Icon: FilePlus2
		},
		{
			id: "semua",
			label: "Semua Lowongan Saya",
			Icon: Briefcase,
			badge: counts.all
		},
		{
			id: "pending",
			label: "Lowongan Pending",
			Icon: Clock,
			badge: counts.pending
		},
		{
			id: "approved",
			label: "Lowongan Disetujui",
			Icon: CheckCircle2,
			badge: counts.approved
		},
		{
			id: "rejected",
			label: "Lowongan Ditolak",
			Icon: XCircle,
			badge: counts.rejected
		},
		{
			id: "closed",
			label: "Lowongan Ditutup",
			Icon: Lock,
			badge: counts.closed
		},
		{
			id: "expired",
			label: "Lowongan Kedaluwarsa",
			Icon: Clock,
			badge: counts.expired
		},
		{
			id: "statistik",
			label: "Statistik Lowongan",
			Icon: BarChart3
		},
		{
			id: "notifikasi",
			label: "Notifikasi",
			Icon: Bell,
			badge: unreadNotifs
		},
		{
			id: "pengaturan",
			label: "Pengaturan Akun",
			Icon: Settings
		}
	];
	const isJobListTab = activeTab === "semua" || activeTab === "pending" || activeTab === "approved" || activeTab === "rejected" || activeTab === "closed" || activeTab === "expired";
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Dashboard Penerbit Lowongan — CariKerjaan.web.id",
			description: "Kelola profil perusahaan, ID CKWI, verifikasi, dan publikasi lowongan kerja di CariKerjaan.web.id.",
			canonicalPath: "/dashboard/penerbit",
			noindex: true
		}),
		/* @__PURE__ */ jsx(RealLoadingBar, { active: dataLoading || busyAction }),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col lg:flex-row gap-8 items-start",
				children: [/* @__PURE__ */ jsxs("aside", {
					className: "w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 space-y-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3 p-2.5 border-b border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsx("img", {
							src: employerProfile.logoUrl,
							alt: employerProfile.companyName,
							className: "w-11 h-11 rounded-lg object-contain bg-[#F3F6FA] dark:bg-white border border-[#E5EAF1] dark:border-slate-700 p-1",
							referrerPolicy: "no-referrer"
						}), /* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-sm font-bold text-[#182338] dark:text-white truncate",
								children: employerProfile.companyName
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs font-mono text-[#082B65] dark:text-blue-400 font-semibold",
								children: employerProfile.companyId
							})]
						})]
					}), /* @__PURE__ */ jsxs("nav", {
						"aria-label": "Menu Penerbit Lowongan",
						className: "space-y-1",
						children: [menuItems.map((item) => {
							const Icon = item.Icon;
							const active = activeTab === item.id;
							return /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => {
									if (item.id === "tambah") setEditingJob(null);
									setActiveTab(item.id);
								},
								className: `w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${active ? "bg-[#082B65] dark:bg-blue-700 text-white font-semibold" : "text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
								children: [/* @__PURE__ */ jsxs("span", {
									className: "flex items-center gap-2.5 truncate",
									children: [/* @__PURE__ */ jsx(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", {
										className: "truncate",
										children: item.label
									})]
								}), typeof item.badge === "number" && item.badge > 0 && /* @__PURE__ */ jsx("span", {
									className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${active ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300"}`,
									children: item.badge
								})]
							}, item.id);
						}), /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: async () => {
								await logout();
								navigate("/beranda", { replace: true });
							},
							className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors text-left",
							children: [/* @__PURE__ */ jsx(LogOut, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Logout" })]
						})]
					})]
				}), /* @__PURE__ */ jsxs("main", {
					className: "flex-1 min-w-0 w-full space-y-6",
					children: [
						activeTab === "ringkasan" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-6",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-2.5 flex-wrap",
										children: [/* @__PURE__ */ jsx("h1", {
											className: "text-2xl font-bold text-[#082B65] dark:text-white",
											children: employerProfile.companyName
										}), /* @__PURE__ */ jsx(StatusBadge, { status: employerProfile.verificationStatus })]
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
										children: [
											"ID Perusahaan:",
											" ",
											/* @__PURE__ */ jsx("span", {
												className: "font-mono font-semibold text-[#182338] dark:text-slate-200",
												children: employerProfile.companyId
											}),
											" ",
											"· ",
											employerProfile.city,
											", ",
											employerProfile.province
										]
									})] }), /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => {
											setEditingJob(null);
											setActiveTab("tambah");
										},
										className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
										children: [/* @__PURE__ */ jsx(FilePlus2, { className: "w-4 h-4" }), "Pasang Lowongan Baru"]
									})]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Lowongan Aktif"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
												children: counts.approved
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Menunggu Moderasi"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-2xl font-bold text-[#FF8A00] mt-1 tabular-nums",
												children: counts.pending
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Total Dilihat"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
												children: counts.totalViews
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Total Disimpan"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
												children: counts.totalSaved
											})]
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										className: "text-sm font-bold text-[#082B65] dark:text-white",
										children: "Halaman Profil Publik Perusahaan"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
										children: "Pelamar dapat melihat profil resmi dan seluruh lowongan aktif perusahaan Anda melalui tautan publik."
									})] }), /* @__PURE__ */ jsx(Link, {
										to: `/perusahaan/${employerProfile.slug}`,
										className: "px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 whitespace-nowrap",
										children: "Lihat Halaman Publik"
									})]
								})
							]
						}),
						activeTab === "profil" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white mb-5",
								children: "Profil Perusahaan"
							}), /* @__PURE__ */ jsx(EmployerProfileForm, {
								initialProfile: employerProfile,
								onSave: async (payload) => {
									await registerOrUpdateEmployerProfile(firebaseUser.uid, payload);
									await refreshProfile();
								}
							})]
						}),
						activeTab === "id_ckwi" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: "ID Perusahaan Unik (CKWI)"
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "ID Resmi Perusahaan Anda"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-2xl font-mono font-bold text-[#082B65] dark:text-blue-300 mt-1",
										children: employerProfile.companyId
									})] }), /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: handleCopyId,
										className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
										children: [/* @__PURE__ */ jsx(Copy, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: copiedId ? "ID Disalin" : "Salin ID CKWI" })]
									})]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-300 leading-relaxed",
									children: "ID CKWI dibuat otomatis secara unik untuk setiap perusahaan yang terdaftar, bersifat permanen, dan digunakan pada setiap lowongan serta sistem pelaporan keamanan untuk menjaga kepercayaan pelamar."
								})
							]
						}),
						activeTab === "verifikasi" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between flex-wrap gap-3",
									children: [/* @__PURE__ */ jsx("h1", {
										className: "text-xl font-bold text-[#082B65] dark:text-white",
										children: "Status Verifikasi Perusahaan"
									}), /* @__PURE__ */ jsx(StatusBadge, { status: employerProfile.verificationStatus })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-5 space-y-2 text-sm",
									children: [/* @__PURE__ */ jsx("p", {
										className: "font-semibold text-[#182338] dark:text-white",
										children: employerProfile.verificationStatus === "verified" ? "Perusahaan Anda telah terverifikasi resmi oleh administrator CariKerjaan.web.id." : employerProfile.verificationStatus === "pending" ? "Profil perusahaan Anda sedang dalam peninjauan verifikasi oleh tim administrator." : "Status verifikasi membutuhkan perhatian lebih lanjut."
									}), employerProfile.verificationReason && /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: ["Catatan Administrator: ", employerProfile.verificationReason]
									})]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-400 leading-relaxed",
									children: "Pastikan nama perusahaan, alamat lengkap, nomor telepon kantor, dan deskripsi perusahaan terisi dengan akurat agar proses verifikasi berjalan lancar."
								})
							]
						}),
						activeTab === "tambah" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white mb-5",
								children: editingJob ? `Edit Lowongan: ${editingJob.title}` : "Tambah Lowongan Baru"
							}), /* @__PURE__ */ jsx(JobForm, {
								employer: employerProfile,
								initialJob: editingJob,
								categories,
								categoryItems,
								onCancel: editingJob ? () => setEditingJob(null) : void 0,
								onSubmit: async (payload) => {
									await createOrUpdateJob(employerProfile, payload);
									setEditingJob(null);
									await loadEmployerData(employerProfile.uid);
									setActiveTab(payload.targetStatus === "draft" ? "semua" : "pending");
								}
							})]
						}),
						isJobListTab && /* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between flex-wrap gap-3",
								children: [/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: {
										semua: "Semua Lowongan Saya",
										pending: "Lowongan Menunggu Moderasi",
										approved: "Lowongan Disetujui & Tayang",
										rejected: "Lowongan Ditolak",
										closed: "Lowongan Ditutup",
										expired: "Lowongan Kedaluwarsa"
									}[activeTab]
								}), /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => {
										setEditingJob(null);
										setActiveTab("tambah");
									},
									className: "px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]",
									children: "Tambah Lowongan"
								})]
							}), dataLoading ? /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 4 }) : filteredJobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
								title: "Belum Ada Lowongan di Kategori Ini",
								description: "Buat lowongan baru dan kirim ke antrean moderasi agar dapat dilihat pelamar di seluruh Indonesia.",
								actionLabel: "Tambah Lowongan",
								onAction: () => {
									setEditingJob(null);
									setActiveTab("tambah");
								}
							}) : /* @__PURE__ */ jsx("div", {
								className: "space-y-3",
								children: filteredJobs.map((job) => /* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "flex items-start justify-between gap-4 flex-wrap",
											children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
												className: "flex items-center gap-2.5 flex-wrap",
												children: [/* @__PURE__ */ jsx("h2", {
													className: "text-base font-bold text-[#182338] dark:text-white",
													children: job.title
												}), /* @__PURE__ */ jsx(StatusBadge, { status: job.status })]
											}), /* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
												children: [
													job.position,
													" · ",
													job.city,
													", ",
													job.province,
													" · Batas lamaran ",
													formatIndonesianDate(job.deadline)
												]
											})] }), /* @__PURE__ */ jsxs("div", {
												className: "flex items-center gap-2 flex-wrap",
												children: [
													job.status === "approved" && /* @__PURE__ */ jsxs(Link, {
														to: `/lowongan/${job.slug}`,
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#082B65] dark:text-blue-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
														children: [/* @__PURE__ */ jsx(Eye, { className: "w-3.5 h-3.5" }), "Lihat"]
													}),
													/* @__PURE__ */ jsxs("button", {
														type: "button",
														onClick: () => {
															setEditingJob(job);
															setActiveTab("tambah");
														},
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
														children: [/* @__PURE__ */ jsx(Edit3, { className: "w-3.5 h-3.5" }), "Edit"]
													}),
													job.status === "approved" && /* @__PURE__ */ jsxs("button", {
														type: "button",
														disabled: busyAction,
														onClick: () => handleCloseJob(job),
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
														children: [/* @__PURE__ */ jsx(Lock, { className: "w-3.5 h-3.5" }), "Tutup"]
													}),
													/* @__PURE__ */ jsxs("button", {
														type: "button",
														onClick: () => setDeleteTargetJob(job),
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40",
														children: [/* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" }), "Hapus"]
													})
												]
											})]
										}),
										job.rejectionReason && job.status === "rejected" && /* @__PURE__ */ jsxs("div", {
											className: "bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-3.5 py-2.5 text-xs text-[#B91C1C] dark:text-red-300",
											children: ["Alasan Penolakan: ", job.rejectionReason]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "flex items-center gap-5 text-xs text-[#687386] dark:text-slate-400 tabular-nums pt-2 border-t border-[#E5EAF1] dark:border-slate-800",
											children: [
												/* @__PURE__ */ jsxs("span", { children: ["Dilihat: ", job.viewsCount || 0] }),
												/* @__PURE__ */ jsxs("span", { children: ["Disimpan: ", job.savedCount || 0] }),
												/* @__PURE__ */ jsxs("span", { children: [
													job.jobType,
													" (",
													job.workSystem,
													")"
												] })
											]
										})
									]
								}, job.id))
							})]
						}),
						activeTab === "statistik" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-5",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Statistik Performa Lowongan"
							}), jobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
								title: "Belum Ada Data Statistik",
								description: "Statistik penayangan dan simpanan akan muncul setelah Anda memasang lowongan."
							}) : /* @__PURE__ */ jsx("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-x-auto",
								children: /* @__PURE__ */ jsxs("table", {
									className: "w-full text-left border-collapse",
									children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
										className: "border-b border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800/70 text-xs font-semibold text-[#687386] dark:text-slate-300",
										children: [
											/* @__PURE__ */ jsx("th", {
												className: "px-4 py-3",
												children: "Judul Lowongan"
											}),
											/* @__PURE__ */ jsx("th", {
												className: "px-4 py-3",
												children: "Status"
											}),
											/* @__PURE__ */ jsx("th", {
												className: "px-4 py-3 text-right",
												children: "Dilihat"
											}),
											/* @__PURE__ */ jsx("th", {
												className: "px-4 py-3 text-right",
												children: "Disimpan"
											})
										]
									}) }), /* @__PURE__ */ jsx("tbody", {
										className: "divide-y divide-[#E5EAF1] dark:divide-slate-800 text-sm",
										children: jobs.map((job) => /* @__PURE__ */ jsxs("tr", { children: [
											/* @__PURE__ */ jsx("td", {
												className: "px-4 py-3 font-medium text-[#182338] dark:text-white",
												children: job.title
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-4 py-3",
												children: /* @__PURE__ */ jsx(StatusBadge, { status: job.status })
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-4 py-3 text-right tabular-nums text-[#182338] dark:text-slate-200",
												children: job.viewsCount || 0
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-4 py-3 text-right tabular-nums text-[#182338] dark:text-slate-200",
												children: job.savedCount || 0
											})
										] }, job.id))
									})]
								})
							})]
						}),
						activeTab === "notifikasi" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Notifikasi Perusahaan"
							}), /* @__PURE__ */ jsx(NotificationCenter, {
								notifications,
								onMarkRead: handleMarkRead
							})]
						}),
						activeTab === "pengaturan" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: "Pengaturan Akun Perusahaan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
									children: "Informasi otentikasi dan penghapusan akun Penerbit Lowongan."
								})] }),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Email Google Terdaftar"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: userAccount?.email
									})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "ID Perusahaan"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-mono font-bold text-[#082B65] dark:text-blue-300",
										children: employerProfile.companyId
									})] })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 rounded-xl p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsx("h2", {
											className: "text-base font-bold text-[#B91C1C] dark:text-red-300",
											children: "Hapus Akun Perusahaan"
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#182338] dark:text-slate-200 leading-relaxed",
											children: "Menghapus akun akan menghapus profil perusahaan Anda dari CariKerjaan.web.id. Pastikan seluruh lowongan aktif sudah ditutup terlebih dahulu."
										}),
										/* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: () => setDeleteAccountOpen(true),
											className: "px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]",
											children: "Hapus Akun Perusahaan"
										})
									]
								})
							]
						})
					]
				})]
			})
		}),
		/* @__PURE__ */ jsx(ConfirmationDialog, {
			open: Boolean(deleteTargetJob),
			title: "Hapus Lowongan",
			description: `Apakah Anda yakin ingin menghapus lowongan "${deleteTargetJob?.title || ""}"? Data lowongan yang dihapus tidak dapat dipulihkan.`,
			confirmLabel: "Ya, Hapus Lowongan",
			destructive: true,
			loading: busyAction,
			onCancel: () => setDeleteTargetJob(null),
			onConfirm: handleConfirmDeleteJob
		}),
		/* @__PURE__ */ jsx(ConfirmationDialog, {
			open: deleteAccountOpen,
			title: "Konfirmasi Penghapusan Akun Perusahaan",
			description: "Apakah Anda yakin ingin menghapus akun Penerbit Lowongan ini secara permanen?",
			confirmLabel: "Ya, Hapus Akun",
			destructive: true,
			loading: busyAction,
			onCancel: () => setDeleteAccountOpen(false),
			onConfirm: handleDeleteAccount
		})
	] });
}
// src/components/admin/AdminComponents.tsx
function AdminSidebar({ items, activeId, onSelect, onLogout }) {
	return /* @__PURE__ */ jsxs("aside", {
		className: "w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsx("nav", {
			"aria-label": "Menu administrator",
			className: "space-y-1",
			children: items.map((item) => {
				const isActive = activeId === item.id;
				const Icon = item.Icon;
				return /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => onSelect(item.id),
					className: `w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${isActive ? "bg-[#082B65] dark:bg-blue-700 text-white font-semibold" : "text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
					children: [/* @__PURE__ */ jsxs("span", {
						className: "flex items-center gap-2.5 truncate",
						children: [/* @__PURE__ */ jsx(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", {
							className: "truncate",
							children: item.label
						})]
					}), typeof item.badgeCount === "number" && item.badgeCount > 0 && /* @__PURE__ */ jsx("span", {
						className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${isActive ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300"}`,
						children: item.badgeCount
					})]
				}, item.id);
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
			children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: onLogout,
				className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors",
				children: [/* @__PURE__ */ jsx(LogOut, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Keluar Portal Admin" })]
			})
		})]
	});
}
function AdminHeader({ title, subtitle, adminEmail, actions }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
		children: [/* @__PURE__ */ jsxs("div", { children: [
			/* @__PURE__ */ jsxs("p", {
				className: "text-xs font-semibold text-[#FF8A00]",
				children: ["Portal Administrator · ", adminEmail]
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#687386] dark:text-slate-400 mt-0.5",
				children: subtitle
			})
		] }), actions && /* @__PURE__ */ jsx("div", {
			className: "flex items-center gap-2 shrink-0",
			children: actions
		})]
	});
}
function DashboardStatistic({ label, value, subtext }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 sm:p-5",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-xs font-medium text-[#687386] dark:text-slate-400",
				children: label
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1.5 tabular-nums",
				children: value
			}),
			subtext && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
				children: subtext
			})
		]
	});
}
function DataTable({ columns, rows, keyExtractor, emptyText = "Belum ada data tersedia." }) {
	if (rows.length === 0) return /* @__PURE__ */ jsx("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-8 text-center text-sm text-[#687386] dark:text-slate-400",
		children: emptyText
	});
	return /* @__PURE__ */ jsx("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-x-auto",
		children: /* @__PURE__ */ jsxs("table", {
			className: "w-full text-left border-collapse",
			children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", {
				className: "border-b border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800/70",
				children: columns.map((col) => /* @__PURE__ */ jsx("th", {
					className: `px-4 py-3 text-xs font-semibold text-[#687386] dark:text-slate-300 whitespace-nowrap ${col.align === "right" ? "text-right" : "text-left"}`,
					children: col.header
				}, col.key))
			}) }), /* @__PURE__ */ jsx("tbody", {
				className: "divide-y divide-[#E5EAF1] dark:divide-slate-800",
				children: rows.map((row) => /* @__PURE__ */ jsx("tr", {
					className: "hover:bg-[#F3F6FA]/60 dark:hover:bg-slate-800/40 transition-colors",
					children: columns.map((col) => /* @__PURE__ */ jsx("td", {
						className: `px-4 py-3 text-sm text-[#182338] dark:text-slate-200 align-top ${col.align === "right" ? "text-right tabular-nums" : "text-left"}`,
						children: col.render(row)
					}, col.key))
				}, keyExtractor(row)))
			})]
		})
	});
}
// src/components/admin/CariShopAdminPanel.tsx
var inputCls$2 = "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$2 = "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1";
var EMPTY_PRODUCT_FORM = {
	name: "",
	slug: "",
	affiliateUrl: "",
	imageUrl: "",
	description: "",
	price: "",
	originalPrice: "",
	categoryId: "",
	label: "",
	isFeatured: false,
	isPublished: true
};
function CariShopAdminPanel({ view, onChangeView, adminUid, adminEmail, onToast }) {
	const [categories, setCategories] = useState([]);
	const [products, setProducts] = useState([]);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [fetchingMeta, setFetchingMeta] = useState(false);
	const [error, setError] = useState(null);
	const [fetchInfo, setFetchInfo] = useState(null);
	const [productForm, setProductForm] = useState(EMPTY_PRODUCT_FORM);
	const [categoryForm, setCategoryForm] = useState({
		name: "",
		slug: "",
		sortOrder: 1
	});
	const [confirmTarget, setConfirmTarget] = useState(null);
	const loadData = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const data = await adminFetchCarishopData();
			setCategories(data.categories);
			setProducts(data.products);
			setProductForm((prev) => {
				if (prev.categoryId || data.categories.length === 0) return prev;
				return {
					...prev,
					categoryId: data.categories[0].id
				};
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal memuat data CariShop.");
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		loadData();
	}, [loadData]);
	const categoryMap = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		for (const c of categories) map.set(c.id, c);
		return map;
	}, [categories]);
	const productCountByCategory = useMemo(() => {
		const counts = /* @__PURE__ */ new Map();
		for (const p of products) counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + 1);
		return counts;
	}, [products]);
	const stats = useMemo(() => {
		const totalClicks = products.reduce((sum, p) => sum + (p.clickCount || 0), 0);
		const publishedCount = products.filter((p) => p.isPublished).length;
		const topProduct = products.length > 0 ? [...products].sort((a, b) => (b.clickCount || 0) - (a.clickCount || 0))[0] : null;
		return {
			totalProducts: products.length,
			publishedCount,
			hiddenCount: products.length - publishedCount,
			totalClicks,
			topProduct
		};
	}, [products]);
	const handleFetchMetadata = async () => {
		setError(null);
		setFetchInfo(null);
		const url = productForm.affiliateUrl.trim();
		if (!isSafeHttpUrl(url)) {
			setError("Masukkan tautan produk TikTok Shop yang valid (diawali https:// atau http://).");
			return;
		}
		setFetchingMeta(true);
		try {
			const meta = await adminFetchCarishopMetadata(url);
			if (!meta.ok) {
				setFetchInfo({
					type: "warning",
					text: meta.warning || meta.error || "Metadata tidak dapat diambil otomatis. Silakan isi data produk secara manual."
				});
				return;
			}
			setProductForm((prev) => ({
				...prev,
				name: meta.name || prev.name,
				slug: !prev.id && meta.name ? generateSlug(meta.name) : prev.slug,
				imageUrl: meta.imageUrl || prev.imageUrl,
				description: meta.description || prev.description,
				price: meta.price ? String(meta.price) : prev.price,
				originalPrice: meta.originalPrice ? String(meta.originalPrice) : prev.originalPrice
			}));
			setFetchInfo({
				type: meta.warning ? "warning" : "success",
				text: meta.warning || "Data produk berhasil diambil. Periksa pratinjau di bawah sebelum menyimpan."
			});
		} catch (err) {
			setFetchInfo({
				type: "warning",
				text: err instanceof Error ? `${err.message} Anda tetap dapat mengisi detail produk dan mengunggah foto secara manual.` : "Gagal mengambil data produk otomatis. Silakan lengkapi secara manual."
			});
		} finally {
			setFetchingMeta(false);
		}
	};
	const handleSaveProduct = async (e) => {
		e.preventDefault();
		setError(null);
		if (productForm.name.trim().length < 2) {
			setError("Nama produk minimal 2 karakter.");
			return;
		}
		if (!isSafeHttpUrl(productForm.affiliateUrl.trim())) {
			setError("Tautan produk TikTok Shop wajib diisi dengan URL valid (https:// atau http://).");
			return;
		}
		if (!productForm.categoryId) {
			setError("Pilih kategori produk terlebih dahulu (tambahkan di menu Kategori Produk jika kosong).");
			return;
		}
		if (productForm.imageUrl.trim() && !isSafeHttpUrl(productForm.imageUrl.trim())) {
			setError("URL foto produk harus diawali https:// atau http://.");
			return;
		}
		const numericPrice = productForm.price.trim() ? Number(productForm.price.trim()) : void 0;
		const numericOriginal = productForm.originalPrice.trim() ? Number(productForm.originalPrice.trim()) : void 0;
		if (numericPrice !== void 0 && (!Number.isFinite(numericPrice) || numericPrice <= 0)) {
			setError("Harga produk harus berupa angka positif yang valid (atau kosongkan jika tidak ditampilkan).");
			return;
		}
		if (numericOriginal !== void 0 && (!Number.isFinite(numericOriginal) || numericOriginal <= 0)) {
			setError("Harga sebelum diskon harus berupa angka positif yang valid.");
			return;
		}
		const chosenCat = categoryMap.get(productForm.categoryId);
		setSaving(true);
		try {
			await adminSaveCarishopProduct({
				adminUid,
				adminEmail,
				product: {
					id: productForm.id,
					name: productForm.name,
					slug: productForm.slug || void 0,
					affiliateUrl: productForm.affiliateUrl,
					imageUrl: productForm.imageUrl,
					description: productForm.description,
					price: numericPrice,
					originalPrice: numericOriginal,
					categoryId: productForm.categoryId,
					categoryName: chosenCat?.name || "",
					label: productForm.label,
					isFeatured: productForm.isFeatured,
					isPublished: productForm.isPublished
				}
			});
			onToast(productForm.id ? "Produk CariShop berhasil diperbarui." : "Produk CariShop baru berhasil disimpan.");
			setProductForm({
				...EMPTY_PRODUCT_FORM,
				categoryId: categories[0]?.id || ""
			});
			setFetchInfo(null);
			await loadData();
			onChangeView("products");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan produk CariShop.");
		} finally {
			setSaving(false);
		}
	};
	const handleSaveCategory = async (e) => {
		e.preventDefault();
		setError(null);
		if (categoryForm.name.trim().length < 2) {
			setError("Nama kategori minimal 2 karakter.");
			return;
		}
		setSaving(true);
		try {
			await adminSaveCarishopCategory({
				adminUid,
				adminEmail,
				category: categoryForm
			});
			onToast(categoryForm.id ? "Kategori CariShop berhasil diperbarui." : "Kategori CariShop baru berhasil ditambahkan.");
			setCategoryForm({
				name: "",
				slug: "",
				sortOrder: categories.length + 1
			});
			await loadData();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan kategori CariShop.");
		} finally {
			setSaving(false);
		}
	};
	const startEditProduct = (product) => {
		setError(null);
		setFetchInfo(null);
		setProductForm({
			id: product.id,
			name: product.name,
			slug: product.slug,
			affiliateUrl: product.affiliateUrl,
			imageUrl: product.imageUrl || "",
			description: product.description || "",
			price: product.price ? String(product.price) : "",
			originalPrice: product.originalPrice ? String(product.originalPrice) : "",
			categoryId: product.categoryId,
			label: product.label || "",
			isFeatured: product.isFeatured,
			isPublished: product.isPublished
		});
		onChangeView("form");
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3 border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 flex-wrap",
					children: [
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => onChangeView("products"),
							className: `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${view === "products" ? "bg-[#082B65] dark:bg-blue-700 text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#E5EAF1] dark:hover:bg-slate-700"}`,
							children: [/* @__PURE__ */ jsx(ShoppingBag, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsxs("span", { children: [
								"Kelola Produk (",
								products.length,
								")"
							] })]
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => {
								setError(null);
								setFetchInfo(null);
								if (!productForm.id) setProductForm({
									...EMPTY_PRODUCT_FORM,
									categoryId: categories[0]?.id || ""
								});
								onChangeView("form");
							},
							className: `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${view === "form" ? "bg-[#082B65] dark:bg-blue-700 text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#E5EAF1] dark:hover:bg-slate-700"}`,
							children: [/* @__PURE__ */ jsx(Plus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: productForm.id ? "Edit Produk" : "Tambah Produk" })]
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => onChangeView("categories"),
							className: `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors ${view === "categories" ? "bg-[#082B65] dark:bg-blue-700 text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#E5EAF1] dark:hover:bg-slate-700"}`,
							children: [/* @__PURE__ */ jsx(FolderPlus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsxs("span", { children: [
								"Kategori Produk (",
								categories.length,
								")"
							] })]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsxs(Link, {
						to: "/carishop",
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: [/* @__PURE__ */ jsx("span", { children: "Lihat Halaman CariShop" }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: loadData,
						disabled: loading,
						className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:text-[#182338]",
						children: [/* @__PURE__ */ jsx(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Muat Ulang" })]
					})]
				})]
			}),
			/* @__PURE__ */ jsx(RealLoadingBar, { active: loading || saving || fetchingMeta }),
			error && /* @__PURE__ */ jsx("div", {
				className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300 rounded-lg px-4 py-3 text-sm font-medium",
				children: error
			}),
			loading ? /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 4 }) : view === "products" ? /* @__PURE__ */ jsxs("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "space-y-2.5",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
						children: [
							/* @__PURE__ */ jsx(DashboardStatistic, {
								label: "Total Produk CariShop",
								value: stats.totalProducts,
								subtext: `${stats.publishedCount} tampil · ${stats.hiddenCount} disembunyikan`
							}),
							/* @__PURE__ */ jsx(DashboardStatistic, {
								label: "Total Klik Tombol Beli",
								value: stats.totalClicks,
								subtext: "Klik keluar menuju tautan produk"
							}),
							/* @__PURE__ */ jsx(DashboardStatistic, {
								label: "Produk Paling Banyak Diklik",
								value: stats.topProduct ? `${stats.topProduct.clickCount} klik` : "Belum ada klik",
								subtext: stats.topProduct ? stats.topProduct.name.slice(0, 46) : "Tambahkan produk untuk mulai melacak"
							})
						]
					}), /* @__PURE__ */ jsxs("p", {
						className: "text-xs text-[#687386] dark:text-slate-400 flex items-center gap-1.5",
						children: [/* @__PURE__ */ jsx(MousePointerClick, { className: "w-3.5 h-3.5 shrink-0 text-[#FF8A00]" }), /* @__PURE__ */ jsx("span", { children: "Catatan: Statistik di atas mencatat klik pada tombol \"Beli Sekarang\" menuju TikTok Shop, bukan data transaksi pembelian atau komisi yang terjadi di platform eksternal." })]
					})]
				}), /* @__PURE__ */ jsx(DataTable, {
					rows: products,
					keyExtractor: (row) => row.id,
					emptyText: "Belum ada produk CariShop. Klik 'Tambah Produk' untuk menambahkan rekomendasi pertama.",
					columns: [
						{
							key: "product",
							header: "Produk",
							render: (row) => /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-3 min-w-[220px]",
								children: [isSafeHttpUrl(row.imageUrl) ? /* @__PURE__ */ jsx("img", {
									src: row.imageUrl,
									alt: row.name,
									referrerPolicy: "no-referrer",
									className: "w-12 h-12 rounded-lg object-cover border border-[#E5EAF1] dark:border-slate-700 shrink-0 bg-[#F8FAFC]"
								}) : /* @__PURE__ */ jsx("div", {
									className: "w-12 h-12 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center shrink-0 text-[#94A3B8]",
									children: /* @__PURE__ */ jsx(ShoppingBag, { className: "w-5 h-5" })
								}), /* @__PURE__ */ jsxs("div", {
									className: "min-w-0 space-y-0.5",
									children: [/* @__PURE__ */ jsx("p", {
										className: "font-semibold text-[#182338] dark:text-white line-clamp-2",
										children: row.name
									}), /* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-2 flex-wrap text-xs text-[#687386] dark:text-slate-400",
										children: [row.label && /* @__PURE__ */ jsx("span", {
											className: "px-1.5 py-0.5 rounded bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 font-medium",
											children: row.label
										}), row.isPublished && /* @__PURE__ */ jsx(Link, {
											to: `/carishop/${row.slug}`,
											target: "_blank",
											rel: "noopener noreferrer",
											className: "text-[#082B65] dark:text-blue-400 hover:underline",
											children: "Buka Halaman"
										})]
									})]
								})]
							})
						},
						{
							key: "category",
							header: "Kategori",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "text-xs font-medium text-[#182338] dark:text-slate-200 whitespace-nowrap",
								children: categoryMap.get(row.categoryId)?.name || row.categoryName || "-"
							})
						},
						{
							key: "price",
							header: "Harga",
							render: (row) => row.price ? /* @__PURE__ */ jsxs("div", {
								className: "whitespace-nowrap tabular-nums",
								children: [/* @__PURE__ */ jsx("p", {
									className: "font-semibold text-[#082B65] dark:text-white",
									children: formatRupiah(row.price)
								}), row.originalPrice && row.originalPrice > row.price && /* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#94A3B8] line-through",
									children: formatRupiah(row.originalPrice)
								})]
							}) : /* @__PURE__ */ jsx("span", {
								className: "text-xs text-[#94A3B8]",
								children: "Tidak dicantumkan"
							})
						},
						{
							key: "status",
							header: "Status & Pilihan",
							render: (row) => /* @__PURE__ */ jsxs("div", {
								className: "space-y-1",
								children: [/* @__PURE__ */ jsx("span", {
									className: `inline-block px-2 py-0.5 rounded text-xs font-semibold ${row.isPublished ? "bg-[#DCFCE7] dark:bg-emerald-950/60 text-[#15803D] dark:text-emerald-300" : "bg-[#F1F5F9] dark:bg-slate-800 text-[#64748B] dark:text-slate-400"}`,
									children: row.isPublished ? "Tampil" : "Disembunyikan"
								}), row.isFeatured && /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsxs("span", {
									className: "inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#FFF7ED] dark:bg-amber-950/50 text-[#C2410C] dark:text-amber-300 text-xs font-semibold",
									children: [/* @__PURE__ */ jsx(Sparkles, { className: "w-3 h-3" }), "Pilihan"]
								}) })]
							})
						},
						{
							key: "clicks",
							header: "Klik",
							align: "right",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "font-bold text-[#082B65] dark:text-white tabular-nums",
								children: row.clickCount || 0
							})
						},
						{
							key: "created",
							header: "Ditambahkan",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "text-xs text-[#687386] dark:text-slate-400 whitespace-nowrap",
								children: row.createdAt ? formatIndonesianDate(row.createdAt) : "-"
							})
						},
						{
							key: "actions",
							header: "Aksi",
							align: "right",
							render: (row) => /* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-end gap-1.5 flex-wrap",
								children: [
									/* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => startEditProduct(row),
										className: "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
										title: "Edit Produk",
										children: [/* @__PURE__ */ jsx(Edit3, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Edit" })]
									}),
									/* @__PURE__ */ jsx("button", {
										type: "button",
										disabled: saving,
										onClick: async () => {
											setSaving(true);
											try {
												await adminToggleCarishopProductPublish({
													adminUid,
													adminEmail,
													product: row
												});
												onToast(row.isPublished ? `Produk "${row.name}" disembunyikan.` : `Produk "${row.name}" dipublikasikan ke CariShop.`);
												await loadData();
											} catch (err) {
												setError(err instanceof Error ? err.message : "Gagal mengubah status.");
											} finally {
												setSaving(false);
											}
										},
										className: "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
										title: row.isPublished ? "Sembunyikan" : "Publikasikan",
										children: row.isPublished ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(EyeOff, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Sembunyikan" })] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Eye, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Tampilkan" })] })
									}),
									/* @__PURE__ */ jsxs("button", {
										type: "button",
										disabled: saving,
										onClick: async () => {
											setSaving(true);
											try {
												await adminToggleCarishopProductFeatured({
													adminUid,
													adminEmail,
													product: row
												});
												onToast(row.isFeatured ? `Produk "${row.name}" dihapus dari Produk Pilihan.` : `Produk "${row.name}" ditandai sebagai Produk Pilihan.`);
												await loadData();
											} catch (err) {
												setError(err instanceof Error ? err.message : "Gagal memperbarui unggulan.");
											} finally {
												setSaving(false);
											}
										},
										className: `inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold ${row.isFeatured ? "border-[#FF8A00] bg-[#FFF7ED] dark:bg-amber-950/50 text-[#C2410C] dark:text-amber-300" : "border-[#E5EAF1] dark:border-slate-700 text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
										title: "Tandai Produk Pilihan",
										children: [/* @__PURE__ */ jsx(Sparkles, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: row.isFeatured ? "Pilihan" : "Unggulkan" })]
									}),
									/* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => setConfirmTarget({
											title: "Hapus Produk CariShop?",
											description: `Produk "${row.name}" akan dihapus permanen dari katalog CariShop.`,
											onConfirm: async () => {
												setConfirmTarget(null);
												setSaving(true);
												try {
													await adminDeleteCarishopProduct({
														adminUid,
														adminEmail,
														product: row
													});
													onToast(`Produk "${row.name}" berhasil dihapus.`);
													await loadData();
												} catch (err) {
													setError(err instanceof Error ? err.message : "Gagal menghapus produk.");
												} finally {
													setSaving(false);
												}
											}
										}),
										className: "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40",
										title: "Hapus Produk",
										children: /* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" })
									})
								]
							})
						}
					]
				})]
			}) : view === "form" ? /* @__PURE__ */ jsxs("form", {
				onSubmit: handleSaveProduct,
				className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-6",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "text-lg font-bold text-[#082B65] dark:text-white",
							children: productForm.id ? "Edit Produk CariShop" : "Tambah Produk CariShop"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
							children: "Tempelkan tautan produk TikTok Shop lalu gunakan \"Ambil Data Produk\", atau lengkapi detail secara manual."
						})] }), productForm.id && /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => {
								setProductForm({
									...EMPTY_PRODUCT_FORM,
									categoryId: categories[0]?.id || ""
								});
								setFetchInfo(null);
								onChangeView("products");
							},
							className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
							children: "Batal Edit"
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F8FAFC] dark:bg-slate-800/50 p-4 space-y-3",
						children: [
							/* @__PURE__ */ jsx("label", {
								className: labelCls$2,
								children: "Tautan Produk TikTok Shop *"
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex flex-col sm:flex-row gap-2.5",
								children: [/* @__PURE__ */ jsx("input", {
									type: "url",
									required: true,
									value: productForm.affiliateUrl,
									onChange: (e) => setProductForm({
										...productForm,
										affiliateUrl: e.target.value
									}),
									placeholder: "https://vt.tokopedia.com/t/... atau https://www.tiktok.com/...",
									className: `${inputCls$2} flex-1`
								}), /* @__PURE__ */ jsxs("button", {
									type: "button",
									disabled: fetchingMeta || !productForm.affiliateUrl.trim(),
									onClick: handleFetchMetadata,
									className: "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs sm:text-sm font-semibold hover:bg-[#E67C00] transition-colors disabled:opacity-60 shrink-0",
									children: [/* @__PURE__ */ jsx(Download, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: fetchingMeta ? "Mengambil Data..." : "Ambil Data Produk" })]
								})]
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-[11px] text-[#687386] dark:text-slate-400",
								children: "Fitur ini mengambil metadata publik (judul, foto, deskripsi, dan harga bila tersedia secara publik) secara aman. Jika tautan dibatasi oleh sistem sumber, lengkapi data dan unggah foto secara manual."
							}),
							fetchInfo && /* @__PURE__ */ jsx("div", {
								className: `rounded-lg px-3.5 py-2.5 text-xs font-medium border ${fetchInfo.type === "success" ? "bg-[#F0FDF4] dark:bg-emerald-950/40 border-[#BBF7D0] dark:border-emerald-800 text-[#15803D] dark:text-emerald-300" : "bg-[#FFF7ED] dark:bg-amber-950/40 border-[#FED7AA] dark:border-amber-800 text-[#C2410C] dark:text-amber-300"}`,
								children: fetchInfo.text
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 lg:grid-cols-3 gap-6",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "lg:col-span-2 space-y-4",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ jsx("label", {
												className: labelCls$2,
												children: "Nama Produk *"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												required: true,
												value: productForm.name,
												onChange: (e) => setProductForm({
													...productForm,
													name: e.target.value
												}),
												placeholder: "Contoh: Tas Kerja Minimalis Anti Air",
												className: inputCls$2
											})]
										}),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											className: labelCls$2,
											children: "Kategori Produk *"
										}), categories.length === 0 ? /* @__PURE__ */ jsxs("div", {
											className: "p-3 rounded-lg border border-[#FED7AA] bg-[#FFF7ED] dark:bg-amber-950/40 dark:border-amber-800 text-xs text-[#C2410C] dark:text-amber-300 space-y-2",
											children: [/* @__PURE__ */ jsx("p", { children: "Belum ada kategori CariShop." }), /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: () => onChangeView("categories"),
												className: "font-bold underline",
												children: "Buat Kategori Terlebih Dahulu"
											})]
										}) : /* @__PURE__ */ jsxs("select", {
											required: true,
											value: productForm.categoryId,
											onChange: (e) => setProductForm({
												...productForm,
												categoryId: e.target.value
											}),
											className: inputCls$2,
											children: [/* @__PURE__ */ jsx("option", {
												value: "",
												children: "-- Pilih Kategori --"
											}), categories.map((cat) => /* @__PURE__ */ jsx("option", {
												value: cat.id,
												children: cat.name
											}, cat.id))]
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											className: labelCls$2,
											children: "Label Promo (Opsional)"
										}), /* @__PURE__ */ jsx("input", {
											type: "text",
											maxLength: 60,
											value: productForm.label,
											onChange: (e) => setProductForm({
												...productForm,
												label: e.target.value
											}),
											placeholder: "Contoh: Best Seller, Promo, Favorit",
											className: inputCls$2
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											className: labelCls$2,
											children: "Harga Produk (Rp, Opsional)"
										}), /* @__PURE__ */ jsx("input", {
											type: "number",
											min: 1,
											max: 1e9,
											value: productForm.price,
											onChange: (e) => setProductForm({
												...productForm,
												price: e.target.value
											}),
											placeholder: "Contoh: 129000",
											className: `${inputCls$2} tabular-nums`
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											className: labelCls$2,
											children: "Harga Sebelum Diskon (Rp, Opsional)"
										}), /* @__PURE__ */ jsx("input", {
											type: "number",
											min: 1,
											max: 1e9,
											value: productForm.originalPrice,
											onChange: (e) => setProductForm({
												...productForm,
												originalPrice: e.target.value
											}),
											placeholder: "Contoh: 189000",
											className: `${inputCls$2} tabular-nums`
										})] }),
										/* @__PURE__ */ jsxs("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ jsx("label", {
												className: labelCls$2,
												children: "URL Slug (Opsional)"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: productForm.slug,
												onChange: (e) => setProductForm({
													...productForm,
													slug: e.target.value
												}),
												placeholder: "otomatis-dari-nama-produk",
												className: `${inputCls$2} font-mono text-xs`
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ jsx("label", {
												className: labelCls$2,
												children: "Deskripsi Produk (Opsional)"
											}), /* @__PURE__ */ jsx("textarea", {
												rows: 4,
												maxLength: 5e3,
												value: productForm.description,
												onChange: (e) => setProductForm({
													...productForm,
													description: e.target.value
												}),
												placeholder: "Tuliskan keunggulan singkat, bahan, ukuran, atau catatan penting produk...",
												className: inputCls$2
											})]
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "space-y-4 pt-2 border-t border-[#E5EAF1] dark:border-slate-800",
									children: [/* @__PURE__ */ jsx(ImageUploadField, {
										label: "Unggah Foto Produk ke Cloudinary (Opsional)",
										helperText: "Unggah foto produk rasio 1:1 (JPG/PNG/WebP), atau tempel URL foto hasil fetch di bawah.",
										valueUrl: productForm.imageUrl,
										squareCrop: true,
										subFolder: "carishop",
										onUploaded: (res) => setProductForm((prev) => ({
											...prev,
											imageUrl: res.secureUrl
										}))
									}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										className: labelCls$2,
										children: "Atau URL Foto Produk (Opsional)"
									}), /* @__PURE__ */ jsx("input", {
										type: "url",
										value: productForm.imageUrl,
										onChange: (e) => setProductForm({
											...productForm,
											imageUrl: e.target.value
										}),
										placeholder: "https://...",
										className: inputCls$2
									})] })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex flex-wrap gap-5 pt-2",
									children: [/* @__PURE__ */ jsxs("label", {
										className: "inline-flex items-center gap-2 text-sm font-medium text-[#182338] dark:text-slate-200 cursor-pointer",
										children: [/* @__PURE__ */ jsx("input", {
											type: "checkbox",
											checked: productForm.isPublished,
											onChange: (e) => setProductForm({
												...productForm,
												isPublished: e.target.checked
											}),
											className: "rounded border-[#CBD5E1] text-[#082B65]"
										}), /* @__PURE__ */ jsx("span", { children: "Tampilkan produk di halaman /carishop" })]
									}), /* @__PURE__ */ jsxs("label", {
										className: "inline-flex items-center gap-2 text-sm font-medium text-[#182338] dark:text-slate-200 cursor-pointer",
										children: [/* @__PURE__ */ jsx("input", {
											type: "checkbox",
											checked: productForm.isFeatured,
											onChange: (e) => setProductForm({
												...productForm,
												isFeatured: e.target.checked
											}),
											className: "rounded border-[#CBD5E1] text-[#FF8A00]"
										}), /* @__PURE__ */ jsx("span", { children: "Tandai sebagai Produk Pilihan" })]
									})]
								})
							]
						}), /* @__PURE__ */ jsxs("div", {
							className: "space-y-2.5",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-xs font-semibold text-[#687386] dark:text-slate-400 uppercase tracking-wider",
								children: "Pratinjau Kartu Produk"
							}), /* @__PURE__ */ jsxs("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden max-w-[260px]",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "relative aspect-square bg-[#F6F8FB] dark:bg-slate-800 overflow-hidden",
									children: [isSafeHttpUrl(productForm.imageUrl) ? /* @__PURE__ */ jsx("img", {
										src: productForm.imageUrl,
										alt: "Pratinjau produk",
										referrerPolicy: "no-referrer",
										className: "w-full h-full object-cover"
									}) : /* @__PURE__ */ jsxs("div", {
										className: "w-full h-full flex flex-col items-center justify-center text-[#94A3B8] gap-1.5",
										children: [/* @__PURE__ */ jsx(ShoppingBag, { className: "w-8 h-8" }), /* @__PURE__ */ jsx("span", {
											className: "text-xs",
											children: "Belum ada foto"
										})]
									}), (productForm.label.trim() || productForm.isFeatured) && /* @__PURE__ */ jsxs("span", {
										className: `absolute top-2.5 left-2.5 inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold ${productForm.isFeatured && !productForm.label.trim() ? "bg-[#FF8A00] text-white" : "bg-[#082B65] text-white"}`,
										children: [productForm.isFeatured && /* @__PURE__ */ jsx(Sparkles, { className: "w-3 h-3" }), /* @__PURE__ */ jsx("span", { children: productForm.label.trim() || "Produk Pilihan" })]
									})]
								}), /* @__PURE__ */ jsxs("div", {
									className: "p-3.5 space-y-2",
									children: [
										/* @__PURE__ */ jsx("p", {
											className: "text-[11px] text-[#687386] dark:text-slate-400",
											children: categoryMap.get(productForm.categoryId)?.name || "Kategori"
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-sm font-semibold text-[#182338] dark:text-white line-clamp-2",
											children: productForm.name.trim() || "Nama Produk Akan Tampil di Sini"
										}),
										Number(productForm.price) > 0 ? /* @__PURE__ */ jsxs("div", {
											className: "flex items-baseline gap-2 tabular-nums",
											children: [/* @__PURE__ */ jsx("span", {
												className: "text-sm font-bold text-[#082B65] dark:text-white",
												children: formatRupiah(Number(productForm.price))
											}), Number(productForm.originalPrice) > Number(productForm.price) && /* @__PURE__ */ jsx("span", {
												className: "text-xs text-[#94A3B8] line-through",
												children: formatRupiah(Number(productForm.originalPrice))
											})]
										}) : /* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386]",
											children: "Lihat harga terbaru di TikTok Shop"
										}),
										/* @__PURE__ */ jsx("div", {
											className: "pt-1",
											children: /* @__PURE__ */ jsx("span", {
												className: "w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
												children: "Beli Sekarang"
											})
										})
									]
								})]
							})]
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3 pt-4 border-t border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsxs("button", {
							type: "submit",
							disabled: saving,
							className: "inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60",
							children: [/* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: saving ? "Menyimpan..." : productForm.id ? "Simpan Perubahan Produk" : "Simpan Produk CariShop" })]
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => onChangeView("products"),
							className: "px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-semibold text-[#687386] dark:text-slate-300",
							children: "Kembali ke Daftar"
						})]
					})
				]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ jsxs("form", {
					onSubmit: handleSaveCategory,
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-4",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center justify-between gap-3",
							children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#082B65] dark:text-white",
								children: categoryForm.id ? "Edit Kategori Produk" : "Tambah Kategori Produk"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: "Kategori di sini akan tampil otomatis di navigasi halaman publik /carishop."
							})] }), categories.length < 7 && /* @__PURE__ */ jsxs("button", {
								type: "button",
								disabled: saving,
								onClick: async () => {
									setSaving(true);
									setError(null);
									try {
										const added = await adminSeedCarishopCategories({
											adminUid,
											adminEmail,
											existingCategories: categories
										});
										onToast(added > 0 ? `${added} kategori bawaan berhasil ditambahkan ke Firestore.` : "Semua kategori bawaan sudah tersedia.");
										await loadData();
									} catch (err) {
										setError(err instanceof Error ? err.message : "Gagal memuat kategori bawaan.");
									} finally {
										setSaving(false);
									}
								},
								className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA]",
								children: [/* @__PURE__ */ jsx(FolderPlus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Tambahkan Kategori Rekomendasi" })]
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-4 gap-3 items-end",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "sm:col-span-2",
									children: [/* @__PURE__ */ jsx("label", {
										className: labelCls$2,
										children: "Nama Kategori *"
									}), /* @__PURE__ */ jsx("input", {
										type: "text",
										required: true,
										value: categoryForm.name,
										onChange: (e) => setCategoryForm({
											...categoryForm,
											name: e.target.value,
											slug: categoryForm.id ? categoryForm.slug : generateSlug(e.target.value)
										}),
										placeholder: "Contoh: Fashion Pria",
										className: inputCls$2
									})]
								}),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									className: labelCls$2,
									children: "Slug"
								}), /* @__PURE__ */ jsx("input", {
									type: "text",
									value: categoryForm.slug,
									onChange: (e) => setCategoryForm({
										...categoryForm,
										slug: e.target.value
									}),
									placeholder: "fashion-pria",
									className: `${inputCls$2} font-mono text-xs`
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									className: labelCls$2,
									children: "Urutan Tampil"
								}), /* @__PURE__ */ jsx("input", {
									type: "number",
									min: 0,
									max: 1e3,
									value: categoryForm.sortOrder,
									onChange: (e) => setCategoryForm({
										...categoryForm,
										sortOrder: Number(e.target.value)
									}),
									className: `${inputCls$2} tabular-nums`
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center gap-2",
							children: [/* @__PURE__ */ jsx("button", {
								type: "submit",
								disabled: saving,
								className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] disabled:opacity-60",
								children: categoryForm.id ? "Simpan Perubahan" : "Tambah Kategori"
							}), categoryForm.id && /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => setCategoryForm({
									name: "",
									slug: "",
									sortOrder: categories.length + 1
								}),
								className: "px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
								children: "Batal"
							})]
						})
					]
				}), /* @__PURE__ */ jsx(DataTable, {
					rows: categories,
					keyExtractor: (row) => row.id,
					emptyText: "Belum ada kategori CariShop. Tambahkan secara manual atau klik tombol Tambahkan Kategori Rekomendasi di atas.",
					columns: [
						{
							key: "sortOrder",
							header: "Urutan",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "font-mono text-xs tabular-nums",
								children: row.sortOrder
							})
						},
						{
							key: "name",
							header: "Nama Kategori",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "font-semibold text-[#182338] dark:text-white",
								children: row.name
							})
						},
						{
							key: "slug",
							header: "Slug",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "font-mono text-xs text-[#687386] dark:text-slate-400",
								children: row.slug
							})
						},
						{
							key: "count",
							header: "Jumlah Produk",
							align: "right",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "tabular-nums font-semibold",
								children: productCountByCategory.get(row.id) || 0
							})
						},
						{
							key: "actions",
							header: "Aksi",
							align: "right",
							render: (row) => /* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-end gap-1.5",
								children: [/* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setCategoryForm({
										id: row.id,
										name: row.name,
										slug: row.slug,
										sortOrder: row.sortOrder
									}),
									className: "px-2.5 py-1 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300",
									children: "Edit"
								}), /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setConfirmTarget({
										title: "Hapus Kategori CariShop?",
										description: `Kategori "${row.name}" akan dihapus permanen. Kategori yang masih digunakan produk tidak akan dihapus.`,
										onConfirm: async () => {
											setConfirmTarget(null);
											setSaving(true);
											setError(null);
											try {
												await adminDeleteCarishopCategory({
													adminUid,
													adminEmail,
													category: row
												});
												onToast(`Kategori "${row.name}" dihapus.`);
												await loadData();
											} catch (err) {
												setError(err instanceof Error ? err.message : "Gagal menghapus kategori.");
											} finally {
												setSaving(false);
											}
										}
									}),
									className: "px-2.5 py-1 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
									children: "Hapus"
								})]
							})
						}
					]
				})]
			}),
			/* @__PURE__ */ jsx(ConfirmationDialog, {
				open: Boolean(confirmTarget),
				title: confirmTarget?.title || "",
				description: confirmTarget?.description || "",
				confirmLabel: "Ya, Hapus",
				destructive: true,
				onCancel: () => setConfirmTarget(null),
				onConfirm: () => {
					confirmTarget?.onConfirm();
				}
			})
		]
	});
}
// src/components/admin/PriorityAdminPanel.tsx
function TransactionStatusBadge({ status }) {
	if (status === "PAID") return /* @__PURE__ */ jsxs("span", {
		className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/50 text-[#15803D] dark:text-emerald-300 text-xs font-semibold",
		children: [/* @__PURE__ */ jsx(CheckCircle2, { className: "w-3 h-3" }), "Lunas (PAID)"]
	});
	if (status === "WP") return /* @__PURE__ */ jsxs("span", {
		className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#FDE68A] dark:border-amber-700 bg-[#FFFBEB] dark:bg-amber-950/40 text-[#B45309] dark:text-amber-300 text-xs font-semibold",
		children: [/* @__PURE__ */ jsx(Clock3, { className: "w-3 h-3" }), "Menunggu Bayar (WP)"]
	});
	if (status === "SIMULATED_PAID") return /* @__PURE__ */ jsx("span", {
		className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#DDD6FE] dark:border-violet-800 bg-[#F5F3FF] dark:bg-violet-950/40 text-[#6D28D9] dark:text-violet-300 text-xs font-semibold",
		children: "Simulasi Sandbox"
	});
	return /* @__PURE__ */ jsxs("span", {
		className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 text-[#687386] dark:text-slate-300 text-xs font-semibold",
		children: [/* @__PURE__ */ jsx(XCircle, { className: "w-3 h-3" }), status === "EXP" ? "Kedaluwarsa (EXP)" : "Dibatalkan"]
	});
}
function PriorityAdminPanel({ onToast }) {
	const { getIdToken } = useAuth();
	const [subscriptions, setSubscriptions] = useState([]);
	const [transactions, setTransactions] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [searchQuery, setSearchQuery] = useState("");
	const [subFilter, setSubFilter] = useState("all");
	const [txFilter, setTxFilter] = useState("all");
	const [balanceState, setBalanceState] = useState(null);
	const [balanceLoading, setBalanceLoading] = useState(false);
	const [balanceError, setBalanceError] = useState(null);
	const loadPriorityData = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const data = await adminFetchPriorityData();
			setSubscriptions(data.subscriptions);
			setTransactions(data.transactions);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal memuat data pelanggan & transaksi CariKerjaan PRIORITY.");
		} finally {
			setLoading(false);
		}
	}, []);
	const handleFetchForcePayBalance = useCallback(async () => {
		setBalanceLoading(true);
		setBalanceError(null);
		try {
			const token = await getIdToken();
			const resp = await fetch("/api/priority/admin/balance", { headers: { Authorization: `Bearer ${token}` } });
			const data = await resp.json().catch(() => ({}));
			if (!resp.ok) throw new Error(data.error || "Gagal memeriksa saldo Force Pay.");
			setBalanceState({
				...data,
				fetchedAt: (/* @__PURE__ */ new Date()).toISOString()
			});
			onToast("Saldo Force Pay berhasil diperbarui.");
		} catch (err) {
			setBalanceError(err instanceof Error ? err.message : "Saldo Force Pay belum dapat dimuat.");
		} finally {
			setBalanceLoading(false);
		}
	}, [getIdToken, onToast]);
	useEffect(() => {
		loadPriorityData();
	}, [loadPriorityData]);
	const stats = useMemo(() => {
		const activeCount = subscriptions.filter((s) => s.status === "active").length;
		const expiredCount = subscriptions.filter((s) => s.status === "expired").length;
		const verifiedPaidTx = transactions.filter((t) => t.status === "PAID" && !t.sandbox);
		const totalRevenue = verifiedPaidTx.reduce((sum, t) => sum + Number(t.baseAmount || 12700), 0);
		const pendingWpCount = transactions.filter((t) => t.status === "WP").length;
		return {
			activeCount,
			expiredCount,
			paidCount: verifiedPaidTx.length,
			totalRevenue,
			pendingWpCount
		};
	}, [subscriptions, transactions]);
	const normalizedQuery = searchQuery.trim().toLowerCase();
	const filteredSubscriptions = useMemo(() => {
		return subscriptions.filter((sub) => {
			if (subFilter !== "all" && sub.status !== subFilter) return false;
			if (!normalizedQuery) return true;
			return sub.fullName.toLowerCase().includes(normalizedQuery) || sub.userEmail.toLowerCase().includes(normalizedQuery) || sub.whatsapp.toLowerCase().includes(normalizedQuery) || sub.invoiceId.toLowerCase().includes(normalizedQuery);
		});
	}, [
		subscriptions,
		subFilter,
		normalizedQuery
	]);
	const filteredTransactions = useMemo(() => {
		return transactions.filter((tx) => {
			if (txFilter !== "all" && tx.status !== txFilter) return false;
			if (!normalizedQuery) return true;
			return tx.invoiceId.toLowerCase().includes(normalizedQuery) || (tx.userName || "").toLowerCase().includes(normalizedQuery) || (tx.userEmail || "").toLowerCase().includes(normalizedQuery) || (tx.whatsapp || "").toLowerCase().includes(normalizedQuery);
		});
	}, [
		transactions,
		txFilter,
		normalizedQuery
	]);
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsx(RealLoadingBar, { active: loading || balanceLoading }),
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-[#FDE68A] dark:border-amber-800/70 bg-[#FFFBEB] dark:bg-amber-950/30 rounded-xl p-4 sm:p-5",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-start gap-3",
					children: [/* @__PURE__ */ jsx("span", {
						className: "inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#082B65] text-[#FCD34D] shrink-0",
						children: /* @__PURE__ */ jsx(Crown, { className: "w-5 h-5" })
					}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: "Monitoring Langganan CariKerjaan PRIORITY"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-xs text-[#687386] dark:text-slate-300 mt-0.5",
						children: "Paket Rp12.700 / 3 bulan (90 hari). Status premium hanya aktif setelah Force Pay QRIS nyata terverifikasi."
					})] })]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						disabled: balanceLoading,
						onClick: () => void handleFetchForcePayBalance(),
						className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-white hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-60",
						children: [/* @__PURE__ */ jsx(Wallet, { className: "w-3.5 h-3.5 text-[#FF8A00]" }), /* @__PURE__ */ jsx("span", { children: balanceLoading ? "Memeriksa Saldo..." : "Cek Saldo Force Pay" })]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						disabled: loading,
						onClick: () => void loadPriorityData(),
						className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] disabled:opacity-60",
						children: [/* @__PURE__ */ jsx(RefreshCw, { className: `w-3.5 h-3.5 ${loading ? "animate-spin" : ""}` }), /* @__PURE__ */ jsx("span", { children: "Muat Ulang Data" })]
					})]
				})]
			}),
			(balanceState || balanceError) && /* @__PURE__ */ jsx("div", {
				className: `rounded-xl border px-4 py-3 text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${balanceError ? "border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300" : "border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/40 text-[#15803D] dark:text-emerald-300"}`,
				children: balanceError ? /* @__PURE__ */ jsx("span", {
					className: "text-xs font-medium",
					children: balanceError
				}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2",
					children: [
						/* @__PURE__ */ jsx(Wallet, { className: "w-4 h-4 shrink-0" }),
						/* @__PURE__ */ jsxs("span", {
							className: "font-semibold",
							children: [
								"Saldo Force Pay:",
								" ",
								typeof balanceState?.balance === "number" ? formatRupiah(balanceState.balance) : balanceState?.balanceStr || "-"
							]
						}),
						typeof balanceState?.paid === "number" && typeof balanceState?.pending === "number" && /* @__PURE__ */ jsxs("span", {
							className: "text-xs opacity-90",
							children: [
								"(Lunas: ",
								formatRupiah(balanceState.paid),
								" · Pending: ",
								formatRupiah(balanceState.pending),
								")"
							]
						})
					]
				}), balanceState?.fetchedAt && /* @__PURE__ */ jsxs("span", {
					className: "text-xs opacity-80",
					children: ["Diperbarui ", formatIndonesianDate(balanceState.fetchedAt)]
				})] })
			}),
			error && /* @__PURE__ */ jsx("div", {
				className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300 rounded-lg px-4 py-3 text-sm font-medium",
				children: error
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
				children: [
					/* @__PURE__ */ jsx(DashboardStatistic, {
						label: "Pelanggan PRIORITY Aktif",
						value: stats.activeCount,
						subtext: `${subscriptions.length} total pernah berlangganan`
					}),
					/* @__PURE__ */ jsx(DashboardStatistic, {
						label: "Langganan Kedaluwarsa",
						value: stats.expiredCount,
						subtext: "Masa aktif 90 hari selesai"
					}),
					/* @__PURE__ */ jsx(DashboardStatistic, {
						label: "Pendapatan Terverifikasi",
						value: formatRupiah(stats.totalRevenue),
						subtext: `${stats.paidCount} pembayaran QRIS real lunas`
					}),
					/* @__PURE__ */ jsx(DashboardStatistic, {
						label: "Menunggu Pembayaran (WP)",
						value: stats.pendingWpCount,
						subtext: `${transactions.length} total invoice tercatat`
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "relative",
				children: [/* @__PURE__ */ jsx(Search, { className: "w-4 h-4 text-[#687386] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" }), /* @__PURE__ */ jsx("input", {
					type: "text",
					value: searchQuery,
					onChange: (e) => setSearchQuery(e.target.value),
					placeholder: "Cari nama, email, nomor WhatsApp, atau ID Invoice Force Pay...",
					className: "w-full pl-10 pr-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#182338] dark:text-slate-100 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
				})]
			}),
			loading && subscriptions.length === 0 && transactions.length === 0 ? /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 5 }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
				className: "space-y-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsxs("h3", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: [
							"Daftar Pelanggan CariKerjaan PRIORITY (",
							filteredSubscriptions.length,
							")"
						]
					}), /* @__PURE__ */ jsx("div", {
						className: "flex items-center gap-1.5",
						children: [
							"all",
							"active",
							"expired"
						].map((status) => /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setSubFilter(status),
							className: `px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${subFilter === status ? "bg-[#082B65] text-white" : "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
							children: status === "all" ? "Semua" : status === "active" ? "Aktif" : "Kedaluwarsa"
						}, status))
					})]
				}), /* @__PURE__ */ jsx(DataTable, {
					rows: filteredSubscriptions,
					keyExtractor: (row) => row.uid,
					emptyText: "Belum ada data pelanggan CariKerjaan PRIORITY yang sesuai.",
					columns: [
						{
							key: "customer",
							header: "Pelanggan Pencari Kerja",
							render: (row) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold text-[#182338] dark:text-white",
								children: row.fullName || "Pencari Kerja"
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: row.userEmail || row.uid
							})] })
						},
						{
							key: "whatsapp",
							header: "Nomor WhatsApp",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "font-medium tabular-nums",
								children: row.whatsapp || "-"
							})
						},
						{
							key: "status",
							header: "Status",
							render: (row) => row.status === "active" ? /* @__PURE__ */ jsxs("span", {
								className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/50 text-[#15803D] dark:text-emerald-300 text-xs font-semibold",
								children: [/* @__PURE__ */ jsx(Crown, { className: "w-3 h-3 text-[#D97706]" }), "Aktif"]
							}) : /* @__PURE__ */ jsx("span", {
								className: "inline-flex items-center px-2.5 py-0.5 rounded-md border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 text-[#687386] dark:text-slate-300 text-xs font-semibold",
								children: "Kedaluwarsa"
							})
						},
						{
							key: "period",
							header: "Masa Aktif (90 Hari)",
							render: (row) => /* @__PURE__ */ jsxs("div", {
								className: "text-xs",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "font-medium text-[#182338] dark:text-slate-200",
									children: ["Mulai: ", row.startDate ? formatIndonesianDate(row.startDate) : "-"]
								}), /* @__PURE__ */ jsxs("p", {
									className: "text-[#687386] dark:text-slate-400 mt-0.5",
									children: ["Berakhir: ", row.endDate ? formatIndonesianDate(row.endDate) : "-"]
								})]
							})
						},
						{
							key: "invoice",
							header: "ID Invoice",
							render: (row) => /* @__PURE__ */ jsx("span", {
								className: "font-mono text-xs text-[#082B65] dark:text-blue-300",
								children: row.invoiceId || "-"
							})
						},
						{
							key: "amount",
							header: "Nominal",
							align: "right",
							render: (row) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
								className: "font-semibold",
								children: formatRupiah(row.baseAmount || 12700)
							}), row.totalAmount > row.baseAmount && /* @__PURE__ */ jsxs("p", {
								className: "text-[11px] text-[#687386] dark:text-slate-400",
								children: ["QRIS: ", formatRupiah(row.totalAmount)]
							})] })
						}
					]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "space-y-3 pt-2",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2",
					children: [/* @__PURE__ */ jsxs("h3", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: [
							"Riwayat Transaksi & Invoice Force Pay (",
							filteredTransactions.length,
							")"
						]
					}), /* @__PURE__ */ jsx("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [
							{
								id: "all",
								label: "Semua"
							},
							{
								id: "PAID",
								label: "PAID"
							},
							{
								id: "WP",
								label: "WP"
							},
							{
								id: "EXP",
								label: "EXP"
							},
							{
								id: "CANCELLED",
								label: "CANCELLED"
							},
							{
								id: "SIMULATED_PAID",
								label: "Sandbox"
							}
						].map((item) => /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setTxFilter(item.id),
							className: `px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${txFilter === item.id ? "bg-[#082B65] text-white" : "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
							children: item.label
						}, item.id))
					})]
				}), /* @__PURE__ */ jsx(DataTable, {
					rows: filteredTransactions,
					keyExtractor: (row) => row.invoiceId,
					emptyText: "Belum ada transaksi Force Pay PRIORITY yang sesuai.",
					columns: [
						{
							key: "invoiceId",
							header: "ID Invoice Force Pay",
							render: (row) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
								className: "font-mono text-xs font-semibold text-[#082B65] dark:text-blue-300",
								children: row.invoiceId
							}), /* @__PURE__ */ jsx("p", {
								className: "text-[11px] text-[#687386] dark:text-slate-400 mt-0.5",
								children: row.sandbox ? "Mode Sandbox" : "QRIS Real"
							})] })
						},
						{
							key: "user",
							header: "Pencari Kerja",
							render: (row) => /* @__PURE__ */ jsxs("div", { children: [
								/* @__PURE__ */ jsx("p", {
									className: "font-semibold text-[#182338] dark:text-white",
									children: row.userName || row.uid
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-400",
									children: row.userEmail || "-"
								}),
								row.whatsapp && /* @__PURE__ */ jsxs("p", {
									className: "text-xs text-[#687386] dark:text-slate-400 tabular-nums",
									children: ["WA: ", row.whatsapp]
								})
							] })
						},
						{
							key: "nominal",
							header: "Nominal QRIS",
							render: (row) => /* @__PURE__ */ jsxs("div", {
								className: "text-xs",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "font-semibold text-[#182338] dark:text-white",
									children: ["Total: ", formatRupiah(row.totalAmount || row.baseAmount)]
								}), /* @__PURE__ */ jsxs("p", {
									className: "text-[#687386] dark:text-slate-400",
									children: [
										"Paket: ",
										formatRupiah(row.baseAmount || 12700),
										row.uniqueCode > 0 ? ` · Kode +${row.uniqueCode}` : ""
									]
								})]
							})
						},
						{
							key: "status",
							header: "Status",
							render: (row) => /* @__PURE__ */ jsx(TransactionStatusBadge, { status: row.status })
						},
						{
							key: "time",
							header: "Waktu",
							render: (row) => /* @__PURE__ */ jsxs("div", {
								className: "text-xs",
								children: [/* @__PURE__ */ jsx("p", {
									className: "text-[#182338] dark:text-slate-200",
									children: row.paidAt ? `Lunas: ${formatIndonesianDate(row.paidAt)}` : row.createdAt ? `Dibuat: ${formatIndonesianDate(row.createdAt)}` : "-"
								}), row.expiredAt && row.status === "WP" && /* @__PURE__ */ jsxs("p", {
									className: "text-[#B45309] dark:text-amber-300 mt-0.5",
									children: ["Batas: ", formatIndonesianDate(row.expiredAt)]
								})]
							})
						}
					]
				})]
			})] })
		]
	});
}
// src/components/admin/CariAiAdminPanel.tsx
var inputCls$1 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$1 = "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
var MODEL_PRESETS = [
	"gemini-flash-latest",
	"gemini-2.5-flash",
	"gemini-2.5-pro",
	"gemini-2.5-flash-lite"
];
function CariAiAdminPanel({ adminUid, adminEmail, onToast }) {
	const [form, setForm] = useState({ ...DEFAULT_CLIENT_AI_SETTINGS });
	const [updatedAt, setUpdatedAt] = useState("");
	const [geminiConfigured, setGeminiConfigured] = useState(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState(null);
	const loadSettings = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const res = await adminGetAiSettings();
			setForm({
				aiName: res.settings.aiName,
				identity: res.settings.identity,
				systemInstructions: res.settings.systemInstructions,
				languageStyle: res.settings.languageStyle,
				responseRules: res.settings.responseRules,
				aboutCariKerjaan: res.settings.aboutCariKerjaan,
				faq: res.settings.faq,
				additionalKnowledge: res.settings.additionalKnowledge,
				modelName: res.settings.modelName || "gemini-flash-latest"
			});
			setUpdatedAt(res.settings.updatedAt || "");
			setGeminiConfigured(res.geminiConfigured);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal memuat pengaturan CARI AI dari database.");
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		loadSettings();
	}, [loadSettings]);
	const handleResetDefaults = () => {
		setForm({ ...DEFAULT_CLIENT_AI_SETTINGS });
		setError(null);
		onToast("Kolom telah diisi dengan template standar CARI AI. Klik Simpan untuk menerapkan.");
	};
	const handleSave = async () => {
		setError(null);
		if (form.aiName.trim().length < 2) {
			setError("Nama AI minimal 2 karakter.");
			return;
		}
		if (form.identity.trim().length < 5) {
			setError("Identitas AI minimal 5 karakter.");
			return;
		}
		if (form.systemInstructions.trim().length < 10) {
			setError("System instructions minimal 10 karakter.");
			return;
		}
		if (form.languageStyle.trim().length < 5) {
			setError("Gaya bahasa minimal 5 karakter.");
			return;
		}
		if (form.responseRules.trim().length < 5) {
			setError("Aturan menjawab minimal 5 karakter.");
			return;
		}
		if (form.aboutCariKerjaan.trim().length < 5) {
			setError("Informasi tentang CariKerjaan.id minimal 5 karakter.");
			return;
		}
		if (form.modelName.trim().length < 3) {
			setError("Model Gemini wajib diisi (default: gemini-flash-latest).");
			return;
		}
		setSaving(true);
		try {
			const saved = await adminSaveAiSettings({
				adminUid,
				adminEmail,
				settings: form
			});
			setUpdatedAt(saved.updatedAt);
			onToast("Pengaturan & pengetahuan CARI AI berhasil disimpan dan langsung aktif.");
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan pengaturan CARI AI.");
		} finally {
			setSaving(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5EAF1] dark:border-slate-800 pb-5",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h2", {
					className: "text-xl font-bold text-[#082B65] dark:text-white flex items-center gap-2",
					children: [/* @__PURE__ */ jsx(Sparkles, { className: "w-5 h-5 text-[#FF8A00]" }), /* @__PURE__ */ jsx("span", { children: "Pengaturan & Pengetahuan CARI AI" })]
				}), /* @__PURE__ */ jsx("p", {
					className: "text-xs sm:text-sm text-[#687386] dark:text-slate-400 mt-1",
					children: "Atur identitas, system instructions, gaya bahasa, FAQ, model Gemini, dan pengetahuan tambahan CARI AI. Hanya administrator terverifikasi yang dapat mengakses data ini."
				})] }), /* @__PURE__ */ jsxs(Link, {
					to: "/cariai",
					target: "_blank",
					rel: "noopener noreferrer",
					className: "inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:border-[#FF8A00] transition-colors shrink-0",
					children: [/* @__PURE__ */ jsx("span", { children: "Buka Halaman CARI AI" }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3.5 h-3.5" })]
				})]
			}),
			geminiConfigured !== null && /* @__PURE__ */ jsxs("div", {
				className: `rounded-xl border p-4 flex items-start gap-3 text-xs sm:text-sm ${geminiConfigured ? "border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-800 dark:text-emerald-300" : "border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-300"}`,
				children: [geminiConfigured ? /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 shrink-0 mt-0.5" }) : /* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "font-semibold",
					children: geminiConfigured ? "Koneksi Google Gemini API di backend siap digunakan." : "Environment variable GEMINI_API_KEY belum terdeteksi di server."
				}), !geminiConfigured && /* @__PURE__ */ jsxs("p", {
					className: "mt-1 opacity-90",
					children: [
						"Tambahkan ",
						/* @__PURE__ */ jsx("code", {
							className: "font-mono font-semibold",
							children: "GEMINI_API_KEY"
						}),
						" pada environment variable server/hosting (jangan simpan API key di kode frontend) agar halaman ",
						/* @__PURE__ */ jsx("code", {
							className: "font-mono",
							children: "/cariai"
						}),
						" dapat membalas chat secara langsung."
					]
				})] })]
			}),
			error && /* @__PURE__ */ jsx("div", {
				className: "rounded-xl border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3.5 text-xs sm:text-sm text-red-700 dark:text-red-300",
				children: error
			}),
			loading ? /* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-10 flex items-center justify-center gap-2 text-sm text-[#687386]",
				children: [/* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin text-[#FF8A00]" }), /* @__PURE__ */ jsx("span", { children: "Memuat pengaturan CARI AI..." })]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "ai-name",
							className: labelCls$1,
							children: "Nama AI"
						}), /* @__PURE__ */ jsx("input", {
							id: "ai-name",
							type: "text",
							maxLength: 60,
							value: form.aiName,
							onChange: (e) => setForm({
								...form,
								aiName: e.target.value
							}),
							placeholder: "CARI AI",
							className: inputCls$1
						})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "ai-model",
							className: labelCls$1,
							children: "Model AI Gemini"
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex flex-col sm:flex-row gap-2",
							children: [/* @__PURE__ */ jsx("input", {
								id: "ai-model",
								type: "text",
								maxLength: 80,
								value: form.modelName,
								onChange: (e) => setForm({
									...form,
									modelName: e.target.value
								}),
								placeholder: "gemini-flash-latest",
								className: inputCls$1
							}), /* @__PURE__ */ jsxs("select", {
								"aria-label": "Pilih preset model Gemini",
								value: MODEL_PRESETS.includes(form.modelName) ? form.modelName : "",
								onChange: (e) => {
									if (e.target.value) setForm({
										...form,
										modelName: e.target.value
									});
								},
								className: "px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800 text-xs font-medium text-[#182338] dark:text-slate-100 shrink-0",
								children: [/* @__PURE__ */ jsx("option", {
									value: "",
									children: "Preset model..."
								}), MODEL_PRESETS.map((m) => /* @__PURE__ */ jsx("option", {
									value: m,
									children: m
								}, m))]
							})]
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "ai-identity",
						className: labelCls$1,
						children: "Identitas AI"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "ai-identity",
						rows: 3,
						maxLength: 1500,
						value: form.identity,
						onChange: (e) => setForm({
							...form,
							identity: e.target.value
						}),
						className: inputCls$1
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsx("label", {
							htmlFor: "ai-system",
							className: labelCls$1,
							children: "System Instructions"
						}),
						/* @__PURE__ */ jsx("textarea", {
							id: "ai-system",
							rows: 7,
							maxLength: 8e3,
							value: form.systemInstructions,
							onChange: (e) => setForm({
								...form,
								systemInstructions: e.target.value
							}),
							className: inputCls$1
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-[11px] text-[#687386] dark:text-slate-400 mt-1",
							children: "Aturan anti-halusinasi database dan pencegahan kebocoran prompt tetap dikunci secara otomatis di backend."
						})
					] }),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-1 lg:grid-cols-2 gap-4",
						children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "ai-style",
							className: labelCls$1,
							children: "Gaya Bahasa"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "ai-style",
							rows: 4,
							maxLength: 2e3,
							value: form.languageStyle,
							onChange: (e) => setForm({
								...form,
								languageStyle: e.target.value
							}),
							className: inputCls$1
						})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "ai-rules",
							className: labelCls$1,
							children: "Aturan Menjawab"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "ai-rules",
							rows: 4,
							maxLength: 4e3,
							value: form.responseRules,
							onChange: (e) => setForm({
								...form,
								responseRules: e.target.value
							}),
							className: inputCls$1
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "ai-about",
						className: labelCls$1,
						children: "Informasi Tentang CariKerjaan.id"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "ai-about",
						rows: 4,
						maxLength: 4e3,
						value: form.aboutCariKerjaan,
						onChange: (e) => setForm({
							...form,
							aboutCariKerjaan: e.target.value
						}),
						className: inputCls$1
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "ai-faq",
						className: labelCls$1,
						children: "FAQ (Pertanyaan yang Sering Diajukan)"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "ai-faq",
						rows: 6,
						maxLength: 6e3,
						value: form.faq,
						onChange: (e) => setForm({
							...form,
							faq: e.target.value
						}),
						className: inputCls$1
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "ai-extra",
						className: labelCls$1,
						children: "Pengetahuan Tambahan"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "ai-extra",
						rows: 4,
						maxLength: 6e3,
						value: form.additionalKnowledge,
						onChange: (e) => setForm({
							...form,
							additionalKnowledge: e.target.value
						}),
						placeholder: "Tambahkan promo khusus, pengumuman rekrutmen, jadwal event job fair, atau catatan tambahan untuk AI...",
						className: inputCls$1
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
						children: [/* @__PURE__ */ jsx("div", {
							className: "text-xs text-[#687386] dark:text-slate-400",
							children: updatedAt ? `Terakhir diperbarui: ${new Date(updatedAt).toLocaleString("id-ID")}` : "Menggunakan pengaturan default bawaan"
						}), /* @__PURE__ */ jsxs("div", {
							className: "flex flex-wrap items-center gap-2.5",
							children: [/* @__PURE__ */ jsxs("button", {
								type: "button",
								disabled: saving,
								onClick: handleResetDefaults,
								className: "inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#475569] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
								children: [/* @__PURE__ */ jsx(RotateCcw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Isi Template Default" })]
							}), /* @__PURE__ */ jsxs("button", {
								type: "button",
								disabled: saving,
								onClick: () => void handleSave(),
								className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] hover:bg-[#E67C00] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-60",
								children: [saving ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ jsx(Save, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: saving ? "Menyimpan..." : "Simpan Pengaturan CARI AI" })]
							})]
						})]
					})
				]
			})
		]
	});
}
// src/components/common/RichTextEditor.tsx
function RichTextEditor({ label, value, onChange }) {
	const textareaRef = useRef(null);
	const [preview, setPreview] = useState(false);
	const wrapSelection = (before, after) => {
		const el = textareaRef.current;
		if (!el) return;
		const start = el.selectionStart;
		const end = el.selectionEnd;
		const selected = value.slice(start, end) || "Teks";
		onChange(value.slice(0, start) + before + selected + after + value.slice(end));
	};
	const insertLink = () => {
		const el = textareaRef.current;
		if (!el) return;
		const start = el.selectionStart;
		const end = el.selectionEnd;
		const selected = value.slice(start, end) || "tautan";
		const candidate = window.prompt("Masukkan URL tujuan (harus dimulai https:// atau http://):");
		if (!candidate || !isSafeHttpUrl(candidate)) return;
		const tag = `<a href="${candidate}">${selected}</a>`;
		onChange(value.slice(0, start) + tag + value.slice(end));
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ jsx("label", {
				className: "block text-sm font-semibold text-[#182338] dark:text-slate-100",
				children: label
			}), /* @__PURE__ */ jsxs("div", {
				className: "inline-flex rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 p-0.5",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => setPreview(false),
					className: `px-3 py-1 text-xs font-medium rounded-md ${!preview ? "bg-white dark:bg-slate-900 text-[#082B65] dark:text-sky-300 shadow-xs" : "text-[#687386] dark:text-slate-400"}`,
					children: "Editor"
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => setPreview(true),
					className: `px-3 py-1 text-xs font-medium rounded-md ${preview ? "bg-white dark:bg-slate-900 text-[#082B65] dark:text-sky-300 shadow-xs" : "text-[#687386] dark:text-slate-400"}`,
					children: "Pratinjau"
				})]
			})]
		}), !preview ? /* @__PURE__ */ jsxs("div", {
			className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center flex-wrap gap-1 px-3 py-2 border-b border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800",
				children: [
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<h2>", "</h2>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Subjudul H2",
						title: "Subjudul H2",
						children: /* @__PURE__ */ jsx(Heading2, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<h3>", "</h3>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Subjudul H3",
						title: "Subjudul H3",
						children: /* @__PURE__ */ jsx(Heading3, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<strong>", "</strong>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Tebal",
						title: "Tebal",
						children: /* @__PURE__ */ jsx(Bold, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<em>", "</em>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Miring",
						title: "Miring",
						children: /* @__PURE__ */ jsx(Italic, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<ul>\n  <li>", "</li>\n</ul>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Daftar Poin",
						title: "Daftar Poin",
						children: /* @__PURE__ */ jsx(List, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<ol>\n  <li>", "</li>\n</ol>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Daftar Bernomor",
						title: "Daftar Bernomor",
						children: /* @__PURE__ */ jsx(ListOrdered, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<blockquote>", "</blockquote>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Kutipan",
						title: "Kutipan",
						children: /* @__PURE__ */ jsx(Quote, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: insertLink,
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Sisipkan Tautan",
						title: "Sisipkan Tautan",
						children: /* @__PURE__ */ jsx(Link$1, { className: "w-4 h-4" })
					})
				]
			}), /* @__PURE__ */ jsx("textarea", {
				ref: textareaRef,
				rows: 10,
				value,
				onChange: (e) => onChange(e.target.value),
				placeholder: "<p>Tulis konten artikel atau pengumuman Anda di sini...</p>",
				className: "w-full p-4 text-sm text-[#182338] dark:text-slate-100 bg-white dark:bg-slate-900 placeholder:text-[#687386]/60 dark:placeholder:text-slate-500 focus:outline-none font-mono"
			})]
		}) : /* @__PURE__ */ jsx("div", {
			className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-5 bg-white dark:bg-slate-900 min-h-[240px] prose-editorial dark:text-slate-200",
			dangerouslySetInnerHTML: { __html: sanitizeRichHtml(value) }
		})]
	});
}
// src/pages/AdminPortalPage.tsx
var AD_PAGE_OPTIONS = [
	{
		value: "all",
		label: "Semua Halaman"
	},
	{
		value: "home",
		label: "Beranda"
	},
	{
		value: "jobs",
		label: "Daftar Lowongan"
	},
	{
		value: "job_detail",
		label: "Detail Lowongan"
	},
	{
		value: "companies",
		label: "Daftar Perusahaan"
	},
	{
		value: "carikabar",
		label: "CariKabar (Berita)"
	},
	{
		value: "articles",
		label: "Artikel Karir"
	},
	{
		value: "announcements",
		label: "Pengumuman"
	}
];
var inputCls = "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls = "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1";
function AdminPortalPage() {
	const { firebaseUser, isAdmin, loading, signInWithGoogle, logout, authError } = useAuth();
	const adsCtx = useAds();
	const [activeTab, setActiveTab] = useState("dashboard");
	const [signingIn, setSigningIn] = useState(false);
	const [dataLoading, setDataLoading] = useState(false);
	const [savingAction, setSavingAction] = useState(false);
	const [dataError, setDataError] = useState(null);
	const [actionMessage, setActionMessage] = useState(null);
	const [users, setUsers] = useState([]);
	const [jobSeekers, setJobSeekers] = useState([]);
	const [employers, setEmployers] = useState([]);
	const [jobs, setJobs] = useState([]);
	const [reports, setReports] = useState([]);
	const [articles, setArticles] = useState([]);
	const [announcements, setAnnouncements] = useState([]);
	const [categories, setCategories] = useState([]);
	const [newsCategories, setNewsCategories] = useState([]);
	const [newsList, setNewsList] = useState([]);
	const [adsList, setAdsList] = useState([]);
	const [logs, setLogs] = useState([]);
	const [settings, setSettings] = useState({
		siteName: SITE_CONFIG.name,
		slogan: SITE_CONFIG.slogan,
		contactEmail: SITE_CONFIG.email,
		contactWhatsapp: SITE_CONFIG.whatsappLocal,
		location: SITE_CONFIG.location,
		announcementBanner: "",
		maintenanceMode: false,
		googleSearchConsoleVerification: "",
		updatedAt: ""
	});
	const [reasonModal, setReasonModal] = useState(null);
	const [reportModal, setReportModal] = useState(null);
	const [articleForm, setArticleForm] = useState(null);
	const [announcementForm, setAnnouncementForm] = useState(null);
	const [categorySearch, setCategorySearch] = useState("");
	const [categoryInput, setCategoryInput] = useState({
		id: "",
		name: "",
		slug: "",
		iconName: "Briefcase",
		subcategoriesText: "",
		order: 1,
		isActive: true
	});
	const [newsCategoryInput, setNewsCategoryInput] = useState({
		id: "",
		name: "",
		slug: "",
		order: 1,
		isActive: true
	});
	const [newsForm, setNewsForm] = useState(null);
	const [adForm, setAdForm] = useState(null);
	const [directJobForm, setDirectJobForm] = useState({
		companyName: "",
		companyLogoUrl: "",
		companyId: "",
		companyVerified: true,
		title: "",
		position: "",
		category: DEFAULT_JOB_CATEGORIES[0].name,
		subcategory: "",
		description: "",
		requirements: "",
		salaryMin: "",
		salaryMax: "",
		hideSalary: false,
		workAddress: "",
		province: INDONESIAN_PROVINCES[11],
		city: "",
		district: "",
		minEducation: EDUCATION_LEVELS[1],
		minAge: "18",
		maxAge: "40",
		experience: "",
		headcount: "1",
		jobType: "Full Time",
		workSystem: "WFO",
		applyMethod: "whatsapp",
		whatsappNumber: "",
		applyEmail: "",
		applyUrl: "",
		deadline: "",
		status: "approved"
	});
	const [notifForm, setNotifForm] = useState({
		recipientUid: "",
		title: "",
		message: "",
		type: "info",
		link: ""
	});
	const [confirmDelete, setConfirmDelete] = useState(null);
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
			setDataError(err instanceof Error ? err.message : "Gagal memuat data administrator.");
		} finally {
			setDataLoading(false);
		}
	}, []);
	useEffect(() => {
		if (isAdmin && firebaseUser) loadAllAdminData();
	}, [
		isAdmin,
		firebaseUser,
		loadAllAdminData
	]);
	const adminUid = firebaseUser?.uid || "";
	const adminEmail = firebaseUser?.email || SITE_CONFIG.adminEmail;
	const showToast = (msg) => {
		setActionMessage(msg);
		setTimeout(() => setActionMessage(null), 4500);
	};
	const resetDirectJobForm = () => {
		setDirectJobForm({
			companyName: "",
			companyLogoUrl: "",
			companyId: "",
			companyVerified: true,
			title: "",
			position: "",
			category: categories[0]?.name || DEFAULT_JOB_CATEGORIES[0].name,
			subcategory: "",
			description: "",
			requirements: "",
			salaryMin: "",
			salaryMax: "",
			hideSalary: false,
			workAddress: "",
			province: INDONESIAN_PROVINCES[11],
			city: "",
			district: "",
			minEducation: EDUCATION_LEVELS[1],
			minAge: "18",
			maxAge: "40",
			experience: "",
			headcount: "1",
			jobType: "Full Time",
			workSystem: "WFO",
			applyMethod: "whatsapp",
			whatsappNumber: "",
			applyEmail: "",
			applyUrl: "",
			deadline: "",
			status: "approved"
		});
	};
	if (loading) return /* @__PURE__ */ jsx("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 4 })
	});
	if (!firebaseUser || !isAdmin) return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Portal Administrator — CariKerjaan.web.id",
		description: "Akses terbatas hanya untuk administrator resmi CariKerjaan.web.id.",
		canonicalPath: "/admin",
		noindex: true
	}), /* @__PURE__ */ jsx("section", {
		className: "max-w-md mx-auto px-4 sm:px-6 py-16",
		children: /* @__PURE__ */ jsxs("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 text-center",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "w-12 h-12 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center mx-auto",
					children: /* @__PURE__ */ jsx(Lock, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ jsx("h1", {
						className: "text-xl font-bold text-[#082B65] dark:text-white",
						children: "Portal Administrator"
					}), /* @__PURE__ */ jsxs("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 leading-relaxed",
						children: [
							"Halaman ini dikunci khusus untuk akun Google administrator resmi",
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "font-semibold text-[#182338] dark:text-white",
								children: "CariKerjaan.web.id"
							}),
							"."
						]
					})]
				}),
				firebaseUser && !isAdmin && /* @__PURE__ */ jsxs("div", {
					className: "border border-[#FECACA] bg-[#FEF2F2] dark:bg-red-950/40 dark:border-red-900 rounded-lg p-3.5 text-xs text-[#B91C1C] dark:text-red-300 text-left",
					children: [
						"Akun yang sedang masuk (",
						firebaseUser.email,
						") bukan akun administrator resmi. Silakan keluar dan masuk dengan akun resmi admin."
					]
				}),
				authError && /* @__PURE__ */ jsx("div", {
					className: "border border-[#FECACA] bg-[#FEF2F2] dark:bg-red-950/40 dark:border-red-900 rounded-lg p-3.5 text-xs text-[#B91C1C] dark:text-red-300 text-left",
					children: authError
				}),
				/* @__PURE__ */ jsx(RealLoadingBar, { active: signingIn }),
				/* @__PURE__ */ jsxs("button", {
					type: "button",
					disabled: signingIn,
					onClick: async () => {
						setSigningIn(true);
						try {
							await signInWithGoogle({ adminMode: true });
						} catch {
							return;
						} finally {
							setSigningIn(false);
						}
					},
					className: "w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors disabled:opacity-60",
					children: [/* @__PURE__ */ jsx("span", {
						className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ jsx(GoogleLogo, { className: "w-3.5 h-3.5" })
					}), /* @__PURE__ */ jsx("span", { children: signingIn ? "Memverifikasi Akun Google..." : "Masuk Sebagai Administrator" })]
				}),
				firebaseUser && !isAdmin && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => logout(),
					className: "text-xs font-semibold text-[#687386] dark:text-slate-400 hover:text-[#182338] dark:hover:text-white",
					children: "Keluar dari Akun Saat Ini"
				})
			]
		})
	})] });
	const pendingJobs = jobs.filter((j) => j.status === "pending");
	const openReports = reports.filter((r) => r.status === "baru" || r.status === "sedang_diperiksa");
	const pendingEmployers = employers.filter((e) => e.verificationStatus === "pending");
	const mergedCategoriesCatalog = (() => {
		if (categories.length >= 30) return categories;
		const existingKeys = /* @__PURE__ */ new Set();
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
			createdAt: "",
			updatedAt: ""
		})).filter((d) => !existingKeys.has(d.slug.toLowerCase()) && !existingKeys.has(normalizeCategoryKey(d.name)));
		return [...categories, ...missing].sort((a, b) => a.order - b.order);
	})();
	const availableJobCategories = mergedCategoriesCatalog.filter((c) => c.isActive).map((c) => c.name);
	const directJobSubcategories = mergedCategoriesCatalog.find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(directJobForm.category))?.subcategories || [];
	const navItems = [
		{
			id: "dashboard",
			label: "Dashboard Admin",
			Icon: LayoutDashboard
		},
		{
			id: "admin_post_job",
			label: "Terbitkan Loker",
			Icon: FilePlus2
		},
		{
			id: "job_seekers",
			label: "Manajemen Pencari Kerja",
			Icon: Users
		},
		{
			id: "employers",
			label: "Manajemen Penerbit",
			Icon: Building2
		},
		{
			id: "verifikasi",
			label: "Verifikasi Perusahaan",
			Icon: ShieldCheck,
			badgeCount: pendingEmployers.length
		},
		{
			id: "moderasi",
			label: "Moderasi Lowongan",
			Icon: CheckCircle2,
			badgeCount: pendingJobs.length
		},
		{
			id: "all_jobs",
			label: "Semua Lowongan",
			Icon: Briefcase
		},
		{
			id: "news",
			label: "CMS CariKabar",
			Icon: Newspaper
		},
		{
			id: "news_categories",
			label: "Kategori CariKabar",
			Icon: Tag
		},
		{
			id: "carishop_products",
			label: "CariShop · Kelola Produk",
			Icon: ShoppingBag
		},
		{
			id: "carishop_add",
			label: "CariShop · Tambah Produk",
			Icon: Plus
		},
		{
			id: "carishop_categories",
			label: "CariShop · Kategori Produk",
			Icon: FolderTree
		},
		{
			id: "priority",
			label: "CariKerjaan PRIORITY",
			Icon: Crown
		},
		{
			id: "cariai",
			label: "Pengaturan CARI AI",
			Icon: Sparkles
		},
		{
			id: "ads",
			label: "Manajemen Iklan",
			Icon: Tv
		},
		{
			id: "reports",
			label: "Inbox Laporan",
			Icon: AlertTriangle,
			badgeCount: openReports.length
		},
		{
			id: "articles",
			label: "CMS Artikel",
			Icon: FileText
		},
		{
			id: "announcements",
			label: "CMS Pengumuman",
			Icon: Megaphone
		},
		{
			id: "categories",
			label: "Kategori Pekerjaan",
			Icon: FolderTree
		},
		{
			id: "notifications",
			label: "Kirim Notifikasi",
			Icon: Bell
		},
		{
			id: "logs",
			label: "Riwayat Aktivitas",
			Icon: Activity
		},
		{
			id: "settings",
			label: "Pengaturan Website",
			Icon: Settings
		}
	];
	const handleToggleUserBlock = async (user) => {
		const nextStatus = user.status === "blocked" ? "active" : "blocked";
		await adminUpdateUserStatus({
			adminUid,
			adminEmail,
			targetUser: user,
			status: nextStatus
		});
		showToast(`Status akun ${user.email} diubah menjadi ${nextStatus}.`);
		await loadAllAdminData();
	};
	const handleApproveJob = async (job) => {
		await adminModerateJob({
			adminUid,
			adminEmail,
			job,
			status: "approved"
		});
		showToast(`Lowongan "${job.title}" disetujui dan tayang.`);
		await loadAllAdminData();
	};
	const handleSubmitReasonModal = async () => {
		if (!reasonModal) return;
		if (reasonModal.type === "job_reject" && reasonModal.targetJob) {
			await adminModerateJob({
				adminUid,
				adminEmail,
				job: reasonModal.targetJob,
				status: "rejected",
				reason: reasonModal.reason
			});
			showToast(`Lowongan "${reasonModal.targetJob.title}" ditolak.`);
		} else if (reasonModal.type === "job_suspend" && reasonModal.targetJob) {
			await adminModerateJob({
				adminUid,
				adminEmail,
				job: reasonModal.targetJob,
				status: "suspended",
				reason: reasonModal.reason
			});
			showToast(`Lowongan "${reasonModal.targetJob.title}" ditangguhkan.`);
		} else if ((reasonModal.type === "employer_reject" || reasonModal.type === "employer_revoke") && reasonModal.targetEmployer) {
			const nextStatus = reasonModal.type === "employer_reject" ? "rejected" : "revoked";
			await adminUpdateEmployerVerification({
				adminUid,
				adminEmail,
				employer: reasonModal.targetEmployer,
				verificationStatus: nextStatus,
				reason: reasonModal.reason
			});
			showToast(`Status verifikasi ${reasonModal.targetEmployer.companyName} diperbarui.`);
		}
		setReasonModal(null);
		await loadAllAdminData();
	};
	const handleSaveDirectJob = async (e) => {
		e.preventDefault();
		setDataError(null);
		if (directJobForm.companyName.trim().length < 2) {
			setDataError("Nama perusahaan wajib diisi.");
			return;
		}
		if (directJobForm.title.trim().length < 3 || directJobForm.position.trim().length < 2) {
			setDataError("Judul lowongan dan posisi wajib diisi.");
			return;
		}
		if (directJobForm.description.trim().length < 20 || directJobForm.requirements.trim().length < 10) {
			setDataError("Deskripsi pekerjaan minimal 20 karakter dan persyaratan minimal 10 karakter.");
			return;
		}
		if (directJobForm.applyMethod === "whatsapp" && directJobForm.whatsappNumber.replace(/\D/g, "").length < 8) {
			setDataError("Nomor WhatsApp perusahaan wajib diisi agar pelamar dapat melamar langsung.");
			return;
		}
		if (directJobForm.applyMethod === "email" && !isValidEmail(directJobForm.applyEmail)) {
			setDataError("Alamat email tujuan lamaran tidak valid.");
			return;
		}
		if (directJobForm.applyMethod === "link" && !isSafeHttpUrl(directJobForm.applyUrl.trim())) {
			setDataError("Link / URL formulir lamaran harus diawali https:// atau http://.");
			return;
		}
		if (!/^\d{4}-\d{2}-\d{2}$/.test(directJobForm.deadline)) {
			setDataError("Tanggal batas akhir lamaran wajib dipilih.");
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
					companyId: directJobForm.companyId || void 0,
					companyVerified: directJobForm.companyVerified,
					title: directJobForm.title,
					position: directJobForm.position,
					category: directJobForm.category,
					subcategory: directJobForm.subcategory || void 0,
					description: directJobForm.description,
					requirements: directJobForm.requirements,
					salaryMin: directJobForm.salaryMin ? Number(directJobForm.salaryMin) : void 0,
					salaryMax: directJobForm.salaryMax ? Number(directJobForm.salaryMax) : void 0,
					hideSalary: directJobForm.hideSalary,
					workAddress: directJobForm.workAddress,
					province: directJobForm.province,
					city: directJobForm.city,
					district: directJobForm.district,
					minEducation: directJobForm.minEducation,
					minAge: Number(directJobForm.minAge || 18),
					maxAge: Number(directJobForm.maxAge || 45),
					experience: directJobForm.experience,
					headcount: directJobForm.headcount ? Number(directJobForm.headcount) : void 0,
					jobType: directJobForm.jobType,
					workSystem: directJobForm.workSystem,
					applyMethod: directJobForm.applyMethod,
					whatsappNumber: directJobForm.applyMethod === "whatsapp" ? directJobForm.whatsappNumber.trim() : "",
					applyEmail: directJobForm.applyMethod === "email" ? directJobForm.applyEmail.trim() : "",
					applyUrl: directJobForm.applyMethod === "link" ? directJobForm.applyUrl.trim() : "",
					deadline: directJobForm.deadline,
					status: directJobForm.status
				}
			});
			showToast(directJobForm.id ? "Lowongan berhasil diperbarui." : "Lowongan admin berhasil diterbitkan sejajar dengan lowongan perusahaan lainnya.");
			resetDirectJobForm();
			await loadAllAdminData();
		} catch (err) {
			setDataError(err instanceof Error ? err.message : "Gagal menerbitkan lowongan.");
		} finally {
			setSavingAction(false);
		}
	};
	const handleSaveNews = async () => {
		if (!newsForm) return;
		setDataError(null);
		if (newsForm.title.trim().length < 3) {
			setDataError("Judul berita CariKabar minimal 3 karakter.");
			return;
		}
		if (!newsForm.categoryId) {
			setDataError("Pilih kategori berita terlebih dahulu (buat kategori di tab Kategori CariKabar jika belum ada).");
			return;
		}
		if (newsForm.summary.trim().length < 10) {
			setDataError("Ringkasan berita minimal 10 karakter.");
			return;
		}
		setSavingAction(true);
		try {
			await adminSaveNews({
				adminUid,
				adminEmail,
				news: {
					...newsForm,
					slug: generateSlug(newsForm.slug || newsForm.title)
				}
			});
			setNewsForm(null);
			showToast("Berita CariKabar berhasil disimpan & siap diindeks.");
			await loadAllAdminData();
		} catch (err) {
			setDataError(err instanceof Error ? err.message : "Gagal menyimpan berita.");
		} finally {
			setSavingAction(false);
		}
	};
	const handleSaveAd = async () => {
		if (!adForm) return;
		setDataError(null);
		if (adForm.title.trim().length < 2) {
			setDataError("Nama/judul kampanye iklan wajib diisi.");
			return;
		}
		if (adForm.adType === "poster" && !adForm.imageUrl) {
			setDataError("Poster iklan wajib diunggah untuk jenis iklan Poster.");
			return;
		}
		if (adForm.adType === "video" && !adForm.videoUrl.trim()) {
			setDataError("URL Video (MP4 / YouTube) wajib diisi untuk jenis iklan Video.");
			return;
		}
		if (adForm.adType === "text" && !adForm.headline.trim() && !adForm.bodyText.trim()) {
			setDataError("Isi judul atau teks promosi untuk iklan Teks.");
			return;
		}
		if (!isValidAdScheduleRange(adForm.startAt, adForm.endAt)) {
			setDataError("Jadwal berakhir iklan tidak boleh lebih awal dari jadwal mulai.");
			return;
		}
		setSavingAction(true);
		try {
			await adminSaveAd({
				adminUid,
				adminEmail,
				ad: adForm
			});
			setAdForm(null);
			showToast("Iklan berhasil disimpan dan penayangan diperbarui.");
			await Promise.all([loadAllAdminData(), adsCtx?.refreshAds()]);
		} catch (err) {
			setDataError(err instanceof Error ? err.message : "Gagal menyimpan iklan.");
		} finally {
			setSavingAction(false);
		}
	};
	const handleToggleAdActive = async (ad) => {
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
					imageUrl: ad.imageUrl || "",
					videoUrl: ad.videoUrl || "",
					headline: ad.headline || "",
					bodyText: ad.bodyText || "",
					ctaLabel: ad.ctaLabel || "",
					targetUrl: ad.targetUrl || "",
					backgroundColor: ad.backgroundColor || "",
					placementPages: ad.placementPages,
					deliveryMode: ad.deliveryMode,
					priority: ad.priority,
					isActive: !ad.isActive,
					startAt: ad.startAt || "",
					endAt: ad.endAt || ""
				}
			});
			showToast(!ad.isActive ? `Iklan "${ad.title}" diaktifkan.` : `Iklan "${ad.title}" dinonaktifkan.`);
			await Promise.all([loadAllAdminData(), adsCtx?.refreshAds()]);
		} catch (err) {
			setDataError(err instanceof Error ? err.message : "Gagal memperbarui status iklan.");
		} finally {
			setSavingAction(false);
		}
	};
	const handleActivateScrollDisplayMaterial = async (selectedAdId) => {
		const chosen = adsList.filter((item) => isScrollDisplayMode(item.deliveryMode)).find((item) => item.id === selectedAdId);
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
					imageUrl: chosen.imageUrl || "",
					videoUrl: chosen.videoUrl || "",
					headline: chosen.headline || "",
					bodyText: chosen.bodyText || "",
					ctaLabel: chosen.ctaLabel || "",
					targetUrl: chosen.targetUrl || "",
					backgroundColor: chosen.backgroundColor || "",
					placementPages: chosen.placementPages,
					deliveryMode: "scroll_display",
					priority: 1,
					isActive: true,
					startAt: chosen.startAt || "",
					endAt: chosen.endAt || ""
				}
			});
			showToast(`Materi Scroll Display "${chosen.title}" dipilih sebagai penayangan aktif utama.`);
			await Promise.all([loadAllAdminData(), adsCtx?.refreshAds()]);
		} catch (err) {
			setDataError(err instanceof Error ? err.message : "Gagal mengganti materi aktif.");
		} finally {
			setSavingAction(false);
		}
	};
	const directAdminJobs = jobs.filter((j) => j.employerUid === adminUid || j.companySlug.startsWith("resmi-"));
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Portal Administrator — CariKerjaan.web.id",
			description: "Panel kendali administrator CariKerjaan.web.id.",
			canonicalPath: "/admin",
			noindex: true
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col lg:flex-row gap-8 items-start",
				children: [/* @__PURE__ */ jsx(AdminSidebar, {
					items: navItems,
					activeId: activeTab,
					onSelect: (id) => {
						setDataError(null);
						setActiveTab(id);
					},
					onLogout: () => logout()
				}), /* @__PURE__ */ jsxs("main", {
					className: "flex-1 min-w-0 w-full space-y-6",
					children: [
						/* @__PURE__ */ jsx(AdminHeader, {
							title: navItems.find((i) => i.id === activeTab)?.label || "Portal Admin",
							subtitle: "Kelola pengguna, perusahaan, lowongan admin, berita CariKabar, iklan, laporan, dan SEO.",
							adminEmail,
							actions: /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: loadAllAdminData,
								disabled: dataLoading,
								className: "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 disabled:opacity-60",
								children: [/* @__PURE__ */ jsx(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: dataLoading ? "Memuat..." : "Muat Ulang Data" })]
							})
						}),
						/* @__PURE__ */ jsx(RealLoadingBar, { active: dataLoading || savingAction }),
						actionMessage && /* @__PURE__ */ jsx("div", {
							className: "border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/40 text-[#15803D] dark:text-emerald-300 rounded-lg px-4 py-3 text-sm font-medium",
							children: actionMessage
						}),
						dataError && /* @__PURE__ */ jsx("div", {
							className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300 rounded-lg px-4 py-3 text-sm font-medium",
							children: dataError
						}),
						dataLoading && users.length === 0 ? /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 5 }) : /* @__PURE__ */ jsxs(Fragment, { children: [
							activeTab === "dashboard" && /* @__PURE__ */ jsxs("div", {
								className: "space-y-6",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
									children: [
										/* @__PURE__ */ jsx(DashboardStatistic, {
											label: "Total Pencari Kerja",
											value: jobSeekers.length
										}),
										/* @__PURE__ */ jsx(DashboardStatistic, {
											label: "Total Perusahaan",
											value: employers.length,
											subtext: `${employers.filter((e) => e.verificationStatus === "verified").length} terverifikasi`
										}),
										/* @__PURE__ */ jsx(DashboardStatistic, {
											label: "Lowongan Pending",
											value: pendingJobs.length,
											subtext: `${jobs.filter((j) => j.status === "approved").length} sedang tayang`
										}),
										/* @__PURE__ */ jsx(DashboardStatistic, {
											label: "Berita CariKabar & Iklan",
											value: newsList.length,
											subtext: `${adsList.filter((a) => a.isActive).length} iklan aktif · ${openReports.length} aduan`
										})
									]
								}), /* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
									children: [/* @__PURE__ */ jsxs("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ jsx("h2", {
												className: "text-base font-bold text-[#082B65] dark:text-white",
												children: "Antrean Moderasi Terbaru"
											}), /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: () => setActiveTab("moderasi"),
												className: "text-xs font-semibold text-[#FF8A00] hover:underline",
												children: "Buka Semua"
											})]
										}), pendingJobs.length === 0 ? /* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: "Tidak ada lowongan menunggu moderasi."
										}) : /* @__PURE__ */ jsx("div", {
											className: "divide-y divide-[#E5EAF1] dark:divide-slate-800",
											children: pendingJobs.slice(0, 5).map((job) => /* @__PURE__ */ jsxs("div", {
												className: "py-2.5 flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ jsxs("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ jsx("p", {
														className: "text-sm font-semibold text-[#182338] dark:text-white truncate",
														children: job.title
													}), /* @__PURE__ */ jsxs("p", {
														className: "text-xs text-[#687386] dark:text-slate-400 truncate",
														children: [
															job.companyName,
															" (",
															job.companyId,
															")"
														]
													})]
												}), /* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => handleApproveJob(job),
													className: "px-3 py-1 rounded-md bg-[#082B65] text-white text-xs font-semibold shrink-0",
													children: "Setujui"
												})]
											}, job.id))
										})]
									}), /* @__PURE__ */ jsxs("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ jsx("h2", {
												className: "text-base font-bold text-[#082B65] dark:text-white",
												children: "Laporan Penipuan Terbaru"
											}), /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: () => setActiveTab("reports"),
												className: "text-xs font-semibold text-[#FF8A00] hover:underline",
												children: "Buka Inbox"
											})]
										}), openReports.length === 0 ? /* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: "Belum ada laporan baru."
										}) : /* @__PURE__ */ jsx("div", {
											className: "divide-y divide-[#E5EAF1] dark:divide-slate-800",
											children: openReports.slice(0, 5).map((rep) => /* @__PURE__ */ jsxs("div", {
												className: "py-2.5 flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ jsxs("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ jsxs("p", {
														className: "text-sm font-semibold text-[#182338] dark:text-white truncate",
														children: [
															rep.category,
															" — ",
															rep.companyId
														]
													}), /* @__PURE__ */ jsxs("p", {
														className: "text-xs text-[#687386] dark:text-slate-400 truncate",
														children: ["Pelapor: ", rep.reporterName]
													})]
												}), /* @__PURE__ */ jsx(StatusBadge, { status: rep.status })]
											}, rep.id))
										})]
									})]
								})]
							}),
							activeTab === "admin_post_job" && /* @__PURE__ */ jsxs("div", {
								className: "space-y-6",
								children: [/* @__PURE__ */ jsxs("form", {
									onSubmit: handleSaveDirectJob,
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "flex items-center justify-between flex-wrap gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-4",
											children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: directJobForm.id ? "Edit Lowongan Terbitan Admin" : "Terbitkan Lowongan Langsung (Admin)"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
												children: "Lowongan ini langsung tayang sejajar dengan lowongan perusahaan lain & pelamar diarahkan ke tujuan lamaran (WhatsApp, Email, atau Link) yang dipilih."
											})] }), directJobForm.id && /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: resetDirectJobForm,
												className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
												children: "Buat Loker Baru"
											})]
										}),
										/* @__PURE__ */ jsx(ImageUploadField, {
											label: "Logo Perusahaan",
											helperText: "Unggah logo perusahaan terkait (wajib crop 1:1 kotak sebelum konfirmasi).",
											valueUrl: directJobForm.companyLogoUrl,
											subFolder: "logos",
											enableCrop: true,
											squareCrop: true,
											onUploaded: ({ secureUrl }) => setDirectJobForm({
												...directJobForm,
												companyLogoUrl: secureUrl
											})
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "grid grid-cols-1 md:grid-cols-2 gap-4",
											children: [
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Nama Perusahaan *"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													required: true,
													value: directJobForm.companyName,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														companyName: e.target.value
													}),
													placeholder: "PT Contoh Sejahtera",
													className: inputCls
												})] }),
												/* @__PURE__ */ jsxs("div", {
													className: "md:col-span-2 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 space-y-3 bg-[#F3F6FA]/50 dark:bg-slate-800/40",
													children: [
														/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
															className: labelCls,
															children: "Tujuan Pengiriman Lamaran *"
														}), /* @__PURE__ */ jsx("p", {
															className: "text-xs text-[#687386] dark:text-slate-400",
															children: "Pilih saluran lamaran yang digunakan pelamar: WhatsApp, Email, atau Link Formulir eksternal."
														})] }),
														/* @__PURE__ */ jsx("div", {
															className: "grid grid-cols-3 gap-2",
															children: [
																{
																	id: "whatsapp",
																	label: "WhatsApp",
																	Icon: MessageCircle
																},
																{
																	id: "email",
																	label: "Email",
																	Icon: Mail
																},
																{
																	id: "link",
																	label: "Link Formulir",
																	Icon: Link2
																}
															].map((opt) => {
																const Icon = opt.Icon;
																const active = directJobForm.applyMethod === opt.id;
																return /* @__PURE__ */ jsxs("button", {
																	type: "button",
																	onClick: () => setDirectJobForm({
																		...directJobForm,
																		applyMethod: opt.id
																	}),
																	className: `flex items-center justify-center gap-2 px-3 py-2 rounded-lg border text-xs sm:text-sm font-semibold transition-colors ${active ? "border-[#082B65] bg-[#082B65] text-white" : "border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700"}`,
																	children: [/* @__PURE__ */ jsx(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: opt.label })]
																}, opt.id);
															})
														}),
														directJobForm.applyMethod === "whatsapp" && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Nomor WhatsApp Perusahaan (Tujuan Lamaran) *"
														}), /* @__PURE__ */ jsx("input", {
															type: "tel",
															required: true,
															value: directJobForm.whatsappNumber,
															onChange: (e) => setDirectJobForm({
																...directJobForm,
																whatsappNumber: e.target.value
															}),
															placeholder: "08xxxxxxxxxx (akan membuka WA otomatis saat dilamar)",
															className: `${inputCls} tabular-nums`
														})] }),
														directJobForm.applyMethod === "email" && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Alamat Email Tujuan Lamaran *"
														}), /* @__PURE__ */ jsx("input", {
															type: "email",
															required: true,
															value: directJobForm.applyEmail,
															onChange: (e) => setDirectJobForm({
																...directJobForm,
																applyEmail: e.target.value
															}),
															placeholder: "hrd@perusahaan.co.id",
															className: inputCls
														})] }),
														directJobForm.applyMethod === "link" && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Link / URL Formulir Lamaran *"
														}), /* @__PURE__ */ jsx("input", {
															type: "url",
															required: true,
															value: directJobForm.applyUrl,
															onChange: (e) => setDirectJobForm({
																...directJobForm,
																applyUrl: e.target.value
															}),
															placeholder: "https://forms.gle/... atau https://karir.perusahaan.co.id",
															className: inputCls
														})] })
													]
												}),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "ID CKWI (Opsional, format CKWI-12345678)"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													value: directJobForm.companyId,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														companyId: e.target.value.toUpperCase()
													}),
													placeholder: "Kosongkan untuk CKWI-00000000",
													className: `${inputCls} font-mono`
												})] }),
												/* @__PURE__ */ jsx("div", {
													className: "flex items-end pb-2",
													children: /* @__PURE__ */ jsxs("label", {
														className: "inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer",
														children: [/* @__PURE__ */ jsx("input", {
															type: "checkbox",
															checked: directJobForm.companyVerified,
															onChange: (e) => setDirectJobForm({
																...directJobForm,
																companyVerified: e.target.checked
															}),
															className: "w-4 h-4 accent-[#082B65]"
														}), /* @__PURE__ */ jsx("span", { children: "Tampilkan Lencana Perusahaan Terverifikasi" })]
													})
												}),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Judul Lowongan *"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													required: true,
													value: directJobForm.title,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														title: e.target.value
													}),
													placeholder: "Lowongan Operator Produksi",
													className: inputCls
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Nama Posisi *"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													required: true,
													value: directJobForm.position,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														position: e.target.value
													}),
													placeholder: "Operator Produksi",
													className: inputCls
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Kategori Pekerjaan *"
												}), /* @__PURE__ */ jsx("select", {
													value: directJobForm.category,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														category: e.target.value,
														subcategory: ""
													}),
													className: inputCls,
													children: availableJobCategories.map((c) => /* @__PURE__ */ jsx("option", {
														value: c,
														children: c
													}, c))
												})] }),
												directJobSubcategories.length > 0 && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Subkategori Pekerjaan"
												}), /* @__PURE__ */ jsxs("select", {
													value: directJobForm.subcategory,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														subcategory: e.target.value
													}),
													className: inputCls,
													children: [/* @__PURE__ */ jsx("option", {
														value: "",
														children: "Umum / Sesuai Kategori"
													}), directJobSubcategories.map((sub) => /* @__PURE__ */ jsx("option", {
														value: sub,
														children: sub
													}, sub))]
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Pendidikan Minimal *"
												}), /* @__PURE__ */ jsx("select", {
													value: directJobForm.minEducation,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														minEducation: e.target.value
													}),
													className: inputCls,
													children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsx("option", {
														value: lvl,
														children: lvl
													}, lvl))
												})] }),
												/* @__PURE__ */ jsxs("div", {
													className: "md:col-span-2",
													children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Deskripsi Pekerjaan *"
													}), /* @__PURE__ */ jsx("textarea", {
														rows: 4,
														required: true,
														value: directJobForm.description,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															description: e.target.value
														}),
														className: inputCls
													})]
												}),
												/* @__PURE__ */ jsxs("div", {
													className: "md:col-span-2",
													children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Persyaratan Pelamar *"
													}), /* @__PURE__ */ jsx("textarea", {
														rows: 4,
														required: true,
														value: directJobForm.requirements,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															requirements: e.target.value
														}),
														className: inputCls
													})]
												}),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Gaji Minimum (IDR)"
												}), /* @__PURE__ */ jsx("input", {
													type: "number",
													min: 0,
													disabled: directJobForm.hideSalary,
													value: directJobForm.salaryMin,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														salaryMin: e.target.value
													}),
													className: `${inputCls} tabular-nums`
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Gaji Maksimum (IDR)"
												}), /* @__PURE__ */ jsx("input", {
													type: "number",
													min: 0,
													disabled: directJobForm.hideSalary,
													value: directJobForm.salaryMax,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														salaryMax: e.target.value
													}),
													className: `${inputCls} tabular-nums`
												})] }),
												/* @__PURE__ */ jsx("div", {
													className: "md:col-span-2",
													children: /* @__PURE__ */ jsxs("label", {
														className: "inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer",
														children: [/* @__PURE__ */ jsx("input", {
															type: "checkbox",
															checked: directJobForm.hideSalary,
															onChange: (e) => setDirectJobForm({
																...directJobForm,
																hideSalary: e.target.checked
															}),
															className: "w-4 h-4 accent-[#082B65]"
														}), /* @__PURE__ */ jsx("span", { children: "Sembunyikan nominal gaji" })]
													})
												}),
												/* @__PURE__ */ jsxs("div", {
													className: "md:col-span-2",
													children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Alamat Lengkap Lokasi Kerja *"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														required: true,
														value: directJobForm.workAddress,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															workAddress: e.target.value
														}),
														className: inputCls
													})]
												}),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Provinsi *"
												}), /* @__PURE__ */ jsx("select", {
													value: directJobForm.province,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														province: e.target.value
													}),
													className: inputCls,
													children: INDONESIAN_PROVINCES.map((p) => /* @__PURE__ */ jsx("option", {
														value: p,
														children: p
													}, p))
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Kabupaten / Kota *"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													required: true,
													value: directJobForm.city,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														city: e.target.value
													}),
													className: inputCls
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Kecamatan *"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													required: true,
													value: directJobForm.district,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														district: e.target.value
													}),
													className: inputCls
												})] }),
												/* @__PURE__ */ jsxs("div", {
													className: "grid grid-cols-2 gap-3",
													children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Umur Min *"
													}), /* @__PURE__ */ jsx("input", {
														type: "number",
														min: 15,
														max: 80,
														value: directJobForm.minAge,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															minAge: e.target.value
														}),
														className: `${inputCls} tabular-nums`
													})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Umur Maks *"
													}), /* @__PURE__ */ jsx("input", {
														type: "number",
														min: 15,
														max: 99,
														value: directJobForm.maxAge,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															maxAge: e.target.value
														}),
														className: `${inputCls} tabular-nums`
													})] })]
												}),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Jenis Pekerjaan *"
												}), /* @__PURE__ */ jsx("select", {
													value: directJobForm.jobType,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														jobType: e.target.value
													}),
													className: inputCls,
													children: JOB_TYPES.map((t) => /* @__PURE__ */ jsx("option", {
														value: t,
														children: t
													}, t))
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Sistem Kerja *"
												}), /* @__PURE__ */ jsx("select", {
													value: directJobForm.workSystem,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														workSystem: e.target.value
													}),
													className: inputCls,
													children: WORK_SYSTEMS.map((ws) => /* @__PURE__ */ jsx("option", {
														value: ws,
														children: ws
													}, ws))
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Pengalaman Kerja"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													value: directJobForm.experience,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														experience: e.target.value
													}),
													placeholder: "Fresh graduate / Min. 1 tahun",
													className: inputCls
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Jumlah Kebutuhan"
												}), /* @__PURE__ */ jsx("input", {
													type: "number",
													min: 1,
													value: directJobForm.headcount,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														headcount: e.target.value
													}),
													className: `${inputCls} tabular-nums`
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Batas Akhir Lamaran *"
												}), /* @__PURE__ */ jsx("input", {
													type: "date",
													required: true,
													min: getTodayIsoDate(),
													value: directJobForm.deadline,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														deadline: e.target.value
													}),
													className: `${inputCls} tabular-nums`
												})] }),
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Status Tayang"
												}), /* @__PURE__ */ jsxs("select", {
													value: directJobForm.status,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														status: e.target.value
													}),
													className: inputCls,
													children: [
														/* @__PURE__ */ jsx("option", {
															value: "approved",
															children: "Langsung Tayang (Approved)"
														}),
														/* @__PURE__ */ jsx("option", {
															value: "pending",
															children: "Pending Moderasi"
														}),
														/* @__PURE__ */ jsx("option", {
															value: "draft",
															children: "Draf"
														})
													]
												})] })
											]
										}),
										/* @__PURE__ */ jsx("div", {
											className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
											children: /* @__PURE__ */ jsx("button", {
												type: "submit",
												disabled: savingAction,
												className: "px-6 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] disabled:opacity-60",
												children: savingAction ? "Menyimpan..." : directJobForm.id ? "Simpan Perubahan Loker" : "Terbitkan Lowongan Sekarang"
											})
										})
									]
								}), /* @__PURE__ */ jsx(DataTable, {
									keyExtractor: (row) => row.id,
									emptyText: "Belum ada lowongan yang diterbitkan langsung oleh admin.",
									rows: directAdminJobs,
									columns: [
										{
											key: "job",
											header: "Lowongan & Perusahaan",
											render: (j) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: j.title
											}), /* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 break-all",
												children: [
													j.companyName,
													" ·",
													" ",
													j.applyMethod === "email" ? `Email: ${j.applyEmail}` : j.applyMethod === "link" ? `Link: ${j.applyUrl}` : `WA: ${j.whatsappNumber}`
												]
											})] })
										},
										{
											key: "status",
											header: "Status",
											render: (j) => /* @__PURE__ */ jsx(StatusBadge, { status: j.status })
										},
										{
											key: "actions",
											header: "Kelola",
											align: "right",
											render: (j) => /* @__PURE__ */ jsxs("div", {
												className: "inline-flex items-center gap-2",
												children: [
													j.status === "approved" && /* @__PURE__ */ jsx(Link, {
														to: `/lowongan/${j.slug}`,
														className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
														children: "Lihat"
													}),
													/* @__PURE__ */ jsx("button", {
														type: "button",
														onClick: () => setDirectJobForm({
															id: j.id,
															companyName: j.companyName,
															companyLogoUrl: j.companyLogoUrl || "",
															companyId: j.companyId,
															companyVerified: j.companyVerified,
															title: j.title,
															position: j.position,
															category: j.category,
															subcategory: j.subcategory || "",
															description: j.description,
															requirements: j.requirements,
															salaryMin: j.salaryMin ? String(j.salaryMin) : "",
															salaryMax: j.salaryMax ? String(j.salaryMax) : "",
															hideSalary: j.hideSalary,
															workAddress: j.workAddress,
															province: j.province,
															city: j.city,
															district: j.district,
															minEducation: j.minEducation,
															minAge: String(j.minAge),
															maxAge: String(j.maxAge),
															experience: j.experience || "",
															headcount: j.headcount ? String(j.headcount) : "1",
															jobType: j.jobType,
															workSystem: j.workSystem,
															applyMethod: j.applyMethod || "whatsapp",
															whatsappNumber: j.whatsappNumber || "",
															applyEmail: j.applyEmail || "",
															applyUrl: j.applyUrl || "",
															deadline: j.deadline,
															status: j.status
														}),
														className: "px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
														children: "Edit"
													}),
													/* @__PURE__ */ jsxs("button", {
														type: "button",
														onClick: () => setConfirmDelete({
															title: "Hapus Lowongan Secara Permanen",
															description: `Apakah Anda yakin ingin menghapus lowongan "${j.title}" dari ${j.companyName}? Data yang dihapus tidak dapat dipulihkan.`,
															onConfirm: async () => {
																await adminDeleteJob({
																	adminUid,
																	adminEmail,
																	job: j
																});
																setConfirmDelete(null);
																showToast(`Lowongan "${j.title}" telah dihapus permanen.`);
																await loadAllAdminData();
															}
														}),
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-xs font-semibold text-[#B91C1C] dark:text-red-300 hover:bg-red-100",
														children: [/* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" }), "Hapus"]
													})
												]
											})
										}
									]
								})]
							}),
							activeTab === "job_seekers" && /* @__PURE__ */ jsx(DataTable, {
								keyExtractor: (row) => row.uid,
								emptyText: "Belum ada pencari kerja terdaftar.",
								rows: users.filter((u) => u.role === "job_seeker"),
								columns: [
									{
										key: "name",
										header: "Nama & Email",
										render: (u) => {
											const seeker = jobSeekers.find((s) => s.uid === u.uid);
											return /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: seeker?.fullName || u.displayName
											}), /* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: u.email
											})] });
										}
									},
									{
										key: "detail",
										header: "Pendidikan & Kelengkapan",
										render: (u) => {
											const seeker = jobSeekers.find((s) => s.uid === u.uid);
											return seeker ? /* @__PURE__ */ jsxs("span", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: [
													seeker.education,
													" · ",
													seeker.completeness,
													"%"
												]
											}) : /* @__PURE__ */ jsx("span", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Belum lengkapi profil"
											});
										}
									},
									{
										key: "status",
										header: "Status Akun",
										render: (u) => /* @__PURE__ */ jsx(StatusBadge, { status: u.status })
									},
									{
										key: "action",
										header: "Tindakan",
										align: "right",
										render: (u) => /* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: () => handleToggleUserBlock(u),
											className: `px-3 py-1.5 rounded-lg text-xs font-semibold ${u.status === "blocked" ? "bg-[#082B65] text-white" : "border border-[#FECACA] dark:border-red-900 text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40"}`,
											children: u.status === "blocked" ? "Buka Blokir" : "Blokir Akun"
										})
									}
								]
							}),
							activeTab === "employers" && /* @__PURE__ */ jsx(DataTable, {
								keyExtractor: (row) => row.uid,
								emptyText: "Belum ada perusahaan penerbit lowongan.",
								rows: employers,
								columns: [
									{
										key: "company",
										header: "Perusahaan & ID CKWI",
										render: (emp) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: emp.companyName
										}), /* @__PURE__ */ jsx("p", {
											className: "text-xs font-mono text-[#082B65] dark:text-blue-400",
											children: emp.companyId
										})] })
									},
									{
										key: "location",
										header: "Lokasi & Kontak",
										render: (emp) => /* @__PURE__ */ jsxs("div", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: [/* @__PURE__ */ jsxs("p", { children: [
												emp.city,
												", ",
												emp.province
											] }), /* @__PURE__ */ jsxs("p", {
												className: "tabular-nums",
												children: ["WA: ", emp.whatsapp]
											})]
										})
									},
									{
										key: "verif",
										header: "Verifikasi",
										render: (emp) => /* @__PURE__ */ jsx(StatusBadge, { status: emp.verificationStatus })
									},
									{
										key: "action",
										header: "Tindakan Akun",
										align: "right",
										render: (emp) => {
											const userObj = users.find((u) => u.uid === emp.uid);
											return /* @__PURE__ */ jsxs("div", {
												className: "inline-flex items-center flex-wrap justify-end gap-2",
												children: [userObj && /* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => handleToggleUserBlock(userObj),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40",
													children: userObj.status === "blocked" ? "Buka Blokir" : "Blokir"
												}), /* @__PURE__ */ jsxs("button", {
													type: "button",
													onClick: () => setConfirmDelete({
														title: "Hapus Perusahaan Secara Permanen",
														description: `Hapus perusahaan "${emp.companyName}" (${emp.companyId}) beserta seluruh lowongannya dari CariKerjaan.web.id? Setelah dihapus, profil dan lowongan perusahaan akan langsung hilang dari tampilan publik.`,
														onConfirm: async () => {
															await adminDeleteCompany({
																adminUid,
																adminEmail,
																employer: emp
															});
															setConfirmDelete(null);
															showToast(`Perusahaan "${emp.companyName}" dan seluruh lowongannya telah dihapus permanen.`);
															await loadAllAdminData();
														}
													}),
													className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-xs font-semibold text-[#B91C1C] dark:text-red-300 hover:bg-red-100",
													children: [/* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" }), "Hapus"]
												})]
											});
										}
									}
								]
							}),
							activeTab === "verifikasi" && /* @__PURE__ */ jsx(DataTable, {
								keyExtractor: (row) => row.uid,
								emptyText: "Belum ada perusahaan untuk diverifikasi.",
								rows: employers,
								columns: [
									{
										key: "company",
										header: "Perusahaan",
										render: (emp) => /* @__PURE__ */ jsxs("div", { children: [
											/* @__PURE__ */ jsx("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: emp.companyName
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-xs font-mono text-[#082B65] dark:text-blue-400",
												children: emp.companyId
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
												children: emp.address
											})
										] })
									},
									{
										key: "status",
										header: "Status Saat Ini",
										render: (emp) => /* @__PURE__ */ jsx(StatusBadge, { status: emp.verificationStatus })
									},
									{
										key: "actions",
										header: "Keputusan Verifikasi",
										align: "right",
										render: (emp) => /* @__PURE__ */ jsxs("div", {
											className: "inline-flex items-center flex-wrap justify-end gap-2",
											children: [
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: async () => {
														await adminUpdateEmployerVerification({
															adminUid,
															adminEmail,
															employer: emp,
															verificationStatus: "verified",
															reason: "Dokumen & profil perusahaan terverifikasi."
														});
														showToast(`${emp.companyName} resmi terverifikasi.`);
														await loadAllAdminData();
													},
													className: "px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
													children: "Verifikasi"
												}),
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "employer_reject",
														targetEmployer: emp,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200",
													children: "Tolak"
												}),
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "employer_revoke",
														targetEmployer: emp,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
													children: "Cabut"
												})
											]
										})
									}
								]
							}),
							(activeTab === "moderasi" || activeTab === "all_jobs") && /* @__PURE__ */ jsx(DataTable, {
								keyExtractor: (row) => row.id,
								emptyText: activeTab === "moderasi" ? "Antrean moderasi kosong." : "Belum ada lowongan tercatat.",
								rows: activeTab === "moderasi" ? pendingJobs : jobs,
								columns: [
									{
										key: "title",
										header: "Lowongan & Perusahaan",
										render: (job) => /* @__PURE__ */ jsxs("div", { children: [
											/* @__PURE__ */ jsx("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: job.title
											}),
											/* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: [
													job.companyName,
													" (",
													job.companyId,
													") · ",
													job.city,
													", ",
													job.province
												]
											}),
											/* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
												children: ["Batas lamaran: ", formatIndonesianDate(job.deadline)]
											})
										] })
									},
									{
										key: "status",
										header: "Status",
										render: (job) => /* @__PURE__ */ jsx(StatusBadge, { status: job.status })
									},
									{
										key: "actions",
										header: "Moderasi",
										align: "right",
										render: (job) => /* @__PURE__ */ jsxs("div", {
											className: "inline-flex items-center flex-wrap justify-end gap-2",
											children: [
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => handleApproveJob(job),
													className: "px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
													children: "Setujui"
												}),
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "job_reject",
														targetJob: job,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200",
													children: "Tolak"
												}),
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "job_suspend",
														targetJob: job,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#B45309] dark:text-amber-400",
													children: "Tangguhkan"
												}),
												/* @__PURE__ */ jsxs("button", {
													type: "button",
													onClick: () => setConfirmDelete({
														title: "Hapus Lowongan Secara Permanen",
														description: `Apakah Anda yakin ingin menghapus lowongan "${job.title}" (${job.companyName})? Lowongan yang dihapus akan langsung hilang dari website dan tidak dapat dipulihkan.`,
														onConfirm: async () => {
															await adminDeleteJob({
																adminUid,
																adminEmail,
																job
															});
															setConfirmDelete(null);
															showToast(`Lowongan "${job.title}" telah dihapus permanen.`);
															await loadAllAdminData();
														}
													}),
													className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-xs font-semibold text-[#B91C1C] dark:text-red-300 hover:bg-red-100",
													children: [/* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" }), "Hapus"]
												})
											]
										})
									}
								]
							}),
							activeTab === "news_categories" && /* @__PURE__ */ jsxs("div", {
								className: "space-y-6",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ jsx("label", {
												className: labelCls,
												children: "Nama Kategori Berita *"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: newsCategoryInput.name,
												onChange: (e) => setNewsCategoryInput({
													...newsCategoryInput,
													name: e.target.value
												}),
												placeholder: "Contoh: Ekonomi & Bisnis",
												className: inputCls
											})]
										}),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											className: labelCls,
											children: "Slug (Opsional)"
										}), /* @__PURE__ */ jsx("input", {
											type: "text",
											value: newsCategoryInput.slug,
											onChange: (e) => setNewsCategoryInput({
												...newsCategoryInput,
												slug: e.target.value
											}),
											placeholder: "ekonomi-bisnis",
											className: inputCls
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											className: labelCls,
											children: "Urutan"
										}), /* @__PURE__ */ jsx("input", {
											type: "number",
											min: 0,
											value: newsCategoryInput.order,
											onChange: (e) => setNewsCategoryInput({
												...newsCategoryInput,
												order: Number(e.target.value)
											}),
											className: `${inputCls} tabular-nums`
										})] }),
										/* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: async () => {
												if (!newsCategoryInput.name.trim()) return;
												await adminSaveNewsCategory({
													adminUid,
													adminEmail,
													category: {
														id: newsCategoryInput.id || void 0,
														name: newsCategoryInput.name,
														slug: newsCategoryInput.slug || void 0,
														isActive: newsCategoryInput.isActive,
														order: newsCategoryInput.order
													}
												});
												setNewsCategoryInput({
													id: "",
													name: "",
													slug: "",
													order: newsCategories.length + 1,
													isActive: true
												});
												showToast("Kategori berita CariKabar disimpan.");
												await loadAllAdminData();
											},
											className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold",
											children: newsCategoryInput.id ? "Perbarui" : "Tambah"
										})
									]
								}), /* @__PURE__ */ jsx(DataTable, {
									keyExtractor: (row) => row.id,
									emptyText: "Belum ada kategori berita CariKabar.",
									rows: newsCategories,
									columns: [
										{
											key: "name",
											header: "Kategori Berita",
											render: (cat) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: cat.name
											}), /* @__PURE__ */ jsxs("p", {
												className: "text-xs font-mono text-[#687386] dark:text-slate-400",
												children: [
													"/",
													cat.slug,
													" · Urutan #",
													cat.order
												]
											})] })
										},
										{
											key: "status",
											header: "Status",
											render: (cat) => /* @__PURE__ */ jsx(StatusBadge, { status: cat.isActive ? "active" : "closed" })
										},
										{
											key: "actions",
											header: "Kelola",
											align: "right",
											render: (cat) => /* @__PURE__ */ jsxs("div", {
												className: "inline-flex items-center gap-2",
												children: [/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setNewsCategoryInput({
														id: cat.id,
														name: cat.name,
														slug: cat.slug,
														order: cat.order,
														isActive: cat.isActive
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Edit"
												}), /* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setConfirmDelete({
														title: "Hapus Kategori Berita",
														description: `Hapus kategori berita "${cat.name}"?`,
														onConfirm: async () => {
															await adminDeleteNewsCategory(adminUid, adminEmail, cat);
															setConfirmDelete(null);
															showToast("Kategori berita dihapus.");
															await loadAllAdminData();
														}
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
													children: "Hapus"
												})]
											})
										}
									]
								})]
							}),
							activeTab === "news" && /* @__PURE__ */ jsxs("div", {
								className: "space-y-6",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-center justify-between flex-wrap gap-3",
										children: [/* @__PURE__ */ jsxs("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: [
												"Berita diterbitkan di ",
												/* @__PURE__ */ jsx("span", {
													className: "font-mono",
													children: "/carikabar/<custom-slug>"
												}),
												" lengkap dengan og:image agar tampil di WhatsApp & Google Search Console."
											]
										}), /* @__PURE__ */ jsxs("button", {
											type: "button",
											onClick: () => {
												const firstCat = newsCategories[0];
												setNewsForm({
													title: "",
													slug: "",
													categoryId: firstCat?.id || "",
													categoryName: firstCat?.name || "",
													imageUrl: "",
													summary: "",
													content: "<p>Tulis isi berita CariKabar di sini...</p>",
													metaTitle: "",
													metaDescription: "",
													keywords: "",
													author: SITE_CONFIG.creator,
													status: "published"
												});
											},
											className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]",
											children: [/* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }), "Tulis Berita CariKabar"]
										})]
									}),
									newsForm && /* @__PURE__ */ jsxs("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4",
										children: [
											/* @__PURE__ */ jsx("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: newsForm.id ? "Edit Berita CariKabar" : "Buat Berita CariKabar Baru"
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Judul Berita *"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: newsForm.title,
														onChange: (e) => setNewsForm({
															...newsForm,
															title: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Kategori Berita *"
													}), /* @__PURE__ */ jsxs("select", {
														value: newsForm.categoryId,
														onChange: (e) => {
															const selected = newsCategories.find((c) => c.id === e.target.value);
															setNewsForm({
																...newsForm,
																categoryId: e.target.value,
																categoryName: selected?.name || ""
															});
														},
														className: inputCls,
														children: [/* @__PURE__ */ jsx("option", {
															value: "",
															children: "-- Pilih Kategori Berita --"
														}), newsCategories.map((c) => /* @__PURE__ */ jsx("option", {
															value: c.id,
															children: c.name
														}, c.id))]
													})] }),
													/* @__PURE__ */ jsxs("div", {
														className: "md:col-span-2",
														children: [
															/* @__PURE__ */ jsxs("div", {
																className: "flex items-center justify-between mb-1",
																children: [/* @__PURE__ */ jsx("label", {
																	className: labelCls,
																	children: "Custom Slug URL *"
																}), /* @__PURE__ */ jsx("button", {
																	type: "button",
																	onClick: () => setNewsForm({
																		...newsForm,
																		slug: generateSlug(newsForm.title)
																	}),
																	className: "text-[11px] font-semibold text-[#FF8A00] hover:underline",
																	children: "Buat Otomatis dari Judul"
																})]
															}),
															/* @__PURE__ */ jsx("input", {
																type: "text",
																value: newsForm.slug,
																onChange: (e) => setNewsForm({
																	...newsForm,
																	slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")
																}),
																placeholder: "contoh-berita-terbaru-hari-ini",
																className: `${inputCls} font-mono`
															}),
															/* @__PURE__ */ jsxs("p", {
																className: "text-[11px] text-[#687386] dark:text-slate-400 mt-1 font-mono",
																children: [
																	"Pratinjau URL: ",
																	SITE_CONFIG.domain,
																	"/carikabar/",
																	generateSlug(newsForm.slug || newsForm.title || "judul-berita")
																]
															})
														]
													}),
													/* @__PURE__ */ jsx("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsx(ImageUploadField, {
															label: "Gambar Utama Berita (Muncul di Artikel & Pratinjau WhatsApp) *",
															helperText: "Unggah gambar dengan ukuran asli tanpa terpotong. Otomatis dipakai sebagai og:image saat link dibagikan di WhatsApp.",
															valueUrl: newsForm.imageUrl,
															subFolder: "news",
															enableCrop: false,
															onUploaded: ({ secureUrl }) => setNewsForm({
																...newsForm,
																imageUrl: secureUrl
															})
														})
													}),
													/* @__PURE__ */ jsxs("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Ringkasan Berita *"
														}), /* @__PURE__ */ jsx("textarea", {
															rows: 2,
															value: newsForm.summary,
															onChange: (e) => setNewsForm({
																...newsForm,
																summary: e.target.value
															}),
															className: inputCls
														})]
													}),
													/* @__PURE__ */ jsx("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsx(RichTextEditor, {
															label: "Isi Berita Lengkap *",
															value: newsForm.content,
															onChange: (html) => setNewsForm({
																...newsForm,
																content: html
															})
														})
													}),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Meta Title SEO (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: newsForm.metaTitle,
														onChange: (e) => setNewsForm({
															...newsForm,
															metaTitle: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Meta Description SEO (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: newsForm.metaDescription,
														onChange: (e) => setNewsForm({
															...newsForm,
															metaDescription: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Keywords SEO (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: newsForm.keywords,
														onChange: (e) => setNewsForm({
															...newsForm,
															keywords: e.target.value
														}),
														placeholder: "berita kerja, info terkini, karir",
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", {
														className: "grid grid-cols-2 gap-3",
														children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Penulis"
														}), /* @__PURE__ */ jsx("input", {
															type: "text",
															value: newsForm.author,
															onChange: (e) => setNewsForm({
																...newsForm,
																author: e.target.value
															}),
															className: inputCls
														})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Status Publikasi"
														}), /* @__PURE__ */ jsxs("select", {
															value: newsForm.status,
															onChange: (e) => setNewsForm({
																...newsForm,
																status: e.target.value
															}),
															className: inputCls,
															children: [/* @__PURE__ */ jsx("option", {
																value: "published",
																children: "Diterbitkan"
															}), /* @__PURE__ */ jsx("option", {
																value: "draft",
																children: "Draf"
															})]
														})] })]
													})
												]
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
												children: [/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setNewsForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Batal"
												}), /* @__PURE__ */ jsx("button", {
													type: "button",
													disabled: savingAction,
													onClick: handleSaveNews,
													className: "px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold disabled:opacity-60",
													children: savingAction ? "Menyimpan..." : "Simpan Berita"
												})]
											})
										]
									}),
									/* @__PURE__ */ jsx(DataTable, {
										keyExtractor: (row) => row.id,
										emptyText: "Belum ada berita CariKabar.",
										rows: newsList,
										columns: [
											{
												key: "title",
												header: "Judul & URL Berita",
												render: (item) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
													className: "font-semibold text-[#182338] dark:text-white",
													children: item.title
												}), /* @__PURE__ */ jsxs("p", {
													className: "text-xs font-mono text-[#687386] dark:text-slate-400",
													children: [
														"/carikabar/",
														item.slug,
														" · ",
														item.categoryName
													]
												})] })
											},
											{
												key: "status",
												header: "Status",
												render: (item) => /* @__PURE__ */ jsx(StatusBadge, { status: item.status })
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (item) => /* @__PURE__ */ jsxs("div", {
													className: "inline-flex items-center flex-wrap justify-end gap-2",
													children: [
														/* @__PURE__ */ jsxs("button", {
															type: "button",
															onClick: async () => {
																const url = `${SITE_CONFIG.domain}/carikabar/${item.slug}`;
																await navigator.clipboard.writeText(url).catch(() => {});
																showToast(`Tautan disalin: ${url}`);
															},
															className: "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
															children: [/* @__PURE__ */ jsx(Copy, { className: "w-3.5 h-3.5" }), "Salin URL"]
														}),
														/* @__PURE__ */ jsx("button", {
															type: "button",
															onClick: () => setNewsForm({
																id: item.id,
																title: item.title,
																slug: item.slug,
																categoryId: item.categoryId,
																categoryName: item.categoryName,
																imageUrl: item.imageUrl || "",
																summary: item.summary,
																content: item.content,
																metaTitle: item.metaTitle || "",
																metaDescription: item.metaDescription || "",
																keywords: item.keywords || "",
																author: item.author,
																status: item.status
															}),
															className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
															children: "Edit"
														}),
														/* @__PURE__ */ jsx("button", {
															type: "button",
															onClick: () => setConfirmDelete({
																title: "Hapus Berita CariKabar",
																description: `Hapus berita "${item.title}" secara permanen?`,
																onConfirm: async () => {
																	await adminDeleteNews(adminUid, adminEmail, item);
																	setConfirmDelete(null);
																	showToast("Berita CariKabar dihapus.");
																	await loadAllAdminData();
																}
															}),
															className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
															children: "Hapus"
														})
													]
												})
											}
										]
									})
								]
							}),
							activeTab === "ads" && /* @__PURE__ */ jsxs("div", {
								className: "space-y-6",
								children: [
									/* @__PURE__ */ jsxs("div", {
										className: "flex items-center justify-between flex-wrap gap-3",
										children: [/* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: "Buat iklan Poster (dengan link tujuan), Iklan Teks, atau Iklan Video (MP4 / YouTube), lalu atur halaman tayang, jadwal, prioritas, serta format (Inline Top, Inline Bottom, Pop-Up, atau Advertisement Scroll Display)."
										}), /* @__PURE__ */ jsxs("div", {
											className: "flex flex-wrap items-center gap-2",
											children: [/* @__PURE__ */ jsxs("button", {
												type: "button",
												onClick: () => setAdForm({
													title: "",
													adType: "poster",
													imageUrl: "",
													videoUrl: "",
													headline: "",
													bodyText: "",
													ctaLabel: "",
													targetUrl: "",
													backgroundColor: "#F3F6FA",
													placementPages: ["all"],
													deliveryMode: "scroll_display",
													priority: 1,
													isActive: true,
													startAt: "",
													endAt: ""
												}),
												className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
												children: [/* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }), "Buat Scroll Display"]
											}), /* @__PURE__ */ jsxs("button", {
												type: "button",
												onClick: () => setAdForm({
													title: "",
													adType: "poster",
													imageUrl: "",
													videoUrl: "",
													headline: "",
													bodyText: "",
													ctaLabel: "Kunjungi Sekarang",
													targetUrl: "",
													backgroundColor: "#F3F6FA",
													placementPages: ["all"],
													deliveryMode: "inline_top",
													priority: adsList.length + 1,
													isActive: true,
													startAt: "",
													endAt: ""
												}),
												className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]",
												children: [/* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }), "Buat Iklan Baru"]
											})]
										})]
									}),
									(() => {
										const scrollDisplayAds = adsList.filter((item) => isScrollDisplayMode(item.deliveryMode)).sort((a, b) => a.priority - b.priority);
										const currentActiveScroll = scrollDisplayAds.find((item) => isAdWithinSchedule(item)) || scrollDisplayAds[0];
										return /* @__PURE__ */ jsx("div", {
											className: "rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-900/70 p-4 sm:p-5 space-y-3",
											children: /* @__PURE__ */ jsxs("div", {
												className: "flex flex-col lg:flex-row lg:items-center justify-between gap-3",
												children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
													className: "text-sm font-bold text-[#082B65] dark:text-white",
													children: "Kontrol Cepat Advertisement Scroll Display"
												}), /* @__PURE__ */ jsx("p", {
													className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
													children: "Kelola materi iklan aktif yang tampil di atas header & di antara paragraf artikel (dengan strip identitas Advertisement #FFFFFF)."
												})] }), scrollDisplayAds.length > 0 && /* @__PURE__ */ jsxs("div", {
													className: "flex flex-wrap items-center gap-2",
													children: [/* @__PURE__ */ jsx("select", {
														"aria-label": "Pilih materi Advertisement Scroll Display aktif",
														value: currentActiveScroll?.id || "",
														disabled: savingAction,
														onChange: (e) => handleActivateScrollDisplayMaterial(e.target.value),
														className: "min-h-10 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#182338] dark:text-slate-100",
														children: scrollDisplayAds.map((item) => /* @__PURE__ */ jsxs("option", {
															value: item.id,
															children: [
																item.title,
																" (",
																item.isActive ? "Aktif" : "Nonaktif",
																" · #",
																item.priority,
																")"
															]
														}, item.id))
													}), currentActiveScroll && /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("button", {
														type: "button",
														disabled: savingAction,
														onClick: () => handleToggleAdActive(currentActiveScroll),
														className: `px-3 py-2 rounded-lg text-xs font-semibold border transition-colors ${currentActiveScroll.isActive ? "border-[#F59E0B] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]" : "border-[#15803D] bg-[#F0FDF4] text-[#15803D] hover:bg-[#DCFCE7]"}`,
														children: currentActiveScroll.isActive ? "Nonaktifkan Scroll Display" : "Aktifkan Scroll Display"
													}), /* @__PURE__ */ jsx("button", {
														type: "button",
														onClick: () => setAdForm({
															id: currentActiveScroll.id,
															title: currentActiveScroll.title,
															adType: currentActiveScroll.adType,
															imageUrl: currentActiveScroll.imageUrl || "",
															videoUrl: currentActiveScroll.videoUrl || "",
															headline: currentActiveScroll.headline || "",
															bodyText: currentActiveScroll.bodyText || "",
															ctaLabel: currentActiveScroll.ctaLabel || "",
															targetUrl: currentActiveScroll.targetUrl || "",
															backgroundColor: sanitizeAdBackgroundColor(currentActiveScroll.backgroundColor),
															placementPages: currentActiveScroll.placementPages,
															deliveryMode: "scroll_display",
															priority: currentActiveScroll.priority,
															isActive: currentActiveScroll.isActive,
															startAt: currentActiveScroll.startAt || "",
															endAt: currentActiveScroll.endAt || ""
														}),
														className: "px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-white",
														children: "Ganti Materi"
													})] })]
												})]
											})
										});
									})(),
									adForm && /* @__PURE__ */ jsxs("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
										children: [
											/* @__PURE__ */ jsx("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: adForm.id ? "Edit Iklan" : "Tambah Iklan Baru"
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Nama Kampanye Iklan *"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: adForm.title,
														onChange: (e) => setAdForm({
															...adForm,
															title: e.target.value
														}),
														placeholder: "Contoh: Promo Pelatihan Kerja Mei",
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Jenis Iklan *"
													}), /* @__PURE__ */ jsxs("select", {
														value: adForm.adType,
														onChange: (e) => setAdForm({
															...adForm,
															adType: e.target.value
														}),
														className: inputCls,
														children: [
															/* @__PURE__ */ jsx("option", {
																value: "poster",
																children: "Iklan Poster / Gambar (+ Link Tujuan)"
															}),
															/* @__PURE__ */ jsx("option", {
																value: "text",
																children: "Iklan Teks (+ Tombol Link Tujuan)"
															}),
															/* @__PURE__ */ jsx("option", {
																value: "video",
																children: "Iklan Video URL (MP4 / YouTube)"
															})
														]
													})] }),
													adForm.adType === "poster" && /* @__PURE__ */ jsx("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsx(ImageUploadField, {
															label: "Poster / Materi Gambar Iklan *",
															helperText: isScrollDisplayMode(adForm.deliveryMode) ? "Untuk Advertisement Scroll Display, unggah gambar iklan beresolusi jelas tanpa terpotong (otomatis responsif untuk Android & desktop)." : "Unggah poster/banner iklan tanpa pemotongan otomatis.",
															valueUrl: adForm.imageUrl,
															subFolder: "ads",
															enableCrop: false,
															onUploaded: ({ secureUrl }) => setAdForm({
																...adForm,
																imageUrl: secureUrl
															})
														})
													}),
													adForm.adType === "video" && /* @__PURE__ */ jsxs("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "URL Video (YouTube atau tautan langsung .mp4) *"
														}), /* @__PURE__ */ jsx("input", {
															type: "url",
															value: adForm.videoUrl,
															onChange: (e) => setAdForm({
																...adForm,
																videoUrl: e.target.value
															}),
															placeholder: "https://www.youtube.com/watch?v=... atau https://.../video.mp4",
															className: inputCls
														})]
													}),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("label", {
														className: labelCls,
														children: ["Judul Teks Iklan ", adForm.adType === "text" ? "*" : "(Opsional)"]
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: adForm.headline,
														onChange: (e) => setAdForm({
															...adForm,
															headline: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Link Tujuan Saat Iklan Diklik (https://...)"
													}), /* @__PURE__ */ jsx("input", {
														type: "url",
														value: adForm.targetUrl,
														onChange: (e) => setAdForm({
															...adForm,
															targetUrl: e.target.value
														}),
														placeholder: "https://contoh-tujuan.com",
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Teks Tombol / CTA (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: adForm.ctaLabel,
														onChange: (e) => setAdForm({
															...adForm,
															ctaLabel: e.target.value
														}),
														placeholder: "Kunjungi Sekarang",
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [
														/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Metode & Posisi Penayangan *"
														}),
														/* @__PURE__ */ jsxs("select", {
															value: adForm.deliveryMode === "under_header" ? "scroll_display" : adForm.deliveryMode,
															onChange: (e) => setAdForm({
																...adForm,
																deliveryMode: e.target.value
															}),
															className: inputCls,
															children: [
																/* @__PURE__ */ jsx("option", {
																	value: "inline_top",
																	children: "Banner Atas Halaman (Inline Top)"
																}),
																/* @__PURE__ */ jsx("option", {
																	value: "inline_bottom",
																	children: "Banner Bawah Halaman (Inline Bottom)"
																}),
																/* @__PURE__ */ jsx("option", {
																	value: "popup_before_nav",
																	children: "Pop-Up Sebelum Pindah Halaman"
																}),
																/* @__PURE__ */ jsx("option", {
																	value: "scroll_display",
																	children: "Advertisement Scroll Display (Atas Header & Artikel)"
																})
															]
														}),
														isScrollDisplayMode(adForm.deliveryMode) && /* @__PURE__ */ jsx("p", {
															className: "mt-1.5 text-[11px] text-[#687386] dark:text-slate-400",
															children: "Tampil dominan di atas header dengan label \"Iklan — Scroll ke bawah untuk melanjutkan\", tombol X, identitas logo Advertisement putih (#FFFFFF) di bawah header, serta otomatis tampil di antara paragraf artikel/CariKabar."
														})
													] }),
													isScrollDisplayMode(adForm.deliveryMode) && /* @__PURE__ */ jsxs("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Warna Latar Belakang Area Materi Iklan (Menyesuaikan Desain Materi)"
														}), /* @__PURE__ */ jsxs("div", {
															className: "flex flex-wrap items-center gap-2.5",
															children: [
																[
																	"#F3F6FA",
																	"#FFFFFF",
																	"#082B65",
																	"#182338",
																	"#0B1220",
																	"#FFFBEB"
																].map((preset) => /* @__PURE__ */ jsx("button", {
																	type: "button",
																	onClick: () => setAdForm({
																		...adForm,
																		backgroundColor: preset
																	}),
																	className: `px-3 py-1.5 rounded-lg border text-xs font-mono ${sanitizeAdBackgroundColor(adForm.backgroundColor) === preset ? "border-[#082B65] ring-2 ring-[#082B65]/25 font-bold" : "border-[#E5EAF1] dark:border-slate-700"}`,
																	children: preset
																}, preset)),
																/* @__PURE__ */ jsx("input", {
																	type: "color",
																	"aria-label": "Pilih warna latar belakang iklan",
																	value: sanitizeAdBackgroundColor(adForm.backgroundColor),
																	onChange: (e) => setAdForm({
																		...adForm,
																		backgroundColor: e.target.value
																	}),
																	className: "w-10 h-9 rounded border border-[#E5EAF1] cursor-pointer bg-transparent p-0.5"
																}),
																/* @__PURE__ */ jsx("input", {
																	type: "text",
																	value: adForm.backgroundColor,
																	onChange: (e) => setAdForm({
																		...adForm,
																		backgroundColor: e.target.value
																	}),
																	placeholder: "#F3F6FA",
																	maxLength: 20,
																	className: "w-28 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-mono"
																})
															]
														})]
													}),
													/* @__PURE__ */ jsxs("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsxs("label", {
															className: labelCls,
															children: ["Deskripsi / Isi Pesan Iklan ", adForm.adType === "poster" ? "(Opsional)" : ""]
														}), /* @__PURE__ */ jsx("textarea", {
															rows: 2,
															value: adForm.bodyText,
															onChange: (e) => setAdForm({
																...adForm,
																bodyText: e.target.value
															}),
															placeholder: "Tulis keterangan singkat iklan (opsional untuk banner poster)",
															className: inputCls
														})]
													}),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Jadwal Mulai Tayang (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "datetime-local",
														value: adForm.startAt,
														onChange: (e) => setAdForm({
															...adForm,
															startAt: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Jadwal Berakhir Tayang (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "datetime-local",
														value: adForm.endAt,
														onChange: (e) => setAdForm({
															...adForm,
															endAt: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsx("span", {
															className: labelCls,
															children: "Pilih Halaman Penayangan *"
														}), /* @__PURE__ */ jsx("div", {
															className: "grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1",
															children: AD_PAGE_OPTIONS.map((opt) => {
																const checked = adForm.placementPages.includes(opt.value);
																return /* @__PURE__ */ jsxs("label", {
																	className: "inline-flex items-center gap-2 text-xs text-[#182338] dark:text-slate-200 cursor-pointer border border-[#E5EAF1] dark:border-slate-700 rounded-lg px-2.5 py-2 bg-[#F3F6FA] dark:bg-slate-800/70",
																	children: [/* @__PURE__ */ jsx("input", {
																		type: "checkbox",
																		checked,
																		onChange: (e) => {
																			const isOn = e.target.checked;
																			let next = [...adForm.placementPages];
																			if (isOn) {
																				if (opt.value === "all") next = ["all"];
																				else {
																					next = next.filter((p) => p !== "all");
																					next.push(opt.value);
																				}
																			} else next = next.filter((p) => p !== opt.value);
																			setAdForm({
																				...adForm,
																				placementPages: next.length > 0 ? next : ["all"]
																			});
																		},
																		className: "w-4 h-4 accent-[#082B65]"
																	}), /* @__PURE__ */ jsx("span", { children: opt.label })]
																}, opt.value);
															})
														})]
													}),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Prioritas Urutan (Angka lebih kecil tampil lebih utama)"
													}), /* @__PURE__ */ jsx("input", {
														type: "number",
														min: 1,
														value: adForm.priority,
														onChange: (e) => setAdForm({
															...adForm,
															priority: Number(e.target.value)
														}),
														className: `${inputCls} tabular-nums`
													})] }),
													/* @__PURE__ */ jsx("div", {
														className: "flex items-end pb-2",
														children: /* @__PURE__ */ jsxs("label", {
															className: "inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer",
															children: [/* @__PURE__ */ jsx("input", {
																type: "checkbox",
																checked: adForm.isActive,
																onChange: (e) => setAdForm({
																	...adForm,
																	isActive: e.target.checked
																}),
																className: "w-4 h-4 accent-[#082B65]"
															}), /* @__PURE__ */ jsx("span", { children: "Aktifkan Penayangan Iklan Ini" })]
														})
													})
												]
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F8FAFC] dark:bg-slate-800/50 p-4 space-y-3",
												children: [/* @__PURE__ */ jsxs("div", {
													className: "flex items-center justify-between flex-wrap gap-2",
													children: [/* @__PURE__ */ jsx("span", {
														className: "text-xs font-bold text-[#082B65] dark:text-white",
														children: "Pratinjau Iklan Sebelum Dipublikasikan"
													}), /* @__PURE__ */ jsxs("span", {
														className: "text-[11px] font-medium text-[#687386] dark:text-slate-400",
														children: [
															"Format:",
															" ",
															isScrollDisplayMode(adForm.deliveryMode) ? "Advertisement Scroll Display" : adForm.deliveryMode === "inline_top" ? "Banner Atas Halaman (Inline Top)" : adForm.deliveryMode === "inline_bottom" ? "Banner Bawah Halaman (Inline Bottom)" : "Pop-Up Sebelum Pindah Halaman"
														]
													})]
												}), isScrollDisplayMode(adForm.deliveryMode) ? /* @__PURE__ */ jsxs("div", {
													className: "space-y-2",
													children: [/* @__PURE__ */ jsx(ScrollDisplayAdPreview, { ad: adForm }), /* @__PURE__ */ jsx("p", {
														className: "text-[11px] text-[#687386] dark:text-slate-400",
														children: "Urutan tampilan nyata: Area Advertisement besar di atas → Header Website → Area Identitas Advertisement putih murni (#FFFFFF) dengan logo PNG asli → Konten Website."
													})]
												}) : /* @__PURE__ */ jsx("div", {
													className: "rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 p-4 space-y-2",
													children: adForm.adType === "poster" ? adForm.imageUrl ? /* @__PURE__ */ jsx("img", {
														src: adForm.imageUrl,
														alt: adForm.headline || adForm.title || "Pratinjau iklan",
														className: "max-h-40 w-auto mx-auto object-contain rounded",
														referrerPolicy: "no-referrer"
													}) : /* @__PURE__ */ jsx("p", {
														className: "text-xs text-[#687386] text-center py-4",
														children: "Unggah poster iklan untuk melihat pratinjau gambar."
													}) : /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
														className: "text-sm font-bold text-[#082B65] dark:text-white",
														children: adForm.headline || adForm.title || "Judul Iklan"
													}), adForm.bodyText && /* @__PURE__ */ jsx("p", {
														className: "text-xs text-[#687386] dark:text-slate-300 mt-1",
														children: adForm.bodyText
													})] })
												})]
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
												children: [/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setAdForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Batal"
												}), /* @__PURE__ */ jsx("button", {
													type: "button",
													disabled: savingAction,
													onClick: handleSaveAd,
													className: "px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold disabled:opacity-60",
													children: savingAction ? "Menyimpan..." : "Simpan Iklan"
												})]
											})
										]
									}),
									/* @__PURE__ */ jsx(DataTable, {
										keyExtractor: (row) => row.id,
										emptyText: "Belum ada iklan terdaftar.",
										rows: adsList,
										columns: [
											{
												key: "title",
												header: "Kampanye & Jenis",
												render: (ad) => /* @__PURE__ */ jsxs("div", { children: [
													/* @__PURE__ */ jsx("p", {
														className: "font-semibold text-[#182338] dark:text-white",
														children: ad.title
													}),
													/* @__PURE__ */ jsxs("p", {
														className: "text-xs text-[#687386] dark:text-slate-400",
														children: [
															ad.adType.toUpperCase(),
															" ·",
															" ",
															isScrollDisplayMode(ad.deliveryMode) ? "Advertisement Scroll Display" : ad.deliveryMode,
															" ",
															"· Prioritas #",
															ad.priority
														]
													}),
													(ad.startAt || ad.endAt) && /* @__PURE__ */ jsxs("p", {
														className: "text-[11px] text-[#687386] dark:text-slate-400 mt-0.5",
														children: [
															"Jadwal: ",
															ad.startAt ? ad.startAt.replace("T", " ") : "Sekarang",
															" —",
															" ",
															ad.endAt ? ad.endAt.replace("T", " ") : "Tanpa batas"
														]
													})
												] })
											},
											{
												key: "pages",
												header: "Halaman Tayang",
												render: (ad) => /* @__PURE__ */ jsx("span", {
													className: "text-xs text-[#687386] dark:text-slate-300",
													children: ad.placementPages.join(", ")
												})
											},
											{
												key: "status",
												header: "Status",
												render: (ad) => {
													const scheduledNow = isAdWithinSchedule(ad);
													return /* @__PURE__ */ jsxs("div", {
														className: "space-y-1",
														children: [/* @__PURE__ */ jsx(StatusBadge, { status: ad.isActive ? "active" : "closed" }), ad.isActive && !scheduledNow && /* @__PURE__ */ jsx("p", {
															className: "text-[10px] font-medium text-[#B45309] dark:text-amber-400",
															children: "Di luar jadwal aktif"
														})]
													});
												}
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (ad) => /* @__PURE__ */ jsxs("div", {
													className: "inline-flex items-center gap-2",
													children: [
														/* @__PURE__ */ jsx("button", {
															type: "button",
															disabled: savingAction,
															onClick: () => handleToggleAdActive(ad),
															className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
															children: ad.isActive ? "Nonaktifkan" : "Aktifkan"
														}),
														/* @__PURE__ */ jsx("button", {
															type: "button",
															onClick: () => setAdForm({
																id: ad.id,
																title: ad.title,
																adType: ad.adType,
																imageUrl: ad.imageUrl || "",
																videoUrl: ad.videoUrl || "",
																headline: ad.headline || "",
																bodyText: ad.bodyText || "",
																ctaLabel: ad.ctaLabel || "",
																targetUrl: ad.targetUrl || "",
																backgroundColor: sanitizeAdBackgroundColor(ad.backgroundColor),
																placementPages: ad.placementPages,
																deliveryMode: ad.deliveryMode === "under_header" ? "scroll_display" : ad.deliveryMode,
																priority: ad.priority,
																isActive: ad.isActive,
																startAt: ad.startAt || "",
																endAt: ad.endAt || ""
															}),
															className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
															children: "Edit"
														}),
														/* @__PURE__ */ jsx("button", {
															type: "button",
															onClick: () => setConfirmDelete({
																title: "Hapus Iklan",
																description: `Hapus iklan "${ad.title}" secara permanen?`,
																onConfirm: async () => {
																	await adminDeleteAd(adminUid, adminEmail, ad);
																	setConfirmDelete(null);
																	showToast("Iklan dihapus.");
																	await Promise.all([loadAllAdminData(), adsCtx?.refreshAds()]);
																}
															}),
															className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
															children: "Hapus"
														})
													]
												})
											}
										]
									})
								]
							}),
							activeTab === "reports" && /* @__PURE__ */ jsx(DataTable, {
								keyExtractor: (row) => row.id,
								emptyText: "Belum ada laporan pelanggaran masuk.",
								rows: reports,
								columns: [
									{
										key: "target",
										header: "Target & Pelapor",
										render: (rep) => /* @__PURE__ */ jsxs("div", { children: [
											/* @__PURE__ */ jsx("p", {
												className: "font-mono font-bold text-[#082B65] dark:text-blue-400",
												children: rep.companyId
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-xs font-semibold text-[#182338] dark:text-white mt-0.5",
												children: rep.category
											}),
											/* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: [
													rep.reporterName,
													" (",
													rep.reporterEmail,
													")"
												]
											})
										] })
									},
									{
										key: "desc",
										header: "Kronologi",
										render: (rep) => /* @__PURE__ */ jsxs("div", {
											className: "max-w-sm space-y-1",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#182338] dark:text-slate-200 line-clamp-3",
												children: rep.description
											}), rep.evidenceUrl && /* @__PURE__ */ jsx("a", {
												href: rep.evidenceUrl,
												target: "_blank",
												rel: "noopener noreferrer",
												className: "text-xs font-semibold text-[#082B65] dark:text-blue-400 underline",
												children: "Lihat Bukti Gambar"
											})]
										})
									},
									{
										key: "status",
										header: "Status",
										render: (rep) => /* @__PURE__ */ jsx(StatusBadge, { status: rep.status })
									},
									{
										key: "action",
										header: "Tindak Lanjut",
										align: "right",
										render: (rep) => /* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: () => setReportModal({
												report: rep,
												status: rep.status,
												adminNote: rep.adminNote || ""
											}),
											className: "px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
											children: "Proses Aduan"
										})
									}
								]
							}),
							activeTab === "articles" && /* @__PURE__ */ jsxs("div", {
								className: "space-y-6",
								children: [
									/* @__PURE__ */ jsx("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ jsxs("button", {
											type: "button",
											onClick: () => setArticleForm({
												title: "",
												slug: "",
												thumbnailUrl: "",
												summary: "",
												content: "<p>Tulis artikel panduan karir di sini...</p>",
												metaTitle: "",
												metaDescription: "",
												keywords: "",
												author: SITE_CONFIG.creator,
												status: "published"
											}),
											className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]",
											children: [/* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }), "Tulis Artikel Baru"]
										})
									}),
									articleForm && /* @__PURE__ */ jsxs("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4",
										children: [
											/* @__PURE__ */ jsx("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: articleForm.id ? "Edit Artikel" : "Buat Artikel Baru"
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Judul Artikel *"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: articleForm.title,
														onChange: (e) => setArticleForm({
															...articleForm,
															title: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Slug URL (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: articleForm.slug,
														onChange: (e) => setArticleForm({
															...articleForm,
															slug: e.target.value
														}),
														placeholder: "otomatis-dari-judul",
														className: inputCls
													})] }),
													/* @__PURE__ */ jsx("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsx(ImageUploadField, {
															label: "Thumbnail Artikel (Ukuran Penuh Tanpa Potong)",
															valueUrl: articleForm.thumbnailUrl,
															subFolder: "articles",
															enableCrop: false,
															onUploaded: ({ secureUrl }) => setArticleForm({
																...articleForm,
																thumbnailUrl: secureUrl
															})
														})
													}),
													/* @__PURE__ */ jsxs("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Ringkasan Singkat *"
														}), /* @__PURE__ */ jsx("textarea", {
															rows: 2,
															value: articleForm.summary,
															onChange: (e) => setArticleForm({
																...articleForm,
																summary: e.target.value
															}),
															className: inputCls
														})]
													}),
													/* @__PURE__ */ jsx("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsx(RichTextEditor, {
															label: "Konten Artikel *",
															value: articleForm.content,
															onChange: (html) => setArticleForm({
																...articleForm,
																content: html
															})
														})
													}),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Meta Title SEO"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: articleForm.metaTitle,
														onChange: (e) => setArticleForm({
															...articleForm,
															metaTitle: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Status Publikasi"
													}), /* @__PURE__ */ jsxs("select", {
														value: articleForm.status,
														onChange: (e) => setArticleForm({
															...articleForm,
															status: e.target.value
														}),
														className: inputCls,
														children: [/* @__PURE__ */ jsx("option", {
															value: "published",
															children: "Diterbitkan"
														}), /* @__PURE__ */ jsx("option", {
															value: "draft",
															children: "Draf"
														})]
													})] })
												]
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
												children: [/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setArticleForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Batal"
												}), /* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: async () => {
														await adminSaveArticle({
															adminUid,
															adminEmail,
															article: articleForm
														});
														setArticleForm(null);
														showToast("Artikel berhasil disimpan.");
														await loadAllAdminData();
													},
													className: "px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
													children: "Simpan Artikel"
												})]
											})
										]
									}),
									/* @__PURE__ */ jsx(DataTable, {
										keyExtractor: (row) => row.id,
										emptyText: "Belum ada artikel karir.",
										rows: articles,
										columns: [
											{
												key: "title",
												header: "Judul Artikel",
												render: (art) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
													className: "font-semibold text-[#182338] dark:text-white",
													children: art.title
												}), /* @__PURE__ */ jsxs("p", {
													className: "text-xs text-[#687386] dark:text-slate-400",
													children: ["/artikel/", art.slug]
												})] })
											},
											{
												key: "status",
												header: "Status",
												render: (art) => /* @__PURE__ */ jsx(StatusBadge, { status: art.status })
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (art) => /* @__PURE__ */ jsxs("div", {
													className: "inline-flex items-center gap-2",
													children: [/* @__PURE__ */ jsx("button", {
														type: "button",
														onClick: () => setArticleForm({
															id: art.id,
															title: art.title,
															slug: art.slug,
															thumbnailUrl: art.thumbnailUrl || "",
															summary: art.summary,
															content: art.content,
															metaTitle: art.metaTitle || "",
															metaDescription: art.metaDescription || "",
															keywords: art.keywords || "",
															author: art.author,
															status: art.status
														}),
														className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
														children: "Edit"
													}), /* @__PURE__ */ jsx("button", {
														type: "button",
														onClick: () => setConfirmDelete({
															title: "Hapus Artikel",
															description: `Hapus artikel "${art.title}" secara permanen?`,
															onConfirm: async () => {
																await adminDeleteArticle(adminUid, adminEmail, art);
																setConfirmDelete(null);
																showToast("Artikel dihapus.");
																await loadAllAdminData();
															}
														}),
														className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
														children: "Hapus"
													})]
												})
											}
										]
									})
								]
							}),
							activeTab === "announcements" && /* @__PURE__ */ jsxs("div", {
								className: "space-y-6",
								children: [
									/* @__PURE__ */ jsx("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ jsxs("button", {
											type: "button",
											onClick: () => setAnnouncementForm({
												title: "",
												slug: "",
												content: "<p>Tulis informasi pengumuman resmi di sini...</p>",
												imageUrl: "",
												priority: "normal",
												status: "published",
												expiresAt: ""
											}),
											className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold",
											children: [/* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }), "Buat Pengumuman Baru"]
										})
									}),
									announcementForm && /* @__PURE__ */ jsxs("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4",
										children: [
											/* @__PURE__ */ jsx("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: announcementForm.id ? "Edit Pengumuman" : "Buat Pengumuman"
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Judul Pengumuman *"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: announcementForm.title,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															title: e.target.value
														}),
														className: inputCls
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Prioritas"
													}), /* @__PURE__ */ jsxs("select", {
														value: announcementForm.priority,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															priority: e.target.value
														}),
														className: inputCls,
														children: [
															/* @__PURE__ */ jsx("option", {
																value: "normal",
																children: "Normal"
															}),
															/* @__PURE__ */ jsx("option", {
																value: "tinggi",
																children: "Tinggi"
															}),
															/* @__PURE__ */ jsx("option", {
																value: "mendesak",
																children: "Mendesak"
															})
														]
													})] }),
													/* @__PURE__ */ jsx("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsx(ImageUploadField, {
															label: "Gambar Pendukung (Opsional, Ukuran Penuh Tanpa Potong)",
															valueUrl: announcementForm.imageUrl,
															subFolder: "announcements",
															enableCrop: false,
															onUploaded: ({ secureUrl }) => setAnnouncementForm({
																...announcementForm,
																imageUrl: secureUrl
															})
														})
													}),
													/* @__PURE__ */ jsx("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsx(RichTextEditor, {
															label: "Isi Pengumuman *",
															value: announcementForm.content,
															onChange: (html) => setAnnouncementForm({
																...announcementForm,
																content: html
															})
														})
													}),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Status"
													}), /* @__PURE__ */ jsxs("select", {
														value: announcementForm.status,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															status: e.target.value
														}),
														className: inputCls,
														children: [/* @__PURE__ */ jsx("option", {
															value: "published",
															children: "Diterbitkan"
														}), /* @__PURE__ */ jsx("option", {
															value: "draft",
															children: "Draf"
														})]
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Tanggal Berakhir (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "date",
														value: announcementForm.expiresAt,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															expiresAt: e.target.value
														}),
														className: inputCls
													})] })
												]
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
												children: [/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setAnnouncementForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Batal"
												}), /* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: async () => {
														await adminSaveAnnouncement({
															adminUid,
															adminEmail,
															announcement: announcementForm
														});
														setAnnouncementForm(null);
														showToast("Pengumuman berhasil disimpan.");
														await loadAllAdminData();
													},
													className: "px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
													children: "Simpan Pengumuman"
												})]
											})
										]
									}),
									/* @__PURE__ */ jsx(DataTable, {
										keyExtractor: (row) => row.id,
										emptyText: "Belum ada pengumuman.",
										rows: announcements,
										columns: [
											{
												key: "title",
												header: "Judul Pengumuman",
												render: (ann) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
													className: "font-semibold text-[#182338] dark:text-white",
													children: ann.title
												}), /* @__PURE__ */ jsxs("p", {
													className: "text-xs text-[#687386] dark:text-slate-400",
													children: ["Prioritas: ", ann.priority]
												})] })
											},
											{
												key: "status",
												header: "Status",
												render: (ann) => /* @__PURE__ */ jsx(StatusBadge, { status: ann.status })
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (ann) => /* @__PURE__ */ jsxs("div", {
													className: "inline-flex items-center gap-2",
													children: [/* @__PURE__ */ jsx("button", {
														type: "button",
														onClick: () => setAnnouncementForm({
															id: ann.id,
															title: ann.title,
															slug: ann.slug,
															content: ann.content,
															imageUrl: ann.imageUrl || "",
															priority: ann.priority,
															status: ann.status,
															expiresAt: ann.expiresAt || ""
														}),
														className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
														children: "Edit"
													}), /* @__PURE__ */ jsx("button", {
														type: "button",
														onClick: () => setConfirmDelete({
															title: "Hapus Pengumuman",
															description: `Hapus pengumuman "${ann.title}"?`,
															onConfirm: async () => {
																await adminDeleteAnnouncement(adminUid, adminEmail, ann);
																setConfirmDelete(null);
																showToast("Pengumuman dihapus.");
																await loadAllAdminData();
															}
														}),
														className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
														children: "Hapus"
													})]
												})
											}
										]
									})
								]
							}),
							activeTab === "categories" && (() => {
								const filteredAdminCategories = mergedCategoriesCatalog.filter((cat) => {
									const q = categorySearch.trim().toLowerCase();
									if (!q) return true;
									return cat.name.toLowerCase().includes(q) || cat.slug.toLowerCase().includes(q) || (cat.subcategories || []).some((s) => s.toLowerCase().includes(q));
								});
								const resetCategoryInput = () => setCategoryInput({
									id: "",
									name: "",
									slug: "",
									iconName: "Briefcase",
									subcategoriesText: "",
									order: mergedCategoriesCatalog.length + 1,
									isActive: true
								});
								return /* @__PURE__ */ jsxs("div", {
									className: "space-y-6",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-4",
											children: [
												/* @__PURE__ */ jsxs("div", {
													className: "flex items-center justify-between flex-wrap gap-2",
													children: [/* @__PURE__ */ jsx("h2", {
														className: "text-base font-bold text-[#082B65] dark:text-white",
														children: categoryInput.id ? `Edit Kategori: ${categoryInput.name}` : "Tambah Kategori & Subkategori Pekerjaan"
													}), categories.length < 40 && /* @__PURE__ */ jsxs("button", {
														type: "button",
														disabled: savingAction,
														onClick: async () => {
															setSavingAction(true);
															try {
																const added = await adminSyncDefaultCategories({
																	adminUid,
																	adminEmail
																});
																showToast(added > 0 ? `${added} kategori standar Indonesia berhasil disinkronkan ke database.` : "Seluruh 40 kategori standar sudah tersimpan di database.");
																await loadAllAdminData();
															} finally {
																setSavingAction(false);
															}
														},
														className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#082B65] text-xs font-semibold text-[#082B65] dark:border-blue-400 dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
														children: [/* @__PURE__ */ jsx(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Sinkronkan 40 Kategori Standar" })]
													})]
												}),
												/* @__PURE__ */ jsxs("div", {
													className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end",
													children: [
														/* @__PURE__ */ jsxs("div", {
															className: "lg:col-span-2",
															children: [/* @__PURE__ */ jsx("label", {
																className: labelCls,
																children: "Nama Kategori Pekerjaan *"
															}), /* @__PURE__ */ jsx("input", {
																type: "text",
																value: categoryInput.name,
																onChange: (e) => setCategoryInput({
																	...categoryInput,
																	name: e.target.value
																}),
																placeholder: "Contoh: IT & Software Development",
																className: inputCls
															})]
														}),
														/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Slug URL SEO (Opsional)"
														}), /* @__PURE__ */ jsx("input", {
															type: "text",
															value: categoryInput.slug,
															onChange: (e) => setCategoryInput({
																...categoryInput,
																slug: e.target.value
															}),
															placeholder: "Otomatis dari nama",
															className: `${inputCls} font-mono`
														})] }),
														/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Urutan"
														}), /* @__PURE__ */ jsx("input", {
															type: "number",
															min: 0,
															value: categoryInput.order,
															onChange: (e) => setCategoryInput({
																...categoryInput,
																order: Number(e.target.value)
															}),
															className: `${inputCls} tabular-nums`
														})] })
													]
												}),
												/* @__PURE__ */ jsxs("div", {
													className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end",
													children: [
														/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Ikon Kategori"
														}), /* @__PURE__ */ jsxs("div", {
															className: "flex items-center gap-2",
															children: [/* @__PURE__ */ jsx("span", {
																className: "w-9 h-9 rounded-lg border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
																children: /* @__PURE__ */ jsx(CategoryIcon, {
																	iconName: categoryInput.iconName,
																	className: "w-4 h-4"
																})
															}), /* @__PURE__ */ jsx("select", {
																value: categoryInput.iconName,
																onChange: (e) => setCategoryInput({
																	...categoryInput,
																	iconName: e.target.value
																}),
																className: inputCls,
																children: CATEGORY_ICON_OPTIONS.map((opt) => /* @__PURE__ */ jsx("option", {
																	value: opt.value,
																	children: opt.label
																}, opt.value))
															})]
														})] }),
														/* @__PURE__ */ jsxs("div", {
															className: "lg:col-span-2",
															children: [/* @__PURE__ */ jsx("label", {
																className: labelCls,
																children: "Subkategori (pisahkan dengan koma)"
															}), /* @__PURE__ */ jsx("input", {
																type: "text",
																value: categoryInput.subcategoriesText,
																onChange: (e) => setCategoryInput({
																	...categoryInput,
																	subcategoriesText: e.target.value
																}),
																placeholder: "Contoh: Frontend Developer, Backend Developer, UI/UX Designer",
																className: inputCls
															})]
														}),
														/* @__PURE__ */ jsxs("div", {
															className: "flex items-center justify-between gap-3",
															children: [/* @__PURE__ */ jsxs("label", {
																className: "inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer",
																children: [/* @__PURE__ */ jsx("input", {
																	type: "checkbox",
																	checked: categoryInput.isActive,
																	onChange: (e) => setCategoryInput({
																		...categoryInput,
																		isActive: e.target.checked
																	}),
																	className: "w-4 h-4 accent-[#082B65]"
																}), /* @__PURE__ */ jsx("span", { children: "Aktif" })]
															}), /* @__PURE__ */ jsxs("div", {
																className: "flex items-center gap-2",
																children: [categoryInput.id && /* @__PURE__ */ jsx("button", {
																	type: "button",
																	onClick: resetCategoryInput,
																	className: "px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300",
																	children: "Batal"
																}), /* @__PURE__ */ jsx("button", {
																	type: "button",
																	disabled: savingAction,
																	onClick: async () => {
																		if (!categoryInput.name.trim()) return;
																		setSavingAction(true);
																		try {
																			const subcategories = categoryInput.subcategoriesText.split(",").map((s) => s.trim()).filter(Boolean);
																			await adminSaveCategory({
																				adminUid,
																				adminEmail,
																				category: {
																					id: categoryInput.id || void 0,
																					name: categoryInput.name,
																					slug: categoryInput.slug || void 0,
																					iconName: categoryInput.iconName,
																					subcategories,
																					isActive: categoryInput.isActive,
																					order: categoryInput.order
																				}
																			});
																			resetCategoryInput();
																			showToast("Kategori & subkategori pekerjaan disimpan.");
																			await loadAllAdminData();
																		} finally {
																			setSavingAction(false);
																		}
																	},
																	className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold whitespace-nowrap",
																	children: categoryInput.id ? "Perbarui" : "Tambah Kategori"
																})]
															})]
														})
													]
												})
											]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "flex items-center justify-between flex-wrap gap-3",
											children: [/* @__PURE__ */ jsxs("div", {
												className: "relative w-full sm:w-80",
												children: [/* @__PURE__ */ jsx(Search, { className: "w-4 h-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }), /* @__PURE__ */ jsx("input", {
													type: "text",
													value: categorySearch,
													onChange: (e) => setCategorySearch(e.target.value),
													placeholder: "Cari kategori atau subkategori...",
													className: `${inputCls} pl-9`
												})]
											}), /* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 tabular-nums",
												children: [
													"Menampilkan ",
													filteredAdminCategories.length,
													" dari",
													" ",
													mergedCategoriesCatalog.length,
													" kategori"
												]
											})]
										}),
										/* @__PURE__ */ jsx(DataTable, {
											keyExtractor: (row) => row.id,
											emptyText: "Tidak ada kategori yang cocok.",
											rows: filteredAdminCategories,
											columns: [
												{
													key: "name",
													header: "Kategori & Slug",
													render: (cat) => /* @__PURE__ */ jsxs("div", {
														className: "flex items-start gap-2.5",
														children: [/* @__PURE__ */ jsx(CategoryIcon, {
															iconName: cat.iconName,
															className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0"
														}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
															className: "font-semibold text-[#182338] dark:text-white",
															children: cat.name
														}), /* @__PURE__ */ jsxs("p", {
															className: "text-xs font-mono text-[#687386] dark:text-slate-400",
															children: [
																"/kategori/",
																cat.slug,
																" · #",
																cat.order
															]
														})] })]
													})
												},
												{
													key: "subcategories",
													header: "Subkategori",
													render: (cat) => /* @__PURE__ */ jsx("p", {
														className: "text-xs text-[#687386] dark:text-slate-300 max-w-xs line-clamp-2",
														children: (cat.subcategories || []).length > 0 ? (cat.subcategories || []).join(", ") : "Belum ada subkategori"
													})
												},
												{
													key: "jobCount",
													header: "Lowongan Aktif",
													render: (cat) => {
														const count = jobs.filter((j) => j.status === "approved" && normalizeCategoryKey(j.category) === normalizeCategoryKey(cat.name)).length;
														return /* @__PURE__ */ jsxs("span", {
															className: "text-xs font-semibold tabular-nums text-[#082B65] dark:text-blue-300",
															children: [count, " lowongan"]
														});
													}
												},
												{
													key: "status",
													header: "Status",
													render: (cat) => /* @__PURE__ */ jsx(StatusBadge, { status: cat.isActive ? "active" : "closed" })
												},
												{
													key: "actions",
													header: "Kelola",
													align: "right",
													render: (cat) => {
														const isPersistedInDb = categories.some((c) => c.id === cat.id);
														return /* @__PURE__ */ jsxs("div", {
															className: "inline-flex items-center gap-2",
															children: [/* @__PURE__ */ jsxs("button", {
																type: "button",
																onClick: () => setCategoryInput({
																	id: cat.id,
																	name: cat.name,
																	slug: cat.slug,
																	iconName: cat.iconName || "Briefcase",
																	subcategoriesText: (cat.subcategories || []).join(", "),
																	order: cat.order,
																	isActive: cat.isActive
																}),
																className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300",
																children: [/* @__PURE__ */ jsx(Edit3, { className: "w-3.5 h-3.5" }), "Edit"]
															}), isPersistedInDb && /* @__PURE__ */ jsxs("button", {
																type: "button",
																onClick: () => setConfirmDelete({
																	title: "Hapus Kategori",
																	description: `Hapus kategori "${cat.name}" dari database?`,
																	onConfirm: async () => {
																		await adminDeleteCategory(adminUid, adminEmail, cat);
																		setConfirmDelete(null);
																		showToast("Kategori dihapus.");
																		await loadAllAdminData();
																	}
																}),
																className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
																children: [/* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" }), "Hapus"]
															})]
														});
													}
												}
											]
										})
									]
								});
							})(),
							activeTab === "notifications" && /* @__PURE__ */ jsxs("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl",
								children: [
									/* @__PURE__ */ jsx("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white",
										children: "Kirim Notifikasi ke Pengguna"
									}),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										className: labelCls,
										children: "Pilih Akun Penerima *"
									}), /* @__PURE__ */ jsxs("select", {
										value: notifForm.recipientUid,
										onChange: (e) => setNotifForm({
											...notifForm,
											recipientUid: e.target.value
										}),
										className: inputCls,
										children: [/* @__PURE__ */ jsx("option", {
											value: "",
											children: "-- Pilih Pengguna --"
										}), users.map((u) => /* @__PURE__ */ jsxs("option", {
											value: u.uid,
											children: [
												u.displayName,
												" (",
												u.email,
												") — ",
												u.role
											]
										}, u.uid))]
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										className: labelCls,
										children: "Judul Notifikasi *"
									}), /* @__PURE__ */ jsx("input", {
										type: "text",
										value: notifForm.title,
										onChange: (e) => setNotifForm({
											...notifForm,
											title: e.target.value
										}),
										className: inputCls
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										className: labelCls,
										children: "Isi Pesan *"
									}), /* @__PURE__ */ jsx("textarea", {
										rows: 3,
										value: notifForm.message,
										onChange: (e) => setNotifForm({
											...notifForm,
											message: e.target.value
										}),
										className: inputCls
									})] }),
									/* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: async () => {
											if (!notifForm.recipientUid || !notifForm.title || !notifForm.message) return;
											await adminBroadcastNotification({
												adminUid,
												adminEmail,
												recipientUid: notifForm.recipientUid,
												title: notifForm.title,
												message: notifForm.message,
												type: notifForm.type,
												link: notifForm.link
											});
											setNotifForm({
												recipientUid: "",
												title: "",
												message: "",
												type: "info",
												link: ""
											});
											showToast("Notifikasi berhasil dikirim.");
											await loadAllAdminData();
										},
										className: "px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold",
										children: "Kirim Notifikasi"
									})
								]
							}),
							activeTab === "logs" && /* @__PURE__ */ jsx(DataTable, {
								keyExtractor: (row) => row.id,
								emptyText: "Belum ada catatan aktivitas administrator.",
								rows: logs,
								columns: [
									{
										key: "action",
										header: "Aksi",
										render: (l) => /* @__PURE__ */ jsx("span", {
											className: "font-mono text-xs font-bold text-[#082B65] dark:text-blue-400",
											children: l.action
										})
									},
									{
										key: "details",
										header: "Rincian",
										render: (l) => /* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#182338] dark:text-slate-200",
											children: l.details
										})
									},
									{
										key: "date",
										header: "Waktu",
										align: "right",
										render: (l) => /* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: formatIndonesianDate(l.createdAt)
										})
									}
								]
							}),
							activeTab === "settings" && /* @__PURE__ */ jsxs("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl",
								children: [
									/* @__PURE__ */ jsx("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white",
										children: "Pengaturan Situs Global"
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
										children: [
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
												className: labelCls,
												children: "Nama Situs"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: settings.siteName,
												onChange: (e) => setSettings({
													...settings,
													siteName: e.target.value
												}),
												className: inputCls
											})] }),
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
												className: labelCls,
												children: "Slogan"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: settings.slogan,
												onChange: (e) => setSettings({
													...settings,
													slogan: e.target.value
												}),
												className: inputCls
											})] }),
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
												className: labelCls,
												children: "Email Resmi"
											}), /* @__PURE__ */ jsx("input", {
												type: "email",
												value: settings.contactEmail,
												onChange: (e) => setSettings({
													...settings,
													contactEmail: e.target.value
												}),
												className: inputCls
											})] }),
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
												className: labelCls,
												children: "WhatsApp Resmi"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: settings.contactWhatsapp,
												onChange: (e) => setSettings({
													...settings,
													contactWhatsapp: e.target.value
												}),
												className: `${inputCls} tabular-nums`
											})] }),
											/* @__PURE__ */ jsxs("div", {
												className: "sm:col-span-2",
												children: [/* @__PURE__ */ jsx("label", {
													className: labelCls,
													children: "Kode Verifikasi Google Search Console (Opsional)"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													value: settings.googleSearchConsoleVerification || "",
													onChange: (e) => setSettings({
														...settings,
														googleSearchConsoleVerification: e.target.value
													}),
													className: inputCls
												})]
											})
										]
									}),
									/* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: async () => {
											await adminSaveSiteSettings({
												adminUid,
												adminEmail,
												settings
											});
											showToast("Pengaturan website berhasil disimpan.");
											await loadAllAdminData();
										},
										className: "px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold",
										children: "Simpan Pengaturan"
									})
								]
							}),
							(activeTab === "carishop_products" || activeTab === "carishop_add" || activeTab === "carishop_categories") && /* @__PURE__ */ jsx(CariShopAdminPanel, {
								view: activeTab === "carishop_add" ? "form" : activeTab === "carishop_categories" ? "categories" : "products",
								onChangeView: (nextView) => {
									if (nextView === "form") setActiveTab("carishop_add");
									else if (nextView === "categories") setActiveTab("carishop_categories");
									else setActiveTab("carishop_products");
								},
								adminUid,
								adminEmail,
								onToast: showToast
							}),
							activeTab === "priority" && /* @__PURE__ */ jsx(PriorityAdminPanel, { onToast: showToast }),
							activeTab === "cariai" && /* @__PURE__ */ jsx(CariAiAdminPanel, {
								adminUid,
								adminEmail,
								onToast: showToast
							})
						] })
					]
				})]
			})
		}),
		reasonModal && /* @__PURE__ */ jsx("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/70",
			role: "dialog",
			"aria-modal": "true",
			children: /* @__PURE__ */ jsxs("div", {
				className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl max-w-md w-full p-6 space-y-4",
				children: [
					/* @__PURE__ */ jsx("h3", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: "Masukkan Alasan / Catatan"
					}),
					/* @__PURE__ */ jsx("textarea", {
						rows: 3,
						value: reasonModal.reason,
						onChange: (e) => setReasonModal({
							...reasonModal,
							reason: e.target.value
						}),
						placeholder: "Tuliskan alasan yang jelas untuk penerbit lowongan...",
						className: inputCls
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setReasonModal(null),
							className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
							children: "Batal"
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: handleSubmitReasonModal,
							className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
							children: "Simpan Keputusan"
						})]
					})
				]
			})
		}),
		reportModal && /* @__PURE__ */ jsx("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/70",
			role: "dialog",
			"aria-modal": "true",
			children: /* @__PURE__ */ jsxs("div", {
				className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl max-w-md w-full p-6 space-y-4",
				children: [
					/* @__PURE__ */ jsxs("h3", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: [
							"Tindak Lanjut Laporan (",
							reportModal.report.companyId,
							")"
						]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						className: labelCls,
						children: "Status Laporan"
					}), /* @__PURE__ */ jsxs("select", {
						value: reportModal.status,
						onChange: (e) => setReportModal({
							...reportModal,
							status: e.target.value
						}),
						className: inputCls,
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "baru",
								children: "Baru"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "sedang_diperiksa",
								children: "Sedang Diperiksa"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "ditindaklanjuti",
								children: "Ditindaklanjuti"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "selesai",
								children: "Selesai"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "ditolak",
								children: "Ditolak"
							})
						]
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						className: labelCls,
						children: "Catatan Admin"
					}), /* @__PURE__ */ jsx("textarea", {
						rows: 3,
						value: reportModal.adminNote,
						onChange: (e) => setReportModal({
							...reportModal,
							adminNote: e.target.value
						}),
						className: inputCls
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setReportModal(null),
							className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
							children: "Batal"
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: async () => {
								await adminUpdateReportStatus({
									adminUid,
									adminEmail,
									report: reportModal.report,
									status: reportModal.status,
									adminNote: reportModal.adminNote
								});
								setReportModal(null);
								showToast("Status laporan berhasil diperbarui.");
								await loadAllAdminData();
							},
							className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
							children: "Simpan Status"
						})]
					})
				]
			})
		}),
		/* @__PURE__ */ jsx(ConfirmationDialog, {
			open: Boolean(confirmDelete),
			title: confirmDelete?.title || "",
			description: confirmDelete?.description || "",
			confirmLabel: "Ya, Hapus",
			destructive: true,
			onCancel: () => setConfirmDelete(null),
			onConfirm: () => {
				confirmDelete?.onConfirm();
			}
		})
	] });
}
// src/App.tsx
function ScrollToTop() {
	const { pathname } = useLocation();
	useEffect(() => {
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: "auto"
		});
		document.documentElement.scrollTop = 0;
		document.body.scrollTop = 0;
	}, [pathname]);
	return null;
}
function AppShell({ initialSsrData } = {}) {
	return /* @__PURE__ */ jsx(ErrorBoundary, { children: /* @__PURE__ */ jsx(ThemeProvider, { children: /* @__PURE__ */ jsx(AuthProvider, { children: /* @__PURE__ */ jsx(SsrDataProvider, {
		initialData: initialSsrData,
		children: /* @__PURE__ */ jsx(PriorityProvider, { children: /* @__PURE__ */ jsxs(AdProvider, { children: [/* @__PURE__ */ jsx(ScrollToTop, {}), /* @__PURE__ */ jsxs("div", {
			className: "min-h-screen flex flex-col bg-white dark:bg-[#0B1220] text-[#182338] dark:text-[#F1F5F9] transition-colors",
			children: [
				/* @__PURE__ */ jsx(TopScrollDisplayAd, {}),
				/* @__PURE__ */ jsx(Header, {}),
				/* @__PURE__ */ jsx(HeaderAdIdentityBar, {}),
				/* @__PURE__ */ jsx("div", {
					className: "flex-1",
					children: /* @__PURE__ */ jsxs(Routes, { children: [
						/* @__PURE__ */ jsx(Route, {
							path: "/",
							element: /* @__PURE__ */ jsx(HomePage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/beranda",
							element: /* @__PURE__ */ jsx(HomePage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/lowongan",
							element: /* @__PURE__ */ jsx(JobsPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/lowongan/lokasi/:slug",
							element: /* @__PURE__ */ jsx(JobsPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/lowongan/:slug",
							element: /* @__PURE__ */ jsx(JobDetailPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/kategori",
							element: /* @__PURE__ */ jsx(CategoriesPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/kategori/:slug",
							element: /* @__PURE__ */ jsx(CategoryDetailPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/perusahaan",
							element: /* @__PURE__ */ jsx(CompaniesPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/perusahaan/:slug",
							element: /* @__PURE__ */ jsx(CompanyDetailPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/carikabar",
							element: /* @__PURE__ */ jsx(CariKabarPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/carikabar/:slug",
							element: /* @__PURE__ */ jsx(CariKabarDetailPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/cariai",
							element: /* @__PURE__ */ jsx(CariAiPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/carishop",
							element: /* @__PURE__ */ jsx(CariShopPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/carishop/:slug",
							element: /* @__PURE__ */ jsx(CariShopDetailPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/artikel",
							element: /* @__PURE__ */ jsx(ArticlesPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/artikel/:slug",
							element: /* @__PURE__ */ jsx(ArticleDetailPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/pengumuman",
							element: /* @__PURE__ */ jsx(AnnouncementsPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/pengumuman/:slug",
							element: /* @__PURE__ */ jsx(AnnouncementDetailPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/laporan",
							element: /* @__PURE__ */ jsx(ReportPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/tentang-kami",
							element: /* @__PURE__ */ jsx(AboutPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/founder",
							element: /* @__PURE__ */ jsx(FounderPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/kontak",
							element: /* @__PURE__ */ jsx(ContactPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/privacy-policy",
							element: /* @__PURE__ */ jsx(PrivacyPolicyPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/terms-and-conditions",
							element: /* @__PURE__ */ jsx(TermsPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/disclaimer",
							element: /* @__PURE__ */ jsx(DisclaimerPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/kebijakan-pelaporan",
							element: /* @__PURE__ */ jsx(ReportingPolicyPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/login",
							element: /* @__PURE__ */ jsx(LoginPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/daftar",
							element: /* @__PURE__ */ jsx(RegisterPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/onboarding/pencari-kerja",
							element: /* @__PURE__ */ jsx(JobSeekerOnboardingPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/onboarding/penerbit",
							element: /* @__PURE__ */ jsx(EmployerOnboardingPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/dashboard/pencari-kerja",
							element: /* @__PURE__ */ jsx(JobSeekerDashboard, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/dashboard/penerbit",
							element: /* @__PURE__ */ jsx(EmployerDashboard, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/admin",
							element: /* @__PURE__ */ jsx(AdminPortalPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "/404",
							element: /* @__PURE__ */ jsx(NotFoundPage, {})
						}),
						/* @__PURE__ */ jsx(Route, {
							path: "*",
							element: /* @__PURE__ */ jsx(NotFoundPage, {})
						})
					] })
				}),
				/* @__PURE__ */ jsx(FloatingCariShopButton, {}),
				/* @__PURE__ */ jsx(PriorityOfferModal, {}),
				/* @__PURE__ */ jsx(Footer, {})
			]
		})] }) })
	}) }) }) });
}
// src/entry-server.tsx
function render(url, ssrData) {
	return renderToString(/* @__PURE__ */ jsx(StaticRouter, {
		location: url,
		children: /* @__PURE__ */ jsx(AppShell, { initialSsrData: ssrData })
	}));
}
export { render };
