import { renderToString } from "react-dom/server";
import { Link, Route, Routes, StaticRouter, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { getApp, getApps, initializeApp } from "firebase/app";
import { Timestamp, collection, deleteDoc, doc, getDoc, getDocFromServer, getDocs, getFirestore, limit, orderBy, query, runTransaction, serverTimestamp, setDoc, startAfter, updateDoc, where } from "firebase/firestore";
import { ReCaptchaV3Provider, initializeAppCheck } from "firebase/app-check";
import { Fragment, jsxDEV } from "react/jsx-dev-runtime";
import { Activity, AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, Ban, BarChart3, Bell, Bold, Bookmark, Briefcase, Building2, Calculator, Calendar, CalendarCheck, Car, Check, CheckCircle2, ChevronLeft, ChevronRight, ClipboardList, Clock, Code2, Copy, Edit3, ExternalLink, Eye, Factory, FileEdit, FilePlus2, FileText, Filter, Fingerprint, Fish, Flag, FlaskConical, FolderTree, Globe, GraduationCap, HardHat, Heading2, Heading3, Headphones, History, Home, Hotel, Italic, KeyRound, Landmark, Laptop, LayoutDashboard, Link as Link$1, List, ListOrdered, Lock, LogOut, Mail, MapPin, Megaphone, Menu, MessageCircle, Moon, Newspaper, Package, PenTool, Plus, Quote, Radio, RefreshCw, RotateCcw, Save, Scale, Scissors, Search, Send, Settings, Share2, Shield, ShieldAlert, ShieldCheck, ShoppingBag, Sparkles, Sprout, Stethoscope, Sun, Tag, Trash2, TrendingUp, Truck, Tv, Upload, User, UserCheck, UserCog, Users, Utensils, Video, Wrench, X, XCircle, Zap, ZoomIn, ZoomOut } from "lucide-react";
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
	adminEmail: "carikerjaan.web.id@gmail.com",
	logoHorizontal: "/assets/aistudio/file_00000000f5148211b6616dd5919ff6bb_f745941b.png",
	faviconPath: "/assets/aistudio/file_000000001c9c82119d28e210a74d1711_3f924a7a.png"
};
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
	return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
function isJobExpired(deadline, referenceDate = /* @__PURE__ */ new Date()) {
	if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) return false;
	return deadline < getTodayIsoDate(referenceDate);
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
		whatsappNumber: String(data.whatsappNumber || ""),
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
			whatsappNumber: input.whatsappNumber.trim().slice(0, 20),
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
				phone: first.whatsappNumber,
				whatsapp: first.whatsappNumber,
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
					placementPages: Array.isArray(data.placementPages) ? data.placementPages.map(String) : ["all"],
					deliveryMode: data.deliveryMode || "inline_top",
					priority: Number(data.priority || 1),
					isActive: data.isActive !== false,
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
			whatsappNumber: j.whatsappNumber.trim().slice(0, 20),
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
				placementPages: Array.isArray(data.placementPages) ? data.placementPages.map(String) : ["all"],
				deliveryMode: data.deliveryMode || "inline_top",
				priority: Number(data.priority || 1),
				isActive: Boolean(data.isActive),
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
			placementPages: ad.placementPages.length > 0 ? ad.placementPages.slice(0, 20) : ["all"],
			deliveryMode: ad.deliveryMode,
			priority: Math.max(0, Math.min(1e3, Number(ad.priority || 1))),
			isActive: Boolean(ad.isActive),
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
// src/hooks/useAuth.tsx
var _jsxFileName$44 = "/app/applet/src/hooks/useAuth.tsx";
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
			const isOfficialAdminEmail = Boolean(user.emailVerified) && (user.email || "").toLowerCase() === SITE_CONFIG.adminEmail.toLowerCase();
			const hasAdminClaim = Boolean(tokenResult.claims.admin === true);
			if (isOfficialAdminEmail) {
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
				if (!(user.emailVerified && (user.email || "").toLowerCase() === SITE_CONFIG.adminEmail.toLowerCase())) {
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
					isAdmin: user.emailVerified && (user.email || "").toLowerCase() === SITE_CONFIG.adminEmail.toLowerCase(),
					needsOnboarding: !existingAccount.profileCompleted,
					role: existingAccount.role
				};
			}
			if (user.emailVerified && (user.email || "").toLowerCase() === SITE_CONFIG.adminEmail.toLowerCase() && !options?.selectedRole) {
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
	return /* @__PURE__ */ jsxDEV(AuthContext.Provider, {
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
	}, void 0, false, {
		fileName: _jsxFileName$44,
		lineNumber: 284,
		columnNumber: 5
	}, this);
}
function useAuth() {
	const ctx = useContext(AuthContext);
	if (!ctx) throw new Error("useAuth harus digunakan di dalam AuthProvider.");
	return ctx;
}
// src/hooks/useTheme.tsx
var _jsxFileName$43 = "/app/applet/src/hooks/useTheme.tsx";
var ThemeContext = createContext(null);
var STORAGE_KEY = "ckwi_theme";
function ThemeProvider({ children }) {
	const [theme, setThemeState] = useState(() => {
		if (typeof window === "undefined") return "light";
		try {
			const saved = window.localStorage.getItem(STORAGE_KEY);
			if (saved === "dark" || saved === "light") return saved;
		} catch {}
		return "light";
	});
	useEffect(() => {
		const root = document.documentElement;
		if (theme === "dark") root.classList.add("dark");
		else root.classList.remove("dark");
		try {
			window.localStorage.setItem(STORAGE_KEY, theme);
		} catch {}
	}, [theme]);
	const setTheme = useCallback((mode) => {
		setThemeState(mode);
	}, []);
	const toggleTheme = useCallback(() => {
		setThemeState((prev) => prev === "dark" ? "light" : "dark");
	}, []);
	return /* @__PURE__ */ jsxDEV(ThemeContext.Provider, {
		value: {
			theme,
			isDark: theme === "dark",
			setTheme,
			toggleTheme
		},
		children
	}, void 0, false, {
		fileName: _jsxFileName$43,
		lineNumber: 50,
		columnNumber: 5
	}, this);
}
function useTheme() {
	const ctx = useContext(ThemeContext);
	if (!ctx) throw new Error("useTheme harus digunakan di dalam ThemeProvider.");
	return ctx;
}
// src/components/common/AdManager.tsx
var _jsxFileName$42 = "/app/applet/src/components/common/AdManager.tsx";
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
function AdContentRenderer({ ad }) {
	const hasTarget = isSafeHttpUrl(ad.targetUrl);
	const youtubeEmbed = ad.videoUrl ? getYoutubeEmbedUrl(ad.videoUrl) : null;
	if (ad.adType === "poster" && ad.imageUrl) {
		const imgEl = /* @__PURE__ */ jsxDEV("img", {
			src: ad.imageUrl,
			alt: ad.headline || ad.title,
			className: "w-full h-auto max-h-[440px] object-contain mx-auto rounded-lg",
			referrerPolicy: "no-referrer"
		}, void 0, false, {
			fileName: _jsxFileName$42,
			lineNumber: 45,
			columnNumber: 7
		}, this);
		return /* @__PURE__ */ jsxDEV("div", {
			className: "space-y-2.5",
			children: hasTarget ? /* @__PURE__ */ jsxDEV("a", {
				href: ad.targetUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "block group",
				children: [imgEl, ad.ctaLabel && /* @__PURE__ */ jsxDEV("div", {
					className: "mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-300 group-hover:text-[#FF8A00]",
					children: [/* @__PURE__ */ jsxDEV("span", { children: ad.ctaLabel }, void 0, false, {
						fileName: _jsxFileName$42,
						lineNumber: 64,
						columnNumber: 17
					}, this), /* @__PURE__ */ jsxDEV(ExternalLink, { className: "w-3.5 h-3.5" }, void 0, false, {
						fileName: _jsxFileName$42,
						lineNumber: 65,
						columnNumber: 17
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$42,
					lineNumber: 63,
					columnNumber: 15
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$42,
				lineNumber: 55,
				columnNumber: 11
			}, this) : imgEl
		}, void 0, false, {
			fileName: _jsxFileName$42,
			lineNumber: 53,
			columnNumber: 7
		}, this);
	}
	if (ad.adType === "video" && ad.videoUrl) return /* @__PURE__ */ jsxDEV("div", {
		className: "space-y-3",
		children: [youtubeEmbed ? /* @__PURE__ */ jsxDEV("div", {
			className: "aspect-video w-full rounded-xl overflow-hidden bg-black",
			children: /* @__PURE__ */ jsxDEV("iframe", {
				src: youtubeEmbed,
				title: ad.headline || ad.title,
				className: "w-full h-full border-0",
				allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
				allowFullScreen: true
			}, void 0, false, {
				fileName: _jsxFileName$42,
				lineNumber: 81,
				columnNumber: 13
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$42,
			lineNumber: 80,
			columnNumber: 11
		}, this) : /* @__PURE__ */ jsxDEV("video", {
			src: ad.videoUrl,
			controls: true,
			playsInline: true,
			preload: "metadata",
			className: "w-full max-h-[380px] rounded-xl bg-black"
		}, void 0, false, {
			fileName: _jsxFileName$42,
			lineNumber: 90,
			columnNumber: 11
		}, this), (ad.headline || ad.bodyText || hasTarget) && /* @__PURE__ */ jsxDEV("div", {
			className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1",
			children: [/* @__PURE__ */ jsxDEV("div", { children: [ad.headline && /* @__PURE__ */ jsxDEV("h4", {
				className: "text-sm font-bold text-[#182338] dark:text-white",
				children: ad.headline
			}, void 0, false, {
				fileName: _jsxFileName$42,
				lineNumber: 102,
				columnNumber: 17
			}, this), ad.bodyText && /* @__PURE__ */ jsxDEV("p", {
				className: "text-xs text-[#687386] dark:text-slate-300 mt-0.5",
				children: ad.bodyText
			}, void 0, false, {
				fileName: _jsxFileName$42,
				lineNumber: 105,
				columnNumber: 17
			}, this)] }, void 0, true, {
				fileName: _jsxFileName$42,
				lineNumber: 100,
				columnNumber: 13
			}, this), hasTarget && /* @__PURE__ */ jsxDEV("a", {
				href: ad.targetUrl,
				target: "_blank",
				rel: "noopener noreferrer",
				className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00] whitespace-nowrap shrink-0",
				children: [/* @__PURE__ */ jsxDEV("span", { children: ad.ctaLabel || "Kunjungi Tautan" }, void 0, false, {
					fileName: _jsxFileName$42,
					lineNumber: 115,
					columnNumber: 17
				}, this), /* @__PURE__ */ jsxDEV(ExternalLink, { className: "w-3.5 h-3.5" }, void 0, false, {
					fileName: _jsxFileName$42,
					lineNumber: 116,
					columnNumber: 17
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$42,
				lineNumber: 109,
				columnNumber: 15
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$42,
			lineNumber: 99,
			columnNumber: 11
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$42,
		lineNumber: 78,
		columnNumber: 7
	}, this);
	return /* @__PURE__ */ jsxDEV("div", {
		className: "flex flex-col sm:flex-row sm:items-center justify-between gap-4",
		children: [/* @__PURE__ */ jsxDEV("div", {
			className: "space-y-1",
			children: [
				/* @__PURE__ */ jsxDEV("div", {
					className: "inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#FF8A00]",
					children: [/* @__PURE__ */ jsxDEV(Megaphone, { className: "w-3.5 h-3.5" }, void 0, false, {
						fileName: _jsxFileName$42,
						lineNumber: 129,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("span", { children: "Promosi / Sponsor" }, void 0, false, {
						fileName: _jsxFileName$42,
						lineNumber: 130,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$42,
					lineNumber: 128,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("h4", {
					className: "text-base font-bold text-[#082B65] dark:text-white",
					children: ad.headline || ad.title
				}, void 0, false, {
					fileName: _jsxFileName$42,
					lineNumber: 132,
					columnNumber: 9
				}, this),
				ad.bodyText && /* @__PURE__ */ jsxDEV("p", {
					className: "text-sm text-[#687386] dark:text-slate-300 leading-relaxed",
					children: ad.bodyText
				}, void 0, false, {
					fileName: _jsxFileName$42,
					lineNumber: 136,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$42,
			lineNumber: 127,
			columnNumber: 7
		}, this), hasTarget && /* @__PURE__ */ jsxDEV("a", {
			href: ad.targetUrl,
			target: "_blank",
			rel: "noopener noreferrer",
			className: "inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0",
			children: [/* @__PURE__ */ jsxDEV("span", { children: ad.ctaLabel || "Selengkapnya" }, void 0, false, {
				fileName: _jsxFileName$42,
				lineNumber: 146,
				columnNumber: 11
			}, this), /* @__PURE__ */ jsxDEV(ExternalLink, { className: "w-3.5 h-3.5" }, void 0, false, {
				fileName: _jsxFileName$42,
				lineNumber: 147,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$42,
			lineNumber: 140,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$42,
		lineNumber: 126,
		columnNumber: 5
	}, this);
}
var AdContext = createContext(null);
function useAds() {
	return useContext(AdContext);
}
function AdProvider({ children }) {
	const [ads, setAds] = useState([]);
	const [popupAd, setPopupAd] = useState(null);
	const [pendingPath, setPendingPath] = useState(null);
	const [lastShownMap, setLastShownMap] = useState({});
	const location = useLocation();
	const navigate = useNavigate();
	const refreshAds = useCallback(async () => {
		try {
			const list = await getActiveAds();
			setAds(list);
		} catch {
			setAds([]);
		}
	}, []);
	useEffect(() => {
		refreshAds();
	}, [refreshAds]);
	useEffect(() => {
		const popupAds = ads.filter((a) => a.isActive && a.deliveryMode === "popup_before_nav");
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
	return /* @__PURE__ */ jsxDEV(AdContext.Provider, {
		value: {
			ads,
			refreshAds
		},
		children: [children, popupAd && /* @__PURE__ */ jsxDEV("div", {
			className: "fixed inset-0 z-50 bg-[#0B1220]/75 backdrop-blur-xs flex items-center justify-center p-4",
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Informasi Sponsor",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "w-full max-w-xl rounded-2xl border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 p-5 sm:p-6 space-y-4 shadow-2xl",
				children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center justify-between gap-2 pb-2 border-b border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsxDEV("span", {
							className: "text-[11px] font-semibold uppercase tracking-wider text-[#687386] dark:text-slate-400",
							children: "Iklan Sponsor · CariKerjaan.web.id"
						}, void 0, false, {
							fileName: _jsxFileName$42,
							lineNumber: 283,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: completeNavigation,
							className: "w-8 h-8 rounded-lg border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#687386] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
							"aria-label": "Tutup iklan dan lanjutkan",
							children: /* @__PURE__ */ jsxDEV(X, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$42,
								lineNumber: 292,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$42,
							lineNumber: 286,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$42,
						lineNumber: 282,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV(AdContentRenderer, { ad: popupAd }, void 0, false, {
						fileName: _jsxFileName$42,
						lineNumber: 296,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-end gap-3",
						children: /* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: completeNavigation,
							className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors",
							children: [/* @__PURE__ */ jsxDEV("span", { children: "Lanjutkan ke Halaman" }, void 0, false, {
								fileName: _jsxFileName$42,
								lineNumber: 304,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$42,
								lineNumber: 305,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$42,
							lineNumber: 299,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$42,
						lineNumber: 298,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$42,
				lineNumber: 281,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$42,
			lineNumber: 275,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$42,
		lineNumber: 271,
		columnNumber: 5
	}, this);
}
function InlineAdSlot({ placement, pageKey }) {
	const ctx = useContext(AdContext);
	const location = useLocation();
	const activeKey = pageKey || resolvePageKey(location.pathname);
	const matchingAds = useMemo(() => {
		if (!ctx) return [];
		return ctx.ads.filter((ad) => ad.isActive && ad.deliveryMode === placement && (ad.placementPages.includes("all") || ad.placementPages.includes(activeKey)));
	}, [
		ctx,
		placement,
		activeKey
	]);
	if (matchingAds.length === 0) return null;
	return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 space-y-4",
		children: matchingAds.map((ad) => /* @__PURE__ */ jsxDEV("aside", {
			"aria-label": ad.title,
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs",
			children: [/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-center justify-between mb-2",
				children: /* @__PURE__ */ jsxDEV("span", {
					className: "text-[10px] font-semibold uppercase tracking-wider text-[#687386] dark:text-slate-400",
					children: "Sponsored"
				}, void 0, false, {
					fileName: _jsxFileName$42,
					lineNumber: 347,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$42,
				lineNumber: 346,
				columnNumber: 11
			}, this), /* @__PURE__ */ jsxDEV(AdContentRenderer, { ad }, void 0, false, {
				fileName: _jsxFileName$42,
				lineNumber: 351,
				columnNumber: 11
			}, this)]
		}, ad.id, true, {
			fileName: _jsxFileName$42,
			lineNumber: 341,
			columnNumber: 9
		}, this))
	}, void 0, false, {
		fileName: _jsxFileName$42,
		lineNumber: 339,
		columnNumber: 5
	}, this);
}
// src/components/common/ErrorBoundary.tsx
var _jsxFileName$41 = "/app/applet/src/components/common/ErrorBoundary.tsx";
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
			return /* @__PURE__ */ jsxDEV("div", {
				className: "min-h-screen bg-white dark:bg-slate-950 flex items-center justify-center p-6",
				children: /* @__PURE__ */ jsxDEV("div", {
					className: "max-w-lg w-full border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-8 bg-white dark:bg-slate-900",
					children: [
						/* @__PURE__ */ jsxDEV("div", {
							className: "w-12 h-12 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-sky-300 mb-5",
							children: /* @__PURE__ */ jsxDEV(AlertTriangle, { className: "w-6 h-6" }, void 0, false, {
								fileName: _jsxFileName$41,
								lineNumber: 49,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$41,
							lineNumber: 48,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("h1", {
							className: "text-xl font-bold text-[#182338] dark:text-slate-100 mb-2",
							children: "Terjadi Gangguan Sistem"
						}, void 0, false, {
							fileName: _jsxFileName$41,
							lineNumber: 51,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed mb-6",
							children: friendlyMessage
						}, void 0, false, {
							fileName: _jsxFileName$41,
							lineNumber: 54,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: () => window.location.reload(),
							className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ jsxDEV(RotateCcw, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$41,
								lineNumber: 62,
								columnNumber: 15
							}, this), "Muat Ulang Halaman"]
						}, void 0, true, {
							fileName: _jsxFileName$41,
							lineNumber: 57,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$41,
					lineNumber: 47,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$41,
				lineNumber: 46,
				columnNumber: 9
			}, this);
		}
		return this.props.children;
	}
};
// src/components/common/Footer.tsx
var _jsxFileName$40 = "/app/applet/src/components/common/Footer.tsx";
function Footer() {
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	return /* @__PURE__ */ jsxDEV("footer", {
		className: "bg-[#F3F6FA] dark:bg-slate-950 border-t border-[#E5EAF1] dark:border-slate-800 text-[#182338] dark:text-slate-200 transition-colors",
		children: /* @__PURE__ */ jsxDEV("div", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16",
			children: [/* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10",
				children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "space-y-4",
						children: [
							/* @__PURE__ */ jsxDEV(Link, {
								to: "/beranda",
								className: "inline-block",
								children: /* @__PURE__ */ jsxDEV("img", {
									src: SITE_CONFIG.logoHorizontal,
									alt: "CariKerjaan.web.id",
									className: "h-9 w-auto object-contain",
									referrerPolicy: "no-referrer"
								}, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 15,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 14,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
								children: "Platform pencarian dan penerbitan lowongan pekerjaan profesional yang menghubungkan talenta dengan perusahaan di seluruh Indonesia."
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 22,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("div", {
								className: "space-y-2 text-xs text-[#687386] dark:text-slate-400",
								children: [/* @__PURE__ */ jsxDEV("p", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ jsxDEV(MapPin, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }, void 0, false, {
										fileName: _jsxFileName$40,
										lineNumber: 27,
										columnNumber: 17
									}, this), /* @__PURE__ */ jsxDEV("span", { children: SITE_CONFIG.location }, void 0, false, {
										fileName: _jsxFileName$40,
										lineNumber: 28,
										columnNumber: 17
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$40,
									lineNumber: 26,
									columnNumber: 15
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ jsxDEV(Mail, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }, void 0, false, {
										fileName: _jsxFileName$40,
										lineNumber: 31,
										columnNumber: 17
									}, this), /* @__PURE__ */ jsxDEV("a", {
										href: `mailto:${SITE_CONFIG.email}`,
										className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
										children: SITE_CONFIG.email
									}, void 0, false, {
										fileName: _jsxFileName$40,
										lineNumber: 32,
										columnNumber: 17
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$40,
									lineNumber: 30,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$40,
								lineNumber: 25,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$40,
						lineNumber: 13,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h3", {
						className: "text-sm font-bold text-[#082B65] dark:text-white mb-4",
						children: "Jelajahi"
					}, void 0, false, {
						fileName: _jsxFileName$40,
						lineNumber: 43,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("ul", {
						className: "space-y-2.5 text-sm text-[#687386] dark:text-slate-400",
						children: [
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/beranda",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Beranda"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 46,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 45,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/lowongan",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Cari Lowongan"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 51,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 50,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/kategori",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Kategori Pekerjaan"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 56,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 55,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/perusahaan",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Daftar Perusahaan"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 61,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 60,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/carikabar",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Berita CariKabar"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 66,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 65,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/artikel",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Artikel Karir"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 71,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 70,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/pengumuman",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Pengumuman Resmi"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 76,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 75,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$40,
						lineNumber: 44,
						columnNumber: 13
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$40,
						lineNumber: 42,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h3", {
						className: "text-sm font-bold text-[#082B65] dark:text-white mb-4",
						children: "Layanan & Informasi"
					}, void 0, false, {
						fileName: _jsxFileName$40,
						lineNumber: 84,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("ul", {
						className: "space-y-2.5 text-sm text-[#687386] dark:text-slate-400",
						children: [
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/daftar",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Daftar Pencari Kerja"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 87,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 86,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/daftar",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Pasang Lowongan Perusahaan"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 92,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 91,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/laporan",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Laporkan Penipuan Lowongan"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 97,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 96,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/tentang-kami",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Tentang Kami"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 102,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 101,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/founder",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Profil Founder"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 107,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 106,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
								to: "/kontak",
								className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
								children: "Hubungi Kami"
							}, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 112,
								columnNumber: 17
							}, this) }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 111,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$40,
						lineNumber: 85,
						columnNumber: 13
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$40,
						lineNumber: 83,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [
						/* @__PURE__ */ jsxDEV("h3", {
							className: "text-sm font-bold text-[#082B65] dark:text-white mb-4",
							children: "Kebijakan & Bantuan"
						}, void 0, false, {
							fileName: _jsxFileName$40,
							lineNumber: 120,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("ul", {
							className: "space-y-2.5 text-sm text-[#687386] dark:text-slate-400 mb-5",
							children: [
								/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
									to: "/privacy-policy",
									className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
									children: "Kebijakan Privasi"
								}, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 123,
									columnNumber: 17
								}, this) }, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 122,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
									to: "/terms-and-conditions",
									className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
									children: "Syarat & Ketentuan"
								}, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 128,
									columnNumber: 17
								}, this) }, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 127,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
									to: "/disclaimer",
									className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
									children: "Disclaimer"
								}, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 133,
									columnNumber: 17
								}, this) }, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 132,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ jsxDEV("li", { children: /* @__PURE__ */ jsxDEV(Link, {
									to: "/kebijakan-pelaporan",
									className: "hover:text-[#082B65] dark:hover:text-white transition-colors",
									children: "Kebijakan Pelaporan"
								}, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 138,
									columnNumber: 17
								}, this) }, void 0, false, {
									fileName: _jsxFileName$40,
									lineNumber: 137,
									columnNumber: 15
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$40,
							lineNumber: 121,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("a", {
							href: buildContactAdminWhatsappUrl(),
							target: "_blank",
							rel: "noopener noreferrer",
							className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ jsxDEV(MessageCircle, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$40,
								lineNumber: 149,
								columnNumber: 15
							}, this), "Hubungi WhatsApp Admin"]
						}, void 0, true, {
							fileName: _jsxFileName$40,
							lineNumber: 143,
							columnNumber: 13
						}, this)
					] }, void 0, true, {
						fileName: _jsxFileName$40,
						lineNumber: 119,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$40,
				lineNumber: 12,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("div", {
				className: "mt-12 pt-6 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#687386] dark:text-slate-400",
				children: [/* @__PURE__ */ jsxDEV("p", { children: [
					"Hak Cipta ",
					year,
					" CariKerjaan.web.id. Dikembangkan oleh ",
					SITE_CONFIG.creator,
					" di ",
					SITE_CONFIG.location,
					"."
				] }, void 0, true, {
					fileName: _jsxFileName$40,
					lineNumber: 156,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("p", { children: SITE_CONFIG.slogan }, void 0, false, {
					fileName: _jsxFileName$40,
					lineNumber: 159,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$40,
				lineNumber: 155,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$40,
			lineNumber: 11,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$40,
		lineNumber: 10,
		columnNumber: 5
	}, this);
}
// src/components/common/GoogleLogo.tsx
var _jsxFileName$39 = "/app/applet/src/components/common/GoogleLogo.tsx";
function GoogleLogo({ className = "w-4 h-4" }) {
	return /* @__PURE__ */ jsxDEV("svg", {
		className,
		viewBox: "0 0 24 24",
		"aria-hidden": "true",
		xmlns: "http://www.w3.org/2000/svg",
		children: [
			/* @__PURE__ */ jsxDEV("path", {
				fill: "#4285F4",
				d: "M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
			}, void 0, false, {
				fileName: _jsxFileName$39,
				lineNumber: 9,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("path", {
				fill: "#34A853",
				d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
			}, void 0, false, {
				fileName: _jsxFileName$39,
				lineNumber: 13,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("path", {
				fill: "#FBBC05",
				d: "M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
			}, void 0, false, {
				fileName: _jsxFileName$39,
				lineNumber: 17,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("path", {
				fill: "#EA4335",
				d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
			}, void 0, false, {
				fileName: _jsxFileName$39,
				lineNumber: 21,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$39,
		lineNumber: 3,
		columnNumber: 5
	}, this);
}
// src/components/common/MobileNav.tsx
var _jsxFileName$38 = "/app/applet/src/components/common/MobileNav.tsx";
function MobileNav({ open, onClose, navItems, dashboardPath, isAuthenticated }) {
	const location = useLocation();
	const { isDark, toggleTheme } = useTheme();
	if (!open) return null;
	return /* @__PURE__ */ jsxDEV("div", {
		className: "fixed inset-0 z-50 md:hidden",
		children: [/* @__PURE__ */ jsxDEV("div", {
			className: "fixed inset-0 bg-[#182338]/40 dark:bg-black/60",
			onClick: onClose,
			"aria-hidden": "true"
		}, void 0, false, {
			fileName: _jsxFileName$38,
			lineNumber: 28,
			columnNumber: 7
		}, this), /* @__PURE__ */ jsxDEV("aside", {
			className: "fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-l border-[#E5EAF1] dark:border-slate-800 flex flex-col justify-between p-5 overflow-y-auto",
			children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-center justify-between pb-4 border-b border-[#E5EAF1] dark:border-slate-800",
				children: [/* @__PURE__ */ jsxDEV("img", {
					src: SITE_CONFIG.logoHorizontal,
					alt: "CariKerjaan.web.id",
					className: "h-8 w-auto object-contain",
					referrerPolicy: "no-referrer"
				}, void 0, false, {
					fileName: _jsxFileName$38,
					lineNumber: 36,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: toggleTheme,
						className: "w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-amber-300",
						"aria-label": "Ubah mode warna",
						children: isDark ? /* @__PURE__ */ jsxDEV(Sun, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$38,
							lineNumber: 49,
							columnNumber: 27
						}, this) : /* @__PURE__ */ jsxDEV(Moon, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$38,
							lineNumber: 49,
							columnNumber: 57
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 43,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: onClose,
						className: "w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Tutup menu navigasi",
						children: /* @__PURE__ */ jsxDEV(X, { className: "w-5 h-5" }, void 0, false, {
							fileName: _jsxFileName$38,
							lineNumber: 57,
							columnNumber: 17
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 51,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$38,
					lineNumber: 42,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$38,
				lineNumber: 35,
				columnNumber: 11
			}, this), /* @__PURE__ */ jsxDEV("nav", {
				"aria-label": "Menu seluler",
				className: "mt-4 flex flex-col gap-1",
				children: [
					navItems.map((item) => {
						const isActive = location.pathname === item.to || item.to === "/beranda" && location.pathname === "/";
						return /* @__PURE__ */ jsxDEV(Link, {
							to: item.to,
							onClick: onClose,
							className: `px-3 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-white font-semibold" : "text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
							children: item.label
						}, item.to, false, {
							fileName: _jsxFileName$38,
							lineNumber: 68,
							columnNumber: 17
						}, this);
					}),
					/* @__PURE__ */ jsxDEV(Link, {
						to: "/kategori",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Kategori Pekerjaan"
					}, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 82,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV(Link, {
						to: "/pengumuman",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Pengumuman"
					}, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 89,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV(Link, {
						to: "/tentang-kami",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Tentang Kami"
					}, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 96,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV(Link, {
						to: "/kontak",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] dark:text-slate-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Kontak"
					}, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 103,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$38,
				lineNumber: 62,
				columnNumber: 11
			}, this)] }, void 0, true, {
				fileName: _jsxFileName$38,
				lineNumber: 34,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("div", {
				className: "pt-4 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col gap-2",
				children: isAuthenticated ? /* @__PURE__ */ jsxDEV(Link, {
					to: dashboardPath,
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold text-center",
					children: "Dashboard Saya"
				}, void 0, false, {
					fileName: _jsxFileName$38,
					lineNumber: 115,
					columnNumber: 13
				}, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(Link, {
					to: "/login",
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold inline-flex items-center justify-center gap-2",
					children: [/* @__PURE__ */ jsxDEV("span", {
						className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ jsxDEV(GoogleLogo, { className: "w-3.5 h-3.5" }, void 0, false, {
							fileName: _jsxFileName$38,
							lineNumber: 130,
							columnNumber: 19
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 129,
						columnNumber: 17
					}, this), /* @__PURE__ */ jsxDEV("span", { children: "Masuk" }, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 132,
						columnNumber: 17
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$38,
					lineNumber: 124,
					columnNumber: 15
				}, this), /* @__PURE__ */ jsxDEV(Link, {
					to: "/daftar",
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold inline-flex items-center justify-center gap-2",
					children: [/* @__PURE__ */ jsxDEV("span", {
						className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ jsxDEV(GoogleLogo, { className: "w-3.5 h-3.5" }, void 0, false, {
							fileName: _jsxFileName$38,
							lineNumber: 140,
							columnNumber: 19
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 139,
						columnNumber: 17
					}, this), /* @__PURE__ */ jsxDEV("span", { children: "Daftar Akun" }, void 0, false, {
						fileName: _jsxFileName$38,
						lineNumber: 142,
						columnNumber: 17
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$38,
					lineNumber: 134,
					columnNumber: 15
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$38,
					lineNumber: 123,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$38,
				lineNumber: 113,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$38,
			lineNumber: 33,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$38,
		lineNumber: 27,
		columnNumber: 5
	}, this);
}
// src/components/common/Header.tsx
var _jsxFileName$37 = "/app/applet/src/components/common/Header.tsx";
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
	const [mobileOpen, setMobileOpen] = useState(false);
	const dashboardPath = isAdmin ? "/admin" : userAccount?.role === "employer" ? userAccount.profileCompleted ? "/dashboard/penerbit" : "/onboarding/penerbit" : userAccount?.role === "job_seeker" ? userAccount.profileCompleted ? "/dashboard/pencari-kerja" : "/onboarding/pencari-kerja" : "/daftar";
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV("header", {
		className: "sticky top-0 z-40 bg-white dark:bg-slate-950 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
		children: /* @__PURE__ */ jsxDEV("div", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-8",
			children: [
				/* @__PURE__ */ jsxDEV(Link, {
					to: "/beranda",
					className: "flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#082B65] rounded",
					"aria-label": "Beranda CariKerjaan.web.id",
					children: /* @__PURE__ */ jsxDEV("img", {
						src: SITE_CONFIG.logoHorizontal,
						alt: "CariKerjaan.web.id",
						className: "h-11 sm:h-14 w-auto object-contain",
						referrerPolicy: "no-referrer"
					}, void 0, false, {
						fileName: _jsxFileName$37,
						lineNumber: 46,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$37,
					lineNumber: 41,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("nav", {
					"aria-label": "Navigasi utama",
					className: "hidden md:flex items-center gap-6 text-sm font-medium text-[#182338] dark:text-slate-200",
					children: NAV_ITEMS.map((item) => {
						const isActive = location.pathname === item.to || item.to === "/beranda" && location.pathname === "/" || item.to !== "/beranda" && location.pathname.startsWith(item.to);
						return /* @__PURE__ */ jsxDEV(Link, {
							to: item.to,
							className: `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${isActive ? "border-[#FF8A00] text-[#082B65] dark:text-white font-semibold" : "border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white"}`,
							children: item.label
						}, item.to, false, {
							fileName: _jsxFileName$37,
							lineNumber: 64,
							columnNumber: 17
						}, this);
					})
				}, void 0, false, {
					fileName: _jsxFileName$37,
					lineNumber: 54,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "flex items-center gap-2.5 shrink-0",
					children: [
						/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: toggleTheme,
							className: "inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-amber-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
							"aria-label": isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap",
							title: isDark ? "Mode Terang" : "Mode Gelap",
							children: isDark ? /* @__PURE__ */ jsxDEV(Sun, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$37,
								lineNumber: 87,
								columnNumber: 25
							}, this) : /* @__PURE__ */ jsxDEV(Moon, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$37,
								lineNumber: 87,
								columnNumber: 55
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$37,
							lineNumber: 80,
							columnNumber: 13
						}, this),
						firebaseUser ? /* @__PURE__ */ jsxDEV(Link, {
							to: dashboardPath,
							className: "hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ jsxDEV(UserCheck, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$37,
								lineNumber: 95,
								columnNumber: 17
							}, this), "Dashboard Saya"]
						}, void 0, true, {
							fileName: _jsxFileName$37,
							lineNumber: 91,
							columnNumber: 15
						}, this) : /* @__PURE__ */ jsxDEV(Link, {
							to: "/login",
							className: "hidden md:inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap shrink-0",
							children: [/* @__PURE__ */ jsxDEV("span", {
								className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ jsxDEV(GoogleLogo, { className: "w-3.5 h-3.5" }, void 0, false, {
									fileName: _jsxFileName$37,
									lineNumber: 104,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$37,
								lineNumber: 103,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("span", { children: "Masuk / Daftar" }, void 0, false, {
								fileName: _jsxFileName$37,
								lineNumber: 106,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$37,
							lineNumber: 99,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: () => setMobileOpen(true),
							className: "md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
							"aria-label": "Buka menu navigasi",
							children: /* @__PURE__ */ jsxDEV(Menu, { className: "w-5 h-5" }, void 0, false, {
								fileName: _jsxFileName$37,
								lineNumber: 116,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$37,
							lineNumber: 110,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$37,
					lineNumber: 79,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$37,
			lineNumber: 40,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$37,
		lineNumber: 39,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV(MobileNav, {
		open: mobileOpen,
		onClose: () => setMobileOpen(false),
		navItems: NAV_ITEMS,
		dashboardPath,
		isAuthenticated: Boolean(firebaseUser)
	}, void 0, false, {
		fileName: _jsxFileName$37,
		lineNumber: 122,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$37,
		lineNumber: 38,
		columnNumber: 5
	}, this);
}
// src/components/common/CategoryIcon.tsx
var _jsxFileName$36 = "/app/applet/src/components/common/CategoryIcon.tsx";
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
	return /* @__PURE__ */ jsxDEV(Icon, {
		className,
		"aria-hidden": "true"
	}, void 0, false, {
		fileName: _jsxFileName$36,
		lineNumber: 140,
		columnNumber: 10
	}, this);
}
// src/components/common/EmptyState.tsx
var _jsxFileName$35 = "/app/applet/src/components/common/EmptyState.tsx";
function EmptyState({ title, description, actionLabel, actionTo, onAction }) {
	return /* @__PURE__ */ jsxDEV("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-10 text-center max-w-xl mx-auto",
		children: [
			/* @__PURE__ */ jsxDEV("div", {
				className: "w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-sky-300 flex items-center justify-center mx-auto mb-4",
				children: /* @__PURE__ */ jsxDEV(Briefcase, { className: "w-6 h-6" }, void 0, false, {
					fileName: _jsxFileName$35,
					lineNumber: 22,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$35,
				lineNumber: 21,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("h3", {
				className: "text-base font-bold text-[#182338] dark:text-slate-100 mb-1.5",
				children: title
			}, void 0, false, {
				fileName: _jsxFileName$35,
				lineNumber: 24,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("p", {
				className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed mb-5",
				children: description
			}, void 0, false, {
				fileName: _jsxFileName$35,
				lineNumber: 25,
				columnNumber: 7
			}, this),
			actionLabel && actionTo && /* @__PURE__ */ jsxDEV(Link, {
				to: actionTo,
				className: "inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors",
				children: actionLabel
			}, void 0, false, {
				fileName: _jsxFileName$35,
				lineNumber: 27,
				columnNumber: 9
			}, this),
			actionLabel && onAction && !actionTo && /* @__PURE__ */ jsxDEV("button", {
				type: "button",
				onClick: onAction,
				className: "inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500 transition-colors",
				children: actionLabel
			}, void 0, false, {
				fileName: _jsxFileName$35,
				lineNumber: 35,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$35,
		lineNumber: 20,
		columnNumber: 5
	}, this);
}
// src/components/common/LoadingSkeleton.tsx
var _jsxFileName$34 = "/app/applet/src/components/common/LoadingSkeleton.tsx";
function RealLoadingBar({ active = true }) {
	if (!active) return null;
	return /* @__PURE__ */ jsxDEV("div", {
		className: "w-full h-0.5 bg-[#E5EAF1] dark:bg-slate-800 overflow-hidden",
		"aria-hidden": "true",
		children: /* @__PURE__ */ jsxDEV("div", { className: "h-full w-1/3 bg-[#082B65] dark:bg-sky-400 animate-pulse" }, void 0, false, {
			fileName: _jsxFileName$34,
			lineNumber: 11,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$34,
		lineNumber: 10,
		columnNumber: 5
	}, this);
}
function LoadingSkeleton({ rows = 3, variant = "cards" }) {
	if (variant === "detail") return /* @__PURE__ */ jsxDEV("div", {
		className: "animate-pulse space-y-5",
		children: [
			/* @__PURE__ */ jsxDEV("div", { className: "h-8 bg-[#F3F6FA] dark:bg-slate-800 rounded w-2/3" }, void 0, false, {
				fileName: _jsxFileName$34,
				lineNumber: 27,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("div", { className: "h-4 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/3" }, void 0, false, {
				fileName: _jsxFileName$34,
				lineNumber: 28,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("div", { className: "h-48 bg-[#F3F6FA] dark:bg-slate-800 rounded-xl" }, void 0, false, {
				fileName: _jsxFileName$34,
				lineNumber: 29,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("div", { className: "h-32 bg-[#F3F6FA] dark:bg-slate-800 rounded-xl" }, void 0, false, {
				fileName: _jsxFileName$34,
				lineNumber: 30,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$34,
		lineNumber: 26,
		columnNumber: 7
	}, this);
	if (variant === "table") return /* @__PURE__ */ jsxDEV("div", {
		className: "animate-pulse border border-[#E5EAF1] dark:border-slate-800 rounded-xl overflow-hidden bg-white dark:bg-slate-900",
		children: [/* @__PURE__ */ jsxDEV("div", { className: "h-10 bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800" }, void 0, false, {
			fileName: _jsxFileName$34,
			lineNumber: 38,
			columnNumber: 9
		}, this), Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ jsxDEV("div", {
			className: "h-12 border-b border-[#E5EAF1] dark:border-slate-800 px-4 flex items-center gap-4",
			children: [
				/* @__PURE__ */ jsxDEV("div", { className: "h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/4" }, void 0, false, {
					fileName: _jsxFileName$34,
					lineNumber: 44,
					columnNumber: 13
				}, this),
				/* @__PURE__ */ jsxDEV("div", { className: "h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/3" }, void 0, false, {
					fileName: _jsxFileName$34,
					lineNumber: 45,
					columnNumber: 13
				}, this),
				/* @__PURE__ */ jsxDEV("div", { className: "h-3.5 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/5" }, void 0, false, {
					fileName: _jsxFileName$34,
					lineNumber: 46,
					columnNumber: 13
				}, this)
			]
		}, i, true, {
			fileName: _jsxFileName$34,
			lineNumber: 40,
			columnNumber: 11
		}, this))]
	}, void 0, true, {
		fileName: _jsxFileName$34,
		lineNumber: 37,
		columnNumber: 7
	}, this);
	return /* @__PURE__ */ jsxDEV("div", {
		className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
		children: Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ jsxDEV("div", {
			className: "animate-pulse border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 bg-white dark:bg-slate-900 space-y-4",
			children: [
				/* @__PURE__ */ jsxDEV("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ jsxDEV("div", { className: "w-11 h-11 rounded-lg bg-[#F3F6FA] dark:bg-slate-800" }, void 0, false, {
						fileName: _jsxFileName$34,
						lineNumber: 61,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "space-y-2 flex-1",
						children: [/* @__PURE__ */ jsxDEV("div", { className: "h-4 bg-[#F3F6FA] dark:bg-slate-800 rounded w-3/4" }, void 0, false, {
							fileName: _jsxFileName$34,
							lineNumber: 63,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("div", { className: "h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-1/2" }, void 0, false, {
							fileName: _jsxFileName$34,
							lineNumber: 64,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$34,
						lineNumber: 62,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$34,
					lineNumber: 60,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("div", { className: "h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-full" }, void 0, false, {
					fileName: _jsxFileName$34,
					lineNumber: 67,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("div", { className: "h-3 bg-[#F3F6FA] dark:bg-slate-800 rounded w-2/3" }, void 0, false, {
					fileName: _jsxFileName$34,
					lineNumber: 68,
					columnNumber: 11
				}, this)
			]
		}, i, true, {
			fileName: _jsxFileName$34,
			lineNumber: 56,
			columnNumber: 9
		}, this))
	}, void 0, false, {
		fileName: _jsxFileName$34,
		lineNumber: 54,
		columnNumber: 5
	}, this);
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
var _jsxFileName$33 = "/app/applet/src/components/jobs/CompanyCard.tsx";
function CompanyCard({ company, activeJobCount }) {
	const logoSrc = optimizeCloudinaryUrl(company.logoUrl, {
		width: 128,
		height: 128,
		crop: "fit"
	});
	return /* @__PURE__ */ jsxDEV("article", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 hover:border-[#082B65]/40 dark:hover:border-blue-500/40 transition-colors flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("div", {
			className: "flex items-start gap-3.5",
			children: [logoSrc ? /* @__PURE__ */ jsxDEV("img", {
				src: logoSrc,
				alt: `Logo ${company.companyName}`,
				className: "w-12 h-12 rounded-lg object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1 shrink-0",
				referrerPolicy: "no-referrer"
			}, void 0, false, {
				fileName: _jsxFileName$33,
				lineNumber: 24,
				columnNumber: 13
			}, this) : /* @__PURE__ */ jsxDEV("div", {
				className: "w-12 h-12 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
				children: /* @__PURE__ */ jsxDEV(Building2, { className: "w-5 h-5" }, void 0, false, {
					fileName: _jsxFileName$33,
					lineNumber: 32,
					columnNumber: 15
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$33,
				lineNumber: 31,
				columnNumber: 13
			}, this), /* @__PURE__ */ jsxDEV("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsxDEV(Link, {
					to: `/perusahaan/${company.slug}`,
					className: "flex items-center gap-1.5 text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300 transition-colors",
					children: [/* @__PURE__ */ jsxDEV("span", {
						className: "truncate",
						children: company.companyName
					}, void 0, false, {
						fileName: _jsxFileName$33,
						lineNumber: 41,
						columnNumber: 15
					}, this), company.verificationStatus === "verified" && /* @__PURE__ */ jsxDEV(ShieldCheck, {
						className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0",
						"aria-label": "Perusahaan terverifikasi"
					}, void 0, false, {
						fileName: _jsxFileName$33,
						lineNumber: 43,
						columnNumber: 17
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$33,
					lineNumber: 37,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("p", {
					className: "text-xs font-mono text-[#687386] dark:text-slate-400 mt-0.5 tabular-nums",
					children: company.companyId
				}, void 0, false, {
					fileName: _jsxFileName$33,
					lineNumber: 49,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$33,
				lineNumber: 36,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$33,
			lineNumber: 22,
			columnNumber: 9
		}, this), /* @__PURE__ */ jsxDEV("p", {
			className: "mt-3 text-sm text-[#687386] dark:text-slate-300 line-clamp-2 leading-relaxed",
			children: company.description
		}, void 0, false, {
			fileName: _jsxFileName$33,
			lineNumber: 55,
			columnNumber: 9
		}, this)] }, void 0, true, {
			fileName: _jsxFileName$33,
			lineNumber: 21,
			columnNumber: 7
		}, this), /* @__PURE__ */ jsxDEV("div", {
			className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-2 text-xs text-[#687386] dark:text-slate-400",
			children: [/* @__PURE__ */ jsxDEV("span", {
				className: "flex items-center gap-1 truncate",
				children: [/* @__PURE__ */ jsxDEV(MapPin, { className: "w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0" }, void 0, false, {
					fileName: _jsxFileName$33,
					lineNumber: 62,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("span", {
					className: "truncate",
					children: [
						company.city,
						", ",
						company.province
					]
				}, void 0, true, {
					fileName: _jsxFileName$33,
					lineNumber: 63,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$33,
				lineNumber: 61,
				columnNumber: 9
			}, this), typeof activeJobCount === "number" && /* @__PURE__ */ jsxDEV("span", {
				className: "font-semibold text-[#082B65] dark:text-blue-400 whitespace-nowrap tabular-nums",
				children: [activeJobCount, " lowongan aktif"]
			}, void 0, true, {
				fileName: _jsxFileName$33,
				lineNumber: 68,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$33,
			lineNumber: 60,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$33,
		lineNumber: 20,
		columnNumber: 5
	}, this);
}
// src/components/jobs/JobCard.tsx
var _jsxFileName$32 = "/app/applet/src/components/jobs/JobCard.tsx";
function JobCard({ job }) {
	const logoSrc = optimizeCloudinaryUrl(job.companyLogoUrl, {
		width: 120,
		height: 120,
		crop: "fit"
	});
	return /* @__PURE__ */ jsxDEV("article", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 hover:border-[#082B65]/40 dark:hover:border-blue-500/40 transition-colors flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsxDEV("div", { children: [
			/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-start gap-3.5",
				children: [logoSrc ? /* @__PURE__ */ jsxDEV("img", {
					src: logoSrc,
					alt: `Logo ${job.companyName}`,
					className: "w-12 h-12 rounded-lg object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1 shrink-0",
					referrerPolicy: "no-referrer"
				}, void 0, false, {
					fileName: _jsxFileName$32,
					lineNumber: 19,
					columnNumber: 13
				}, this) : /* @__PURE__ */ jsxDEV("div", {
					className: "w-12 h-12 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
					children: /* @__PURE__ */ jsxDEV(Building2, { className: "w-5 h-5" }, void 0, false, {
						fileName: _jsxFileName$32,
						lineNumber: 27,
						columnNumber: 15
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$32,
					lineNumber: 26,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ jsxDEV(Link, {
						to: `/lowongan/${job.slug}`,
						className: "block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300 transition-colors line-clamp-2 leading-snug",
						children: job.title
					}, void 0, false, {
						fileName: _jsxFileName$32,
						lineNumber: 32,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "mt-1 flex items-center gap-1.5 text-sm text-[#687386] dark:text-slate-400",
						children: [/* @__PURE__ */ jsxDEV("span", {
							className: "truncate font-medium text-[#182338] dark:text-slate-200",
							children: job.companyName
						}, void 0, false, {
							fileName: _jsxFileName$32,
							lineNumber: 39,
							columnNumber: 15
						}, this), job.companyVerified && /* @__PURE__ */ jsxDEV(ShieldCheck, {
							className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0",
							"aria-label": "Perusahaan terverifikasi"
						}, void 0, false, {
							fileName: _jsxFileName$32,
							lineNumber: 41,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$32,
						lineNumber: 38,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$32,
					lineNumber: 31,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$32,
				lineNumber: 17,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "mt-4 space-y-1.5 text-xs text-[#687386] dark:text-slate-400",
				children: [/* @__PURE__ */ jsxDEV("p", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ jsxDEV(MapPin, {
						className: "w-3.5 h-3.5 text-[#082B65] dark:text-blue-400 shrink-0",
						"aria-hidden": "true"
					}, void 0, false, {
						fileName: _jsxFileName$32,
						lineNumber: 52,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("span", {
						className: "truncate",
						children: [
							job.city,
							", ",
							job.province
						]
					}, void 0, true, {
						fileName: _jsxFileName$32,
						lineNumber: 53,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$32,
					lineNumber: 51,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("p", {
					className: "text-[#182338] dark:text-slate-200 font-medium tabular-nums",
					children: formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)
				}, void 0, false, {
					fileName: _jsxFileName$32,
					lineNumber: 57,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$32,
				lineNumber: 50,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "mt-3 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#687386] dark:text-slate-400",
				children: [
					/* @__PURE__ */ jsxDEV("span", { children: job.jobType }, void 0, false, {
						fileName: _jsxFileName$32,
						lineNumber: 63,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, false, {
						fileName: _jsxFileName$32,
						lineNumber: 64,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("span", { children: job.workSystem }, void 0, false, {
						fileName: _jsxFileName$32,
						lineNumber: 65,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("span", {
						"aria-hidden": "true",
						children: "·"
					}, void 0, false, {
						fileName: _jsxFileName$32,
						lineNumber: 66,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("span", { children: ["Min. ", job.minEducation] }, void 0, true, {
						fileName: _jsxFileName$32,
						lineNumber: 67,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$32,
				lineNumber: 62,
				columnNumber: 9
			}, this)
		] }, void 0, true, {
			fileName: _jsxFileName$32,
			lineNumber: 16,
			columnNumber: 7
		}, this), /* @__PURE__ */ jsxDEV("div", {
			className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ jsxDEV("span", {
				className: "text-[#687386] dark:text-slate-400 tabular-nums",
				children: ["Batas: ", formatIndonesianDate(job.deadline)]
			}, void 0, true, {
				fileName: _jsxFileName$32,
				lineNumber: 72,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV(Link, {
				to: `/lowongan/${job.slug}`,
				className: "font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] transition-colors whitespace-nowrap",
				children: "Lihat Detail"
			}, void 0, false, {
				fileName: _jsxFileName$32,
				lineNumber: 75,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$32,
			lineNumber: 71,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$32,
		lineNumber: 15,
		columnNumber: 5
	}, this);
}
// src/components/jobs/SearchBar.tsx
var _jsxFileName$31 = "/app/applet/src/components/jobs/SearchBar.tsx";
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
	return /* @__PURE__ */ jsxDEV("form", {
		onSubmit: handleSubmit,
		className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-2 sm:p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2 shadow-xs",
		role: "search",
		"aria-label": "Pencarian lowongan pekerjaan",
		children: [
			/* @__PURE__ */ jsxDEV("div", {
				className: "flex-1 flex items-center gap-2.5 px-3 py-2",
				children: [
					/* @__PURE__ */ jsxDEV(Search, {
						className: "w-5 h-5 text-[#687386] dark:text-slate-400 shrink-0",
						"aria-hidden": "true"
					}, void 0, false, {
						fileName: _jsxFileName$31,
						lineNumber: 32,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "hero-search-query",
						className: "sr-only",
						children: "Kata kunci posisi atau perusahaan"
					}, void 0, false, {
						fileName: _jsxFileName$31,
						lineNumber: 33,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("input", {
						id: "hero-search-query",
						type: "text",
						value: query,
						onChange: (e) => setQuery(e.target.value),
						placeholder: "Cari posisi, lowongan, atau perusahaan",
						className: "w-full text-sm text-[#182338] dark:text-white placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none bg-transparent"
					}, void 0, false, {
						fileName: _jsxFileName$31,
						lineNumber: 36,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$31,
				lineNumber: 31,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "hidden md:block w-px h-7 bg-[#E5EAF1] dark:bg-slate-700",
				"aria-hidden": "true"
			}, void 0, false, {
				fileName: _jsxFileName$31,
				lineNumber: 46,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "md:w-56 flex items-center gap-2.5 px-3 py-2 border-t md:border-t-0 border-[#E5EAF1] dark:border-slate-700",
				children: [
					/* @__PURE__ */ jsxDEV(MapPin, {
						className: "w-5 h-5 text-[#687386] dark:text-slate-400 shrink-0",
						"aria-hidden": "true"
					}, void 0, false, {
						fileName: _jsxFileName$31,
						lineNumber: 49,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "hero-search-province",
						className: "sr-only",
						children: "Filter Provinsi"
					}, void 0, false, {
						fileName: _jsxFileName$31,
						lineNumber: 50,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("select", {
						id: "hero-search-province",
						value: province,
						onChange: (e) => setProvince(e.target.value),
						className: "w-full text-sm text-[#182338] dark:text-white focus:outline-none bg-transparent dark:bg-slate-900",
						children: [/* @__PURE__ */ jsxDEV("option", {
							value: "",
							children: "Semua Provinsi"
						}, void 0, false, {
							fileName: _jsxFileName$31,
							lineNumber: 59,
							columnNumber: 11
						}, this), INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsxDEV("option", {
							value: prov,
							children: prov
						}, prov, false, {
							fileName: _jsxFileName$31,
							lineNumber: 61,
							columnNumber: 13
						}, this))]
					}, void 0, true, {
						fileName: _jsxFileName$31,
						lineNumber: 53,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$31,
				lineNumber: 48,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("button", {
				type: "submit",
				className: "px-6 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap shrink-0",
				children: "Cari Lowongan"
			}, void 0, false, {
				fileName: _jsxFileName$31,
				lineNumber: 68,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$31,
		lineNumber: 25,
		columnNumber: 5
	}, this);
}
// src/pages/HomePage.tsx
var _jsxFileName$30 = "/app/applet/src/pages/HomePage.tsx";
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
	const [loading, setLoading] = useState(true);
	const [jobs, setJobs] = useState([]);
	const [companies, setCompanies] = useState([]);
	const [categories, setCategories] = useState(FALLBACK_CATEGORIES$1);
	const [categoryCounts, setCategoryCounts] = useState({});
	const [categorySearch, setCategorySearch] = useState("");
	const [showAllCategories, setShowAllCategories] = useState(false);
	const [articles, setArticles] = useState([]);
	const [newsList, setNewsList] = useState([]);
	const [announcements, setAnnouncements] = useState([]);
	const [settings, setSettings] = useState(null);
	useEffect(() => {
		let active = true;
		async function loadHomeData() {
			const results = await Promise.allSettled([
				getPublicJobs({ pageSize: 6 }),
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "CariKerjaan.web.id — Info Loker Terbaru & Lowongan Kerja Indonesia",
			description: "Cari loker terbaru 2026–2027 di seluruh Indonesia: kerjaan online WFH, loker lulusan SMA/SMK, fresh graduate, dan profesional. Lamar langsung tanpa perantara.",
			canonicalPath: "/beranda",
			structuredData: organizationLd
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 138,
			columnNumber: 7
		}, this),
		settings?.announcementBanner && /* @__PURE__ */ jsxDEV("div", {
			className: "bg-[#082B65] text-white text-xs sm:text-sm py-2.5 px-4 text-center",
			children: /* @__PURE__ */ jsxDEV("p", {
				className: "max-w-7xl mx-auto font-medium",
				children: settings.announcementBanner
			}, void 0, false, {
				fileName: _jsxFileName$30,
				lineNumber: 147,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 146,
			columnNumber: 9
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 md:pt-12 md:pb-0 lg:pt-14",
				children: /* @__PURE__ */ jsxDEV("div", {
					className: "grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center",
					children: [
						/* @__PURE__ */ jsxDEV("div", {
							className: "md:col-span-7 lg:col-span-8 md:col-start-1 md:row-start-1 md:self-end",
							children: [
								/* @__PURE__ */ jsxDEV("p", {
									className: "text-xs font-semibold text-[#FF8A00] mb-2.5 sm:mb-3",
									children: ["Portal Karir Indonesia · ", SITE_CONFIG.location]
								}, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 155,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ jsxDEV("h1", {
									className: "font-serif text-[2rem] sm:text-4xl lg:text-[3.25rem] font-bold text-[#082B65] dark:text-white tracking-normal leading-[1.15] max-w-2xl",
									children: "Temukan Peluang Kerja, Bangun Masa Depan."
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 158,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ jsxDEV("p", {
									className: "mt-3 sm:mt-4 text-base sm:text-lg text-[#687386] dark:text-slate-300 leading-relaxed max-w-2xl",
									children: "Jelajahi berbagai peluang pekerjaan dari perusahaan dan penerbit lowongan di seluruh Indonesia melalui CariKerjaan.web.id secara transparan dan langsung terhubung ke tim rekrutmen."
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 161,
									columnNumber: 15
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 154,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("div", {
							className: "hidden md:flex md:col-span-5 lg:col-span-4 md:col-start-8 lg:col-start-9 md:row-start-1 md:row-span-2 justify-end self-end",
							children: /* @__PURE__ */ jsxDEV("div", {
								className: "relative w-full max-w-[330px] lg:max-w-[360px] overflow-hidden",
								children: [/* @__PURE__ */ jsxDEV("img", {
									src: "/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png",
									alt: "Pendiri CariKerjaan.web.id mempresentasikan peluang karir",
									className: "w-full h-auto block select-none",
									loading: "eager"
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 168,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("div", {
									"aria-hidden": "true",
									className: "pointer-events-none absolute inset-x-0 bottom-0 h-[23%] bg-gradient-to-t from-white via-white/80 dark:from-[#0B1220] dark:via-[#0B1220]/80 to-transparent"
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 174,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 167,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 166,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("div", {
							className: "md:col-span-7 lg:col-span-8 md:col-start-1 md:row-start-2 md:self-start md:pb-12 lg:pb-14",
							children: [/* @__PURE__ */ jsxDEV(SearchBar, { onSearch: ({ query, province }) => {
								const params = new URLSearchParams();
								if (query) params.set("q", query);
								if (province) params.set("provinsi", province);
								navigate(`/lowongan${params.toString() ? `?${params.toString()}` : ""}`);
							} }, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 182,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("div", {
								className: "mt-5 flex items-center flex-wrap gap-x-6 gap-y-2 text-xs text-[#687386] dark:text-slate-400",
								children: [
									/* @__PURE__ */ jsxDEV("span", { children: "Akses publik tanpa login" }, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 192,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("span", {
										"aria-hidden": "true",
										children: "·"
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 193,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("span", { children: "Moderasi lowongan manual" }, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 194,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("span", {
										"aria-hidden": "true",
										children: "·"
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 195,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("span", { children: "ID Perusahaan CKWI terdata" }, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 196,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 191,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 181,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$30,
					lineNumber: 153,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$30,
				lineNumber: 152,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 151,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "home"
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 203,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "flex items-end justify-between gap-4 mb-8",
					children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
						className: "text-2xl font-bold text-[#082B65] dark:text-white",
						children: "Lowongan Terbaru"
					}, void 0, false, {
						fileName: _jsxFileName$30,
						lineNumber: 209,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Daftar lowongan aktif yang telah melalui proses moderasi."
					}, void 0, false, {
						fileName: _jsxFileName$30,
						lineNumber: 212,
						columnNumber: 15
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 208,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV(Link, {
						to: "/lowongan",
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
						children: [/* @__PURE__ */ jsxDEV("span", { children: "Jelajahi Semua" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 220,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 221,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 216,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$30,
					lineNumber: 207,
					columnNumber: 11
				}, this), loading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
					rows: 3,
					variant: "cards",
					label: "Memuat lowongan kerja terbaru..."
				}, void 0, false, {
					fileName: _jsxFileName$30,
					lineNumber: 226,
					columnNumber: 13
				}, this) : jobs.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
					title: "Belum Ada Lowongan Tersedia",
					description: "Saat ini belum ada lowongan aktif yang diterbitkan. Perusahaan dapat mendaftar dan mempublikasikan lowongan baru melalui portal penerbit.",
					actionLabel: "Pasang Lowongan Perusahaan",
					actionTo: "/daftar"
				}, void 0, false, {
					fileName: _jsxFileName$30,
					lineNumber: 228,
					columnNumber: 13
				}, this) : /* @__PURE__ */ jsxDEV("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
					children: jobs.map((job) => /* @__PURE__ */ jsxDEV(JobCard, { job }, job.id, false, {
						fileName: _jsxFileName$30,
						lineNumber: 237,
						columnNumber: 17
					}, this))
				}, void 0, false, {
					fileName: _jsxFileName$30,
					lineNumber: 235,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$30,
				lineNumber: 206,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 205,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14",
				children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6",
						children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
							className: "text-2xl font-bold text-[#082B65] dark:text-white",
							children: "Kategori Pekerjaan"
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 248,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
							children: [
								"Pilih atau cari dari ",
								categories.length,
								" bidang karir yang sesuai dengan keahlian Anda."
							]
						}, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 251,
							columnNumber: 15
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 247,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("div", {
							className: "flex items-center gap-3 flex-wrap",
							children: [/* @__PURE__ */ jsxDEV("div", {
								className: "relative w-full sm:w-72",
								children: [
									/* @__PURE__ */ jsxDEV(Search, {
										className: "w-4 h-4 text-[#687386] dark:text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
										"aria-hidden": "true"
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 257,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("input", {
										type: "text",
										value: categorySearch,
										onChange: (e) => setCategorySearch(e.target.value),
										placeholder: "Cari kategori atau bidang...",
										"aria-label": "Cari kategori pekerjaan",
										className: "w-full pl-9 pr-8 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs sm:text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 261,
										columnNumber: 17
									}, this),
									categorySearch && /* @__PURE__ */ jsxDEV("button", {
										type: "button",
										onClick: () => setCategorySearch(""),
										"aria-label": "Hapus pencarian kategori",
										className: "absolute right-2.5 top-1/2 -translate-y-1/2 text-[#687386] hover:text-[#182338] dark:text-slate-400 dark:hover:text-white",
										children: /* @__PURE__ */ jsxDEV(X, { className: "w-3.5 h-3.5" }, void 0, false, {
											fileName: _jsxFileName$30,
											lineNumber: 276,
											columnNumber: 21
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 270,
										columnNumber: 19
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 256,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV(Link, {
								to: "/kategori",
								className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
								children: [/* @__PURE__ */ jsxDEV("span", { children: "Semua Kategori" }, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 284,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 285,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 280,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 255,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 246,
						columnNumber: 11
					}, this),
					visibleHomeCategories.length === 0 ? /* @__PURE__ */ jsxDEV("p", {
						className: "py-6 text-sm text-[#687386] dark:text-slate-400",
						children: [
							"Tidak ditemukan kategori yang cocok dengan \"",
							categorySearch,
							"\".",
							" ",
							/* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: () => setCategorySearch(""),
								className: "font-semibold text-[#082B65] dark:text-blue-400 hover:underline",
								children: "Reset pencarian"
							}, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 293,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 291,
						columnNumber: 13
					}, this) : /* @__PURE__ */ jsxDEV("div", {
						className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8",
						children: visibleHomeCategories.map((cat) => {
							const normKey = normalizeCategoryKey(cat.name);
							const count = categoryCounts[normKey] ?? categoryCounts[cat.slug.toLowerCase()] ?? categoryCounts[cat.name.toLowerCase()] ?? 0;
							return /* @__PURE__ */ jsxDEV(Link, {
								to: `/kategori/${cat.slug}`,
								className: "group py-3 border-b border-[#E5EAF1] dark:border-slate-800 hover:border-[#082B65] dark:hover:border-blue-400 transition-colors flex items-center justify-between gap-3",
								children: [/* @__PURE__ */ jsxDEV("span", {
									className: "inline-flex items-center gap-2.5 min-w-0",
									children: [/* @__PURE__ */ jsxDEV(CategoryIcon, {
										iconName: cat.iconName,
										className: "w-4 h-4 text-[#082B65] dark:text-blue-400 group-hover:text-[#FF8A00] transition-colors shrink-0"
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 317,
										columnNumber: 23
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "text-sm font-medium text-[#182338] dark:text-slate-100 group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors truncate",
										children: cat.name
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 321,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 316,
									columnNumber: 21
								}, this), /* @__PURE__ */ jsxDEV("span", {
									className: "text-xs text-[#687386] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0",
									children: [count, " lowongan"]
								}, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 325,
									columnNumber: 21
								}, this)]
							}, cat.id, true, {
								fileName: _jsxFileName$30,
								lineNumber: 311,
								columnNumber: 19
							}, this);
						})
					}, void 0, false, {
						fileName: _jsxFileName$30,
						lineNumber: 302,
						columnNumber: 13
					}, this),
					!categorySearch.trim() && filteredHomeCategories.length > 15 && /* @__PURE__ */ jsxDEV("div", {
						className: "mt-6 flex items-center justify-between flex-wrap gap-3",
						children: [/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: () => setShowAllCategories((prev) => !prev),
							className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] transition-colors",
							children: showAllCategories ? "Tampilkan lebih ringkas" : `Tampilkan semua ${filteredHomeCategories.length} kategori`
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 336,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV(Link, {
							to: "/kategori",
							className: "text-xs font-medium text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white transition-colors",
							children: "Buka direktori kategori & subkategori →"
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 345,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 335,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$30,
				lineNumber: 245,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 244,
			columnNumber: 7
		}, this),
		newsList.length > 0 && /* @__PURE__ */ jsxDEV("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "flex items-end justify-between gap-4 mb-8",
					children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("div", {
						className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF8A00] mb-1",
						children: [/* @__PURE__ */ jsxDEV(Newspaper, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 362,
							columnNumber: 19
						}, this), /* @__PURE__ */ jsxDEV("span", { children: "CariKabar" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 363,
							columnNumber: 19
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 361,
						columnNumber: 17
					}, this), /* @__PURE__ */ jsxDEV("h2", {
						className: "text-2xl font-bold text-[#082B65] dark:text-white",
						children: "Berita & Kabar Terkini"
					}, void 0, false, {
						fileName: _jsxFileName$30,
						lineNumber: 365,
						columnNumber: 17
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 360,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV(Link, {
						to: "/carikabar",
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
						children: [/* @__PURE__ */ jsxDEV("span", { children: "Semua Berita" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 373,
							columnNumber: 17
						}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 374,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 369,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$30,
					lineNumber: 359,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-5",
					children: newsList.map((n) => /* @__PURE__ */ jsxDEV("article", {
						className: `border border-[#E5EAF1] dark:border-slate-800 ${n.imageUrl ? "rounded-t-none rounded-b-xl" : "rounded-xl"} bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`,
						children: /* @__PURE__ */ jsxDEV("div", { children: [n.imageUrl && /* @__PURE__ */ jsxDEV(Link, {
							to: `/carikabar/${n.slug}`,
							className: "block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800",
							children: /* @__PURE__ */ jsxDEV("img", {
								src: n.imageUrl,
								alt: n.title,
								className: "w-full h-auto object-contain rounded-none",
								referrerPolicy: "no-referrer"
							}, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 391,
								columnNumber: 25
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 387,
							columnNumber: 23
						}, this), /* @__PURE__ */ jsxDEV("div", {
							className: "p-4",
							children: [
								/* @__PURE__ */ jsxDEV("p", {
									className: "text-xs text-[#687386] dark:text-slate-400",
									children: [
										/* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#082B65] dark:text-blue-300",
											children: n.categoryName
										}, void 0, false, {
											fileName: _jsxFileName$30,
											lineNumber: 401,
											columnNumber: 25
										}, this),
										" ",
										"· ",
										formatIndonesianDate(n.publishedAt || n.createdAt)
									]
								}, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 400,
									columnNumber: 23
								}, this),
								/* @__PURE__ */ jsxDEV(Link, {
									to: `/carikabar/${n.slug}`,
									className: "block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5 leading-snug",
									children: n.title
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 406,
									columnNumber: 23
								}, this),
								/* @__PURE__ */ jsxDEV("p", {
									className: "text-xs text-[#687386] dark:text-slate-400 mt-1.5 line-clamp-2",
									children: n.summary
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 412,
									columnNumber: 23
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 399,
							columnNumber: 21
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 385,
							columnNumber: 19
						}, this)
					}, n.id, false, {
						fileName: _jsxFileName$30,
						lineNumber: 379,
						columnNumber: 17
					}, this))
				}, void 0, false, {
					fileName: _jsxFileName$30,
					lineNumber: 377,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$30,
				lineNumber: 358,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 357,
			columnNumber: 9
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "flex items-end justify-between gap-4 mb-8",
					children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
						className: "text-2xl font-bold text-[#082B65] dark:text-white",
						children: "Perusahaan Terverifikasi"
					}, void 0, false, {
						fileName: _jsxFileName$30,
						lineNumber: 428,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Profil instansi dan perusahaan yang telah diverifikasi identitasnya oleh tim kami."
					}, void 0, false, {
						fileName: _jsxFileName$30,
						lineNumber: 431,
						columnNumber: 15
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 427,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV(Link, {
						to: "/perusahaan",
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
						children: [/* @__PURE__ */ jsxDEV("span", { children: "Daftar Perusahaan" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 439,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 440,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 435,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$30,
					lineNumber: 426,
					columnNumber: 11
				}, this), loading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
					rows: 3,
					variant: "cards"
				}, void 0, false, {
					fileName: _jsxFileName$30,
					lineNumber: 445,
					columnNumber: 13
				}, this) : companies.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
					title: "Belum Ada Perusahaan Terverifikasi",
					description: "Perusahaan yang telah mendaftar dan lolos verifikasi administrator akan tampil di sini.",
					actionLabel: "Lihat Semua Perusahaan",
					actionTo: "/perusahaan"
				}, void 0, false, {
					fileName: _jsxFileName$30,
					lineNumber: 447,
					columnNumber: 13
				}, this) : /* @__PURE__ */ jsxDEV("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
					children: companies.map((company) => /* @__PURE__ */ jsxDEV(CompanyCard, { company }, company.uid, false, {
						fileName: _jsxFileName$30,
						lineNumber: 456,
						columnNumber: 17
					}, this))
				}, void 0, false, {
					fileName: _jsxFileName$30,
					lineNumber: 454,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$30,
				lineNumber: 425,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 424,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: /* @__PURE__ */ jsxDEV("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "lg:col-span-5",
						children: [/* @__PURE__ */ jsxDEV("h2", {
							className: "text-2xl font-bold text-[#082B65] dark:text-white",
							children: "Cara Menggunakan CariKerjaan.web.id"
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 467,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("p", {
							className: "mt-2 text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
							children: "Dirancang agar pencari kerja dan penerbit lowongan dapat terhubung secara cepat, terstruktur, dan aman."
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 470,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 466,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "lg:col-span-7 divide-y divide-[#E5EAF1] dark:divide-slate-800 border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsxDEV("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "01."
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 476,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Cari Lowongan Sesuai Keahlian & Lokasi"
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 478,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Gunakan filter provinsi, kabupaten/kota, pendidikan, jenis pekerjaan, dan sistem kerja tanpa harus login terlebih dahulu."
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 481,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 477,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 475,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("div", {
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsxDEV("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "02."
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 487,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Daftar & Lengkapi Profil Kerja"
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 489,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Daftar dengan Google, lengkapi data diri dan foto formal, serta simpan CV secara privat tanpa biaya apa pun."
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 492,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 488,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 486,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("div", {
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsxDEV("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "03."
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 498,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Lamar Langsung ke WhatsApp Perusahaan"
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 500,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Tekan Lamar Sekarang pada detail lowongan untuk membuka pesan lamaran terstruktur langsung menuju kontak WhatsApp perusahaan."
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 503,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 499,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 497,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 474,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$30,
					lineNumber: 465,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$30,
				lineNumber: 464,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 463,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#082B65] text-white",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14 flex flex-col lg:flex-row lg:items-center justify-between gap-6",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "max-w-2xl",
					children: [
						/* @__PURE__ */ jsxDEV("div", {
							className: "inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00] mb-2",
							children: [/* @__PURE__ */ jsxDEV(Building2, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 517,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("span", { children: "Untuk Perusahaan & Penerbit Lowongan" }, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 518,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 516,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("h2", {
							className: "text-2xl sm:text-3xl font-bold leading-snug",
							children: "Rekrut Talenta Terbaik di Seluruh Indonesia"
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 520,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("p", {
							className: "mt-2 text-sm sm:text-base text-white/80 leading-relaxed",
							children: "Dapatkan ID perusahaan CKWI unik, kelola seluruh lowongan dalam satu dashboard terpusat, dan jangkau kandidat yang siap bekerja."
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 523,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$30,
					lineNumber: 515,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "flex items-center gap-3 shrink-0",
					children: /* @__PURE__ */ jsxDEV(Link, {
						to: "/daftar",
						className: "inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap",
						children: [/* @__PURE__ */ jsxDEV("span", {
							className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ jsxDEV(GoogleLogo, { className: "w-3.5 h-3.5" }, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 533,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 532,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("span", { children: "Daftar & Pasang Lowongan" }, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 535,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 528,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$30,
					lineNumber: 527,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$30,
				lineNumber: 514,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 513,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "lg:col-span-7",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center justify-between mb-6",
						children: [/* @__PURE__ */ jsxDEV("h2", {
							className: "text-xl font-bold text-[#082B65] dark:text-white",
							children: "Artikel Karir Terbaru"
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 545,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV(Link, {
							to: "/artikel",
							className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
							children: "Semua Artikel"
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 548,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$30,
						lineNumber: 544,
						columnNumber: 13
					}, this), articles.length === 0 ? /* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-6 bg-[#F3F6FA] dark:bg-slate-900 text-sm text-[#687386] dark:text-slate-400",
						children: "Belum ada artikel yang diterbitkan saat ini."
					}, void 0, false, {
						fileName: _jsxFileName$30,
						lineNumber: 556,
						columnNumber: 15
					}, this) : /* @__PURE__ */ jsxDEV("div", {
						className: "space-y-4",
						children: articles.map((art) => /* @__PURE__ */ jsxDEV("article", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start gap-4 bg-white dark:bg-slate-900",
							children: [art.thumbnailUrl && /* @__PURE__ */ jsxDEV("img", {
								src: art.thumbnailUrl,
								alt: art.title,
								className: "w-full sm:w-44 h-auto object-contain rounded-none border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800 shrink-0",
								referrerPolicy: "no-referrer"
							}, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 567,
								columnNumber: 23
							}, this), /* @__PURE__ */ jsxDEV("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ jsxDEV("p", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: [
											art.author,
											" · ",
											formatIndonesianDate(art.publishedAt || art.createdAt)
										]
									}, void 0, true, {
										fileName: _jsxFileName$30,
										lineNumber: 575,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ jsxDEV(Link, {
										to: `/artikel/${art.slug}`,
										className: "block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1",
										children: art.title
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 578,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ jsxDEV("p", {
										className: "text-sm text-[#687386] dark:text-slate-400 mt-1 line-clamp-2",
										children: art.summary
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 584,
										columnNumber: 23
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 574,
								columnNumber: 21
							}, this)]
						}, art.id, true, {
							fileName: _jsxFileName$30,
							lineNumber: 562,
							columnNumber: 19
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$30,
						lineNumber: 560,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$30,
					lineNumber: 543,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "lg:col-span-5",
					children: [
						/* @__PURE__ */ jsxDEV("div", {
							className: "flex items-center justify-between mb-6",
							children: [/* @__PURE__ */ jsxDEV("h2", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Pengumuman Terbaru"
							}, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 596,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV(Link, {
								to: "/pengumuman",
								className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
								children: "Semua Pengumuman"
							}, void 0, false, {
								fileName: _jsxFileName$30,
								lineNumber: 599,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$30,
							lineNumber: 595,
							columnNumber: 13
						}, this),
						announcements.length === 0 ? /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-6 bg-[#F3F6FA] dark:bg-slate-900 text-sm text-[#687386] dark:text-slate-400",
							children: "Belum ada pengumuman resmi terbaru."
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 607,
							columnNumber: 15
						}, this) : /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl divide-y divide-[#E5EAF1] dark:divide-slate-800 bg-white dark:bg-slate-900",
							children: announcements.map((ann) => /* @__PURE__ */ jsxDEV("div", {
								className: "p-4",
								children: [/* @__PURE__ */ jsxDEV("div", {
									className: "flex items-center gap-2 text-xs text-[#687386] dark:text-slate-400",
									children: [
										/* @__PURE__ */ jsxDEV(Megaphone, { className: "w-3.5 h-3.5 text-[#FF8A00]" }, void 0, false, {
											fileName: _jsxFileName$30,
											lineNumber: 615,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("span", {
											className: "capitalize font-semibold text-[#082B65] dark:text-blue-300",
											children: ["Prioritas ", ann.priority]
										}, void 0, true, {
											fileName: _jsxFileName$30,
											lineNumber: 616,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("span", {
											"aria-hidden": "true",
											children: "·"
										}, void 0, false, {
											fileName: _jsxFileName$30,
											lineNumber: 619,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("span", { children: formatIndonesianDate(ann.publishedAt || ann.createdAt) }, void 0, false, {
											fileName: _jsxFileName$30,
											lineNumber: 620,
											columnNumber: 23
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 614,
									columnNumber: 21
								}, this), /* @__PURE__ */ jsxDEV(Link, {
									to: `/pengumuman/${ann.slug}`,
									className: "block text-sm font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5",
									children: ann.title
								}, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 622,
									columnNumber: 21
								}, this)]
							}, ann.id, true, {
								fileName: _jsxFileName$30,
								lineNumber: 613,
								columnNumber: 19
							}, this))
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 611,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ jsxDEV("div", {
							className: "mt-6 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 bg-[#F3F6FA] dark:bg-slate-900",
							children: /* @__PURE__ */ jsxDEV("div", {
								className: "flex items-start gap-3",
								children: [/* @__PURE__ */ jsxDEV(ShieldCheck, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" }, void 0, false, {
									fileName: _jsxFileName$30,
									lineNumber: 635,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("div", { children: [
									/* @__PURE__ */ jsxDEV("h3", {
										className: "text-sm font-bold text-[#182338] dark:text-white",
										children: "Waspada Penipuan Rekrutmen"
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 637,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ jsxDEV("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
										children: "Jangan pernah membayar biaya administrasi atau transfer uang dalam proses rekrutmen. Laporkan lowongan mencurigakan secara langsung."
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 640,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ jsxDEV(Link, {
										to: "/laporan",
										className: "inline-block mt-2.5 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
										children: "Buka Halaman Pelaporan"
									}, void 0, false, {
										fileName: _jsxFileName$30,
										lineNumber: 643,
										columnNumber: 19
									}, this)
								] }, void 0, true, {
									fileName: _jsxFileName$30,
									lineNumber: 636,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$30,
								lineNumber: 634,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$30,
							lineNumber: 633,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$30,
					lineNumber: 594,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$30,
				lineNumber: 542,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 541,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "home"
		}, void 0, false, {
			fileName: _jsxFileName$30,
			lineNumber: 656,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$30,
		lineNumber: 137,
		columnNumber: 5
	}, this);
}
// src/components/common/Breadcrumb.tsx
var _jsxFileName$29 = "/app/applet/src/components/common/Breadcrumb.tsx";
function Breadcrumb({ items }) {
	return /* @__PURE__ */ jsxDEV("nav", {
		"aria-label": "Breadcrumb",
		className: "flex items-center flex-wrap gap-1.5 text-xs text-[#687386] dark:text-slate-400 mb-5",
		children: items.map((item, index) => {
			const isLast = index === items.length - 1;
			return /* @__PURE__ */ jsxDEV("span", {
				className: "inline-flex items-center gap-1.5",
				children: [index > 0 && /* @__PURE__ */ jsxDEV(ChevronRight, {
					className: "w-3.5 h-3.5 text-[#687386] dark:text-slate-500",
					"aria-hidden": "true"
				}, void 0, false, {
					fileName: _jsxFileName$29,
					lineNumber: 16,
					columnNumber: 27
				}, this), item.to && !isLast ? /* @__PURE__ */ jsxDEV(Link, {
					to: item.to,
					className: "hover:text-[#082B65] dark:hover:text-sky-300 transition-colors",
					children: item.label
				}, void 0, false, {
					fileName: _jsxFileName$29,
					lineNumber: 18,
					columnNumber: 15
				}, this) : /* @__PURE__ */ jsxDEV("span", {
					className: isLast ? "text-[#182338] dark:text-slate-100 font-medium" : "",
					children: item.label
				}, void 0, false, {
					fileName: _jsxFileName$29,
					lineNumber: 22,
					columnNumber: 15
				}, this)]
			}, `${item.label}-${index}`, true, {
				fileName: _jsxFileName$29,
				lineNumber: 15,
				columnNumber: 11
			}, this);
		})
	}, void 0, false, {
		fileName: _jsxFileName$29,
		lineNumber: 11,
		columnNumber: 5
	}, this);
}
// src/components/common/ErrorState.tsx
var _jsxFileName$28 = "/app/applet/src/components/common/ErrorState.tsx";
function ErrorState({ title = "Gagal Memuat Data", message, onRetry }) {
	return /* @__PURE__ */ jsxDEV("div", {
		className: "border border-[#FECACA] dark:border-red-900/60 rounded-xl bg-[#FEF2F2] dark:bg-red-950/30 p-6 text-center max-w-xl mx-auto",
		children: [
			/* @__PURE__ */ jsxDEV("div", {
				className: "w-10 h-10 rounded-lg bg-white dark:bg-slate-900 border border-[#FECACA] dark:border-red-800/60 text-[#B91C1C] dark:text-red-400 flex items-center justify-center mx-auto mb-3",
				children: /* @__PURE__ */ jsxDEV(AlertCircle, { className: "w-5 h-5" }, void 0, false, {
					fileName: _jsxFileName$28,
					lineNumber: 15,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$28,
				lineNumber: 14,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("h3", {
				className: "text-base font-bold text-[#991B1B] dark:text-red-300 mb-1",
				children: title
			}, void 0, false, {
				fileName: _jsxFileName$28,
				lineNumber: 17,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("p", {
				className: "text-sm text-[#7F1D1D] dark:text-red-200/80 mb-4",
				children: message
			}, void 0, false, {
				fileName: _jsxFileName$28,
				lineNumber: 18,
				columnNumber: 7
			}, this),
			onRetry && /* @__PURE__ */ jsxDEV("button", {
				type: "button",
				onClick: onRetry,
				className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-sm font-semibold hover:bg-[#991B1B] transition-colors",
				children: [/* @__PURE__ */ jsxDEV(RotateCcw, { className: "w-4 h-4" }, void 0, false, {
					fileName: _jsxFileName$28,
					lineNumber: 25,
					columnNumber: 11
				}, this), "Coba Lagi"]
			}, void 0, true, {
				fileName: _jsxFileName$28,
				lineNumber: 20,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$28,
		lineNumber: 13,
		columnNumber: 5
	}, this);
}
// src/components/common/Pagination.tsx
var _jsxFileName$27 = "/app/applet/src/components/common/Pagination.tsx";
function Pagination({ currentPage, hasPrev, hasNext, onPrev, onNext, loading = false }) {
	if (!hasPrev && !hasNext && currentPage <= 1) return null;
	return /* @__PURE__ */ jsxDEV("div", {
		className: "flex items-center justify-between pt-6 border-t border-[#E5EAF1] dark:border-slate-800",
		children: [/* @__PURE__ */ jsxDEV("span", {
			className: "text-sm text-[#687386] dark:text-slate-400 tabular-nums",
			children: ["Halaman ", currentPage]
		}, void 0, true, {
			fileName: _jsxFileName$27,
			lineNumber: 24,
			columnNumber: 7
		}, this), /* @__PURE__ */ jsxDEV("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsxDEV("button", {
				type: "button",
				disabled: !hasPrev || loading,
				onClick: onPrev,
				className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors",
				children: [/* @__PURE__ */ jsxDEV(ChevronLeft, { className: "w-4 h-4" }, void 0, false, {
					fileName: _jsxFileName$27,
					lineNumber: 34,
					columnNumber: 11
				}, this), "Sebelumnya"]
			}, void 0, true, {
				fileName: _jsxFileName$27,
				lineNumber: 28,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("button", {
				type: "button",
				disabled: !hasNext || loading,
				onClick: onNext,
				className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors",
				children: ["Berikutnya", /* @__PURE__ */ jsxDEV(ChevronRight, { className: "w-4 h-4" }, void 0, false, {
					fileName: _jsxFileName$27,
					lineNumber: 44,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$27,
				lineNumber: 37,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$27,
			lineNumber: 27,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$27,
		lineNumber: 23,
		columnNumber: 5
	}, this);
}
// src/components/jobs/FilterPanel.tsx
var _jsxFileName$26 = "/app/applet/src/components/jobs/FilterPanel.tsx";
var fieldCls = "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm text-[#182338] dark:text-slate-100 bg-white dark:bg-slate-800 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$5 = "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
function FilterPanel({ filters, categories, categoryItems, onChange, onReset }) {
	const updateField = (key, value) => {
		onChange({
			...filters,
			[key]: value
		});
	};
	const activeSubcategories = (filters.category ? (categoryItems || []).find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(filters.category || "")) || DEFAULT_JOB_CATEGORIES.find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(filters.category || "")) : void 0)?.subcategories || [];
	return /* @__PURE__ */ jsxDEV("aside", {
		className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-5 space-y-5",
		children: [/* @__PURE__ */ jsxDEV("div", {
			className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1] dark:border-slate-800",
			children: [/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-center gap-2 text-sm font-bold text-[#082B65] dark:text-white",
				children: [/* @__PURE__ */ jsxDEV(Filter, { className: "w-4 h-4" }, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 53,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("span", { children: "Filter Lowongan" }, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 54,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$26,
				lineNumber: 52,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("button", {
				type: "button",
				onClick: onReset,
				className: "inline-flex items-center gap-1 text-xs font-semibold text-[#FF8A00] hover:text-[#E67C00] whitespace-nowrap",
				children: [/* @__PURE__ */ jsxDEV(RotateCcw, { className: "w-3.5 h-3.5" }, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 61,
					columnNumber: 11
				}, this), "Reset Filter"]
			}, void 0, true, {
				fileName: _jsxFileName$26,
				lineNumber: 56,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$26,
			lineNumber: 51,
			columnNumber: 7
		}, this), /* @__PURE__ */ jsxDEV("div", {
			className: "space-y-4",
			children: [
				/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-province",
					className: labelCls$5,
					children: "Provinsi"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 68,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("select", {
					id: "filter-province",
					value: filters.province || "",
					onChange: (e) => updateField("province", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsxDEV("option", {
						value: "",
						children: "Semua Provinsi"
					}, void 0, false, {
						fileName: _jsxFileName$26,
						lineNumber: 77,
						columnNumber: 13
					}, this), INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsxDEV("option", {
						value: prov,
						children: prov
					}, prov, false, {
						fileName: _jsxFileName$26,
						lineNumber: 79,
						columnNumber: 15
					}, this))]
				}, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 71,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 67,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-city",
					className: labelCls$5,
					children: "Kabupaten / Kota"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 87,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("input", {
					id: "filter-city",
					type: "text",
					value: filters.city || "",
					onChange: (e) => updateField("city", e.target.value),
					placeholder: "Contoh: Indramayu, Bandung",
					className: fieldCls
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 90,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 86,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-category",
					className: labelCls$5,
					children: "Kategori Pekerjaan"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 101,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("select", {
					id: "filter-category",
					value: filters.category || "",
					onChange: (e) => onChange({
						...filters,
						category: e.target.value,
						subcategory: ""
					}),
					className: fieldCls,
					children: [/* @__PURE__ */ jsxDEV("option", {
						value: "",
						children: "Semua Kategori"
					}, void 0, false, {
						fileName: _jsxFileName$26,
						lineNumber: 112,
						columnNumber: 13
					}, this), categories.map((cat) => /* @__PURE__ */ jsxDEV("option", {
						value: cat,
						children: cat
					}, cat, false, {
						fileName: _jsxFileName$26,
						lineNumber: 114,
						columnNumber: 15
					}, this))]
				}, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 104,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 100,
					columnNumber: 9
				}, this),
				activeSubcategories.length > 0 && /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-subcategory",
					className: labelCls$5,
					children: "Subkategori Pekerjaan"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 123,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("select", {
					id: "filter-subcategory",
					value: filters.subcategory || "",
					onChange: (e) => updateField("subcategory", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsxDEV("option", {
						value: "",
						children: "Semua Subkategori"
					}, void 0, false, {
						fileName: _jsxFileName$26,
						lineNumber: 132,
						columnNumber: 15
					}, this), activeSubcategories.map((sub) => /* @__PURE__ */ jsxDEV("option", {
						value: sub,
						children: sub
					}, sub, false, {
						fileName: _jsxFileName$26,
						lineNumber: 134,
						columnNumber: 17
					}, this))]
				}, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 126,
					columnNumber: 13
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 122,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-education",
					className: labelCls$5,
					children: "Pendidikan Minimal"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 143,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("select", {
					id: "filter-education",
					value: filters.education || "",
					onChange: (e) => updateField("education", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsxDEV("option", {
						value: "",
						children: "Semua Pendidikan"
					}, void 0, false, {
						fileName: _jsxFileName$26,
						lineNumber: 152,
						columnNumber: 13
					}, this), EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsxDEV("option", {
						value: lvl,
						children: lvl
					}, lvl, false, {
						fileName: _jsxFileName$26,
						lineNumber: 154,
						columnNumber: 15
					}, this))]
				}, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 146,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 142,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-jobType",
					className: labelCls$5,
					children: "Jenis Pekerjaan"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 162,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("select", {
					id: "filter-jobType",
					value: filters.jobType || "",
					onChange: (e) => updateField("jobType", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsxDEV("option", {
						value: "",
						children: "Semua Jenis"
					}, void 0, false, {
						fileName: _jsxFileName$26,
						lineNumber: 171,
						columnNumber: 13
					}, this), JOB_TYPES.map((t) => /* @__PURE__ */ jsxDEV("option", {
						value: t,
						children: t
					}, t, false, {
						fileName: _jsxFileName$26,
						lineNumber: 173,
						columnNumber: 15
					}, this))]
				}, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 165,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 161,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-workSystem",
					className: labelCls$5,
					children: "Sistem Kerja"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 181,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("select", {
					id: "filter-workSystem",
					value: filters.workSystem || "",
					onChange: (e) => updateField("workSystem", e.target.value),
					className: fieldCls,
					children: [/* @__PURE__ */ jsxDEV("option", {
						value: "",
						children: "Semua Sistem"
					}, void 0, false, {
						fileName: _jsxFileName$26,
						lineNumber: 190,
						columnNumber: 13
					}, this), WORK_SYSTEMS.map((ws) => /* @__PURE__ */ jsxDEV("option", {
						value: ws,
						children: ws
					}, ws, false, {
						fileName: _jsxFileName$26,
						lineNumber: 192,
						columnNumber: 15
					}, this))]
				}, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 184,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 180,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-salary",
					className: labelCls$5,
					children: "Gaji Minimal (IDR)"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 200,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("select", {
					id: "filter-salary",
					value: filters.minSalary || 0,
					onChange: (e) => updateField("minSalary", Number(e.target.value)),
					className: fieldCls,
					children: [
						/* @__PURE__ */ jsxDEV("option", {
							value: 0,
							children: "Semua Kisaran Gaji"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 209,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("option", {
							value: 25e5,
							children: "Minimal Rp 2.500.000"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 210,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("option", {
							value: 4e6,
							children: "Minimal Rp 4.000.000"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 211,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("option", {
							value: 6e6,
							children: "Minimal Rp 6.000.000"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 212,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("option", {
							value: 1e7,
							children: "Minimal Rp 10.000.000"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 213,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 203,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 199,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
					htmlFor: "filter-date",
					className: labelCls$5,
					children: "Tanggal Publikasi"
				}, void 0, false, {
					fileName: _jsxFileName$26,
					lineNumber: 218,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("select", {
					id: "filter-date",
					value: filters.publishedWithinDays || 0,
					onChange: (e) => updateField("publishedWithinDays", Number(e.target.value)),
					className: fieldCls,
					children: [
						/* @__PURE__ */ jsxDEV("option", {
							value: 0,
							children: "Kapan Saja"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 227,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("option", {
							value: 1,
							children: "24 Jam Terakhir"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 228,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("option", {
							value: 7,
							children: "7 Hari Terakhir"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 229,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("option", {
							value: 30,
							children: "30 Hari Terakhir"
						}, void 0, false, {
							fileName: _jsxFileName$26,
							lineNumber: 230,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 221,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$26,
					lineNumber: 217,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$26,
			lineNumber: 66,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$26,
		lineNumber: 50,
		columnNumber: 5
	}, this);
}
// src/pages/JobsPage.tsx
var _jsxFileName$25 = "/app/applet/src/pages/JobsPage.tsx";
function JobsPage() {
	const [searchParams, setSearchParams] = useSearchParams();
	const [filters, setFilters] = useState(() => ({
		query: searchParams.get("q") || "",
		province: searchParams.get("provinsi") || "",
		category: searchParams.get("kategori") || "",
		subcategory: searchParams.get("sub") || ""
	}));
	const [categories, setCategories] = useState([]);
	const [categoryItems, setCategoryItems] = useState([]);
	const [jobs, setJobs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [cursorStack, setCursorStack] = useState([null]);
	const [currentPage, setCurrentPage] = useState(1);
	const [hasMore, setHasMore] = useState(false);
	useEffect(() => {
		getActiveCategories().then((list) => {
			setCategoryItems(list);
			setCategories(list.map((c) => c.name));
		}).catch(() => {});
	}, []);
	const loadJobs = useCallback(async (pageIdx, cursor, activeFilters) => {
		setLoading(true);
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
			setError(err instanceof Error ? err.message : "Gagal memuat daftar lowongan.");
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		loadJobs(1, null, filters);
	}, [filters, loadJobs]);
	const handleFilterChange = (next) => {
		setCurrentPage(1);
		setCursorStack([null]);
		setFilters(next);
		const params = new URLSearchParams();
		if (next.query) params.set("q", next.query);
		if (next.province) params.set("provinsi", next.province);
		if (next.category) params.set("kategori", next.category);
		if (next.subcategory) params.set("sub", next.subcategory);
		setSearchParams(params);
	};
	const handleReset = () => {
		setCurrentPage(1);
		setCursorStack([null]);
		setFilters({});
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Cari Lowongan Kerja Terbaru di Indonesia",
			description: "Temukan ribuan lowongan pekerjaan terbaru di seluruh Indonesia berdasarkan lokasi, pendidikan, gaji, sistem kerja, dan kategori.",
			canonicalPath: "/lowongan"
		}, void 0, false, {
			fileName: _jsxFileName$25,
			lineNumber: 108,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Lowongan Kerja" }] }, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 116,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Cari Lowongan Pekerjaan"
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 117,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-1 mb-6",
						children: "Gunakan kata kunci dan filter di bawah untuk menyaring peluang kerja yang paling sesuai."
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 120,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV(SearchBar, {
						initialQuery: filters.query || "",
						initialProvince: filters.province || "",
						onSearch: ({ query, province }) => handleFilterChange({
							...filters,
							query,
							province
						})
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 123,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$25,
				lineNumber: 115,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$25,
			lineNumber: 114,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(RealLoadingBar, { active: loading }, void 0, false, {
			fileName: _jsxFileName$25,
			lineNumber: 133,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "jobs"
		}, void 0, false, {
			fileName: _jsxFileName$25,
			lineNumber: 134,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "lg:col-span-3",
					children: /* @__PURE__ */ jsxDEV(FilterPanel, {
						filters,
						categories,
						categoryItems,
						onChange: handleFilterChange,
						onReset: handleReset
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 139,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$25,
					lineNumber: 138,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "lg:col-span-9 space-y-6",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center justify-between flex-wrap gap-2",
						children: [/* @__PURE__ */ jsxDEV("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 tabular-nums",
							children: [
								"Menampilkan ",
								jobs.length,
								" lowongan aktif terverifikasi moderasi"
							]
						}, void 0, true, {
							fileName: _jsxFileName$25,
							lineNumber: 150,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV(Link, {
							to: "/kategori",
							className: "text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
							children: "Jelajahi Semua 40 Kategori →"
						}, void 0, false, {
							fileName: _jsxFileName$25,
							lineNumber: 153,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$25,
						lineNumber: 149,
						columnNumber: 13
					}, this), error ? /* @__PURE__ */ jsxDEV(ErrorState, {
						message: error,
						onRetry: () => loadJobs(currentPage, cursorStack[currentPage - 1] || null, filters)
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 162,
						columnNumber: 15
					}, this) : loading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
						rows: 6,
						variant: "cards"
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 167,
						columnNumber: 15
					}, this) : jobs.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
						title: "Lowongan Tidak Ditemukan",
						description: "Tidak ada lowongan aktif yang cocok dengan kriteria pencarian saat ini. Coba ubah atau atur ulang filter.",
						actionLabel: "Reset Semua Filter",
						onAction: handleReset
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 169,
						columnNumber: 15
					}, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-5",
						children: jobs.map((job) => /* @__PURE__ */ jsxDEV(JobCard, { job }, job.id, false, {
							fileName: _jsxFileName$25,
							lineNumber: 179,
							columnNumber: 21
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 177,
						columnNumber: 17
					}, this), /* @__PURE__ */ jsxDEV(Pagination, {
						currentPage,
						hasPrev: currentPage > 1,
						hasNext: hasMore,
						onPrev: handlePrev,
						onNext: handleNext,
						loading
					}, void 0, false, {
						fileName: _jsxFileName$25,
						lineNumber: 182,
						columnNumber: 17
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$25,
						lineNumber: 176,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$25,
					lineNumber: 148,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$25,
				lineNumber: 137,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$25,
			lineNumber: 136,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "jobs"
		}, void 0, false, {
			fileName: _jsxFileName$25,
			lineNumber: 196,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$25,
		lineNumber: 107,
		columnNumber: 5
	}, this);
}
// src/pages/JobDetailPage.tsx
var _jsxFileName$24 = "/app/applet/src/pages/JobDetailPage.tsx";
function JobDetailPage() {
	const { slug } = useParams();
	const navigate = useNavigate();
	const { firebaseUser, userAccount, jobSeekerProfile } = useAuth();
	const [job, setJob] = useState(null);
	const [related, setRelated] = useState([]);
	const [saved, setSaved] = useState(false);
	const [loading, setLoading] = useState(true);
	const [savingJob, setSavingJob] = useState(false);
	const [feedback, setFeedback] = useState(null);
	useEffect(() => {
		let active = true;
		async function loadDetail() {
			if (!slug) {
				setLoading(false);
				return;
			}
			setLoading(true);
			try {
				const found = await getJobBySlug(slug);
				if (!active) return;
				setJob(found);
				if (found) {
					fetch(`/api/jobs/${found.id}/view`, { method: "POST" }).catch(() => {});
					const rel = await getRelatedJobs(found.category, found.id);
					if (active) setRelated(rel);
				}
			} catch {
				if (active) setJob(null);
			} finally {
				if (active) setLoading(false);
			}
		}
		loadDetail();
		return () => {
			active = false;
		};
	}, [slug]);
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
	const handleApplyWhatsapp = () => {
		if (!job) return;
		if (!firebaseUser) {
			navigate(`/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
			return;
		}
		if (userAccount?.role === "employer") {
			setFeedback("Akun Penerbit Lowongan tidak dapat melamar pekerjaan. Gunakan akun Pencari Kerja.");
			return;
		}
		if (!jobSeekerProfile) {
			navigate(`/onboarding/pencari-kerja?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
			return;
		}
		const whatsappUrl = buildJobApplicationWhatsappUrl({
			targetWhatsapp: job.whatsappNumber,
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
	if (loading) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, { variant: "detail" }, void 0, false, {
			fileName: _jsxFileName$24,
			lineNumber: 178,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$24,
		lineNumber: 177,
		columnNumber: 7
	}, this);
	if (!job) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Lowongan Tidak Ditemukan",
			description: "Lowongan yang Anda cari tidak tersedia atau telah melewati batas waktu lamaran.",
			canonicalPath: `/lowongan/${slug || ""}`,
			noindex: true
		}, void 0, false, {
			fileName: _jsxFileName$24,
			lineNumber: 186,
			columnNumber: 9
		}, this), /* @__PURE__ */ jsxDEV(EmptyState, {
			title: "Lowongan Tidak Tersedia",
			description: "Lowongan ini mungkin telah ditutup, kedaluwarsa, atau belum disetujui untuk publik.",
			actionLabel: "Cari Lowongan Lain",
			actionTo: "/lowongan"
		}, void 0, false, {
			fileName: _jsxFileName$24,
			lineNumber: 192,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$24,
		lineNumber: 185,
		columnNumber: 7
	}, this);
	const logoSrc = optimizeCloudinaryUrl(job.companyLogoUrl, {
		width: 160,
		height: 160,
		crop: "fit"
	});
	const jobPostingSchema = {
		"@context": "https://schema.org",
		"@type": "JobPosting",
		title: job.title,
		description: `${job.description}\n\nPersyaratan:\n${job.requirements}`,
		datePosted: (job.publishedAt || job.createdAt).slice(0, 10),
		validThrough: `${job.deadline}T23:59:59+07:00`,
		employmentType: job.jobType.toUpperCase().replace(/\s+/g, "_"),
		hiringOrganization: {
			"@type": "Organization",
			name: job.companyName,
			logo: job.companyLogoUrl || void 0,
			sameAs: `${SITE_CONFIG.domain}/perusahaan/${job.companySlug}`
		},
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: `${job.title} di ${job.companyName}`,
			description: `Lowongan ${job.position} di ${job.companyName}, ${job.city}, ${job.province}. Pendidikan minimal ${job.minEducation}. Batas lamaran ${formatIndonesianDate(job.deadline)}.`,
			canonicalPath: `/lowongan/${job.slug}`,
			image: job.companyLogoUrl || void 0,
			structuredData: jobPostingSchema
		}, void 0, false, {
			fileName: _jsxFileName$24,
			lineNumber: 251,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "job_detail"
		}, void 0, false, {
			fileName: _jsxFileName$24,
			lineNumber: 259,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("div", {
			className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12",
			children: [/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [
				{
					label: "Beranda",
					to: "/beranda"
				},
				{
					label: "Lowongan",
					to: "/lowongan"
				},
				{ label: job.title }
			] }, void 0, false, {
				fileName: _jsxFileName$24,
				lineNumber: 262,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "lg:col-span-8 space-y-6",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-8",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
								children: [/* @__PURE__ */ jsxDEV("div", {
									className: "flex items-start gap-4",
									children: [logoSrc ? /* @__PURE__ */ jsxDEV("img", {
										src: logoSrc,
										alt: `Logo ${job.companyName}`,
										className: "w-16 h-16 rounded-xl object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1.5 shrink-0",
										referrerPolicy: "no-referrer"
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 276,
										columnNumber: 21
									}, this) : /* @__PURE__ */ jsxDEV("div", {
										className: "w-16 h-16 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
										children: /* @__PURE__ */ jsxDEV(Building2, { className: "w-7 h-7" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 284,
											columnNumber: 23
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 283,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h1", {
										className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white leading-snug",
										children: job.title
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 288,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("div", {
										className: "mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-sm",
										children: [
											/* @__PURE__ */ jsxDEV(Link, {
												to: `/perusahaan/${job.companySlug}`,
												className: "font-semibold text-[#182338] dark:text-slate-100 hover:text-[#082B65] dark:hover:text-blue-300 inline-flex items-center gap-1",
												children: [/* @__PURE__ */ jsxDEV("span", { children: job.companyName }, void 0, false, {
													fileName: _jsxFileName$24,
													lineNumber: 296,
													columnNumber: 25
												}, this), job.companyVerified && /* @__PURE__ */ jsxDEV(ShieldCheck, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400" }, void 0, false, {
													fileName: _jsxFileName$24,
													lineNumber: 298,
													columnNumber: 27
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$24,
												lineNumber: 292,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ jsxDEV("span", {
												className: "text-[#687386] dark:text-slate-500",
												"aria-hidden": "true",
												children: "·"
											}, void 0, false, {
												fileName: _jsxFileName$24,
												lineNumber: 301,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ jsxDEV("span", {
												className: "font-mono text-xs text-[#687386] dark:text-slate-400",
												children: job.companyId
											}, void 0, false, {
												fileName: _jsxFileName$24,
												lineNumber: 302,
												columnNumber: 23
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 291,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 287,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$24,
									lineNumber: 274,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("div", {
									className: "flex items-center gap-2 shrink-0",
									children: [/* @__PURE__ */ jsxDEV("button", {
										type: "button",
										disabled: savingJob,
										onClick: handleToggleSave,
										className: `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors disabled:opacity-60 ${saved ? "border-[#082B65] bg-[#082B65] text-white" : "border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700"}`,
										children: [/* @__PURE__ */ jsxDEV(Bookmark, { className: "w-4 h-4" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 318,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", { children: savingJob ? "Menyimpan..." : saved ? "Tersimpan" : "Simpan" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 319,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 308,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("button", {
										type: "button",
										onClick: handleShare,
										className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700",
										children: [/* @__PURE__ */ jsxDEV(Share2, { className: "w-4 h-4" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 326,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", { children: "Bagikan" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 327,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 321,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$24,
									lineNumber: 307,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$24,
								lineNumber: 273,
								columnNumber: 15
							}, this),
							feedback && /* @__PURE__ */ jsxDEV("div", {
								className: "mt-4 px-4 py-2.5 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#082B65] dark:text-blue-300",
								children: feedback
							}, void 0, false, {
								fileName: _jsxFileName$24,
								lineNumber: 333,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ jsxDEV("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-[#E5EAF1] dark:border-slate-800 text-sm",
								children: [
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsxDEV(MapPin, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 340,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("div", { children: [
											/* @__PURE__ */ jsxDEV("span", {
												className: "text-xs text-[#687386] dark:text-slate-400 block",
												children: "Lokasi Kerja"
											}, void 0, false, {
												fileName: _jsxFileName$24,
												lineNumber: 342,
												columnNumber: 21
											}, this),
											/* @__PURE__ */ jsxDEV("span", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: [
													job.district,
													", ",
													job.city,
													", ",
													job.province
												]
											}, void 0, true, {
												fileName: _jsxFileName$24,
												lineNumber: 343,
												columnNumber: 21
											}, this),
											/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
												children: job.workAddress
											}, void 0, false, {
												fileName: _jsxFileName$24,
												lineNumber: 346,
												columnNumber: 21
											}, this)
										] }, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 341,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 339,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsxDEV(Briefcase, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 351,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Jenis & Sistem Kerja"
										}, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 353,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: [
												job.jobType,
												" · ",
												job.workSystem
											]
										}, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 354,
											columnNumber: 21
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 352,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 350,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsxDEV(GraduationCap, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 361,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Pendidikan & Rentang Umur"
										}, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 363,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", {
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
										}, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 364,
											columnNumber: 21
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 362,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 360,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsxDEV(Calendar, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 371,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Publikasi & Batas Lamaran"
										}, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 373,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#182338] dark:text-white tabular-nums",
											children: [
												formatIndonesianDate(job.publishedAt || job.createdAt),
												" — s/d ",
												formatIndonesianDate(job.deadline)
											]
										}, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 374,
											columnNumber: 21
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 372,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 370,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsxDEV(Clock, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 381,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Estimasi Gaji"
										}, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 383,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#082B65] dark:text-blue-300 tabular-nums",
											children: formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)
										}, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 384,
											columnNumber: 21
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 382,
											columnNumber: 19
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 380,
										columnNumber: 17
									}, this),
									job.headcount && /* @__PURE__ */ jsxDEV("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsxDEV(Users, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 392,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Kebutuhan Tenaga Kerja"
										}, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 394,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#182338] dark:text-white tabular-nums",
											children: [job.headcount, " orang"]
										}, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 395,
											columnNumber: 23
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 393,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 391,
										columnNumber: 19
									}, this),
									job.category && /* @__PURE__ */ jsxDEV("div", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ jsxDEV(FolderTree, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 404,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Kategori Pekerjaan"
										}, void 0, false, {
											fileName: _jsxFileName$24,
											lineNumber: 406,
											columnNumber: 23
										}, this), (() => {
											const matchedCat = DEFAULT_JOB_CATEGORIES.find((c) => normalizeCategoryKey(c.name) === normalizeCategoryKey(job.category));
											const catSlug = matchedCat?.slug || generateSlug(job.category);
											return /* @__PURE__ */ jsxDEV("div", {
												className: "font-semibold text-[#082B65] dark:text-blue-300 flex flex-wrap items-center gap-x-1.5",
												children: [/* @__PURE__ */ jsxDEV(Link, {
													to: `/kategori/${catSlug}`,
													className: "hover:underline",
													children: matchedCat?.name || job.category
												}, void 0, false, {
													fileName: _jsxFileName$24,
													lineNumber: 414,
													columnNumber: 29
												}, this), job.subcategory && /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV("span", {
													className: "text-[#687386] dark:text-slate-500",
													"aria-hidden": "true",
													children: "/"
												}, void 0, false, {
													fileName: _jsxFileName$24,
													lineNumber: 419,
													columnNumber: 33
												}, this), /* @__PURE__ */ jsxDEV(Link, {
													to: `/kategori/${catSlug}?sub=${encodeURIComponent(job.subcategory)}`,
													className: "text-[#182338] dark:text-slate-200 hover:underline",
													children: job.subcategory
												}, void 0, false, {
													fileName: _jsxFileName$24,
													lineNumber: 420,
													columnNumber: 33
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$24,
													lineNumber: 418,
													columnNumber: 31
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$24,
												lineNumber: 413,
												columnNumber: 27
											}, this);
										})()] }, void 0, true, {
											fileName: _jsxFileName$24,
											lineNumber: 405,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 403,
										columnNumber: 19
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$24,
								lineNumber: 338,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("div", {
								className: "pt-6 space-y-6",
								children: [
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white mb-2.5",
										children: "Deskripsi Pekerjaan"
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 438,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("p", {
										className: "text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed",
										children: job.description
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 441,
										columnNumber: 19
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 437,
										columnNumber: 17
									}, this),
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white mb-2.5",
										children: "Persyaratan Pelamar"
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 447,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("p", {
										className: "text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed",
										children: job.requirements
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 450,
										columnNumber: 19
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 446,
										columnNumber: 17
									}, this),
									job.experience && /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white mb-1.5",
										children: "Pengalaman Kerja"
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 457,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("p", {
										className: "text-sm text-[#182338] dark:text-slate-200",
										children: job.experience
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 460,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$24,
										lineNumber: 456,
										columnNumber: 19
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$24,
								lineNumber: 436,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$24,
						lineNumber: 272,
						columnNumber: 13
					}, this), related.length > 0 && /* @__PURE__ */ jsxDEV("div", {
						className: "space-y-4",
						children: [/* @__PURE__ */ jsxDEV("h2", {
							className: "text-xl font-bold text-[#082B65] dark:text-white",
							children: "Lowongan Terkait"
						}, void 0, false, {
							fileName: _jsxFileName$24,
							lineNumber: 468,
							columnNumber: 17
						}, this), /* @__PURE__ */ jsxDEV("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-4",
							children: related.map((relJob) => /* @__PURE__ */ jsxDEV(JobCard, { job: relJob }, relJob.id, false, {
								fileName: _jsxFileName$24,
								lineNumber: 471,
								columnNumber: 21
							}, this))
						}, void 0, false, {
							fileName: _jsxFileName$24,
							lineNumber: 469,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$24,
						lineNumber: 467,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$24,
					lineNumber: 271,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("aside", {
					className: "lg:col-span-4 space-y-5 lg:sticky lg:top-24",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4",
						children: [
							/* @__PURE__ */ jsxDEV("h2", {
								className: "text-base font-bold text-[#082B65] dark:text-white",
								children: "Lamar Pekerjaan Ini"
							}, void 0, false, {
								fileName: _jsxFileName$24,
								lineNumber: 480,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-xs text-[#687386] dark:text-slate-300 leading-relaxed",
								children: "Lamaran dikirim langsung ke WhatsApp resmi perusahaan dengan format biodata otomatis dari profil CariKerjaan.web.id Anda."
							}, void 0, false, {
								fileName: _jsxFileName$24,
								lineNumber: 481,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: handleApplyWhatsapp,
								className: "w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
								children: [/* @__PURE__ */ jsxDEV(MessageCircle, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$24,
									lineNumber: 489,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Lamar Sekarang via WhatsApp" }, void 0, false, {
									fileName: _jsxFileName$24,
									lineNumber: 490,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$24,
								lineNumber: 484,
								columnNumber: 15
							}, this),
							!firebaseUser && /* @__PURE__ */ jsxDEV(Link, {
								to: `/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`,
								className: "w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-white hover:bg-[#E5EAF1] dark:hover:bg-slate-700 transition-colors",
								children: [/* @__PURE__ */ jsxDEV(GoogleLogo, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$24,
									lineNumber: 497,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Masuk / Daftar Pelamar" }, void 0, false, {
									fileName: _jsxFileName$24,
									lineNumber: 498,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$24,
								lineNumber: 493,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ jsxDEV(Link, {
								to: `/laporan?companyId=${encodeURIComponent(job.companyId)}&jobId=${encodeURIComponent(job.id)}`,
								className: "w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors",
								children: [/* @__PURE__ */ jsxDEV(Flag, { className: "w-3.5 h-3.5" }, void 0, false, {
									fileName: _jsxFileName$24,
									lineNumber: 505,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Laporkan Lowongan Bermasalah" }, void 0, false, {
									fileName: _jsxFileName$24,
									lineNumber: 506,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$24,
								lineNumber: 501,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$24,
						lineNumber: 479,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 space-y-3",
						children: [
							/* @__PURE__ */ jsxDEV("h3", {
								className: "text-sm font-bold text-[#182338] dark:text-white",
								children: "Informasi Perusahaan"
							}, void 0, false, {
								fileName: _jsxFileName$24,
								lineNumber: 511,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm font-semibold text-[#082B65] dark:text-blue-300",
								children: job.companyName
							}, void 0, false, {
								fileName: _jsxFileName$24,
								lineNumber: 512,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-xs font-mono text-[#687386] dark:text-slate-400",
								children: ["ID: ", job.companyId]
							}, void 0, true, {
								fileName: _jsxFileName$24,
								lineNumber: 513,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: [
									"Status Verifikasi:",
									" ",
									/* @__PURE__ */ jsxDEV("strong", {
										className: "text-[#182338] dark:text-white",
										children: job.companyVerified ? "Terverifikasi" : "Belum Terverifikasi"
									}, void 0, false, {
										fileName: _jsxFileName$24,
										lineNumber: 516,
										columnNumber: 17
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$24,
								lineNumber: 514,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV(Link, {
								to: `/perusahaan/${job.companySlug}`,
								className: "inline-block text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
								children: "Lihat Profil Perusahaan"
							}, void 0, false, {
								fileName: _jsxFileName$24,
								lineNumber: 520,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$24,
						lineNumber: 510,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$24,
					lineNumber: 478,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$24,
				lineNumber: 270,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$24,
			lineNumber: 261,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "job_detail"
		}, void 0, false, {
			fileName: _jsxFileName$24,
			lineNumber: 531,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$24,
		lineNumber: 250,
		columnNumber: 5
	}, this);
}
// src/pages/CategoriesPage.tsx
var _jsxFileName$23 = "/app/applet/src/pages/CategoriesPage.tsx";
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
	const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
	const [jobCounts, setJobCounts] = useState({});
	const [totalActiveJobs, setTotalActiveJobs] = useState(0);
	const [searchTerm, setSearchTerm] = useState("");
	const [loading, setLoading] = useState(true);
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Semua Kategori Pekerjaan Indonesia — CariKerjaan.web.id",
			description: "Telusuri 40 kategori pekerjaan profesional di Indonesia lengkap dengan subkategori dan jumlah lowongan aktif terbaru.",
			canonicalPath: "/kategori",
			structuredData
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 97,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8 lg:py-10",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kategori Pekerjaan" }] }, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 106,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4",
						children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h1", {
							className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
							children: "Direktori Kategori Pekerjaan"
						}, void 0, false, {
							fileName: _jsxFileName$23,
							lineNumber: 114,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("p", {
							className: "text-sm text-[#687386] dark:text-slate-300 mt-1.5 max-w-2xl",
							children: [
								"Temukan lowongan berdasarkan ",
								categories.length,
								" bidang pekerjaan utama dan subkategori profesi di seluruh Indonesia."
							]
						}, void 0, true, {
							fileName: _jsxFileName$23,
							lineNumber: 117,
							columnNumber: 15
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$23,
							lineNumber: 113,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("p", {
							className: "text-xs font-semibold text-[#082B65] dark:text-blue-300 tabular-nums",
							children: [totalActiveJobs, " lowongan aktif tersedia"]
						}, void 0, true, {
							fileName: _jsxFileName$23,
							lineNumber: 121,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$23,
						lineNumber: 112,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "mt-6 max-w-xl relative",
						children: [
							/* @__PURE__ */ jsxDEV(Search, {
								className: "w-4 h-4 text-[#687386] dark:text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none",
								"aria-hidden": "true"
							}, void 0, false, {
								fileName: _jsxFileName$23,
								lineNumber: 127,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("input", {
								type: "text",
								value: searchTerm,
								onChange: (e) => setSearchTerm(e.target.value),
								placeholder: "Cari kategori atau subkategori (misal: IT, Akuntansi, Barista, Admin)...",
								"aria-label": "Cari kategori pekerjaan",
								className: "w-full pl-10 pr-10 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#182338] dark:text-slate-100 placeholder:text-[#687386] dark:placeholder:text-slate-400 focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400"
							}, void 0, false, {
								fileName: _jsxFileName$23,
								lineNumber: 131,
								columnNumber: 13
							}, this),
							searchTerm && /* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: () => setSearchTerm(""),
								"aria-label": "Hapus pencarian kategori",
								className: "absolute right-3 top-1/2 -translate-y-1/2 text-[#687386] hover:text-[#182338] dark:text-slate-400 dark:hover:text-white",
								children: /* @__PURE__ */ jsxDEV(X, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$23,
									lineNumber: 146,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$23,
								lineNumber: 140,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$23,
						lineNumber: 126,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$23,
				lineNumber: 105,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 104,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(RealLoadingBar, { active: loading }, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 153,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "jobs"
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 154,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12",
			children: [/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-center justify-between gap-4 pb-4 border-b border-[#E5EAF1] dark:border-slate-800 mb-2",
				children: [/* @__PURE__ */ jsxDEV("p", {
					className: "text-xs text-[#687386] dark:text-slate-400 tabular-nums",
					children: [
						"Menampilkan ",
						filteredCategories.length,
						" dari ",
						categories.length,
						" kategori pekerjaan"
					]
				}, void 0, true, {
					fileName: _jsxFileName$23,
					lineNumber: 158,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV(Link, {
					to: "/lowongan",
					className: "inline-flex items-center gap-1 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
					children: [/* @__PURE__ */ jsxDEV("span", { children: "Lihat Semua Lowongan" }, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 165,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-3.5 h-3.5" }, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 166,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$23,
					lineNumber: 161,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$23,
				lineNumber: 157,
				columnNumber: 9
			}, this), filteredCategories.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
				title: "Kategori Tidak Ditemukan",
				description: `Tidak ada kategori atau subkategori yang cocok dengan kata kunci "${searchTerm}".`,
				actionLabel: "Tampilkan Semua Kategori",
				onAction: () => setSearchTerm("")
			}, void 0, false, {
				fileName: _jsxFileName$23,
				lineNumber: 171,
				columnNumber: 11
			}, this) : /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8",
				children: filteredCategories.map((cat) => {
					const count = lookupCategoryCount(jobCounts, cat);
					const subs = cat.subcategories || [];
					return /* @__PURE__ */ jsxDEV("div", {
						className: "py-4 border-b border-[#E5EAF1] dark:border-slate-800 flex flex-col justify-between gap-2",
						children: [/* @__PURE__ */ jsxDEV(Link, {
							to: `/kategori/${cat.slug}`,
							className: "group flex items-center justify-between gap-3",
							children: [/* @__PURE__ */ jsxDEV("span", {
								className: "inline-flex items-center gap-2.5 min-w-0",
								children: [/* @__PURE__ */ jsxDEV(CategoryIcon, {
									iconName: cat.iconName,
									className: "w-4 h-4 text-[#082B65] dark:text-blue-400 group-hover:text-[#FF8A00] transition-colors shrink-0"
								}, void 0, false, {
									fileName: _jsxFileName$23,
									lineNumber: 192,
									columnNumber: 23
								}, this), /* @__PURE__ */ jsxDEV("span", {
									className: "text-sm font-semibold text-[#182338] dark:text-slate-100 group-hover:text-[#082B65] dark:group-hover:text-blue-300 transition-colors truncate",
									children: cat.name
								}, void 0, false, {
									fileName: _jsxFileName$23,
									lineNumber: 196,
									columnNumber: 23
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$23,
								lineNumber: 191,
								columnNumber: 21
							}, this), /* @__PURE__ */ jsxDEV("span", {
								className: "text-xs font-medium text-[#687386] dark:text-slate-400 tabular-nums whitespace-nowrap shrink-0",
								children: [count, " lowongan"]
							}, void 0, true, {
								fileName: _jsxFileName$23,
								lineNumber: 200,
								columnNumber: 21
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$23,
							lineNumber: 187,
							columnNumber: 19
						}, this), subs.length > 0 && /* @__PURE__ */ jsxDEV("div", {
							className: "pl-6.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#687386] dark:text-slate-400",
							children: subs.slice(0, 4).map((sub, idx) => /* @__PURE__ */ jsxDEV("span", {
								className: "inline-flex items-center gap-2",
								children: [/* @__PURE__ */ jsxDEV(Link, {
									to: `/kategori/${cat.slug}?sub=${encodeURIComponent(sub)}`,
									className: "hover:text-[#082B65] dark:hover:text-blue-300 hover:underline transition-colors",
									children: sub
								}, void 0, false, {
									fileName: _jsxFileName$23,
									lineNumber: 209,
									columnNumber: 27
								}, this), idx < Math.min(subs.length, 4) - 1 && /* @__PURE__ */ jsxDEV("span", {
									"aria-hidden": "true",
									className: "text-[#CBD5E1] dark:text-slate-700",
									children: "·"
								}, void 0, false, {
									fileName: _jsxFileName$23,
									lineNumber: 216,
									columnNumber: 29
								}, this)]
							}, sub, true, {
								fileName: _jsxFileName$23,
								lineNumber: 208,
								columnNumber: 25
							}, this))
						}, void 0, false, {
							fileName: _jsxFileName$23,
							lineNumber: 206,
							columnNumber: 21
						}, this)]
					}, cat.id, true, {
						fileName: _jsxFileName$23,
						lineNumber: 183,
						columnNumber: 17
					}, this);
				})
			}, void 0, false, {
				fileName: _jsxFileName$23,
				lineNumber: 178,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$23,
			lineNumber: 156,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$23,
		lineNumber: 96,
		columnNumber: 5
	}, this);
}
function CategoryDetailPage() {
	const { slug = "" } = useParams();
	const [searchParams, setSearchParams] = useSearchParams();
	const [category, setCategory] = useState(() => {
		return FALLBACK_CATEGORIES.find((c) => c.slug === slug) || null;
	});
	const [allCategories, setAllCategories] = useState(FALLBACK_CATEGORIES);
	const [catLoading, setCatLoading] = useState(true);
	const [filters, setFilters] = useState(() => ({
		query: searchParams.get("q") || "",
		province: searchParams.get("provinsi") || "",
		category: category?.name || "",
		subcategory: searchParams.get("sub") || ""
	}));
	const [jobs, setJobs] = useState([]);
	const [loadingJobs, setLoadingJobs] = useState(true);
	const [error, setError] = useState(null);
	const [cursorStack, setCursorStack] = useState([null]);
	const [currentPage, setCurrentPage] = useState(1);
	const [hasMore, setHasMore] = useState(false);
	useEffect(() => {
		let active = true;
		setCatLoading(true);
		Promise.all([getCategoryBySlug(slug), getActiveCategories()]).then(([found, cats]) => {
			if (!active) return;
			if (cats.length > 0) setAllCategories(cats);
			setCategory(found);
			setFilters((prev) => ({
				...prev,
				category: found?.name || "",
				subcategory: searchParams.get("sub") || ""
			}));
		}).catch(() => {
			if (active) setCategory(null);
		}).finally(() => {
			if (active) setCatLoading(false);
		});
		return () => {
			active = false;
		};
	}, [slug, searchParams]);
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
	if (!catLoading && !category) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: /* @__PURE__ */ jsxDEV(EmptyState, {
			title: "Kategori Pekerjaan Tidak Ditemukan",
			description: "Kategori yang Anda tuju tidak tersedia atau sudah dinonaktifkan.",
			actionLabel: "Lihat Semua Kategori",
			actionTo: "/kategori"
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 353,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$23,
		lineNumber: 352,
		columnNumber: 7
	}, this);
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: `Lowongan Kerja ${activeCategoryName} Terbaru`,
			description: `Temukan lowongan kerja bidang ${activeCategoryName}${activeSubcategories.length > 0 ? ` (${activeSubcategories.slice(0, 3).join(", ")})` : ""} terbaru di seluruh Indonesia melalui CariKerjaan.web.id.`,
			canonicalPath: `/kategori/${category?.slug || generateSlug(activeCategoryName)}`,
			structuredData
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 402,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [
						{
							label: "Beranda",
							to: "/beranda"
						},
						{
							label: "Kategori",
							to: "/kategori"
						},
						{ label: activeCategoryName }
					] }, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 415,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5",
						children: [/* @__PURE__ */ jsxDEV("div", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ jsxDEV(CategoryIcon, {
								iconName: category?.iconName,
								className: "w-7 h-7 text-[#082B65] dark:text-blue-400 mt-1 shrink-0"
							}, void 0, false, {
								fileName: _jsxFileName$23,
								lineNumber: 425,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
								children: ["Lowongan ", activeCategoryName]
							}, void 0, true, {
								fileName: _jsxFileName$23,
								lineNumber: 430,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#687386] dark:text-slate-300 mt-1",
								children: [
									"Jelajahi peluang karir aktif bidang ",
									activeCategoryName,
									" dari perusahaan resmi di seluruh Indonesia."
								]
							}, void 0, true, {
								fileName: _jsxFileName$23,
								lineNumber: 433,
								columnNumber: 17
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$23,
								lineNumber: 429,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$23,
							lineNumber: 424,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV(Link, {
							to: "/kategori",
							className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
							children: [/* @__PURE__ */ jsxDEV(ArrowLeft, { className: "w-3.5 h-3.5" }, void 0, false, {
								fileName: _jsxFileName$23,
								lineNumber: 442,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("span", { children: "Semua Kategori" }, void 0, false, {
								fileName: _jsxFileName$23,
								lineNumber: 443,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$23,
							lineNumber: 438,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$23,
						lineNumber: 423,
						columnNumber: 11
					}, this),
					activeSubcategories.length > 0 && /* @__PURE__ */ jsxDEV("div", {
						className: "mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#E5EAF1] dark:border-slate-800 pb-3",
						children: [
							/* @__PURE__ */ jsxDEV("span", {
								className: "text-xs font-semibold text-[#687386] dark:text-slate-400",
								children: "Subkategori:"
							}, void 0, false, {
								fileName: _jsxFileName$23,
								lineNumber: 449,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: () => handleSelectSubcategory(""),
								className: `text-xs font-semibold pb-0.5 border-b-2 transition-colors ${!filters.subcategory ? "border-[#FF8A00] text-[#082B65] dark:text-white" : "border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white"}`,
								children: "Semua"
							}, void 0, false, {
								fileName: _jsxFileName$23,
								lineNumber: 452,
								columnNumber: 15
							}, this),
							activeSubcategories.map((sub) => {
								const activeSub = filters.subcategory?.toLowerCase() === sub.toLowerCase();
								return /* @__PURE__ */ jsxDEV("button", {
									type: "button",
									onClick: () => handleSelectSubcategory(sub),
									className: `text-xs font-medium pb-0.5 border-b-2 transition-colors ${activeSub ? "border-[#FF8A00] text-[#082B65] dark:text-white font-semibold" : "border-transparent text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white"}`,
									children: sub
								}, sub, false, {
									fileName: _jsxFileName$23,
									lineNumber: 466,
									columnNumber: 19
								}, this);
							})
						]
					}, void 0, true, {
						fileName: _jsxFileName$23,
						lineNumber: 448,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV(SearchBar, {
						initialQuery: filters.query || "",
						initialProvince: filters.province || "",
						onSearch: ({ query, province }) => handleFilterChange({
							...filters,
							query,
							province
						})
					}, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 483,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$23,
				lineNumber: 414,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 413,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(RealLoadingBar, { active: loadingJobs || catLoading }, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 493,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "jobs"
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 494,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "lg:col-span-3",
					children: /* @__PURE__ */ jsxDEV(FilterPanel, {
						filters,
						categories: allCategories.map((c) => c.name),
						categoryItems: allCategories,
						onChange: handleFilterChange,
						onReset: handleReset
					}, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 499,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$23,
					lineNumber: 498,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "lg:col-span-9 space-y-6",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center justify-between flex-wrap gap-2",
						children: /* @__PURE__ */ jsxDEV("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 tabular-nums",
							children: [
								"Menampilkan ",
								jobs.length,
								" lowongan aktif untuk",
								" ",
								/* @__PURE__ */ jsxDEV("span", {
									className: "font-semibold text-[#182338] dark:text-white",
									children: activeCategoryName
								}, void 0, false, {
									fileName: _jsxFileName$23,
									lineNumber: 512,
									columnNumber: 17
								}, this),
								filters.subcategory ? ` (${filters.subcategory})` : ""
							]
						}, void 0, true, {
							fileName: _jsxFileName$23,
							lineNumber: 510,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 509,
						columnNumber: 13
					}, this), error ? /* @__PURE__ */ jsxDEV(ErrorState, {
						message: error,
						onRetry: () => loadJobs(currentPage, cursorStack[currentPage - 1] || null, {
							...filters,
							category: activeCategoryName
						})
					}, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 520,
						columnNumber: 15
					}, this) : loadingJobs ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
						rows: 6,
						variant: "cards"
					}, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 530,
						columnNumber: 15
					}, this) : jobs.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
						title: `Belum Ada Lowongan ${activeCategoryName}`,
						description: filters.subcategory ? `Belum ada lowongan aktif untuk subkategori "${filters.subcategory}". Coba tampilkan semua subkategori atau cari di kategori lainnya.` : `Saat ini belum ada lowongan aktif pada kategori ${activeCategoryName}. Coba lihat semua lowongan atau pilih kategori lain.`,
						actionLabel: filters.subcategory ? "Tampilkan Semua Subkategori" : "Lihat Semua Lowongan",
						onAction: filters.subcategory ? handleReset : void 0,
						actionTo: filters.subcategory ? void 0 : "/lowongan"
					}, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 532,
						columnNumber: 15
					}, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-5",
						children: jobs.map((job) => /* @__PURE__ */ jsxDEV(JobCard, { job }, job.id, false, {
							fileName: _jsxFileName$23,
							lineNumber: 547,
							columnNumber: 21
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 545,
						columnNumber: 17
					}, this), /* @__PURE__ */ jsxDEV(Pagination, {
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
					}, void 0, false, {
						fileName: _jsxFileName$23,
						lineNumber: 550,
						columnNumber: 17
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$23,
						lineNumber: 544,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$23,
					lineNumber: 508,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$23,
				lineNumber: 497,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 496,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "jobs"
		}, void 0, false, {
			fileName: _jsxFileName$23,
			lineNumber: 579,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$23,
		lineNumber: 401,
		columnNumber: 5
	}, this);
}
// src/components/common/StatusBadge.tsx
var _jsxFileName$22 = "/app/applet/src/components/common/StatusBadge.tsx";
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
	return /* @__PURE__ */ jsxDEV("span", {
		className: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-semibold whitespace-nowrap ${entry.colorClass}`,
		children: [/* @__PURE__ */ jsxDEV(Icon, {
			className: "w-3.5 h-3.5 shrink-0",
			"aria-hidden": "true"
		}, void 0, false, {
			fileName: _jsxFileName$22,
			lineNumber: 133,
			columnNumber: 7
		}, this), /* @__PURE__ */ jsxDEV("span", { children: entry.label }, void 0, false, {
			fileName: _jsxFileName$22,
			lineNumber: 134,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$22,
		lineNumber: 130,
		columnNumber: 5
	}, this);
}
// src/pages/CompaniesPage.tsx
var _jsxFileName$21 = "/app/applet/src/pages/CompaniesPage.tsx";
function CompaniesPage() {
	const [companies, setCompanies] = useState([]);
	const [loading, setLoading] = useState(true);
	const [queryText, setQueryText] = useState("");
	const [province, setProvince] = useState("");
	useEffect(() => {
		let active = true;
		setLoading(true);
		getPublicCompanies({
			queryText,
			province,
			pageLimit: 60
		}).then((res) => {
			if (active) setCompanies(res);
		}).catch(() => {
			if (active) setCompanies([]);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [queryText, province]);
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Daftar Perusahaan & Penerbit Lowongan",
			description: "Telusuri profil perusahaan dan penerbit lowongan kerja resmi di seluruh Indonesia beserta ID CKWI dan status verifikasinya.",
			canonicalPath: "/perusahaan"
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 44,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Perusahaan" }] }, void 0, false, {
						fileName: _jsxFileName$21,
						lineNumber: 52,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Daftar Perusahaan"
					}, void 0, false, {
						fileName: _jsxFileName$21,
						lineNumber: 53,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-1 mb-6",
						children: "Periksa profil perusahaan, lokasi, ID CKWI, dan lowongan aktif yang tersedia."
					}, void 0, false, {
						fileName: _jsxFileName$21,
						lineNumber: 56,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-2.5 flex flex-col sm:flex-row gap-2",
						children: [/* @__PURE__ */ jsxDEV("div", {
							className: "flex-1 flex items-center gap-2 px-3 py-2",
							children: [/* @__PURE__ */ jsxDEV(Search, { className: "w-4 h-4 text-[#687386] dark:text-slate-400" }, void 0, false, {
								fileName: _jsxFileName$21,
								lineNumber: 62,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("input", {
								type: "text",
								value: queryText,
								onChange: (e) => setQueryText(e.target.value),
								placeholder: "Cari nama perusahaan atau ID CKWI...",
								"aria-label": "Cari nama perusahaan atau ID CKWI",
								className: "w-full text-sm text-[#182338] dark:text-white placeholder:text-[#687386] dark:placeholder:text-slate-400 bg-transparent focus:outline-none"
							}, void 0, false, {
								fileName: _jsxFileName$21,
								lineNumber: 63,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$21,
							lineNumber: 61,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("select", {
							value: province,
							onChange: (e) => setProvince(e.target.value),
							"aria-label": "Filter wilayah provinsi",
							className: "sm:w-56 px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm bg-white dark:bg-slate-900 text-[#182338] dark:text-white",
							children: [/* @__PURE__ */ jsxDEV("option", {
								value: "",
								children: "Semua Provinsi"
							}, void 0, false, {
								fileName: _jsxFileName$21,
								lineNumber: 78,
								columnNumber: 15
							}, this), INDONESIAN_PROVINCES.map((p) => /* @__PURE__ */ jsxDEV("option", {
								value: p,
								children: p
							}, p, false, {
								fileName: _jsxFileName$21,
								lineNumber: 80,
								columnNumber: 17
							}, this))]
						}, void 0, true, {
							fileName: _jsxFileName$21,
							lineNumber: 72,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$21,
						lineNumber: 60,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$21,
				lineNumber: 51,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 50,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(RealLoadingBar, { active: loading }, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 89,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "companies"
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 90,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
				rows: 6,
				variant: "cards"
			}, void 0, false, {
				fileName: _jsxFileName$21,
				lineNumber: 94,
				columnNumber: 11
			}, this) : companies.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
				title: "Belum Ada Perusahaan Ditemukan",
				description: "Belum ada profil perusahaan yang sesuai dengan filter wilayah atau kata kunci tersebut."
			}, void 0, false, {
				fileName: _jsxFileName$21,
				lineNumber: 96,
				columnNumber: 11
			}, this) : /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
				children: companies.map((c) => /* @__PURE__ */ jsxDEV(CompanyCard, { company: c }, c.uid, false, {
					fileName: _jsxFileName$21,
					lineNumber: 103,
					columnNumber: 15
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$21,
				lineNumber: 101,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 92,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "companies"
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 109,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$21,
		lineNumber: 43,
		columnNumber: 5
	}, this);
}
function CompanyDetailPage() {
	const { slug } = useParams();
	const [company, setCompany] = useState(null);
	const [jobs, setJobs] = useState([]);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		let active = true;
		if (!slug) {
			setLoading(false);
			return;
		}
		setLoading(true);
		getCompanyBySlug(slug).then((res) => {
			if (!active) return;
			setCompany(res?.company || null);
			setJobs(res?.jobs || []);
		}).catch(() => {
			if (active) setCompany(null);
		}).finally(() => {
			if (active) setLoading(false);
		});
		return () => {
			active = false;
		};
	}, [slug]);
	if (loading) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, { variant: "detail" }, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 147,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$21,
		lineNumber: 146,
		columnNumber: 7
	}, this);
	if (!company) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Perusahaan Tidak Ditemukan",
			description: "Profil perusahaan yang Anda cari tidak tersedia.",
			canonicalPath: `/perusahaan/${slug || ""}`,
			noindex: true
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 155,
			columnNumber: 9
		}, this), /* @__PURE__ */ jsxDEV(EmptyState, {
			title: "Perusahaan Tidak Ditemukan",
			description: "Profil perusahaan ini mungkin tidak aktif atau alamat URL tidak valid.",
			actionLabel: "Kembali ke Daftar Perusahaan",
			actionTo: "/perusahaan"
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 161,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$21,
		lineNumber: 154,
		columnNumber: 7
	}, this);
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: `${company.companyName} (${company.companyId})`,
			description: `Profil resmi ${company.companyName} di ${company.city}, ${company.province}. Cek status verifikasi dan daftar lowongan kerja aktif.`,
			canonicalPath: `/perusahaan/${company.slug}`,
			image: company.logoUrl || void 0,
			structuredData: {
				"@context": "https://schema.org",
				"@type": "Organization",
				name: company.companyName,
				identifier: company.companyId,
				url: `${SITE_CONFIG.domain}/perusahaan/${company.slug}`,
				logo: company.logoUrl,
				address: {
					"@type": "PostalAddress",
					streetAddress: company.address,
					addressLocality: company.city,
					addressRegion: company.province,
					addressCountry: "ID"
				}
			}
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 186,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "companies"
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 208,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("div", {
			className: "max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12 space-y-8",
			children: [
				/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [
					{
						label: "Beranda",
						to: "/beranda"
					},
					{
						label: "Perusahaan",
						to: "/perusahaan"
					},
					{ label: company.companyName }
				] }, void 0, false, {
					fileName: _jsxFileName$21,
					lineNumber: 211,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-8",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsxDEV("div", {
							className: "flex items-start gap-4",
							children: [logoSrc ? /* @__PURE__ */ jsxDEV("img", {
								src: logoSrc,
								alt: `Logo ${company.companyName}`,
								className: "w-20 h-20 rounded-xl object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1.5 shrink-0",
								referrerPolicy: "no-referrer"
							}, void 0, false, {
								fileName: _jsxFileName$21,
								lineNumber: 223,
								columnNumber: 17
							}, this) : /* @__PURE__ */ jsxDEV("div", {
								className: "w-20 h-20 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400",
								children: /* @__PURE__ */ jsxDEV(Building2, { className: "w-8 h-8" }, void 0, false, {
									fileName: _jsxFileName$21,
									lineNumber: 231,
									columnNumber: 19
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$21,
								lineNumber: 230,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("div", { children: [
								/* @__PURE__ */ jsxDEV("div", {
									className: "flex items-center flex-wrap gap-2",
									children: [/* @__PURE__ */ jsxDEV("h1", {
										className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
										children: company.companyName
									}, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 237,
										columnNumber: 19
									}, this), company.verificationStatus === "verified" && /* @__PURE__ */ jsxDEV(ShieldCheck, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400" }, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 241,
										columnNumber: 21
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$21,
									lineNumber: 236,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("p", {
									className: "text-sm font-mono text-[#687386] dark:text-slate-400 mt-1",
									children: [
										"ID Perusahaan:",
										" ",
										/* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: company.companyId
										}, void 0, false, {
											fileName: _jsxFileName$21,
											lineNumber: 246,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$21,
									lineNumber: 244,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "mt-2",
									children: /* @__PURE__ */ jsxDEV(StatusBadge, { status: company.verificationStatus }, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 249,
										columnNumber: 19
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$21,
									lineNumber: 248,
									columnNumber: 17
								}, this)
							] }, void 0, true, {
								fileName: _jsxFileName$21,
								lineNumber: 235,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$21,
							lineNumber: 221,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV(Link, {
							to: `/laporan?companyId=${encodeURIComponent(company.companyId)}`,
							className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300 hover:text-[#B91C1C] hover:border-[#FECACA] self-start sm:self-center",
							children: "Laporkan Perusahaan Ini"
						}, void 0, false, {
							fileName: _jsxFileName$21,
							lineNumber: 254,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$21,
						lineNumber: 220,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "grid grid-cols-1 md:grid-cols-3 gap-6 pt-6",
						children: [/* @__PURE__ */ jsxDEV("div", {
							className: "md:col-span-2 space-y-4",
							children: [/* @__PURE__ */ jsxDEV("h2", {
								className: "text-lg font-bold text-[#182338] dark:text-white",
								children: "Tentang Perusahaan"
							}, void 0, false, {
								fileName: _jsxFileName$21,
								lineNumber: 264,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("p", {
								className: "text-sm sm:text-base text-[#182338] dark:text-slate-200 whitespace-pre-line leading-relaxed",
								children: company.description
							}, void 0, false, {
								fileName: _jsxFileName$21,
								lineNumber: 265,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$21,
							lineNumber: 263,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-4 bg-[#F3F6FA] dark:bg-slate-800/70 border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-5 text-sm",
							children: [
								/* @__PURE__ */ jsxDEV("div", {
									className: "flex items-start gap-2.5",
									children: [/* @__PURE__ */ jsxDEV(MapPin, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 272,
										columnNumber: 17
									}, this), /* @__PURE__ */ jsxDEV("div", { children: [
										/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Lokasi"
										}, void 0, false, {
											fileName: _jsxFileName$21,
											lineNumber: 274,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("span", {
											className: "font-medium text-[#182338] dark:text-white",
											children: [
												company.district,
												", ",
												company.city,
												", ",
												company.province
											]
										}, void 0, true, {
											fileName: _jsxFileName$21,
											lineNumber: 275,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("p", {
											className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
											children: company.address
										}, void 0, false, {
											fileName: _jsxFileName$21,
											lineNumber: 278,
											columnNumber: 19
										}, this)
									] }, void 0, true, {
										fileName: _jsxFileName$21,
										lineNumber: 273,
										columnNumber: 17
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$21,
									lineNumber: 271,
									columnNumber: 15
								}, this),
								isSafeHttpUrl(company.website) && /* @__PURE__ */ jsxDEV("div", {
									className: "flex items-start gap-2.5",
									children: [/* @__PURE__ */ jsxDEV(Globe, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0" }, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 284,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Website Resmi"
									}, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 286,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("a", {
										href: company.website,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline break-all",
										children: company.website
									}, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 287,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$21,
										lineNumber: 285,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$21,
									lineNumber: 283,
									columnNumber: 17
								}, this),
								socialLinks.length > 0 && /* @__PURE__ */ jsxDEV("div", {
									className: "pt-2 border-t border-[#E5EAF1] dark:border-slate-700",
									children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block mb-2",
										children: "Media Sosial"
									}, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 301,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("div", {
										className: "flex flex-wrap gap-2",
										children: socialLinks.map((soc) => /* @__PURE__ */ jsxDEV("a", {
											href: soc.url,
											target: "_blank",
											rel: "noopener noreferrer",
											className: "px-3 py-1 rounded-md bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#082B65] hover:text-white transition-colors",
											children: soc.label
										}, soc.label, false, {
											fileName: _jsxFileName$21,
											lineNumber: 304,
											columnNumber: 23
										}, this))
									}, void 0, false, {
										fileName: _jsxFileName$21,
										lineNumber: 302,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$21,
									lineNumber: 300,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$21,
							lineNumber: 270,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$21,
						lineNumber: 262,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$21,
					lineNumber: 219,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ jsxDEV("h2", {
						className: "text-xl font-bold text-[#082B65] dark:text-white",
						children: [
							"Lowongan Aktif (",
							jobs.length,
							")"
						]
					}, void 0, true, {
						fileName: _jsxFileName$21,
						lineNumber: 322,
						columnNumber: 11
					}, this), jobs.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
						title: "Belum Ada Lowongan Aktif",
						description: "Perusahaan ini belum memiliki lowongan aktif yang sedang dibuka saat ini."
					}, void 0, false, {
						fileName: _jsxFileName$21,
						lineNumber: 326,
						columnNumber: 13
					}, this) : /* @__PURE__ */ jsxDEV("div", {
						className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
						children: jobs.map((job) => /* @__PURE__ */ jsxDEV(JobCard, { job }, job.id, false, {
							fileName: _jsxFileName$21,
							lineNumber: 333,
							columnNumber: 17
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$21,
						lineNumber: 331,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$21,
					lineNumber: 321,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$21,
			lineNumber: 210,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "companies"
		}, void 0, false, {
			fileName: _jsxFileName$21,
			lineNumber: 340,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$21,
		lineNumber: 185,
		columnNumber: 5
	}, this);
}
// src/pages/ArticlesPage.tsx
var _jsxFileName$20 = "/app/applet/src/pages/ArticlesPage.tsx";
function ArticlesPage() {
	const [articles, setArticles] = useState([]);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		getPublishedArticles(30).then(setArticles).catch(() => setArticles([])).finally(() => setLoading(false));
	}, []);
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Artikel & Panduan Karir",
			description: "Kumpulan artikel karir, panduan melamar kerja, persiapan wawancara, dan tips profesional dari CariKerjaan.web.id.",
			canonicalPath: "/artikel"
		}, void 0, false, {
			fileName: _jsxFileName$20,
			lineNumber: 26,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Artikel" }] }, void 0, false, {
						fileName: _jsxFileName$20,
						lineNumber: 34,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Artikel & Panduan Karir"
					}, void 0, false, {
						fileName: _jsxFileName$20,
						lineNumber: 35,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Wawasan seputar dunia kerja, penyusunan lamaran, dan pengembangan profesional."
					}, void 0, false, {
						fileName: _jsxFileName$20,
						lineNumber: 38,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$20,
				lineNumber: 33,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$20,
			lineNumber: 32,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "articles"
		}, void 0, false, {
			fileName: _jsxFileName$20,
			lineNumber: 44,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
				rows: 3,
				variant: "cards",
				label: "Memuat artikel karir..."
			}, void 0, false, {
				fileName: _jsxFileName$20,
				lineNumber: 48,
				columnNumber: 11
			}, this) : articles.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
				title: "Belum Ada Artikel Diterbitkan",
				description: "Artikel panduan karir yang diterbitkan melalui CMS admin akan muncul di halaman ini."
			}, void 0, false, {
				fileName: _jsxFileName$20,
				lineNumber: 50,
				columnNumber: 11
			}, this) : /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
				children: articles.map((art) => /* @__PURE__ */ jsxDEV("article", {
					className: `border border-[#E5EAF1] dark:border-slate-800 ${art.thumbnailUrl ? "rounded-t-none rounded-b-xl" : "rounded-xl"} bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`,
					children: [/* @__PURE__ */ jsxDEV("div", { children: [art.thumbnailUrl && /* @__PURE__ */ jsxDEV(Link, {
						to: `/artikel/${art.slug}`,
						className: "block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800",
						children: /* @__PURE__ */ jsxDEV("img", {
							src: art.thumbnailUrl,
							alt: art.title,
							className: "w-full h-auto object-contain rounded-none",
							referrerPolicy: "no-referrer"
						}, void 0, false, {
							fileName: _jsxFileName$20,
							lineNumber: 69,
							columnNumber: 23
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$20,
						lineNumber: 65,
						columnNumber: 21
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: [
									art.author,
									" · ",
									formatIndonesianDate(art.publishedAt || art.createdAt)
								]
							}, void 0, true, {
								fileName: _jsxFileName$20,
								lineNumber: 78,
								columnNumber: 21
							}, this),
							/* @__PURE__ */ jsxDEV(Link, {
								to: `/artikel/${art.slug}`,
								className: "block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-2 leading-snug",
								children: art.title
							}, void 0, false, {
								fileName: _jsxFileName$20,
								lineNumber: 81,
								columnNumber: 21
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed",
								children: art.summary
							}, void 0, false, {
								fileName: _jsxFileName$20,
								lineNumber: 87,
								columnNumber: 21
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$20,
						lineNumber: 77,
						columnNumber: 19
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$20,
						lineNumber: 63,
						columnNumber: 17
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "px-5 pb-5",
						children: /* @__PURE__ */ jsxDEV(Link, {
							to: `/artikel/${art.slug}`,
							className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
							children: "Baca Selengkapnya"
						}, void 0, false, {
							fileName: _jsxFileName$20,
							lineNumber: 93,
							columnNumber: 19
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$20,
						lineNumber: 92,
						columnNumber: 17
					}, this)]
				}, art.id, true, {
					fileName: _jsxFileName$20,
					lineNumber: 57,
					columnNumber: 15
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$20,
				lineNumber: 55,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$20,
			lineNumber: 46,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "articles"
		}, void 0, false, {
			fileName: _jsxFileName$20,
			lineNumber: 106,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$20,
		lineNumber: 25,
		columnNumber: 5
	}, this);
}
function ArticleDetailPage() {
	const { slug } = useParams();
	const [article, setArticle] = useState(null);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		if (!slug) {
			setLoading(false);
			return;
		}
		getArticleBySlug(slug).then(setArticle).catch(() => setArticle(null)).finally(() => setLoading(false));
	}, [slug]);
	if (loading) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat artikel..."
		}, void 0, false, {
			fileName: _jsxFileName$20,
			lineNumber: 130,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$20,
		lineNumber: 129,
		columnNumber: 7
	}, this);
	if (!article) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Artikel Tidak Ditemukan",
			description: "Artikel yang Anda cari tidak tersedia.",
			canonicalPath: `/artikel/${slug || ""}`,
			noindex: true
		}, void 0, false, {
			fileName: _jsxFileName$20,
			lineNumber: 138,
			columnNumber: 9
		}, this), /* @__PURE__ */ jsxDEV(EmptyState, {
			title: "Artikel Tidak Ditemukan",
			description: "Artikel tersebut mungkin belum diterbitkan atau sudah dihapus.",
			actionLabel: "Lihat Daftar Artikel",
			actionTo: "/artikel"
		}, void 0, false, {
			fileName: _jsxFileName$20,
			lineNumber: 144,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$20,
		lineNumber: 137,
		columnNumber: 7
	}, this);
	const articleSchema = {
		"@context": "https://schema.org",
		"@type": "Article",
		headline: article.metaTitle || article.title,
		description: article.metaDescription || article.summary,
		image: article.thumbnailUrl || void 0,
		datePublished: article.publishedAt || article.createdAt,
		dateModified: article.updatedAt,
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
		}
	};
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: article.metaTitle || article.title,
		description: article.metaDescription || article.summary,
		keywords: article.keywords,
		canonicalPath: `/artikel/${article.slug}`,
		ogType: "article",
		ogImage: article.thumbnailUrl || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`,
		structuredData: articleSchema
	}, void 0, false, {
		fileName: _jsxFileName$20,
		lineNumber: 178,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV("article", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12",
		children: [
			/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [
				{
					label: "Beranda",
					to: "/beranda"
				},
				{
					label: "Artikel",
					to: "/artikel"
				},
				{ label: article.title }
			] }, void 0, false, {
				fileName: _jsxFileName$20,
				lineNumber: 189,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("header", {
				className: "space-y-3 pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
				children: [
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-xs text-[#687386] dark:text-slate-400",
						children: [
							article.author,
							" · ",
							formatIndonesianDate(article.publishedAt || article.createdAt)
						]
					}, void 0, true, {
						fileName: _jsxFileName$20,
						lineNumber: 198,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white leading-tight",
						children: article.title
					}, void 0, false, {
						fileName: _jsxFileName$20,
						lineNumber: 201,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-base text-[#687386] dark:text-slate-300 leading-relaxed",
						children: article.summary
					}, void 0, false, {
						fileName: _jsxFileName$20,
						lineNumber: 204,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$20,
				lineNumber: 197,
				columnNumber: 9
			}, this),
			article.thumbnailUrl && /* @__PURE__ */ jsxDEV("div", {
				className: "my-6 rounded-none overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900",
				children: /* @__PURE__ */ jsxDEV("img", {
					src: article.thumbnailUrl,
					alt: article.title,
					className: "w-full h-auto object-contain mx-auto rounded-none",
					referrerPolicy: "no-referrer"
				}, void 0, false, {
					fileName: _jsxFileName$20,
					lineNumber: 211,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$20,
				lineNumber: 210,
				columnNumber: 11
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "mt-6 prose-editorial",
				dangerouslySetInnerHTML: { __html: sanitizeRichHtml(article.content) }
			}, void 0, false, {
				fileName: _jsxFileName$20,
				lineNumber: 220,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$20,
		lineNumber: 188,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$20,
		lineNumber: 177,
		columnNumber: 5
	}, this);
}
// src/pages/CariKabarPage.tsx
var _jsxFileName$19 = "/app/applet/src/pages/CariKabarPage.tsx";
function CariKabarPage() {
	const [newsList, setNewsList] = useState([]);
	const [categories, setCategories] = useState([]);
	const [selectedCategory, setSelectedCategory] = useState("all");
	const [searchQuery, setSearchQuery] = useState("");
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		let active = true;
		Promise.all([getPublishedNews(50).catch(() => []), getActiveNewsCategories().catch(() => [])]).then(([newsData, catData]) => {
			if (!active) return;
			setNewsList(newsData);
			setCategories(catData);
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "CariKabar — Berita Terkini, Dunia Kerja & Informasi Indonesia",
			description: "Baca berita terbaru, kabar ketenagakerjaan, ekonomi, dan informasi pilihan di portal berita CariKabar CariKerjaan.web.id.",
			keywords: "carikabar, berita terbaru, berita indonesia, kabar kerja, informasi terkini, carikerjaan",
			canonicalPath: "/carikabar"
		}, void 0, false, {
			fileName: _jsxFileName$19,
			lineNumber: 59,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "CariKabar" }] }, void 0, false, {
						fileName: _jsxFileName$19,
						lineNumber: 68,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex flex-col md:flex-row md:items-end justify-between gap-4",
						children: [/* @__PURE__ */ jsxDEV("div", { children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00] mb-1",
								children: [/* @__PURE__ */ jsxDEV(Newspaper, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$19,
									lineNumber: 72,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Portal Berita Resmi CariKerjaan.web.id" }, void 0, false, {
									fileName: _jsxFileName$19,
									lineNumber: 73,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$19,
								lineNumber: 71,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("h1", {
								className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
								children: "CariKabar — Berita & Informasi Terkini"
							}, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 75,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
								children: "Kabar terbaru seputar dunia kerja, ekonomi, pendidikan, teknologi, dan informasi publik Indonesia."
							}, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 78,
								columnNumber: 15
							}, this)
						] }, void 0, true, {
							fileName: _jsxFileName$19,
							lineNumber: 70,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("div", {
							className: "w-full md:w-72",
							children: /* @__PURE__ */ jsxDEV("input", {
								type: "search",
								value: searchQuery,
								onChange: (e) => setSearchQuery(e.target.value),
								placeholder: "Cari berita CariKabar...",
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-[#182338] dark:text-slate-100"
							}, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 83,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$19,
							lineNumber: 82,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$19,
						lineNumber: 69,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center gap-2 overflow-x-auto pb-1",
						children: [/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: () => setSelectedCategory("all"),
							className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${selectedCategory === "all" ? "bg-[#082B65] text-white" : "bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-300 hover:border-[#082B65]/40"}`,
							children: "Semua Kategori"
						}, void 0, false, {
							fileName: _jsxFileName$19,
							lineNumber: 94,
							columnNumber: 13
						}, this), categories.map((cat) => /* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: () => setSelectedCategory(cat.id),
							className: `px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${selectedCategory === cat.id ? "bg-[#082B65] text-white" : "bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-slate-300 hover:border-[#082B65]/40"}`,
							children: cat.name
						}, cat.id, false, {
							fileName: _jsxFileName$19,
							lineNumber: 106,
							columnNumber: 15
						}, this))]
					}, void 0, true, {
						fileName: _jsxFileName$19,
						lineNumber: 93,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$19,
				lineNumber: 67,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$19,
			lineNumber: 66,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
				rows: 3,
				variant: "cards",
				label: "Memuat berita CariKabar..."
			}, void 0, false, {
				fileName: _jsxFileName$19,
				lineNumber: 125,
				columnNumber: 11
			}, this) : filteredNews.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
				title: "Belum Ada Berita di Kategori Ini",
				description: "Berita yang diterbitkan oleh administrator melalui CMS CariKabar akan muncul di sini."
			}, void 0, false, {
				fileName: _jsxFileName$19,
				lineNumber: 127,
				columnNumber: 11
			}, this) : /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
				children: filteredNews.map((item) => /* @__PURE__ */ jsxDEV("article", {
					className: `border border-[#E5EAF1] dark:border-slate-800 ${item.imageUrl ? "rounded-t-none rounded-b-xl" : "rounded-xl"} bg-white dark:bg-slate-900 overflow-hidden flex flex-col justify-between`,
					children: [/* @__PURE__ */ jsxDEV("div", { children: [item.imageUrl && /* @__PURE__ */ jsxDEV(Link, {
						to: `/carikabar/${item.slug}`,
						className: "block rounded-none bg-[#F3F6FA] dark:bg-slate-800 border-b border-[#E5EAF1] dark:border-slate-800",
						children: /* @__PURE__ */ jsxDEV("img", {
							src: item.imageUrl,
							alt: item.title,
							className: "w-full h-auto object-contain rounded-none",
							referrerPolicy: "no-referrer"
						}, void 0, false, {
							fileName: _jsxFileName$19,
							lineNumber: 146,
							columnNumber: 23
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$19,
						lineNumber: 142,
						columnNumber: 21
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "flex items-center justify-between gap-2 text-xs",
								children: [/* @__PURE__ */ jsxDEV("span", {
									className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 font-semibold",
									children: [/* @__PURE__ */ jsxDEV(Tag, { className: "w-3 h-3" }, void 0, false, {
										fileName: _jsxFileName$19,
										lineNumber: 157,
										columnNumber: 25
									}, this), item.categoryName]
								}, void 0, true, {
									fileName: _jsxFileName$19,
									lineNumber: 156,
									columnNumber: 23
								}, this), /* @__PURE__ */ jsxDEV("span", {
									className: "text-[#687386] dark:text-slate-400",
									children: formatIndonesianDate(item.publishedAt || item.createdAt)
								}, void 0, false, {
									fileName: _jsxFileName$19,
									lineNumber: 160,
									columnNumber: 23
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$19,
								lineNumber: 155,
								columnNumber: 21
							}, this),
							/* @__PURE__ */ jsxDEV(Link, {
								to: `/carikabar/${item.slug}`,
								className: "block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-2.5 leading-snug",
								children: item.title
							}, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 164,
								columnNumber: 21
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 mt-2 line-clamp-3 leading-relaxed",
								children: item.summary
							}, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 170,
								columnNumber: 21
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$19,
						lineNumber: 154,
						columnNumber: 19
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$19,
						lineNumber: 140,
						columnNumber: 17
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "px-5 pb-5 flex items-center justify-between text-xs",
						children: [/* @__PURE__ */ jsxDEV("span", {
							className: "text-[#687386] dark:text-slate-400",
							children: item.author
						}, void 0, false, {
							fileName: _jsxFileName$19,
							lineNumber: 176,
							columnNumber: 19
						}, this), /* @__PURE__ */ jsxDEV(Link, {
							to: `/carikabar/${item.slug}`,
							className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
							children: "Baca Berita"
						}, void 0, false, {
							fileName: _jsxFileName$19,
							lineNumber: 177,
							columnNumber: 19
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$19,
						lineNumber: 175,
						columnNumber: 17
					}, this)]
				}, item.id, true, {
					fileName: _jsxFileName$19,
					lineNumber: 134,
					columnNumber: 15
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$19,
				lineNumber: 132,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$19,
			lineNumber: 123,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$19,
		lineNumber: 58,
		columnNumber: 5
	}, this);
}
function CariKabarDetailPage() {
	const { slug } = useParams();
	const [newsItem, setNewsItem] = useState(null);
	const [loading, setLoading] = useState(true);
	const [copied, setCopied] = useState(false);
	useEffect(() => {
		if (!slug) {
			setLoading(false);
			return;
		}
		getNewsBySlug(slug).then(setNewsItem).catch(() => setNewsItem(null)).finally(() => setLoading(false));
	}, [slug]);
	if (loading) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat berita CariKabar..."
		}, void 0, false, {
			fileName: _jsxFileName$19,
			lineNumber: 213,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$19,
		lineNumber: 212,
		columnNumber: 7
	}, this);
	if (!newsItem) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Berita Tidak Ditemukan",
			description: "Berita CariKabar yang Anda cari tidak tersedia.",
			canonicalPath: `/carikabar/${slug || ""}`,
			noindex: true
		}, void 0, false, {
			fileName: _jsxFileName$19,
			lineNumber: 221,
			columnNumber: 9
		}, this), /* @__PURE__ */ jsxDEV(EmptyState, {
			title: "Berita Tidak Ditemukan",
			description: "Berita tersebut mungkin belum diterbitkan atau alamat URL berubah.",
			actionLabel: "Kembali ke CariKabar",
			actionTo: "/carikabar"
		}, void 0, false, {
			fileName: _jsxFileName$19,
			lineNumber: 227,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$19,
		lineNumber: 220,
		columnNumber: 7
	}, this);
	const shareUrl = `${SITE_CONFIG.domain}/carikabar/${newsItem.slug}`;
	const whatsappShareUrl = `https://wa.me/?text=${encodeURIComponent(`${newsItem.title}\n\nBaca selengkapnya di CariKabar:\n${shareUrl}`)}`;
	const newsSchema = {
		"@context": "https://schema.org",
		"@type": "NewsArticle",
		headline: newsItem.metaTitle || newsItem.title,
		description: newsItem.metaDescription || newsItem.summary,
		articleSection: newsItem.categoryName,
		image: newsItem.imageUrl ? [newsItem.imageUrl] : void 0,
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
	const handleCopy = () => {
		if (navigator.clipboard) navigator.clipboard.writeText(shareUrl).then(() => {
			setCopied(true);
			setTimeout(() => setCopied(false), 2500);
		});
	};
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: newsItem.metaTitle || newsItem.title,
		description: newsItem.metaDescription || newsItem.summary,
		keywords: newsItem.keywords || `${newsItem.title}, ${newsItem.categoryName}, carikabar, carikerjaan`,
		canonicalPath: `/carikabar/${newsItem.slug}`,
		ogType: "article",
		ogImage: newsItem.imageUrl || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`,
		structuredData: newsSchema
	}, void 0, false, {
		fileName: _jsxFileName$19,
		lineNumber: 275,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV("article", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12",
		children: [
			/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [
				{
					label: "Beranda",
					to: "/beranda"
				},
				{
					label: "CariKabar",
					to: "/carikabar"
				},
				{ label: newsItem.title }
			] }, void 0, false, {
				fileName: _jsxFileName$19,
				lineNumber: 289,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("header", {
				className: "space-y-3 pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
				children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center gap-2 flex-wrap text-xs",
						children: [/* @__PURE__ */ jsxDEV("span", {
							className: "px-2.5 py-1 rounded-md bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300 font-semibold",
							children: newsItem.categoryName
						}, void 0, false, {
							fileName: _jsxFileName$19,
							lineNumber: 299,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("span", {
							className: "text-[#687386] dark:text-slate-400",
							children: [
								newsItem.author,
								" · ",
								formatIndonesianDate(newsItem.publishedAt || newsItem.createdAt)
							]
						}, void 0, true, {
							fileName: _jsxFileName$19,
							lineNumber: 302,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$19,
						lineNumber: 298,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl sm:text-4xl font-extrabold text-[#082B65] dark:text-white leading-tight",
						children: newsItem.title
					}, void 0, false, {
						fileName: _jsxFileName$19,
						lineNumber: 306,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-base text-[#687386] dark:text-slate-300 leading-relaxed",
						children: newsItem.summary
					}, void 0, false, {
						fileName: _jsxFileName$19,
						lineNumber: 309,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center gap-2.5 flex-wrap pt-2",
						children: [/* @__PURE__ */ jsxDEV("a", {
							href: whatsappShareUrl,
							target: "_blank",
							rel: "noopener noreferrer",
							className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#15803D] text-white text-xs font-semibold hover:opacity-90",
							children: [/* @__PURE__ */ jsxDEV(Share2, { className: "w-3.5 h-3.5" }, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 320,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("span", { children: "Bagikan ke WhatsApp" }, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 321,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$19,
							lineNumber: 314,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: handleCopy,
							className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700",
							children: [copied ? /* @__PURE__ */ jsxDEV(Check, { className: "w-3.5 h-3.5 text-[#15803D]" }, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 328,
								columnNumber: 25
							}, this) : /* @__PURE__ */ jsxDEV(Copy, { className: "w-3.5 h-3.5" }, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 328,
								columnNumber: 76
							}, this), /* @__PURE__ */ jsxDEV("span", { children: copied ? "Tautan Tersalin" : "Salin URL Berita" }, void 0, false, {
								fileName: _jsxFileName$19,
								lineNumber: 329,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$19,
							lineNumber: 323,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$19,
						lineNumber: 313,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$19,
				lineNumber: 297,
				columnNumber: 9
			}, this),
			newsItem.imageUrl && /* @__PURE__ */ jsxDEV("div", {
				className: "my-6 rounded-none overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900",
				children: /* @__PURE__ */ jsxDEV("img", {
					src: newsItem.imageUrl,
					alt: newsItem.title,
					className: "w-full h-auto object-contain mx-auto rounded-none",
					referrerPolicy: "no-referrer"
				}, void 0, false, {
					fileName: _jsxFileName$19,
					lineNumber: 336,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$19,
				lineNumber: 335,
				columnNumber: 11
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "mt-6 prose-editorial",
				dangerouslySetInnerHTML: { __html: sanitizeRichHtml(newsItem.content) }
			}, void 0, false, {
				fileName: _jsxFileName$19,
				lineNumber: 345,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$19,
		lineNumber: 288,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$19,
		lineNumber: 274,
		columnNumber: 5
	}, this);
}
// src/pages/AnnouncementsPage.tsx
var _jsxFileName$18 = "/app/applet/src/pages/AnnouncementsPage.tsx";
function AnnouncementsPage() {
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		getPublishedAnnouncements(30).then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
	}, []);
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Pengumuman Resmi",
			description: "Informasi dan pengumuman resmi terbaru dari pengelola CariKerjaan.web.id.",
			canonicalPath: "/pengumuman"
		}, void 0, false, {
			fileName: _jsxFileName$18,
			lineNumber: 29,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Pengumuman" }] }, void 0, false, {
						fileName: _jsxFileName$18,
						lineNumber: 37,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Pengumuman Resmi"
					}, void 0, false, {
						fileName: _jsxFileName$18,
						lineNumber: 38,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Pemberitahuan penting terkait operasional layanan, pembaruan sistem, dan informasi rekrutmen."
					}, void 0, false, {
						fileName: _jsxFileName$18,
						lineNumber: 41,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$18,
				lineNumber: 36,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$18,
			lineNumber: 35,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "announcements"
		}, void 0, false, {
			fileName: _jsxFileName$18,
			lineNumber: 47,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
				rows: 3,
				variant: "cards",
				label: "Memuat pengumuman resmi..."
			}, void 0, false, {
				fileName: _jsxFileName$18,
				lineNumber: 51,
				columnNumber: 11
			}, this) : items.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
				title: "Belum Ada Pengumuman",
				description: "Pengumuman resmi yang diterbitkan administrator akan tampil di sini."
			}, void 0, false, {
				fileName: _jsxFileName$18,
				lineNumber: 53,
				columnNumber: 11
			}, this) : /* @__PURE__ */ jsxDEV("div", {
				className: "space-y-4",
				children: items.map((item) => /* @__PURE__ */ jsxDEV("article", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-start gap-5",
					children: [item.imageUrl && /* @__PURE__ */ jsxDEV("img", {
						src: item.imageUrl,
						alt: item.title,
						className: "w-full sm:w-52 h-auto object-contain rounded-lg border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800 shrink-0",
						referrerPolicy: "no-referrer"
					}, void 0, false, {
						fileName: _jsxFileName$18,
						lineNumber: 65,
						columnNumber: 19
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "flex items-center gap-2 text-xs text-[#687386] dark:text-slate-400",
								children: [
									/* @__PURE__ */ jsxDEV(Megaphone, { className: "w-3.5 h-3.5 text-[#FF8A00]" }, void 0, false, {
										fileName: _jsxFileName$18,
										lineNumber: 74,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("span", {
										className: "capitalize font-semibold text-[#082B65] dark:text-blue-300",
										children: ["Prioritas ", item.priority]
									}, void 0, true, {
										fileName: _jsxFileName$18,
										lineNumber: 75,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("span", {
										"aria-hidden": "true",
										children: "·"
									}, void 0, false, {
										fileName: _jsxFileName$18,
										lineNumber: 78,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("span", { children: formatIndonesianDate(item.publishedAt || item.createdAt) }, void 0, false, {
										fileName: _jsxFileName$18,
										lineNumber: 79,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$18,
								lineNumber: 73,
								columnNumber: 19
							}, this),
							/* @__PURE__ */ jsxDEV(Link, {
								to: `/pengumuman/${item.slug}`,
								className: "block text-lg font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-400 mt-1.5",
								children: item.title
							}, void 0, false, {
								fileName: _jsxFileName$18,
								lineNumber: 81,
								columnNumber: 19
							}, this),
							/* @__PURE__ */ jsxDEV(Link, {
								to: `/pengumuman/${item.slug}`,
								className: "inline-block mt-3 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
								children: "Baca Pengumuman"
							}, void 0, false, {
								fileName: _jsxFileName$18,
								lineNumber: 87,
								columnNumber: 19
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$18,
						lineNumber: 72,
						columnNumber: 17
					}, this)]
				}, item.id, true, {
					fileName: _jsxFileName$18,
					lineNumber: 60,
					columnNumber: 15
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$18,
				lineNumber: 58,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$18,
			lineNumber: 49,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(InlineAdSlot, {
			placement: "inline_bottom",
			pageKey: "announcements"
		}, void 0, false, {
			fileName: _jsxFileName$18,
			lineNumber: 100,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$18,
		lineNumber: 28,
		columnNumber: 5
	}, this);
}
function AnnouncementDetailPage() {
	const { slug } = useParams();
	const [item, setItem] = useState(null);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		if (!slug) {
			setLoading(false);
			return;
		}
		getAnnouncementBySlug(slug).then(setItem).catch(() => setItem(null)).finally(() => setLoading(false));
	}, [slug]);
	if (loading) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat pengumuman..."
		}, void 0, false, {
			fileName: _jsxFileName$18,
			lineNumber: 124,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$18,
		lineNumber: 123,
		columnNumber: 7
	}, this);
	if (!item) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: [/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Pengumuman Tidak Ditemukan",
			description: "Pengumuman tidak tersedia.",
			canonicalPath: `/pengumuman/${slug || ""}`,
			noindex: true
		}, void 0, false, {
			fileName: _jsxFileName$18,
			lineNumber: 132,
			columnNumber: 9
		}, this), /* @__PURE__ */ jsxDEV(EmptyState, {
			title: "Pengumuman Tidak Ditemukan",
			description: "Pengumuman yang Anda cari tidak tersedia atau telah berakhir.",
			actionLabel: "Lihat Semua Pengumuman",
			actionTo: "/pengumuman"
		}, void 0, false, {
			fileName: _jsxFileName$18,
			lineNumber: 138,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$18,
		lineNumber: 131,
		columnNumber: 7
	}, this);
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: item.title,
		description: `Pengumuman resmi CariKerjaan.web.id: ${item.title}`,
		canonicalPath: `/pengumuman/${item.slug}`,
		ogImage: item.imageUrl || void 0
	}, void 0, false, {
		fileName: _jsxFileName$18,
		lineNumber: 150,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV("article", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12",
		children: [
			/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [
				{
					label: "Beranda",
					to: "/beranda"
				},
				{
					label: "Pengumuman",
					to: "/pengumuman"
				},
				{ label: item.title }
			] }, void 0, false, {
				fileName: _jsxFileName$18,
				lineNumber: 158,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("header", {
				className: "pb-6 border-b border-[#E5EAF1] dark:border-slate-800",
				children: [/* @__PURE__ */ jsxDEV("p", {
					className: "text-xs font-semibold text-[#FF8A00] capitalize",
					children: [
						"Prioritas ",
						item.priority,
						" · ",
						formatIndonesianDate(item.publishedAt || item.createdAt)
					]
				}, void 0, true, {
					fileName: _jsxFileName$18,
					lineNumber: 167,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("h1", {
					className: "text-2xl sm:text-3xl font-extrabold text-[#082B65] dark:text-white mt-2",
					children: item.title
				}, void 0, false, {
					fileName: _jsxFileName$18,
					lineNumber: 170,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$18,
				lineNumber: 166,
				columnNumber: 9
			}, this),
			item.imageUrl && /* @__PURE__ */ jsxDEV("div", {
				className: "my-6 rounded-xl overflow-hidden border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900",
				children: /* @__PURE__ */ jsxDEV("img", {
					src: item.imageUrl,
					alt: item.title,
					className: "w-full h-auto object-contain mx-auto",
					referrerPolicy: "no-referrer"
				}, void 0, false, {
					fileName: _jsxFileName$18,
					lineNumber: 177,
					columnNumber: 13
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$18,
				lineNumber: 176,
				columnNumber: 11
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "mt-6 prose-editorial",
				dangerouslySetInnerHTML: { __html: sanitizeRichHtml(item.content) }
			}, void 0, false, {
				fileName: _jsxFileName$18,
				lineNumber: 186,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$18,
		lineNumber: 157,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$18,
		lineNumber: 149,
		columnNumber: 5
	}, this);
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
var _jsxFileName$17 = "/app/applet/src/components/common/ImageCropperModal.tsx";
function ImageCropperModal({ open, file, circular = false, title = "Sesuaikan Gambar", onCancel, onCropped }) {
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
		ctx.fillStyle = "#F3F6FA";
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
		circular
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
			x: Math.max(-180, Math.min(180, e.clientX - dragStartRef.current.x)),
			y: Math.max(-180, Math.min(180, e.clientY - dragStartRef.current.y))
		});
	};
	const handlePointerUp = () => setDragging(false);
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
		}, "image/jpeg", .9);
	};
	return /* @__PURE__ */ jsxDEV("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/75",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": title,
		children: /* @__PURE__ */ jsxDEV("div", {
			className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-xl",
			children: [
				/* @__PURE__ */ jsxDEV("div", {
					className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1] dark:border-slate-800",
					children: [/* @__PURE__ */ jsxDEV("h3", {
						className: "text-base font-bold text-[#182338] dark:text-slate-100",
						children: title
					}, void 0, false, {
						fileName: _jsxFileName$17,
						lineNumber: 143,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: onCancel,
						className: "w-8 h-8 rounded-lg flex items-center justify-center text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						"aria-label": "Tutup editor gambar",
						children: /* @__PURE__ */ jsxDEV(X, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$17,
							lineNumber: 150,
							columnNumber: 13
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$17,
						lineNumber: 144,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$17,
					lineNumber: 142,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", {
					className: "text-xs text-[#687386] dark:text-slate-400 mt-3 mb-4",
					children: "Geser gambar untuk memposisikan area terbaik dan gunakan penggeser pembesaran di bawah."
				}, void 0, false, {
					fileName: _jsxFileName$17,
					lineNumber: 154,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "flex justify-center",
					children: /* @__PURE__ */ jsxDEV("canvas", {
						ref: previewCanvasRef,
						onPointerDown: handlePointerDown,
						onPointerMove: handlePointerMove,
						onPointerUp: handlePointerUp,
						onPointerLeave: handlePointerUp,
						className: `w-[280px] h-[280px] border border-[#E5EAF1] dark:border-slate-700 cursor-grab active:cursor-grabbing touch-none ${circular ? "rounded-full" : "rounded-xl"}`
					}, void 0, false, {
						fileName: _jsxFileName$17,
						lineNumber: 159,
						columnNumber: 11
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$17,
					lineNumber: 158,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "mt-5 flex items-center gap-3",
					children: [
						/* @__PURE__ */ jsxDEV(ZoomOut, { className: "w-4 h-4 text-[#687386] dark:text-slate-400" }, void 0, false, {
							fileName: _jsxFileName$17,
							lineNumber: 172,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ jsxDEV("input", {
							type: "range",
							min: "1",
							max: "2.8",
							step: "0.05",
							value: zoom,
							onChange: (e) => setZoom(Number(e.target.value)),
							"aria-label": "Pembesaran gambar",
							className: "flex-1 accent-[#082B65] dark:accent-sky-500"
						}, void 0, false, {
							fileName: _jsxFileName$17,
							lineNumber: 173,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ jsxDEV(ZoomIn, { className: "w-4 h-4 text-[#687386] dark:text-slate-400" }, void 0, false, {
							fileName: _jsxFileName$17,
							lineNumber: 183,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$17,
					lineNumber: 171,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "mt-6 flex items-center justify-end gap-3",
					children: [/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: onCancel,
						className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: "Batal"
					}, void 0, false, {
						fileName: _jsxFileName$17,
						lineNumber: 187,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: handleExport,
						className: "inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#082B65] dark:bg-sky-600 text-white text-sm font-semibold hover:bg-[#06204C] dark:hover:bg-sky-500",
						children: [/* @__PURE__ */ jsxDEV(Check, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$17,
							lineNumber: 199,
							columnNumber: 13
						}, this), "Gunakan Gambar"]
					}, void 0, true, {
						fileName: _jsxFileName$17,
						lineNumber: 194,
						columnNumber: 11
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$17,
					lineNumber: 186,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$17,
			lineNumber: 141,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$17,
		lineNumber: 135,
		columnNumber: 5
	}, this);
}
// src/components/common/FileUploadField.tsx
var _jsxFileName$16 = "/app/applet/src/components/common/FileUploadField.tsx";
function ImageUploadField({ label, helperText, valueUrl, circular = false, subFolder, enableCrop = true, onUploaded }) {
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
	return /* @__PURE__ */ jsxDEV("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ jsxDEV("label", {
				className: "block text-sm font-semibold text-[#182338] dark:text-slate-200",
				children: label
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 75,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-center gap-4 flex-wrap",
				children: [valueUrl ? /* @__PURE__ */ jsxDEV("img", {
					src: valueUrl,
					alt: label,
					className: `${circular ? "w-20 h-20 rounded-full object-cover" : "max-w-[180px] max-h-28 w-auto h-auto rounded-xl object-contain"} border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800`,
					referrerPolicy: "no-referrer"
				}, void 0, false, {
					fileName: _jsxFileName$16,
					lineNumber: 78,
					columnNumber: 11
				}, this) : /* @__PURE__ */ jsxDEV("div", {
					className: `w-20 h-20 border border-dashed border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-xs text-[#687386] dark:text-slate-400 ${circular ? "rounded-full" : "rounded-xl"}`,
					children: "Kosong"
				}, void 0, false, {
					fileName: _jsxFileName$16,
					lineNumber: 89,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "space-y-2 min-w-[200px]",
					children: [
						/* @__PURE__ */ jsxDEV("input", {
							ref: inputRef,
							type: "file",
							accept: "image/jpeg,image/png,image/webp",
							onChange: handleFileChange,
							className: "hidden"
						}, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 99,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							disabled: uploading,
							onClick: () => inputRef.current?.click(),
							className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 transition-colors disabled:opacity-60",
							children: [/* @__PURE__ */ jsxDEV(Upload, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 112,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("span", { children: uploading ? `Mengunggah ${progress}%` : valueUrl ? "Ganti Gambar" : "Pilih Gambar" }, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 113,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 106,
							columnNumber: 11
						}, this),
						uploading && /* @__PURE__ */ jsxDEV("div", {
							className: "w-48 h-2 rounded-full bg-[#E5EAF1] dark:bg-slate-700 overflow-hidden",
							children: /* @__PURE__ */ jsxDEV("div", {
								className: "h-full bg-[#082B65] dark:bg-blue-500 transition-all duration-150",
								style: { width: `${progress}%` }
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 124,
								columnNumber: 15
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 123,
							columnNumber: 13
						}, this),
						helperText && /* @__PURE__ */ jsxDEV("p", {
							className: "text-xs text-[#687386] dark:text-slate-400",
							children: helperText
						}, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 131,
							columnNumber: 26
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 98,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$16,
				lineNumber: 76,
				columnNumber: 7
			}, this),
			error && /* @__PURE__ */ jsxDEV("p", {
				className: "text-xs text-[#B91C1C] dark:text-red-400 font-medium",
				children: error
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 135,
				columnNumber: 17
			}, this),
			/* @__PURE__ */ jsxDEV(ImageCropperModal, {
				open: Boolean(cropFile),
				file: cropFile,
				circular,
				title: label,
				onCancel: () => setCropFile(null),
				onCropped: (blob) => {
					setCropFile(null);
					uploadBlob(blob);
				}
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 137,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$16,
		lineNumber: 74,
		columnNumber: 5
	}, this);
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
	return /* @__PURE__ */ jsxDEV("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ jsxDEV("label", {
				className: "block text-sm font-semibold text-[#182338] dark:text-slate-200",
				children: "Unggah Dokumen CV (Opsional, Privat di Profil)"
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 199,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70 space-y-3",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3",
					children: [
						/* @__PURE__ */ jsxDEV("div", {
							className: "space-y-1",
							children: [currentFileName ? /* @__PURE__ */ jsxDEV("p", {
								className: "text-sm font-medium text-[#15803D] dark:text-emerald-400 flex items-center gap-1.5",
								children: [/* @__PURE__ */ jsxDEV(CheckCircle2, { className: "w-4 h-4 shrink-0" }, void 0, false, {
									fileName: _jsxFileName$16,
									lineNumber: 207,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: ["CV tersimpan: ", currentFileName] }, void 0, true, {
									fileName: _jsxFileName$16,
									lineNumber: 208,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$16,
								lineNumber: 206,
								columnNumber: 15
							}, this) : /* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#182338] dark:text-slate-200",
								children: "Belum ada file CV diunggah."
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 211,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: "Format PDF, JPG, atau PNG (maksimal 10 MB). Data CV hanya ditampilkan di profil pribadi Anda dan admin resmi."
							}, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 213,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 204,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ jsxDEV("input", {
							ref: inputRef,
							type: "file",
							accept: ".pdf,image/jpeg,image/png",
							onChange: handleCvChange,
							className: "hidden"
						}, void 0, false, {
							fileName: _jsxFileName$16,
							lineNumber: 218,
							columnNumber: 11
						}, this),
						/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							disabled: uploading,
							onClick: () => inputRef.current?.click(),
							className: "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60",
							children: [/* @__PURE__ */ jsxDEV(Upload, { className: "w-4 h-4" }, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 231,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("span", { children: uploading ? `Mengunggah CV ${progress}%` : currentFileName ? "Perbarui CV" : "Pilih File CV" }, void 0, false, {
								fileName: _jsxFileName$16,
								lineNumber: 232,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$16,
							lineNumber: 225,
							columnNumber: 11
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$16,
					lineNumber: 203,
					columnNumber: 9
				}, this), uploading && /* @__PURE__ */ jsxDEV("div", {
					className: "w-full h-2 rounded-full bg-[#E5EAF1] dark:bg-slate-700 overflow-hidden",
					children: /* @__PURE__ */ jsxDEV("div", {
						className: "h-full bg-[#082B65] dark:bg-blue-500 transition-all duration-150",
						style: { width: `${progress}%` }
					}, void 0, false, {
						fileName: _jsxFileName$16,
						lineNumber: 244,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$16,
					lineNumber: 243,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$16,
				lineNumber: 202,
				columnNumber: 7
			}, this),
			error && /* @__PURE__ */ jsxDEV("p", {
				className: "text-xs text-[#B91C1C] dark:text-red-400 font-medium",
				children: error
			}, void 0, false, {
				fileName: _jsxFileName$16,
				lineNumber: 251,
				columnNumber: 17
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$16,
		lineNumber: 198,
		columnNumber: 5
	}, this);
}
// src/pages/ReportPage.tsx
var _jsxFileName$15 = "/app/applet/src/pages/ReportPage.tsx";
var inputCls$4 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$4 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Laporkan Dugaan Penipuan atau Lowongan Bermasalah",
			description: "Laporkan indikasi lowongan palsu, penipuan biaya administrasi, atau penyalahgunaan data kepada tim moderasi CariKerjaan.web.id.",
			canonicalPath: "/laporan"
		}, void 0, false, {
			fileName: _jsxFileName$15,
			lineNumber: 104,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Pelaporan" }] }, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 112,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Sistem Pelaporan & Keamanan"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 113,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-1",
						children: "Bantu kami menjaga keamanan ekosistem kerja dengan melaporkan dugaan penipuan atau perusahaan bermasalah."
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 116,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$15,
				lineNumber: 111,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$15,
			lineNumber: 110,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: reportId ? /* @__PURE__ */ jsxDEV("div", {
				className: "border border-[#BBF7D0] dark:border-emerald-800 rounded-xl bg-[#F0FDF4] dark:bg-emerald-950/40 p-8 text-center space-y-3",
				children: [
					/* @__PURE__ */ jsxDEV(CheckCircle2, { className: "w-10 h-10 text-[#15803D] dark:text-emerald-400 mx-auto" }, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 125,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("h2", {
						className: "text-xl font-bold text-[#15803D] dark:text-emerald-300",
						children: "Laporan Berhasil Diterima"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 126,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#182338] dark:text-slate-200",
						children: "Terima kasih telah melaporkan. Tim administrator akan meninjau laporan Anda dengan nomor referensi:"
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 129,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-base font-mono font-bold text-[#082B65] dark:text-blue-300",
						children: reportId
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 132,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$15,
				lineNumber: 124,
				columnNumber: 11
			}, this) : /* @__PURE__ */ jsxDEV("div", {
				className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800 flex items-start gap-3",
					children: [/* @__PURE__ */ jsxDEV(ShieldAlert, { className: "w-5 h-5 text-[#FF8A00] shrink-0 mt-0.5" }, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 137,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV("p", {
						className: "text-xs text-[#687386] dark:text-slate-300 leading-relaxed",
						children: "Laporan yang masuk bersifat rahasia dan hanya dapat ditinjau oleh administrator resmi CariKerjaan.web.id untuk kepentingan investigasi serta penindakan akun."
					}, void 0, false, {
						fileName: _jsxFileName$15,
						lineNumber: 138,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 136,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("form", {
					onSubmit: handleSubmit,
					className: "space-y-5",
					children: [
						/* @__PURE__ */ jsxDEV("div", {
							className: "hidden",
							"aria-hidden": "true",
							children: /* @__PURE__ */ jsxDEV("input", {
								type: "text",
								tabIndex: -1,
								autoComplete: "off",
								value: honeypot,
								onChange: (e) => setHoneypot(e.target.value)
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 145,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 144,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ jsxDEV("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
									htmlFor: "rep-companyId",
									className: labelCls$4,
									children: "ID Perusahaan (CKWI-XXXXXXXX) *"
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 156,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("input", {
									id: "rep-companyId",
									type: "text",
									required: true,
									value: companyId,
									onChange: (e) => setCompanyId(e.target.value.toUpperCase()),
									placeholder: "CKWI-12345678",
									className: `${inputCls$4} font-mono`
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 159,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 155,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
									htmlFor: "rep-jobId",
									className: labelCls$4,
									children: "ID Lowongan (Opsional)"
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 171,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("input", {
									id: "rep-jobId",
									type: "text",
									value: jobId,
									onChange: (e) => setJobId(e.target.value),
									placeholder: "ID lowongan terkait jika ada",
									className: inputCls$4
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 174,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 170,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
									htmlFor: "rep-name",
									className: labelCls$4,
									children: "Nama Pelapor *"
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 185,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("input", {
									id: "rep-name",
									type: "text",
									required: true,
									value: reporterName,
									onChange: (e) => setReporterName(e.target.value),
									className: inputCls$4
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 188,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 184,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
									htmlFor: "rep-email",
									className: labelCls$4,
									children: "Email Pelapor *"
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 199,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("input", {
									id: "rep-email",
									type: "email",
									required: true,
									value: reporterEmail,
									onChange: (e) => setReporterEmail(e.target.value),
									className: inputCls$4
								}, void 0, false, {
									fileName: _jsxFileName$15,
									lineNumber: 202,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$15,
									lineNumber: 198,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 154,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
							htmlFor: "rep-category",
							className: labelCls$4,
							children: "Kategori Laporan *"
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 214,
							columnNumber: 17
						}, this), /* @__PURE__ */ jsxDEV("select", {
							id: "rep-category",
							value: category,
							onChange: (e) => setCategory(e.target.value),
							className: inputCls$4,
							children: REPORT_CATEGORIES.map((cat) => /* @__PURE__ */ jsxDEV("option", {
								value: cat,
								children: cat
							}, cat, false, {
								fileName: _jsxFileName$15,
								lineNumber: 224,
								columnNumber: 21
							}, this))
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 217,
							columnNumber: 17
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 213,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
							htmlFor: "rep-desc",
							className: labelCls$4,
							children: "Deskripsi Laporan & Kronologi *"
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 232,
							columnNumber: 17
						}, this), /* @__PURE__ */ jsxDEV("textarea", {
							id: "rep-desc",
							rows: 5,
							required: true,
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "Jelaskan kronologi kejadian, bukti percakapan, atau ketidaksesuaian informasi secara rinci...",
							className: inputCls$4
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 235,
							columnNumber: 17
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 231,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ jsxDEV(ImageUploadField, {
							label: "Bukti Gambar (Opsional)",
							helperText: "Unggah tangkapan layar bukti percakapan atau dokumen pendukung (maksimal 5 MB).",
							valueUrl: evidenceUrl,
							subFolder: "reports",
							enableCrop: false,
							onUploaded: ({ secureUrl }) => setEvidenceUrl(secureUrl)
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 246,
							columnNumber: 15
						}, this),
						/* @__PURE__ */ jsxDEV("div", {
							className: "max-w-xs",
							children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "rep-math",
								className: labelCls$4,
								children: [
									"Verifikasi Keamanan: Berapa ",
									mathChallenge.a,
									" + ",
									mathChallenge.b,
									"? *"
								]
							}, void 0, true, {
								fileName: _jsxFileName$15,
								lineNumber: 256,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "rep-math",
								type: "number",
								required: true,
								value: mathAnswer,
								onChange: (e) => setMathAnswer(e.target.value),
								className: `${inputCls$4} tabular-nums`
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 259,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$15,
							lineNumber: 255,
							columnNumber: 15
						}, this),
						error && /* @__PURE__ */ jsxDEV("p", {
							className: "text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3",
							children: error
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 270,
							columnNumber: 17
						}, this),
						/* @__PURE__ */ jsxDEV("div", {
							className: "flex justify-end",
							children: /* @__PURE__ */ jsxDEV("button", {
								type: "submit",
								disabled: submitting,
								className: "px-6 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60 transition-colors",
								children: submitting ? "Mengirim Laporan..." : "Kirim Laporan"
							}, void 0, false, {
								fileName: _jsxFileName$15,
								lineNumber: 276,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$15,
							lineNumber: 275,
							columnNumber: 15
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$15,
					lineNumber: 143,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$15,
				lineNumber: 135,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$15,
			lineNumber: 122,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$15,
		lineNumber: 103,
		columnNumber: 5
	}, this);
}
// src/pages/FounderPage.tsx
var _jsxFileName$14 = "/app/applet/src/pages/FounderPage.tsx";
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Founder CariKerjaan.web.id — Logis Denis Prabowo",
			description: "Profil resmi Logis Denis Prabowo (Indramayu, 08 Februari 2008), Founder dan pengembang platform portal lowongan kerja Indonesia carikerjaan.web.id. Hubungi kerja sama via WhatsApp.",
			keywords: "Logis Denis Prabowo, founder carikerjaan.web.id, pendiri carikerjaan, pembuat carikerjaan, kerja sama carikerjaan, Indramayu",
			canonicalPath: "/founder",
			ogImage: `${SITE_CONFIG.domain}/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png`,
			structuredData: founderSchema
		}, void 0, false, {
			fileName: _jsxFileName$14,
			lineNumber: 51,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10 transition-colors",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Founder" }] }, void 0, false, {
						fileName: _jsxFileName$14,
						lineNumber: 62,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-xs font-semibold text-[#FF8A00] mb-1",
						children: "Profil Pendiri & Pengembang Platform"
					}, void 0, false, {
						fileName: _jsxFileName$14,
						lineNumber: 63,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-3xl sm:text-4xl font-bold text-[#082B65] dark:text-white",
						children: "Logis Denis Prabowo"
					}, void 0, false, {
						fileName: _jsxFileName$14,
						lineNumber: 66,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-base text-[#687386] dark:text-slate-300 mt-2 max-w-2xl leading-relaxed",
						children: [
							"Founder dan pengembang di balik portal lowongan kerja serta berita ketenagakerjaan Indonesia",
							" ",
							/* @__PURE__ */ jsxDEV("strong", {
								className: "text-[#182338] dark:text-white",
								children: "carikerjaan.web.id"
							}, void 0, false, {
								fileName: _jsxFileName$14,
								lineNumber: 71,
								columnNumber: 13
							}, this),
							"."
						]
					}, void 0, true, {
						fileName: _jsxFileName$14,
						lineNumber: 69,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$14,
				lineNumber: 61,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$14,
			lineNumber: 60,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "md:col-span-5",
					children: /* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-[#F3F6FA] dark:bg-slate-900 overflow-hidden",
						children: /* @__PURE__ */ jsxDEV("img", {
							src: "/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png",
							alt: "Logis Denis Prabowo — Founder carikerjaan.web.id",
							className: "w-full h-auto object-contain block"
						}, void 0, false, {
							fileName: _jsxFileName$14,
							lineNumber: 80,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$14,
						lineNumber: 79,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$14,
					lineNumber: 78,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "md:col-span-7 space-y-6",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5",
						children: [/* @__PURE__ */ jsxDEV("h2", {
							className: "text-xl font-bold text-[#082B65] dark:text-white",
							children: "Identitas & Kontak Kerja Sama"
						}, void 0, false, {
							fileName: _jsxFileName$14,
							lineNumber: 90,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("dl", {
							className: "divide-y divide-[#E5EAF1] dark:divide-slate-800 text-sm",
							children: [
								/* @__PURE__ */ jsxDEV("div", {
									className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1",
									children: [/* @__PURE__ */ jsxDEV("dt", {
										className: "text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium",
										children: [/* @__PURE__ */ jsxDEV(UserCheck, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 97,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", { children: "Nama" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 98,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$14,
										lineNumber: 96,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("dd", {
										className: "font-bold text-[#182338] dark:text-white",
										children: "Logis Denis Prabowo"
									}, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 100,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 95,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1",
									children: [/* @__PURE__ */ jsxDEV("dt", {
										className: "text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium",
										children: [/* @__PURE__ */ jsxDEV(Calendar, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 107,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", { children: "Tempat, Tanggal Lahir" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 108,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$14,
										lineNumber: 106,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("dd", {
										className: "font-semibold text-[#182338] dark:text-white",
										children: "Indramayu, 08 Februari 2008"
									}, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 110,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 105,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1",
									children: [/* @__PURE__ */ jsxDEV("dt", {
										className: "text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium",
										children: [/* @__PURE__ */ jsxDEV(Globe, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 117,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", { children: "Founder" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 118,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$14,
										lineNumber: 116,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("dd", {
										className: "font-semibold text-[#082B65] dark:text-blue-400",
										children: /* @__PURE__ */ jsxDEV(Link, {
											to: "/beranda",
											className: "hover:underline",
											children: "carikerjaan.web.id"
										}, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 121,
											columnNumber: 21
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 120,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 115,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsxDEV("dt", {
										className: "text-[#687386] dark:text-slate-400 inline-flex items-center gap-2 font-medium",
										children: [/* @__PURE__ */ jsxDEV(MapPin, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 129,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", { children: "Asal Daerah" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 130,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$14,
										lineNumber: 128,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("dd", {
										className: "font-semibold text-[#182338] dark:text-white",
										children: "Indramayu, Jawa Barat, Indonesia"
									}, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 132,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 127,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("dt", {
										className: "text-[#687386] dark:text-slate-400 font-medium",
										children: "Kerja Sama"
									}, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 139,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("dd", {
										className: "text-base font-bold text-[#182338] dark:text-white tabular-nums mt-0.5",
										children: "082379474173"
									}, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 142,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$14,
										lineNumber: 138,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("a", {
										href: FOUNDER_WHATSAPP_URL,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white text-sm font-semibold transition-colors whitespace-nowrap",
										children: [/* @__PURE__ */ jsxDEV(MessageCircle, { className: "w-4 h-4" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 152,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", { children: "WhatsApp" }, void 0, false, {
											fileName: _jsxFileName$14,
											lineNumber: 153,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$14,
										lineNumber: 146,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 137,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$14,
							lineNumber: 94,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$14,
						lineNumber: 89,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-[#F3F6FA] dark:bg-slate-900 p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "inline-flex items-center gap-2 text-xs font-semibold text-[#082B65] dark:text-blue-400",
								children: [/* @__PURE__ */ jsxDEV(ShieldCheck, { className: "w-4 h-4 text-[#FF8A00]" }, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 161,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Misi Membangun carikerjaan.web.id" }, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 162,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$14,
								lineNumber: 160,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#182338] dark:text-slate-200 leading-relaxed",
								children: [
									/* @__PURE__ */ jsxDEV("strong", { children: "carikerjaan.web.id" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 165,
										columnNumber: 17
									}, this),
									" dibangun oleh Logis Denis Prabowo untuk menghadirkan akses informasi lowongan kerja Indonesia yang transparan, aman dari penipuan rekrutmen, terverifikasi melalui ID perusahaan CKWI, serta terintegrasi langsung dengan portal berita ketenagakerjaan ",
									/* @__PURE__ */ jsxDEV("strong", { children: "CariKabar" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 165,
										columnNumber: 301
									}, this),
									"."
								]
							}, void 0, true, {
								fileName: _jsxFileName$14,
								lineNumber: 164,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("div", {
								className: "pt-2 flex flex-wrap gap-3",
								children: [/* @__PURE__ */ jsxDEV(Link, {
									to: "/lowongan",
									className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors",
									children: [/* @__PURE__ */ jsxDEV("span", { children: "Jelajahi Lowongan" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 172,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-3.5 h-3.5" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 173,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$14,
									lineNumber: 168,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV(Link, {
									to: "/tentang-kami",
									className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:border-[#082B65]/40 transition-colors",
									children: /* @__PURE__ */ jsxDEV("span", { children: "Tentang Platform" }, void 0, false, {
										fileName: _jsxFileName$14,
										lineNumber: 179,
										columnNumber: 19
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$14,
									lineNumber: 175,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$14,
								lineNumber: 167,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$14,
						lineNumber: 159,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$14,
					lineNumber: 88,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$14,
				lineNumber: 77,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$14,
			lineNumber: 76,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$14,
		lineNumber: 50,
		columnNumber: 5
	}, this);
}
// src/pages/StaticAndLegalPages.tsx
var _jsxFileName$13 = "/app/applet/src/pages/StaticAndLegalPages.tsx";
function AboutPage() {
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Tentang Kami — CariKerjaan.web.id",
			description: "Mengenal CariKerjaan.web.id, platform portal lowongan kerja Indonesia yang dibangun oleh Denis di Indramayu, Jawa Barat untuk menghubungkan pencari kerja dan perusahaan terpercaya.",
			canonicalPath: "/tentang-kami"
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 21,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Tentang Kami" }] }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 29,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-3xl sm:text-4xl font-bold text-[#082B65] dark:text-white",
						children: "Tentang CariKerjaan.web.id"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 30,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-base text-[#687386] dark:text-slate-300 mt-2 max-w-2xl leading-relaxed",
						children: [SITE_CONFIG.slogan, " Platform rekrutmen digital yang transparan, tertib moderasi, dan mudah diakses di seluruh Indonesia."]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 33,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 28,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 27,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12",
			children: [/* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-8 items-start",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "space-y-4",
					children: [
						/* @__PURE__ */ jsxDEV("h2", {
							className: "text-xl font-bold text-[#082B65] dark:text-white",
							children: "Visi & Latar Belakang Platform"
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 42,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("p", {
							className: "text-sm text-[#182338] dark:text-slate-200 leading-relaxed",
							children: [
								"CariKerjaan.web.id didirikan dan dikembangkan oleh",
								" ",
								/* @__PURE__ */ jsxDEV(Link, {
									to: "/founder",
									className: "font-bold text-[#082B65] dark:text-blue-400 hover:underline",
									children: "Logis Denis Prabowo"
								}, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 47,
									columnNumber: 15
								}, this),
								" ",
								"yang berbasis di ",
								/* @__PURE__ */ jsxDEV("strong", { children: SITE_CONFIG.location }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 50,
									columnNumber: 32
								}, this),
								". Platform ini hadir untuk menjawab kebutuhan masyarakat Indonesia akan portal informasi lowongan kerja yang bersih dari iklan penipuan, jelas identitas perusahaannya, serta mudah menghubungkan pelamar langsung kepada pihak rekrutmen resmi."
							]
						}, void 0, true, {
							fileName: _jsxFileName$13,
							lineNumber: 45,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("p", {
							className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
							children: [
								"Setiap perusahaan yang bergabung memperoleh ID perusahaan unik berformat ",
								/* @__PURE__ */ jsxDEV("span", {
									className: "font-mono font-semibold text-[#082B65] dark:text-blue-400",
									children: "CKWI-XXXXXXXX"
								}, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 53,
									columnNumber: 88
								}, this),
								" yang memudahkan pelacakan akuntabilitas, verifikasi profil instansi, dan perlindungan pelamar dari praktik rekrutmen ilegal."
							]
						}, void 0, true, {
							fileName: _jsxFileName$13,
							lineNumber: 52,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 41,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-6 space-y-4",
					children: [/* @__PURE__ */ jsxDEV("h3", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: "Standar Keamanan & Moderasi"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 58,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("ul", {
						className: "space-y-3 text-sm text-[#182338] dark:text-slate-200",
						children: [
							/* @__PURE__ */ jsxDEV("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsxDEV(ShieldCheck, { className: "w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 63,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Setiap lowongan melewati peninjauan administrator sebelum tayang ke publik." }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 64,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$13,
								lineNumber: 62,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsxDEV(CheckCircle2, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 67,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Data pribadi pelamar dan berkas CV tersimpan terpisah dan tidak dibuka untuk publik." }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 68,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$13,
								lineNumber: 66,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsxDEV(UserCheck, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 71,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Pemisahan peran akun antara Pencari Kerja dan Penerbit Lowongan secara permanen." }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 72,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$13,
								lineNumber: 70,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 61,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 57,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 40,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("div", {
				className: "border-t border-[#E5EAF1] dark:border-slate-800 pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h3", {
					className: "text-lg font-bold text-[#082B65] dark:text-white",
					children: "Mulai Langkah Karir atau Rekrutmen Anda"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 80,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("p", {
					className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
					children: "Jelajahi lowongan aktif atau daftarkan profil perusahaan Anda secara resmi."
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 83,
					columnNumber: 13
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 79,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", {
					className: "flex items-center flex-wrap gap-3",
					children: [/* @__PURE__ */ jsxDEV(Link, {
						to: "/lowongan",
						className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors",
						children: [/* @__PURE__ */ jsxDEV(Search, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 92,
							columnNumber: 15
						}, this), "Cari Lowongan"]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 88,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV(Link, {
						to: "/daftar",
						className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
						children: [/* @__PURE__ */ jsxDEV("span", {
							className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ jsxDEV(GoogleLogo, { className: "w-3.5 h-3.5" }, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 100,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$13,
							lineNumber: 99,
							columnNumber: 15
						}, this), "Daftar Sekarang"]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 95,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 87,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 78,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$13,
			lineNumber: 39,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 20,
		columnNumber: 5
	}, this);
}
function ContactPage() {
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Hubungi Kami — CariKerjaan.web.id",
			description: "Kontak resmi administrator CariKerjaan.web.id di Indramayu, Jawa Barat melalui email carikerjaan.web.id@gmail.com atau WhatsApp resmi.",
			canonicalPath: "/kontak"
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 114,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-10",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kontak" }] }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 122,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Hubungi Kami"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 123,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-2 max-w-2xl",
						children: "Tim layanan CariKerjaan.web.id siap membantu pertanyaan mengenai akun, verifikasi perusahaan, moderasi lowongan, maupun pelaporan pelanggaran."
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 124,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 121,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 120,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-3 gap-6",
				children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center",
								children: /* @__PURE__ */ jsxDEV(MessageCircle, { className: "w-5 h-5" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 134,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 133,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "WhatsApp Resmi Admin"
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 136,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 tabular-nums",
								children: SITE_CONFIG.whatsappLocal
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 137,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("a", {
								href: buildContactAdminWhatsappUrl(),
								target: "_blank",
								rel: "noopener noreferrer",
								className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF8A00] hover:underline",
								children: [/* @__PURE__ */ jsxDEV("span", { children: "Kirim Pesan WhatsApp" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 144,
									columnNumber: 15
								}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 145,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$13,
								lineNumber: 138,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 132,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center",
								children: /* @__PURE__ */ jsxDEV(Mail, { className: "w-5 h-5" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 151,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 150,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "Email Resmi"
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 153,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#687386] dark:text-slate-400 break-all",
								children: SITE_CONFIG.email
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 154,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("a", {
								href: `mailto:${SITE_CONFIG.email}`,
								className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline",
								children: [/* @__PURE__ */ jsxDEV("span", { children: "Kirim Email" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 159,
									columnNumber: 15
								}, this), /* @__PURE__ */ jsxDEV(ArrowRight, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 160,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$13,
								lineNumber: 155,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 149,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center",
								children: /* @__PURE__ */ jsxDEV(MapPin, { className: "w-5 h-5" }, void 0, false, {
									fileName: _jsxFileName$13,
									lineNumber: 166,
									columnNumber: 15
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 165,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "Lokasi Operasional"
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 168,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm text-[#687386] dark:text-slate-400",
								children: SITE_CONFIG.location
							}, void 0, false, {
								fileName: _jsxFileName$13,
								lineNumber: 169,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-xs text-[#687386] dark:text-slate-400",
								children: ["Pengelola: ", SITE_CONFIG.creator]
							}, void 0, true, {
								fileName: _jsxFileName$13,
								lineNumber: 170,
								columnNumber: 13
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$13,
						lineNumber: 164,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 131,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 130,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 113,
		columnNumber: 5
	}, this);
}
function PrivacyPolicyPage() {
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Kebijakan Privasi — CariKerjaan.web.id",
			description: "Kebijakan privasi pengelolaan data pencari kerja, perusahaan penerbit lowongan, dan keamanan berkas CV di CariKerjaan.web.id.",
			canonicalPath: "/privacy-policy"
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 181,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kebijakan Privasi" }] }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 188,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Kebijakan Privasi"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 189,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Berlaku untuk seluruh pengguna CariKerjaan.web.id"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 190,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 187,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 186,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("article", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial",
			children: [
				/* @__PURE__ */ jsxDEV("h2", { children: "1. Informasi yang Kami Kumpulkan" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 196,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: "CariKerjaan.web.id mengumpulkan data yang Anda berikan secara sadar saat masuk menggunakan Google Sign-In serta saat melengkapi profil Pencari Kerja atau Penerbit Lowongan, meliputi nama lengkap, alamat email, nomor WhatsApp, riwayat pendidikan, keahlian, dokumen CV, maupun identitas perusahaan." }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 197,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("h2", { children: "2. Perlindungan Data Pribadi & Berkas CV" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 200,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: "Data sensitif Pencari Kerja seperti tanggal lahir, alamat domisili lengkap, nomor WhatsApp pribadi, dan dokumen CV disimpan dengan kontrol akses ketat dan tidak dipublikasikan ke halaman publik. Berkas CV disimpan sebagai aset terautentikasi dan hanya dapat diakses oleh pemilik akun atau administrator resmi untuk keperluan layanan." }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 201,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("h2", { children: "3. Informasi Publik Perusahaan & Lowongan" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 204,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: "Profil perusahaan (nama perusahaan, logo, ID CKWI, lokasi, kontak rekrutmen, serta deskripsi) dan lowongan pekerjaan yang telah lolos moderasi akan ditampilkan kepada publik agar pelamar dapat memverifikasi keabsahan rekrutmen dan mengirim lamaran langsung." }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 205,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("h2", { children: "4. Penghapusan Akun" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 208,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: [
					"Pengguna dapat menghapus akun dan data profilnya kapan saja melalui menu Pengaturan Akun di dashboard masing-masing, atau menghubungi administrator melalui ",
					SITE_CONFIG.email,
					"."
				] }, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 209,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$13,
			lineNumber: 195,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 180,
		columnNumber: 5
	}, this);
}
function TermsPage() {
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Syarat & Ketentuan — CariKerjaan.web.id",
			description: "Syarat dan ketentuan penggunaan platform pencarian kerja dan penerbitan lowongan CariKerjaan.web.id.",
			canonicalPath: "/terms-and-conditions"
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 220,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Syarat & Ketentuan" }] }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 227,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Syarat & Ketentuan"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 228,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Aturan penggunaan layanan CariKerjaan.web.id"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 229,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 226,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 225,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("article", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial",
			children: [
				/* @__PURE__ */ jsxDEV("h2", { children: "1. Ketentuan Akun & Peran" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 235,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: "Setiap pengguna wajib memilih satu jenis peran sebelum menyelesaikan pendaftaran: Pencari Kerja atau Penerbit Lowongan. Satu akun Google hanya berlaku untuk satu peran secara permanen dan tidak dapat ditukar secara mandiri." }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 236,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("h2", { children: "2. Kewajiban Penerbit Lowongan" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 239,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("ul", { children: [
					/* @__PURE__ */ jsxDEV("li", { children: "Menyampaikan informasi perusahaan, lokasi kerja, dan deskripsi posisi secara jujur dan akurat." }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 241,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("li", { children: "Dilarang keras memungut biaya administrasi, uang jaminan, atau pembayaran dalam bentuk apa pun kepada pelamar." }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 242,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("li", { children: "Mematuhi proses moderasi administrator sebelum lowongan tayang ke publik." }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 243,
						columnNumber: 11
					}, this)
				] }, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 240,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("h2", { children: "3. Sanksi Pelanggaran" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 245,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: "Administrator CariKerjaan.web.id berhak menolak, menangguhkan lowongan, mencabut status verifikasi perusahaan, atau memblokir akun apabila ditemukan indikasi penipuan atau pelanggaran hukum yang berlaku di Indonesia." }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 246,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$13,
			lineNumber: 234,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 219,
		columnNumber: 5
	}, this);
}
function DisclaimerPage() {
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Disclaimer — CariKerjaan.web.id",
			description: "Penyangkalan tanggung jawab dan panduan kehati-hatian melamar kerja di CariKerjaan.web.id.",
			canonicalPath: "/disclaimer"
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 257,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Disclaimer" }] }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 264,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Disclaimer"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 265,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Informasi batas tanggung jawab platform"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 266,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 263,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 262,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("article", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial",
			children: [
				/* @__PURE__ */ jsxDEV("h2", { children: "1. Peran Platform" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 272,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: "CariKerjaan.web.id berfungsi sebagai portal penghubung informasi lowongan kerja antara perusahaan penerbit lowongan dan pencari kerja. Keputusan seleksi, wawancara, kontrak kerja, serta hubungan industrial sepenuhnya berada di antara pelamar dan perusahaan terkait." }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 273,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("h2", { children: "2. Kewaspadaan Terhadap Penipuan" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 276,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: "Meskipun tim kami memoderasi setiap lowongan dan menyediakan verifikasi profil perusahaan, pelamar tetap wajib berhati-hati. Proses rekrutmen yang sah tidak pernah meminta biaya pendaftaran, biaya seragam, biaya tes, maupun transfer dana akomodasi terlebih dahulu." }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 277,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$13,
			lineNumber: 271,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 256,
		columnNumber: 5
	}, this);
}
function ReportingPolicyPage() {
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Kebijakan Pelaporan — CariKerjaan.web.id",
			description: "Prosedur resmi melaporkan lowongan palsu, indikasi penipuan, atau penyalahgunaan data menggunakan ID CKWI di CariKerjaan.web.id.",
			canonicalPath: "/kebijakan-pelaporan"
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 288,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsxDEV(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kebijakan Pelaporan" }] }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 295,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("h1", {
						className: "text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Kebijakan Pelaporan"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 296,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Mekanisme penanganan aduan pelanggaran dan penipuan"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 297,
						columnNumber: 11
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 294,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$13,
			lineNumber: 293,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("article", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 prose-editorial",
			children: [
				/* @__PURE__ */ jsxDEV("h2", { children: "1. Syarat Pengajuan Laporan" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 303,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", { children: [
					"Pelapor wajib mencantumkan ID Perusahaan (",
					/* @__PURE__ */ jsxDEV("span", {
						className: "font-mono",
						children: "CKWI-XXXXXXXX"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 305,
						columnNumber: 53
					}, this),
					") yang tertera pada halaman detail lowongan atau profil perusahaan, memilih kategori pelanggaran, menjelaskan kronologi secara faktual, serta dapat melampirkan bukti tangkapan layar."
				] }, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 304,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("h2", { children: "2. Alur Penanganan Administrator" }, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 307,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("ol", { children: [
					/* @__PURE__ */ jsxDEV("li", { children: "Laporan masuk ke Inbox Laporan administrator dengan status Baru." }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 309,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("li", { children: "Tim memeriksa keabsahan laporan dan bukti pendukung." }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 310,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("li", { children: "Jika terbukti melanggar, lowongan ditangguhkan, verifikasi perusahaan dicabut, atau akun diblokir." }, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 311,
						columnNumber: 11
					}, this)
				] }, void 0, true, {
					fileName: _jsxFileName$13,
					lineNumber: 308,
					columnNumber: 9
				}, this),
				/* @__PURE__ */ jsxDEV("p", {
					className: "mt-6",
					children: /* @__PURE__ */ jsxDEV(Link, {
						to: "/laporan",
						className: "text-[#FF8A00] font-semibold",
						children: "Buka Halaman Formulir Pelaporan"
					}, void 0, false, {
						fileName: _jsxFileName$13,
						lineNumber: 314,
						columnNumber: 11
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 313,
					columnNumber: 9
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$13,
			lineNumber: 302,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 287,
		columnNumber: 5
	}, this);
}
function NotFoundPage() {
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: "Halaman Tidak Ditemukan (404)",
		description: "Halaman yang Anda cari tidak tersedia atau telah dipindahkan di CariKerjaan.web.id.",
		canonicalPath: "/404",
		noindex: true
	}, void 0, false, {
		fileName: _jsxFileName$13,
		lineNumber: 326,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV("section", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center space-y-5",
		children: [
			/* @__PURE__ */ jsxDEV("p", {
				className: "text-sm font-mono font-bold text-[#FF8A00]",
				children: "404"
			}, void 0, false, {
				fileName: _jsxFileName$13,
				lineNumber: 333,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("h1", {
				className: "text-3xl font-bold text-[#082B65] dark:text-white",
				children: "Halaman Tidak Ditemukan"
			}, void 0, false, {
				fileName: _jsxFileName$13,
				lineNumber: 334,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("p", {
				className: "text-sm text-[#687386] dark:text-slate-400 max-w-md mx-auto leading-relaxed",
				children: "Maaf, tautan yang Anda tuju tidak tersedia atau lowongan tersebut telah ditutup. Silakan kembali ke beranda atau telusuri lowongan aktif."
			}, void 0, false, {
				fileName: _jsxFileName$13,
				lineNumber: 335,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-center justify-center gap-3 pt-2",
				children: [/* @__PURE__ */ jsxDEV(Link, {
					to: "/beranda",
					className: "px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors",
					children: "Kembali ke Beranda"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 339,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV(Link, {
					to: "/lowongan",
					className: "px-5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#182338] dark:text-white text-sm font-semibold hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
					children: "Cari Lowongan"
				}, void 0, false, {
					fileName: _jsxFileName$13,
					lineNumber: 345,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$13,
				lineNumber: 338,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 332,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$13,
		lineNumber: 325,
		columnNumber: 5
	}, this);
}
// src/components/forms/JobSeekerProfileForm.tsx
var _jsxFileName$12 = "/app/applet/src/components/forms/JobSeekerProfileForm.tsx";
var inputCls$3 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$3 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
	return /* @__PURE__ */ jsxDEV("form", {
		onSubmit: handleSubmit,
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxDEV("div", {
				className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70",
				children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center justify-between text-sm mb-2",
						children: [/* @__PURE__ */ jsxDEV("span", {
							className: "font-semibold text-[#182338] dark:text-white",
							children: "Kelengkapan Profil"
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 176,
							columnNumber: 11
						}, this), /* @__PURE__ */ jsxDEV("span", {
							className: "font-bold text-[#082B65] dark:text-blue-400 tabular-nums",
							children: [completeness, "%"]
						}, void 0, true, {
							fileName: _jsxFileName$12,
							lineNumber: 177,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 175,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "w-full h-2.5 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-full overflow-hidden",
						children: /* @__PURE__ */ jsxDEV("div", {
							className: "h-full bg-[#FF8A00] transition-all duration-300",
							style: { width: `${completeness}%` }
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 182,
							columnNumber: 11
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 181,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-xs text-[#687386] dark:text-slate-400 mt-2",
						children: "Data pribadi Anda (tanggal lahir, alamat lengkap, nomor WhatsApp, dan CV) dijaga privasinya dan tidak dipublikasikan ke pengunjung umum."
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 187,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$12,
				lineNumber: 174,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV(ImageUploadField, {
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
			}, void 0, false, {
				fileName: _jsxFileName$12,
				lineNumber: 192,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-fullName",
						className: labelCls$3,
						children: "Nama Lengkap *"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 207,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "js-fullName",
						type: "text",
						required: true,
						value: fullName,
						onChange: (e) => setFullName(e.target.value),
						className: inputCls$3
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 210,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 206,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-gender",
						className: labelCls$3,
						children: "Jenis Kelamin *"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 221,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("select", {
						id: "js-gender",
						value: gender,
						onChange: (e) => setGender(e.target.value),
						className: inputCls$3,
						children: [/* @__PURE__ */ jsxDEV("option", {
							value: "Laki-laki",
							children: "Laki-laki"
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 230,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("option", {
							value: "Perempuan",
							children: "Perempuan"
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 231,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 224,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 220,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-birthPlace",
						className: labelCls$3,
						children: "Tempat Lahir *"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 236,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "js-birthPlace",
						type: "text",
						required: true,
						value: birthPlace,
						onChange: (e) => setBirthPlace(e.target.value),
						className: inputCls$3
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 239,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 235,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "grid grid-cols-3 gap-3",
						children: [/* @__PURE__ */ jsxDEV("div", {
							className: "col-span-2",
							children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "js-birthDate",
								className: labelCls$3,
								children: "Tanggal Lahir *"
							}, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 251,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "js-birthDate",
								type: "date",
								required: true,
								value: birthDate,
								onChange: (e) => setBirthDate(e.target.value),
								className: `${inputCls$3} tabular-nums`
							}, void 0, false, {
								fileName: _jsxFileName$12,
								lineNumber: 254,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$12,
							lineNumber: 250,
							columnNumber: 11
						}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
							htmlFor: "js-age",
							className: labelCls$3,
							children: "Umur"
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 264,
							columnNumber: 13
						}, this), /* @__PURE__ */ jsxDEV("input", {
							id: "js-age",
							type: "text",
							readOnly: true,
							value: computedAge > 0 ? `${computedAge} th` : "-",
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800/70 text-sm text-[#687386] dark:text-slate-300 tabular-nums"
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 267,
							columnNumber: 13
						}, this)] }, void 0, true, {
							fileName: _jsxFileName$12,
							lineNumber: 263,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 249,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-education",
						className: labelCls$3,
						children: "Pendidikan Terakhir *"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 278,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("select", {
						id: "js-education",
						value: education,
						onChange: (e) => setEducation(e.target.value),
						className: inputCls$3,
						children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsxDEV("option", {
							value: lvl,
							children: lvl
						}, lvl, false, {
							fileName: _jsxFileName$12,
							lineNumber: 288,
							columnNumber: 15
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 281,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 277,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-whatsapp",
						className: labelCls$3,
						children: "Nomor WhatsApp Aktif *"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 296,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "js-whatsapp",
						type: "tel",
						required: true,
						value: whatsapp,
						onChange: (e) => setWhatsapp(e.target.value),
						placeholder: "08xxxxxxxxxx",
						className: `${inputCls$3} tabular-nums`
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 299,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 295,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsxDEV("label", {
							htmlFor: "js-address",
							className: labelCls$3,
							children: "Alamat Domisili Lengkap *"
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 311,
							columnNumber: 11
						}, this), /* @__PURE__ */ jsxDEV("textarea", {
							id: "js-address",
							rows: 2,
							required: true,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							className: inputCls$3
						}, void 0, false, {
							fileName: _jsxFileName$12,
							lineNumber: 314,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 310,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$12,
				lineNumber: 205,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "pt-4 border-t border-[#E5EAF1] dark:border-slate-800 space-y-4",
				children: [
					/* @__PURE__ */ jsxDEV("h3", {
						className: "text-sm font-bold text-[#082B65] dark:text-blue-400",
						children: "Informasi Tambahan (Opsional)"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 326,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-skills",
						className: labelCls$3,
						children: "Keahlian (pisahkan dengan koma)"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 331,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "js-skills",
						type: "text",
						value: skillsText,
						onChange: (e) => setSkillsText(e.target.value),
						placeholder: "Contoh: Microsoft Excel, Administrasi Perkantoran, Akuntansi Dasar",
						className: inputCls$3
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 334,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 330,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-workExp",
						className: labelCls$3,
						children: "Pengalaman Kerja"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 345,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("textarea", {
						id: "js-workExp",
						rows: 3,
						value: workExperience,
						onChange: (e) => setWorkExperience(e.target.value),
						placeholder: "Tuliskan pengalaman kerja sebelumnya beserta jabatan dan durasi...",
						className: inputCls$3
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 348,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 344,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-internExp",
						className: labelCls$3,
						children: "Pengalaman Magang"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 359,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("textarea", {
						id: "js-internExp",
						rows: 2,
						value: internshipExperience,
						onChange: (e) => setInternshipExperience(e.target.value),
						placeholder: "Tuliskan pengalaman magang atau praktik kerja jika ada...",
						className: inputCls$3
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 362,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 358,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "js-bio",
						className: labelCls$3,
						children: "Deskripsi Singkat Diri"
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 373,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("textarea", {
						id: "js-bio",
						rows: 3,
						value: bio,
						onChange: (e) => setBio(e.target.value),
						placeholder: "Ringkasan profil singkat mengenai minat dan kesiapan kerja Anda...",
						className: inputCls$3
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 376,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$12,
						lineNumber: 372,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV(CvUploadField, {
						currentFileName: cvFileName,
						onUploaded: (res) => {
							setCvUrl(res.cvUrl);
							setCvPublicId(res.cvPublicId);
							setCvFileName(res.cvFileName);
							setCvResourceType(res.cvResourceType);
							setCvFormat(res.cvFormat);
						}
					}, void 0, false, {
						fileName: _jsxFileName$12,
						lineNumber: 386,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$12,
				lineNumber: 325,
				columnNumber: 7
			}, this),
			error && /* @__PURE__ */ jsxDEV("p", {
				className: "text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3",
				children: error
			}, void 0, false, {
				fileName: _jsxFileName$12,
				lineNumber: 399,
				columnNumber: 9
			}, this),
			successMessage && /* @__PURE__ */ jsxDEV("p", {
				className: "text-sm text-[#15803D] dark:text-emerald-300 font-medium bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 rounded-lg px-4 py-3",
				children: successMessage
			}, void 0, false, {
				fileName: _jsxFileName$12,
				lineNumber: 404,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ jsxDEV("button", {
					type: "submit",
					disabled: saving,
					className: "px-6 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60 transition-colors",
					children: saving ? "Menyimpan..." : submitLabel
				}, void 0, false, {
					fileName: _jsxFileName$12,
					lineNumber: 410,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$12,
				lineNumber: 409,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$12,
		lineNumber: 173,
		columnNumber: 5
	}, this);
}
// src/components/forms/EmployerProfileForm.tsx
var _jsxFileName$11 = "/app/applet/src/components/forms/EmployerProfileForm.tsx";
var inputCls$2 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$2 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
	return /* @__PURE__ */ jsxDEV("form", {
		onSubmit: handleSubmit,
		className: "space-y-6",
		children: [
			initialProfile?.companyId && /* @__PURE__ */ jsxDEV("div", {
				className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70 flex items-center justify-between flex-wrap gap-2",
				children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
					className: "text-xs text-[#687386] dark:text-slate-400 block",
					children: "ID Perusahaan Unik"
				}, void 0, false, {
					fileName: _jsxFileName$11,
					lineNumber: 128,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("span", {
					className: "text-base font-mono font-bold text-[#082B65] dark:text-blue-400",
					children: initialProfile.companyId
				}, void 0, false, {
					fileName: _jsxFileName$11,
					lineNumber: 129,
					columnNumber: 13
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$11,
					lineNumber: 127,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("span", {
					className: "text-xs text-[#687386] dark:text-slate-400",
					children: "ID perusahaan dibuat otomatis dan bersifat permanen."
				}, void 0, false, {
					fileName: _jsxFileName$11,
					lineNumber: 133,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$11,
				lineNumber: 126,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV(ImageUploadField, {
				label: "Logo Perusahaan *",
				helperText: "Format JPG, PNG, atau WebP maksimal 5 MB. Digunakan otomatis pada seluruh lowongan Anda.",
				valueUrl: logoUrl,
				circular: false,
				subFolder: "logos",
				enableCrop: true,
				onUploaded: ({ secureUrl, publicId }) => {
					setLogoUrl(secureUrl);
					setLogoPublicId(publicId);
				}
			}, void 0, false, {
				fileName: _jsxFileName$11,
				lineNumber: 139,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsxDEV("label", {
							htmlFor: "emp-name",
							className: labelCls$2,
							children: "Nama Perusahaan / Instansi *"
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 154,
							columnNumber: 11
						}, this), /* @__PURE__ */ jsxDEV("input", {
							id: "emp-name",
							type: "text",
							required: true,
							value: companyName,
							onChange: (e) => setCompanyName(e.target.value),
							className: inputCls$2
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 157,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 153,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsxDEV("label", {
							htmlFor: "emp-address",
							className: labelCls$2,
							children: "Alamat Lengkap *"
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 168,
							columnNumber: 11
						}, this), /* @__PURE__ */ jsxDEV("textarea", {
							id: "emp-address",
							rows: 2,
							required: true,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							className: inputCls$2
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 171,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 167,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-province",
						className: labelCls$2,
						children: "Provinsi *"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 182,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("select", {
						id: "emp-province",
						value: province,
						onChange: (e) => setProvince(e.target.value),
						className: inputCls$2,
						children: INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsxDEV("option", {
							value: prov,
							children: prov
						}, prov, false, {
							fileName: _jsxFileName$11,
							lineNumber: 192,
							columnNumber: 15
						}, this))
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 185,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 181,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-city",
						className: labelCls$2,
						children: "Kabupaten / Kota *"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 200,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-city",
						type: "text",
						required: true,
						value: city,
						onChange: (e) => setCity(e.target.value),
						className: inputCls$2
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 203,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 199,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-district",
						className: labelCls$2,
						children: "Kecamatan *"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 214,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-district",
						type: "text",
						required: true,
						value: district,
						onChange: (e) => setDistrict(e.target.value),
						className: inputCls$2
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 217,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 213,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-phone",
						className: labelCls$2,
						children: "Nomor Telepon Perusahaan *"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 228,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-phone",
						type: "tel",
						required: true,
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						className: `${inputCls$2} tabular-nums`
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 231,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 227,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-whatsapp",
						className: labelCls$2,
						children: "Nomor WhatsApp Perusahaan *"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 242,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-whatsapp",
						type: "tel",
						required: true,
						value: whatsapp,
						onChange: (e) => setWhatsapp(e.target.value),
						placeholder: "08xxxxxxxxxx",
						className: `${inputCls$2} tabular-nums`
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 245,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 241,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-website",
						className: labelCls$2,
						children: "Website Perusahaan (Opsional)"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 257,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-website",
						type: "url",
						value: website,
						onChange: (e) => setWebsite(e.target.value),
						placeholder: "https://perusahaan.co.id",
						className: inputCls$2
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 260,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 256,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsxDEV("label", {
							htmlFor: "emp-desc",
							className: labelCls$2,
							children: "Deskripsi Profil Perusahaan *"
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 271,
							columnNumber: 11
						}, this), /* @__PURE__ */ jsxDEV("textarea", {
							id: "emp-desc",
							rows: 4,
							required: true,
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "Jelaskan bidang usaha, budaya kerja, dan profil singkat perusahaan...",
							className: inputCls$2
						}, void 0, false, {
							fileName: _jsxFileName$11,
							lineNumber: 274,
							columnNumber: 11
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 270,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$11,
				lineNumber: 152,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "pt-4 border-t border-[#E5EAF1] dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ jsxDEV("h3", {
						className: "md:col-span-2 text-sm font-bold text-[#082B65] dark:text-blue-400",
						children: "Media Sosial Perusahaan (Opsional)"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 287,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-ig",
						className: "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "Instagram"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 291,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-ig",
						type: "text",
						value: instagram,
						onChange: (e) => setInstagram(e.target.value),
						placeholder: "https://instagram.com/...",
						className: inputCls$2
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 294,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 290,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-tt",
						className: "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "TikTok"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 304,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-tt",
						type: "text",
						value: tiktok,
						onChange: (e) => setTiktok(e.target.value),
						placeholder: "https://tiktok.com/@...",
						className: inputCls$2
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 307,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 303,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-fb",
						className: "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "Facebook"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 317,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-fb",
						type: "text",
						value: facebook,
						onChange: (e) => setFacebook(e.target.value),
						placeholder: "https://facebook.com/...",
						className: inputCls$2
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 320,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 316,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "emp-x",
						className: "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1",
						children: "X / Twitter"
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 330,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("input", {
						id: "emp-x",
						type: "text",
						value: twitter,
						onChange: (e) => setTwitter(e.target.value),
						placeholder: "https://x.com/...",
						className: inputCls$2
					}, void 0, false, {
						fileName: _jsxFileName$11,
						lineNumber: 333,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$11,
						lineNumber: 329,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$11,
				lineNumber: 286,
				columnNumber: 7
			}, this),
			error && /* @__PURE__ */ jsxDEV("p", {
				className: "text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3",
				children: error
			}, void 0, false, {
				fileName: _jsxFileName$11,
				lineNumber: 345,
				columnNumber: 9
			}, this),
			successMessage && /* @__PURE__ */ jsxDEV("p", {
				className: "text-sm text-[#15803D] dark:text-emerald-300 font-medium bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 rounded-lg px-4 py-3",
				children: successMessage
			}, void 0, false, {
				fileName: _jsxFileName$11,
				lineNumber: 350,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "flex justify-end",
				children: /* @__PURE__ */ jsxDEV("button", {
					type: "submit",
					disabled: saving,
					className: "px-6 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60 transition-colors",
					children: saving ? "Menyimpan..." : submitLabel
				}, void 0, false, {
					fileName: _jsxFileName$11,
					lineNumber: 356,
					columnNumber: 9
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$11,
				lineNumber: 355,
				columnNumber: 7
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$11,
		lineNumber: 124,
		columnNumber: 5
	}, this);
}
// src/pages/AuthPages.tsx
var _jsxFileName$10 = "/app/applet/src/pages/AuthPages.tsx";
function GoogleButton({ label, disabled, loading, onClick }) {
	return /* @__PURE__ */ jsxDEV("button", {
		type: "button",
		disabled: disabled || loading,
		onClick,
		className: "w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors",
		children: [/* @__PURE__ */ jsxDEV("span", {
			className: "w-6 h-6 rounded-full bg-white flex items-center justify-center shrink-0",
			children: /* @__PURE__ */ jsxDEV(GoogleLogo, { className: "w-4 h-4" }, void 0, false, {
				fileName: _jsxFileName$10,
				lineNumber: 34,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$10,
			lineNumber: 33,
			columnNumber: 7
		}, this), /* @__PURE__ */ jsxDEV("span", { children: loading ? "Menghubungkan ke Google..." : label }, void 0, false, {
			fileName: _jsxFileName$10,
			lineNumber: 36,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$10,
		lineNumber: 27,
		columnNumber: 5
	}, this);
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: "Masuk ke Akun Anda — CariKerjaan.web.id",
		description: "Masuk ke akun Pencari Kerja atau Penerbit Lowongan CariKerjaan.web.id menggunakan Google Sign-In.",
		canonicalPath: "/login",
		noindex: true
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 94,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV("section", {
		className: "max-w-lg mx-auto px-4 sm:px-6 py-14",
		children: /* @__PURE__ */ jsxDEV("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6",
			children: [
				/* @__PURE__ */ jsxDEV("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl font-bold text-[#082B65] dark:text-white",
						children: "Masuk ke CariKerjaan.web.id"
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 104,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
						children: "Masuk menggunakan akun Google yang sudah terdaftar sebagai Pencari Kerja atau Penerbit Lowongan."
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 107,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 103,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV(GoogleButton, {
					label: "Masuk dengan Google",
					loading: submitting,
					onClick: handleLogin
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 112,
					columnNumber: 11
				}, this),
				authError && /* @__PURE__ */ jsxDEV("div", {
					className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/60 rounded-lg p-4 text-sm text-[#B91C1C] dark:text-red-300",
					children: authError
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 119,
					columnNumber: 13
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "border-t border-[#E5EAF1] dark:border-slate-800 pt-5 space-y-3 text-sm text-[#687386] dark:text-slate-400",
					children: [/* @__PURE__ */ jsxDEV("p", { children: [
						"Belum punya akun?",
						" ",
						/* @__PURE__ */ jsxDEV(Link, {
							to: "/daftar",
							className: "font-semibold text-[#FF8A00] hover:underline",
							children: "Daftar dan pilih jenis akun terlebih dahulu"
						}, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 127,
							columnNumber: 15
						}, this)
					] }, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 125,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("p", {
						className: "text-xs leading-relaxed",
						children: "Peran Pencari Kerja dan Penerbit Lowongan terpisah secara permanen demi keamanan data pelamar dan validitas perusahaan."
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 131,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 124,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$10,
			lineNumber: 102,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 101,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$10,
		lineNumber: 93,
		columnNumber: 5
	}, this);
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: "Daftar Akun Baru — CariKerjaan.web.id",
		description: "Pilih peran Anda sebagai Pencari Kerja atau Penerbit Lowongan dan daftar mudah dengan Google di CariKerjaan.web.id.",
		canonicalPath: "/daftar"
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 194,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV("section", {
		className: "max-w-2xl mx-auto px-4 sm:px-6 py-12",
		children: /* @__PURE__ */ jsxDEV("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6",
			children: [
				/* @__PURE__ */ jsxDEV("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsxDEV("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Daftar Akun CariKerjaan.web.id"
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 203,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
						children: "Langkah 1: Pilih peran akun Anda terlebih dahulu. Satu email Google hanya dapat terdaftar untuk satu peran secara permanen."
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 206,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 202,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
					role: "radiogroup",
					"aria-label": "Pilih jenis akun",
					children: [/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						role: "radio",
						"aria-checked": selectedRole === "job_seeker",
						onClick: () => setSelectedRole("job_seeker"),
						className: `text-left border rounded-xl p-5 transition-colors ${selectedRole === "job_seeker" ? "border-[#082B65] bg-[#F3F6FA] dark:bg-slate-800 ring-2 ring-[#082B65]/20" : "border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#082B65]/40"}`,
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "flex items-center justify-between mb-3",
								children: [/* @__PURE__ */ jsxDEV("div", {
									className: "w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-blue-400 flex items-center justify-center",
									children: /* @__PURE__ */ jsxDEV(Briefcase, { className: "w-5 h-5" }, void 0, false, {
										fileName: _jsxFileName$10,
										lineNumber: 225,
										columnNumber: 19
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 224,
									columnNumber: 17
								}, this), selectedRole === "job_seeker" && /* @__PURE__ */ jsxDEV(CheckCircle2, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400" }, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 228,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 223,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "Pencari Kerja"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 231,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-xs text-[#687386] dark:text-slate-400 mt-1.5 leading-relaxed",
								children: "Lengkapi profil pribadi, unggah CV privat, dan lamar langsung via WhatsApp perusahaan."
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 232,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 212,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("button", {
						type: "button",
						role: "radio",
						"aria-checked": selectedRole === "employer",
						onClick: () => setSelectedRole("employer"),
						className: `text-left border rounded-xl p-5 transition-colors ${selectedRole === "employer" ? "border-[#FF8A00] bg-[#FFF8F0] dark:bg-amber-950/30 ring-2 ring-[#FF8A00]/20" : "border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-[#FF8A00]/50"}`,
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "flex items-center justify-between mb-3",
								children: [/* @__PURE__ */ jsxDEV("div", {
									className: "w-10 h-10 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-[#FF8A00] flex items-center justify-center",
									children: /* @__PURE__ */ jsxDEV(Building2, { className: "w-5 h-5" }, void 0, false, {
										fileName: _jsxFileName$10,
										lineNumber: 250,
										columnNumber: 19
									}, this)
								}, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 249,
									columnNumber: 17
								}, this), selectedRole === "employer" && /* @__PURE__ */ jsxDEV(CheckCircle2, { className: "w-5 h-5 text-[#FF8A00]" }, void 0, false, {
									fileName: _jsxFileName$10,
									lineNumber: 253,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$10,
								lineNumber: 248,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("h2", {
								className: "text-base font-bold text-[#182338] dark:text-white",
								children: "Penerbit Lowongan"
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 256,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("p", {
								className: "text-xs text-[#687386] dark:text-slate-400 mt-1.5 leading-relaxed",
								children: "Dapatkan ID perusahaan unik CKWI, pasang lowongan kerja, dan kelola pelamar."
							}, void 0, false, {
								fileName: _jsxFileName$10,
								lineNumber: 257,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 237,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 211,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "space-y-3 pt-2",
					children: [/* @__PURE__ */ jsxDEV("p", {
						className: "text-xs font-semibold text-[#182338] dark:text-slate-200",
						children: "Langkah 2: Lanjutkan otentikasi Google"
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 264,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV(GoogleButton, {
						label: selectedRole === "job_seeker" ? "Daftar Pencari Kerja dengan Google" : selectedRole === "employer" ? "Daftar Penerbit Lowongan dengan Google" : "Pilih Jenis Akun Terlebih Dahulu",
						disabled: !selectedRole,
						loading: submitting,
						onClick: handleRegister
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 267,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 263,
					columnNumber: 11
				}, this),
				authError && /* @__PURE__ */ jsxDEV("div", {
					className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/60 rounded-lg p-4 text-sm text-[#B91C1C] dark:text-red-300",
					children: authError
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 282,
					columnNumber: 13
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "border-t border-[#E5EAF1] dark:border-slate-800 pt-4 flex items-center justify-between flex-wrap gap-2 text-xs text-[#687386] dark:text-slate-400",
					children: [/* @__PURE__ */ jsxDEV("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ jsxDEV(ShieldCheck, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400" }, void 0, false, {
							fileName: _jsxFileName$10,
							lineNumber: 289,
							columnNumber: 15
						}, this), "Login aman menggunakan Google OAuth"]
					}, void 0, true, {
						fileName: _jsxFileName$10,
						lineNumber: 288,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV(Link, {
						to: "/login",
						className: "text-[#082B65] dark:text-blue-400 font-semibold hover:underline",
						children: "Sudah punya akun? Masuk di sini"
					}, void 0, false, {
						fileName: _jsxFileName$10,
						lineNumber: 292,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$10,
					lineNumber: 287,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$10,
			lineNumber: 201,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 200,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$10,
		lineNumber: 193,
		columnNumber: 5
	}, this);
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
	if (loading || !firebaseUser) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-3xl mx-auto px-4 py-12",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, { variant: "detail" }, void 0, false, {
			fileName: _jsxFileName$10,
			lineNumber: 330,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 329,
		columnNumber: 7
	}, this);
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: "Lengkapi Profil Pencari Kerja",
		description: "Lengkapi biodata pencari kerja Anda untuk mulai melamar lowongan kerja di CariKerjaan.web.id.",
		canonicalPath: "/onboarding/pencari-kerja",
		noindex: true
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 337,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV("section", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6",
		children: [/* @__PURE__ */ jsxDEV("div", {
			className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-5",
			children: [
				/* @__PURE__ */ jsxDEV("p", {
					className: "text-xs font-semibold text-[#FF8A00]",
					children: "Langkah Terakhir Pendaftaran"
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 345,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("h1", {
					className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white mt-1",
					children: "Lengkapi Profil Pencari Kerja"
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 346,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("p", {
					className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
					children: "Isi biodata lengkap Anda agar proses lamaran ke perusahaan berjalan cepat dan profesional."
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 349,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$10,
			lineNumber: 344,
			columnNumber: 9
		}, this), /* @__PURE__ */ jsxDEV("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8",
			children: /* @__PURE__ */ jsxDEV(JobSeekerProfileForm, {
				initialProfile: jobSeekerProfile,
				defaultName: firebaseUser.displayName || "",
				submitLabel: "Simpan & Buka Dashboard",
				onSave: async (payload) => {
					await saveJobSeekerProfile(firebaseUser.uid, payload);
					const fresh = await refreshProfile();
					if (fresh.account?.profileCompleted && fresh.jobSeekerProfile) navigate("/dashboard/pencari-kerja", { replace: true });
				}
			}, void 0, false, {
				fileName: _jsxFileName$10,
				lineNumber: 355,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$10,
			lineNumber: 354,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$10,
		lineNumber: 343,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$10,
		lineNumber: 336,
		columnNumber: 5
	}, this);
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
	if (loading || !firebaseUser) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-3xl mx-auto px-4 py-12",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, { variant: "detail" }, void 0, false, {
			fileName: _jsxFileName$10,
			lineNumber: 401,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 400,
		columnNumber: 7
	}, this);
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: "Lengkapi Profil Perusahaan",
		description: "Lengkapi data perusahaan untuk memperoleh ID CKWI unik dan mulai memasang lowongan di CariKerjaan.web.id.",
		canonicalPath: "/onboarding/penerbit",
		noindex: true
	}, void 0, false, {
		fileName: _jsxFileName$10,
		lineNumber: 408,
		columnNumber: 7
	}, this), /* @__PURE__ */ jsxDEV("section", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6",
		children: [/* @__PURE__ */ jsxDEV("div", {
			className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-5",
			children: [
				/* @__PURE__ */ jsxDEV("p", {
					className: "text-xs font-semibold text-[#FF8A00]",
					children: "Registrasi Penerbit Lowongan"
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 416,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("h1", {
					className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white mt-1",
					children: "Lengkapi Profil Perusahaan"
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 417,
					columnNumber: 11
				}, this),
				/* @__PURE__ */ jsxDEV("p", {
					className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
					children: "Setelah simpan profil, sistem akan membuatkan ID Perusahaan unik (CKWI-XXXXXXXX) untuk perusahaan Anda."
				}, void 0, false, {
					fileName: _jsxFileName$10,
					lineNumber: 420,
					columnNumber: 11
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$10,
			lineNumber: 415,
			columnNumber: 9
		}, this), /* @__PURE__ */ jsxDEV("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8",
			children: /* @__PURE__ */ jsxDEV(EmployerProfileForm, {
				initialProfile: employerProfile,
				submitLabel: "Simpan & Buat ID Perusahaan",
				onSave: async (payload) => {
					await registerOrUpdateEmployerProfile(firebaseUser.uid, payload);
					const fresh = await refreshProfile();
					if (fresh.account?.profileCompleted && fresh.employerProfile) navigate("/dashboard/penerbit", { replace: true });
				}
			}, void 0, false, {
				fileName: _jsxFileName$10,
				lineNumber: 426,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$10,
			lineNumber: 425,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$10,
		lineNumber: 414,
		columnNumber: 7
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$10,
		lineNumber: 407,
		columnNumber: 5
	}, this);
}
// src/components/common/ConfirmationDialog.tsx
var _jsxFileName$9 = "/app/applet/src/components/common/ConfirmationDialog.tsx";
function ConfirmationDialog({ open, title, description, confirmLabel = "Konfirmasi", cancelLabel = "Batal", destructive = false, loading = false, onConfirm, onCancel }) {
	if (!open) return null;
	return /* @__PURE__ */ jsxDEV("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/50 dark:bg-black/70",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "confirm-dialog-title",
		children: /* @__PURE__ */ jsxDEV("div", {
			className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl max-w-md w-full p-6 shadow-lg",
			children: [/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: `w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${destructive ? "bg-[#FEF2F2] dark:bg-red-950/60 text-[#B91C1C] dark:text-red-400" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-sky-300"}`,
					children: /* @__PURE__ */ jsxDEV(AlertTriangle, { className: "w-5 h-5" }, void 0, false, {
						fileName: _jsxFileName$9,
						lineNumber: 44,
						columnNumber: 13
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 37,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
					id: "confirm-dialog-title",
					className: "text-base font-bold text-[#182338] dark:text-slate-100",
					children: title
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 47,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("p", {
					className: "mt-1.5 text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
					children: description
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 50,
					columnNumber: 13
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$9,
					lineNumber: 46,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 36,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("div", {
				className: "mt-6 flex items-center justify-end gap-3",
				children: [/* @__PURE__ */ jsxDEV("button", {
					type: "button",
					disabled: loading,
					onClick: onCancel,
					className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
					children: cancelLabel
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 57,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("button", {
					type: "button",
					disabled: loading,
					onClick: onConfirm,
					className: `px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors ${destructive ? "bg-[#B91C1C] hover:bg-[#991B1B]" : "bg-[#082B65] dark:bg-sky-600 hover:bg-[#06204C] dark:hover:bg-sky-500"}`,
					children: loading ? "Memproses..." : confirmLabel
				}, void 0, false, {
					fileName: _jsxFileName$9,
					lineNumber: 65,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$9,
				lineNumber: 56,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$9,
			lineNumber: 35,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$9,
		lineNumber: 29,
		columnNumber: 5
	}, this);
}
// src/components/common/NotificationCenter.tsx
var _jsxFileName$8 = "/app/applet/src/components/common/NotificationCenter.tsx";
function NotificationCenter({ notifications, onMarkRead }) {
	if (notifications.length === 0) return /* @__PURE__ */ jsxDEV(EmptyState, {
		title: "Belum Ada Notifikasi",
		description: "Pemberitahuan penting terkait akun, lamaran, atau moderasi akan muncul di sini."
	}, void 0, false, {
		fileName: _jsxFileName$8,
		lineNumber: 16,
		columnNumber: 7
	}, this);
	return /* @__PURE__ */ jsxDEV("div", {
		className: "divide-y divide-[#E5EAF1] dark:divide-slate-800 border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden",
		children: notifications.map((item) => /* @__PURE__ */ jsxDEV("div", {
			className: `p-4 sm:p-5 flex items-start justify-between gap-4 ${item.isRead ? "bg-white dark:bg-slate-900" : "bg-[#F3F6FA] dark:bg-slate-800/70"}`,
			children: [/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ jsxDEV("div", {
					className: "w-9 h-9 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#082B65] dark:text-sky-300 shrink-0",
					children: /* @__PURE__ */ jsxDEV(Bell, { className: "w-4 h-4" }, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 34,
						columnNumber: 15
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 33,
					columnNumber: 13
				}, this), /* @__PURE__ */ jsxDEV("div", { children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center gap-2 flex-wrap",
						children: [/* @__PURE__ */ jsxDEV("h4", {
							className: "text-sm font-semibold text-[#182338] dark:text-slate-100",
							children: item.title
						}, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 38,
							columnNumber: 17
						}, this), !item.isRead && /* @__PURE__ */ jsxDEV("span", {
							className: "text-xs font-semibold text-[#FF8A00]",
							children: "Baru"
						}, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 40,
							columnNumber: 19
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 37,
						columnNumber: 15
					}, this),
					/* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
						children: item.message
					}, void 0, false, {
						fileName: _jsxFileName$8,
						lineNumber: 43,
						columnNumber: 15
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "mt-2 flex items-center gap-3 text-xs text-[#687386] dark:text-slate-400",
						children: [/* @__PURE__ */ jsxDEV("span", { children: formatIndonesianDate(item.createdAt) }, void 0, false, {
							fileName: _jsxFileName$8,
							lineNumber: 45,
							columnNumber: 17
						}, this), item.link && /* @__PURE__ */ jsxDEV(Link, {
							to: item.link,
							className: "inline-flex items-center gap-1 text-[#082B65] dark:text-sky-300 font-medium hover:underline",
							children: [/* @__PURE__ */ jsxDEV("span", { children: "Lihat Tautan" }, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 51,
								columnNumber: 21
							}, this), /* @__PURE__ */ jsxDEV(ExternalLink, { className: "w-3 h-3" }, void 0, false, {
								fileName: _jsxFileName$8,
								lineNumber: 52,
								columnNumber: 21
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$8,
							lineNumber: 47,
							columnNumber: 19
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$8,
						lineNumber: 44,
						columnNumber: 15
					}, this)
				] }, void 0, true, {
					fileName: _jsxFileName$8,
					lineNumber: 36,
					columnNumber: 13
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$8,
				lineNumber: 32,
				columnNumber: 11
			}, this), !item.isRead && /* @__PURE__ */ jsxDEV("button", {
				type: "button",
				onClick: () => onMarkRead(item.id),
				className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 whitespace-nowrap shrink-0",
				children: [/* @__PURE__ */ jsxDEV(Check, { className: "w-3.5 h-3.5" }, void 0, false, {
					fileName: _jsxFileName$8,
					lineNumber: 65,
					columnNumber: 15
				}, this), "Tandai Dibaca"]
			}, void 0, true, {
				fileName: _jsxFileName$8,
				lineNumber: 60,
				columnNumber: 13
			}, this)]
		}, item.id, true, {
			fileName: _jsxFileName$8,
			lineNumber: 26,
			columnNumber: 9
		}, this))
	}, void 0, false, {
		fileName: _jsxFileName$8,
		lineNumber: 24,
		columnNumber: 5
	}, this);
}
// src/pages/JobSeekerDashboard.tsx
var _jsxFileName$7 = "/app/applet/src/pages/JobSeekerDashboard.tsx";
function JobSeekerDashboard() {
	const navigate = useNavigate();
	const { firebaseUser, userAccount, jobSeekerProfile, loading, refreshProfile, logout } = useAuth();
	const [activeTab, setActiveTab] = useState("ringkasan");
	const [savedJobs, setSavedJobs] = useState([]);
	const [jobViews, setJobViews] = useState([]);
	const [notifications, setNotifications] = useState([]);
	const [dataLoading, setDataLoading] = useState(true);
	const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
	const [deletingAccount, setDeletingAccount] = useState(false);
	const syncedAfterMountRef = useRef(false);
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
	if (loading || !firebaseUser || !jobSeekerProfile) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
			rows: 4,
			variant: "cards"
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 137,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$7,
		lineNumber: 136,
		columnNumber: 7
	}, this);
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Dashboard Pencari Kerja — CariKerjaan.web.id",
			description: "Kelola profil pencari kerja, unggah CV privat, dan pantau lowongan tersimpan Anda.",
			canonicalPath: "/dashboard/pencari-kerja",
			noindex: true
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 157,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(RealLoadingBar, { active: dataLoading }, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 164,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "flex flex-col lg:flex-row gap-8 items-start",
				children: [/* @__PURE__ */ jsxDEV("aside", {
					className: "w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 space-y-4",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center gap-3 p-2.5 border-b border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsxDEV("img", {
							src: jobSeekerProfile.photoUrl,
							alt: jobSeekerProfile.fullName,
							className: "w-11 h-11 rounded-full object-cover border border-[#E5EAF1] dark:border-slate-700",
							referrerPolicy: "no-referrer"
						}, void 0, false, {
							fileName: _jsxFileName$7,
							lineNumber: 170,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm font-bold text-[#182338] dark:text-white truncate",
								children: jobSeekerProfile.fullName
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 177,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("p", {
								className: "text-xs text-[#687386] dark:text-slate-400 truncate",
								children: "Pencari Kerja"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 180,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 176,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 169,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("nav", {
						"aria-label": "Menu Pencari Kerja",
						className: "space-y-1",
						children: [
							menuItems.map((item) => {
								const Icon = item.Icon;
								const active = activeTab === item.id;
								return /* @__PURE__ */ jsxDEV("button", {
									type: "button",
									onClick: () => setActiveTab(item.id),
									className: `w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${active ? "bg-[#082B65] dark:bg-blue-700 text-white font-semibold" : "text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
									children: [/* @__PURE__ */ jsxDEV("span", {
										className: "flex items-center gap-2.5 truncate",
										children: [/* @__PURE__ */ jsxDEV(Icon, { className: "w-4 h-4 shrink-0" }, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 200,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "truncate",
											children: item.label
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 201,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 199,
										columnNumber: 21
									}, this), typeof item.badge === "number" && item.badge > 0 && /* @__PURE__ */ jsxDEV("span", {
										className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${active ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300"}`,
										children: item.badge
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 204,
										columnNumber: 23
									}, this)]
								}, item.id, true, {
									fileName: _jsxFileName$7,
									lineNumber: 189,
									columnNumber: 19
								}, this);
							}),
							/* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: () => setDeleteConfirmOpen(true),
								className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors text-left",
								children: [/* @__PURE__ */ jsxDEV(Trash2, { className: "w-4 h-4 shrink-0" }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 223,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Hapus Akun" }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 224,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$7,
								lineNumber: 218,
								columnNumber: 15
							}, this),
							/* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: async () => {
									await logout();
									navigate("/beranda", { replace: true });
								},
								className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors text-left",
								children: [/* @__PURE__ */ jsxDEV(LogOut, { className: "w-4 h-4 shrink-0" }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 235,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Logout" }, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 236,
									columnNumber: 17
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$7,
								lineNumber: 227,
								columnNumber: 15
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$7,
						lineNumber: 184,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 168,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("main", {
					className: "flex-1 min-w-0 w-full space-y-6",
					children: [
						activeTab === "ringkasan" && /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-6",
							children: [
								/* @__PURE__ */ jsxDEV("div", {
									className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h1", {
										className: "text-2xl font-bold text-[#082B65] dark:text-white",
										children: ["Selamat Datang, ", jobSeekerProfile.fullName]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 246,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("p", {
										className: "text-sm text-[#687386] dark:text-slate-400 mt-0.5",
										children: "Kelola kesiapan profil Anda sebelum melamar lowongan kerja."
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 249,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 245,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV(Link, {
										to: "/lowongan",
										className: "inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
										children: "Cari Lowongan Sekarang"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 253,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 244,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
									children: [
										/* @__PURE__ */ jsxDEV("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5",
											children: [
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-xs font-medium text-[#687386] dark:text-slate-400",
													children: "Kelengkapan Profil"
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 263,
													columnNumber: 21
												}, this),
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
													children: [jobSeekerProfile.completeness, "%"]
												}, void 0, true, {
													fileName: _jsxFileName$7,
													lineNumber: 266,
													columnNumber: 21
												}, this),
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
													children: jobSeekerProfile.completeness === 100 ? "Profil sudah lengkap" : "Lengkapi CV & pengalaman"
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 269,
													columnNumber: 21
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 262,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5",
											children: [
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-xs font-medium text-[#687386] dark:text-slate-400",
													children: "Lowongan Tersimpan"
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 277,
													columnNumber: 21
												}, this),
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
													children: savedJobs.length
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 280,
													columnNumber: 21
												}, this),
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
													children: "Siap dilamar kapan saja"
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 283,
													columnNumber: 21
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 276,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5",
											children: [
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-xs font-medium text-[#687386] dark:text-slate-400",
													children: "Status Dokumen CV"
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 289,
													columnNumber: 21
												}, this),
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-base font-bold text-[#182338] dark:text-white mt-2",
													children: jobSeekerProfile.cvUrl || jobSeekerProfile.cvPublicId ? "Tersimpan di Profil" : "Belum Diunggah"
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 292,
													columnNumber: 21
												}, this),
												/* @__PURE__ */ jsxDEV("p", {
													className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
													children: jobSeekerProfile.cvFileName || "Unggah PDF/JPG/PNG di menu Upload CV"
												}, void 0, false, {
													fileName: _jsxFileName$7,
													lineNumber: 297,
													columnNumber: 21
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 288,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 261,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
										className: "text-base font-bold text-[#082B65] dark:text-white",
										children: "Riwayat Lowongan Dilihat"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 305,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
										children: [jobViews.length, " lowongan terakhir yang pernah Anda buka."]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 308,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 304,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("button", {
										type: "button",
										onClick: () => setActiveTab("riwayat"),
										className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:underline",
										children: "Lihat Semua Riwayat"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 312,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 303,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 243,
							columnNumber: 15
						}, this),
						activeTab === "profil" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6",
							children: [/* @__PURE__ */ jsxDEV("div", {
								className: "flex items-center justify-between flex-wrap gap-4 pb-5 border-b border-[#E5EAF1] dark:border-slate-800",
								children: [/* @__PURE__ */ jsxDEV("div", {
									className: "flex items-center gap-4",
									children: [/* @__PURE__ */ jsxDEV("img", {
										src: jobSeekerProfile.photoUrl,
										alt: jobSeekerProfile.fullName,
										className: "w-20 h-20 rounded-full object-cover border border-[#E5EAF1] dark:border-slate-700",
										referrerPolicy: "no-referrer"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 327,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("div", { children: [
										/* @__PURE__ */ jsxDEV("h1", {
											className: "text-xl font-bold text-[#082B65] dark:text-white",
											children: jobSeekerProfile.fullName
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 334,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("p", {
											className: "text-sm text-[#687386] dark:text-slate-400",
											children: userAccount?.email
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 337,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("p", {
											className: "text-xs font-semibold text-[#FF8A00] mt-1",
											children: [
												"Kelengkapan Profil: ",
												jobSeekerProfile.completeness,
												"%"
											]
										}, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 338,
											columnNumber: 23
										}, this)
									] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 333,
										columnNumber: 21
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 326,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("button", {
									type: "button",
									onClick: () => setActiveTab("edit_profil"),
									className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C]",
									children: "Edit Profil"
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 343,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$7,
								lineNumber: 325,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("div", {
								className: "grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm",
								children: [
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Tempat, Tanggal Lahir"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 354,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: [
											jobSeekerProfile.birthPlace,
											", ",
											formatIndonesianDate(jobSeekerProfile.birthDate),
											" (",
											calculateAge(jobSeekerProfile.birthDate),
											" tahun)"
										]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 357,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 353,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Jenis Kelamin"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 362,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: jobSeekerProfile.gender
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 363,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 361,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Pendidikan Terakhir"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 368,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: jobSeekerProfile.education
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 371,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 367,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Nomor WhatsApp"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 376,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "font-medium text-[#182338] dark:text-white tabular-nums",
										children: jobSeekerProfile.whatsapp
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 377,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 375,
										columnNumber: 19
									}, this),
									/* @__PURE__ */ jsxDEV("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Alamat Domisili"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 382,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-medium text-[#182338] dark:text-white",
											children: jobSeekerProfile.address
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 383,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 381,
										columnNumber: 19
									}, this),
									jobSeekerProfile.skills && jobSeekerProfile.skills.length > 0 && /* @__PURE__ */ jsxDEV("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block mb-1.5",
											children: "Keahlian"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 389,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("div", {
											className: "flex flex-wrap gap-2",
											children: jobSeekerProfile.skills.map((skill) => /* @__PURE__ */ jsxDEV("span", {
												className: "px-2.5 py-1 rounded-md bg-[#F3F6FA] dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#182338] dark:text-slate-200",
												children: skill
											}, skill, false, {
												fileName: _jsxFileName$7,
												lineNumber: 392,
												columnNumber: 27
											}, this))
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 390,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 388,
										columnNumber: 21
									}, this),
									jobSeekerProfile.workExperience && /* @__PURE__ */ jsxDEV("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block mb-1",
											children: "Pengalaman Kerja"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 404,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("p", {
											className: "text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line",
											children: jobSeekerProfile.workExperience
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 407,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 403,
										columnNumber: 21
									}, this),
									jobSeekerProfile.internshipExperience && /* @__PURE__ */ jsxDEV("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block mb-1",
											children: "Pengalaman Magang"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 414,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("p", {
											className: "text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line",
											children: jobSeekerProfile.internshipExperience
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 417,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 413,
										columnNumber: 21
									}, this),
									jobSeekerProfile.bio && /* @__PURE__ */ jsxDEV("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block mb-1",
											children: "Tentang Saya"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 424,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("p", {
											className: "text-sm text-[#182338] dark:text-slate-200 whitespace-pre-line",
											children: jobSeekerProfile.bio
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 427,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 423,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$7,
								lineNumber: 352,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 324,
							columnNumber: 15
						}, this),
						activeTab === "edit_profil" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6",
							children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white mb-5",
								children: "Edit Profil Pencari Kerja"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 438,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV(JobSeekerProfileForm, {
								initialProfile: jobSeekerProfile,
								onSave: async (payload) => {
									await saveJobSeekerProfile(firebaseUser.uid, payload);
									await refreshProfile();
								}
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 441,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 437,
							columnNumber: 15
						}, this),
						activeTab === "upload_cv" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: "Dokumen CV Saya"
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 454,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
									children: "CV disimpan di profil pribadi Anda (hanya dapat dilihat oleh Anda sendiri dan administrator resmi)."
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 455,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 453,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV(CvUploadField, {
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
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 460,
									columnNumber: 17
								}, this),
								(jobSeekerProfile.cvUrl || jobSeekerProfile.cvPublicId) && /* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 flex items-center justify-between flex-wrap gap-3",
									children: [/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ jsxDEV(FileText, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400" }, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 490,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
											className: "text-sm font-semibold text-[#182338] dark:text-white",
											children: jobSeekerProfile.cvFileName || "Dokumen CV"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 492,
											columnNumber: 25
										}, this), /* @__PURE__ */ jsxDEV("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: [
												"Format: ",
												(jobSeekerProfile.cvFormat || "pdf").toUpperCase(),
												" · Terhubung ke Profil Pribadi"
											]
										}, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 495,
											columnNumber: 25
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$7,
											lineNumber: 491,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 489,
										columnNumber: 21
									}, this), jobSeekerProfile.cvUrl ? /* @__PURE__ */ jsxDEV("a", {
										href: jobSeekerProfile.cvUrl,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
										children: [/* @__PURE__ */ jsxDEV("span", { children: "Buka Dokumen CV" }, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 507,
											columnNumber: 25
										}, this), /* @__PURE__ */ jsxDEV(ExternalLink, { className: "w-3.5 h-3.5" }, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 508,
											columnNumber: 25
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 501,
										columnNumber: 23
									}, this) : /* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "Silakan unggah ulang CV untuk memperbarui tautan dokumen."
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 511,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 488,
									columnNumber: 19
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 452,
							columnNumber: 15
						}, this),
						activeTab === "tersimpan" && /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Lowongan Tersimpan"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 522,
								columnNumber: 17
							}, this), dataLoading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, { rows: 3 }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 524,
								columnNumber: 19
							}, this) : savedJobs.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
								title: "Belum Ada Lowongan Tersimpan",
								description: "Simpan lowongan yang menarik perhatian Anda agar mudah dibuka kembali.",
								actionLabel: "Telusuri Lowongan",
								actionTo: "/lowongan"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 526,
								columnNumber: 19
							}, this) : /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-3",
								children: savedJobs.map((item) => /* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 flex items-center justify-between gap-4 flex-wrap",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV(Link, {
										to: `/lowongan/${item.jobSlug}`,
										className: "text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300",
										children: item.jobTitle
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 540,
										columnNumber: 27
									}, this), /* @__PURE__ */ jsxDEV("p", {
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
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 546,
										columnNumber: 27
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 539,
										columnNumber: 25
									}, this), /* @__PURE__ */ jsxDEV("div", {
										className: "flex items-center gap-2",
										children: [/* @__PURE__ */ jsxDEV(Link, {
											to: `/lowongan/${item.jobSlug}`,
											className: "px-3.5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
											children: "Lihat Detail"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 551,
											columnNumber: 27
										}, this), /* @__PURE__ */ jsxDEV("button", {
											type: "button",
											onClick: () => handleRemoveSaved(item.id),
											className: "px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40",
											children: "Hapus"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 557,
											columnNumber: 27
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 550,
										columnNumber: 25
									}, this)]
								}, item.id, true, {
									fileName: _jsxFileName$7,
									lineNumber: 535,
									columnNumber: 23
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 533,
								columnNumber: 19
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 521,
							columnNumber: 15
						}, this),
						activeTab === "riwayat" && /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Riwayat Lowongan Dilihat"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 574,
								columnNumber: 17
							}, this), dataLoading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, { rows: 3 }, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 578,
								columnNumber: 19
							}, this) : jobViews.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
								title: "Belum Ada Riwayat Penelusuran",
								description: "Lowongan yang Anda buka saat masuk akun akan tercatat otomatis di sini.",
								actionLabel: "Cari Lowongan",
								actionTo: "/lowongan"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 580,
								columnNumber: 19
							}, this) : /* @__PURE__ */ jsxDEV("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 divide-y divide-[#E5EAF1] dark:divide-slate-800",
								children: jobViews.map((v) => /* @__PURE__ */ jsxDEV("div", {
									className: "p-4 flex items-center justify-between gap-4 flex-wrap",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV(Link, {
										to: `/lowongan/${v.jobSlug}`,
										className: "text-sm font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300",
										children: v.jobTitle
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 591,
										columnNumber: 27
									}, this), /* @__PURE__ */ jsxDEV("p", {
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
									}, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 597,
										columnNumber: 27
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 590,
										columnNumber: 25
									}, this), /* @__PURE__ */ jsxDEV(Link, {
										to: `/lowongan/${v.jobSlug}`,
										className: "text-xs font-semibold text-[#FF8A00] hover:underline",
										children: "Buka Lowongan"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 601,
										columnNumber: 25
									}, this)]
								}, v.id, true, {
									fileName: _jsxFileName$7,
									lineNumber: 589,
									columnNumber: 23
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 587,
								columnNumber: 19
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 573,
							columnNumber: 15
						}, this),
						activeTab === "notifikasi" && /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Notifikasi"
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 616,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV(NotificationCenter, {
								notifications,
								onMarkRead: handleMarkRead
							}, void 0, false, {
								fileName: _jsxFileName$7,
								lineNumber: 617,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 615,
							columnNumber: 15
						}, this),
						activeTab === "pengaturan" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6",
							children: [
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: "Pengaturan Akun"
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 624,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
									children: "Informasi akun Google dan kontrol penghapusan data pribadi."
								}, void 0, false, {
									fileName: _jsxFileName$7,
									lineNumber: 625,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 623,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Email Google"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 632,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: userAccount?.email
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 633,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 631,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Jenis Akun (Permanen)"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 636,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "font-semibold text-[#082B65] dark:text-blue-400",
										children: "Pencari Kerja"
									}, void 0, false, {
										fileName: _jsxFileName$7,
										lineNumber: 639,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$7,
										lineNumber: 635,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 630,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 rounded-xl p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsxDEV("h2", {
											className: "text-base font-bold text-[#B91C1C] dark:text-red-300",
											children: "Hapus Akun Permanen"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 646,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("p", {
											className: "text-xs text-[#182338] dark:text-slate-200 leading-relaxed",
											children: "Menghapus akun akan menghapus seluruh data profil pencari kerja Anda dari basis data CariKerjaan.web.id dan tidak dapat dibatalkan."
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 649,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("button", {
											type: "button",
											onClick: () => setDeleteConfirmOpen(true),
											className: "px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]",
											children: "Hapus Akun Saya"
										}, void 0, false, {
											fileName: _jsxFileName$7,
											lineNumber: 652,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$7,
									lineNumber: 645,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$7,
							lineNumber: 622,
							columnNumber: 15
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$7,
					lineNumber: 241,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$7,
				lineNumber: 167,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 166,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(ConfirmationDialog, {
			open: deleteConfirmOpen,
			title: "Konfirmasi Penghapusan Akun",
			description: "Apakah Anda yakin ingin menghapus akun Pencari Kerja dan seluruh profil Anda secara permanen? Tindakan ini tidak dapat dibatalkan.",
			confirmLabel: "Ya, Hapus Akun",
			destructive: true,
			loading: deletingAccount,
			onCancel: () => setDeleteConfirmOpen(false),
			onConfirm: handleDeleteAccount
		}, void 0, false, {
			fileName: _jsxFileName$7,
			lineNumber: 666,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$7,
		lineNumber: 156,
		columnNumber: 5
	}, this);
}
// src/components/jobs/JobForm.tsx
var _jsxFileName$6 = "/app/applet/src/components/jobs/JobForm.tsx";
var inputCls$1 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$1 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
	const [whatsappNumber, setWhatsappNumber] = useState(initialJob?.whatsappNumber || employer.whatsapp);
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
		if (whatsappNumber.replace(/\D/g, "").length < 8) return "Nomor WhatsApp tujuan tidak valid.";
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
				whatsappNumber: whatsappNumber.trim(),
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
	return /* @__PURE__ */ jsxDEV("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxDEV("div", {
				className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70 flex items-center gap-3.5",
				children: [/* @__PURE__ */ jsxDEV("img", {
					src: employer.logoUrl,
					alt: employer.companyName,
					className: "w-12 h-12 rounded-lg object-contain bg-white border border-[#E5EAF1] dark:border-slate-700 p-1",
					referrerPolicy: "no-referrer"
				}, void 0, false, {
					fileName: _jsxFileName$6,
					lineNumber: 202,
					columnNumber: 9
				}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
					className: "text-sm font-bold text-[#182338] dark:text-white",
					children: employer.companyName
				}, void 0, false, {
					fileName: _jsxFileName$6,
					lineNumber: 209,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("p", {
					className: "text-xs text-[#687386] dark:text-slate-300",
					children: [
						"ID Perusahaan: ",
						/* @__PURE__ */ jsxDEV("span", {
							className: "font-mono font-semibold",
							children: employer.companyId
						}, void 0, false, {
							fileName: _jsxFileName$6,
							lineNumber: 211,
							columnNumber: 28
						}, this),
						" — Logo otomatis diambil dari profil perusahaan."
					]
				}, void 0, true, {
					fileName: _jsxFileName$6,
					lineNumber: 210,
					columnNumber: 11
				}, this)] }, void 0, true, {
					fileName: _jsxFileName$6,
					lineNumber: 208,
					columnNumber: 9
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$6,
				lineNumber: 201,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("form", {
				onSubmit: handlePreviewClick,
				className: "space-y-5",
				children: [
					/* @__PURE__ */ jsxDEV("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: [
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-title",
								className: labelCls$1,
								children: "Judul Lowongan *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 219,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-title",
								type: "text",
								required: true,
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: "Contoh: Lowongan Staff Administrasi",
								className: inputCls$1
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 222,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 218,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-position",
								className: labelCls$1,
								children: "Nama Posisi *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 234,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-position",
								type: "text",
								required: true,
								value: position,
								onChange: (e) => setPosition(e.target.value),
								placeholder: "Contoh: Staff Administrasi",
								className: inputCls$1
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 237,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 233,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-category",
								className: labelCls$1,
								children: "Kategori Pekerjaan *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 249,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("select", {
								id: "job-category",
								required: true,
								value: category,
								onChange: (e) => {
									setCategory(e.target.value);
									setSubcategory("");
								},
								className: inputCls$1,
								children: categoryOptions.map((cat) => /* @__PURE__ */ jsxDEV("option", {
									value: cat,
									children: cat
								}, cat, false, {
									fileName: _jsxFileName$6,
									lineNumber: 263,
									columnNumber: 17
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 252,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 248,
								columnNumber: 11
							}, this),
							currentSubcategoryOptions.length > 0 && /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-subcategory",
								className: labelCls$1,
								children: "Subkategori Pekerjaan"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 272,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("select", {
								id: "job-subcategory",
								value: subcategory,
								onChange: (e) => setSubcategory(e.target.value),
								className: inputCls$1,
								children: [/* @__PURE__ */ jsxDEV("option", {
									value: "",
									children: "Umum / Sesuai Kategori Utama"
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 281,
									columnNumber: 17
								}, this), currentSubcategoryOptions.map((sub) => /* @__PURE__ */ jsxDEV("option", {
									value: sub,
									children: sub
								}, sub, false, {
									fileName: _jsxFileName$6,
									lineNumber: 283,
									columnNumber: 19
								}, this))]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 275,
								columnNumber: 15
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 271,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-education",
								className: labelCls$1,
								children: "Pendidikan Minimal *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 292,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("select", {
								id: "job-education",
								value: minEducation,
								onChange: (e) => setMinEducation(e.target.value),
								className: inputCls$1,
								children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsxDEV("option", {
									value: lvl,
									children: lvl
								}, lvl, false, {
									fileName: _jsxFileName$6,
									lineNumber: 302,
									columnNumber: 17
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 295,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 291,
								columnNumber: 11
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 217,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "job-description",
						className: labelCls$1,
						children: "Deskripsi Pekerjaan *"
					}, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 311,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("textarea", {
						id: "job-description",
						rows: 5,
						required: true,
						value: description,
						onChange: (e) => setDescription(e.target.value),
						placeholder: "Jelaskan tanggung jawab harian, ruang lingkup pekerjaan, dan detail posisi...",
						className: inputCls$1
					}, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 314,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 310,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						htmlFor: "job-requirements",
						className: labelCls$1,
						children: "Persyaratan Pekerjaan *"
					}, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 326,
						columnNumber: 11
					}, this), /* @__PURE__ */ jsxDEV("textarea", {
						id: "job-requirements",
						rows: 4,
						required: true,
						value: requirements,
						onChange: (e) => setRequirements(e.target.value),
						placeholder: "Tuliskan kualifikasi, keterampilan, dan syarat pelamar...",
						className: inputCls$1
					}, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 329,
						columnNumber: 11
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 325,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 space-y-4",
						children: [/* @__PURE__ */ jsxDEV("div", {
							className: "flex items-center justify-between flex-wrap gap-2",
							children: [/* @__PURE__ */ jsxDEV("h4", {
								className: "text-sm font-bold text-[#182338] dark:text-white",
								children: "Informasi Gaji (Opsional)"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 342,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("label", {
								className: "inline-flex items-center gap-2 text-sm text-[#182338] dark:text-slate-200 cursor-pointer",
								children: [/* @__PURE__ */ jsxDEV("input", {
									type: "checkbox",
									checked: hideSalary,
									onChange: (e) => setHideSalary(e.target.checked),
									className: "accent-[#082B65] w-4 h-4"
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 344,
									columnNumber: 15
								}, this), /* @__PURE__ */ jsxDEV("span", { children: "Sembunyikan nominal gaji" }, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 350,
									columnNumber: 15
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 343,
								columnNumber: 13
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$6,
							lineNumber: 341,
							columnNumber: 11
						}, this), !hideSalary && /* @__PURE__ */ jsxDEV("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
							children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-salary-min",
								className: "block text-xs font-semibold text-[#687386] dark:text-slate-400 mb-1",
								children: "Gaji Minimum (IDR)"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 356,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-salary-min",
								type: "number",
								min: 0,
								value: salaryMin,
								onChange: (e) => setSalaryMin(e.target.value),
								placeholder: "Contoh: 3500000",
								className: `${inputCls$1} tabular-nums`
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 359,
								columnNumber: 17
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 355,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-salary-max",
								className: "block text-xs font-semibold text-[#687386] dark:text-slate-400 mb-1",
								children: "Gaji Maksimum (IDR)"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 370,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-salary-max",
								type: "number",
								min: 0,
								value: salaryMax,
								onChange: (e) => setSalaryMax(e.target.value),
								placeholder: "Contoh: 5500000",
								className: `${inputCls$1} tabular-nums`
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 373,
								columnNumber: 17
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 369,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$6,
							lineNumber: 354,
							columnNumber: 13
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 340,
						columnNumber: 9
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: [
							/* @__PURE__ */ jsxDEV("div", {
								className: "md:col-span-2",
								children: [/* @__PURE__ */ jsxDEV("label", {
									htmlFor: "job-address",
									className: labelCls$1,
									children: "Alamat Lokasi Kerja *"
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 389,
									columnNumber: 13
								}, this), /* @__PURE__ */ jsxDEV("input", {
									id: "job-address",
									type: "text",
									required: true,
									value: workAddress,
									onChange: (e) => setWorkAddress(e.target.value),
									className: inputCls$1
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 392,
									columnNumber: 13
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 388,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-province",
								className: labelCls$1,
								children: "Provinsi *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 403,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("select", {
								id: "job-province",
								value: province,
								onChange: (e) => setProvince(e.target.value),
								className: inputCls$1,
								children: INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsxDEV("option", {
									value: prov,
									children: prov
								}, prov, false, {
									fileName: _jsxFileName$6,
									lineNumber: 413,
									columnNumber: 17
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 406,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 402,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-city",
								className: labelCls$1,
								children: "Kabupaten / Kota *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 421,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-city",
								type: "text",
								required: true,
								value: city,
								onChange: (e) => setCity(e.target.value),
								className: inputCls$1
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 424,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 420,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-district",
								className: labelCls$1,
								children: "Kecamatan *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 435,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-district",
								type: "text",
								required: true,
								value: district,
								onChange: (e) => setDistrict(e.target.value),
								className: inputCls$1
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 438,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 434,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
									htmlFor: "job-minAge",
									className: labelCls$1,
									children: "Umur Min. *"
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 450,
									columnNumber: 15
								}, this), /* @__PURE__ */ jsxDEV("input", {
									id: "job-minAge",
									type: "number",
									min: 15,
									max: 80,
									required: true,
									value: minAge,
									onChange: (e) => setMinAge(e.target.value),
									className: `${inputCls$1} tabular-nums`
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 453,
									columnNumber: 15
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 449,
									columnNumber: 13
								}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
									htmlFor: "job-maxAge",
									className: labelCls$1,
									children: "Umur Maks. *"
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 465,
									columnNumber: 15
								}, this), /* @__PURE__ */ jsxDEV("input", {
									id: "job-maxAge",
									type: "number",
									min: 15,
									max: 99,
									required: true,
									value: maxAge,
									onChange: (e) => setMaxAge(e.target.value),
									className: `${inputCls$1} tabular-nums`
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 468,
									columnNumber: 15
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 464,
									columnNumber: 13
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 448,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-experience",
								className: labelCls$1,
								children: "Pengalaman Kerja (Opsional)"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 482,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-experience",
								type: "text",
								value: experience,
								onChange: (e) => setExperience(e.target.value),
								placeholder: "Contoh: Minimal 1 tahun / Fresh graduate dipersilakan",
								className: inputCls$1
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 485,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 481,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-headcount",
								className: labelCls$1,
								children: "Jumlah Tenaga Kerja (Opsional)"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 496,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-headcount",
								type: "number",
								min: 1,
								max: 1e3,
								value: headcount,
								onChange: (e) => setHeadcount(e.target.value),
								className: `${inputCls$1} tabular-nums`
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 499,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 495,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-type",
								className: labelCls$1,
								children: "Jenis Pekerjaan *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 511,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("select", {
								id: "job-type",
								value: jobType,
								onChange: (e) => setJobType(e.target.value),
								className: inputCls$1,
								children: JOB_TYPES.map((t) => /* @__PURE__ */ jsxDEV("option", {
									value: t,
									children: t
								}, t, false, {
									fileName: _jsxFileName$6,
									lineNumber: 521,
									columnNumber: 17
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 514,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 510,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-workSystem",
								className: labelCls$1,
								children: "Sistem Kerja *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 529,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("select", {
								id: "job-workSystem",
								value: workSystem,
								onChange: (e) => setWorkSystem(e.target.value),
								className: inputCls$1,
								children: WORK_SYSTEMS.map((ws) => /* @__PURE__ */ jsxDEV("option", {
									value: ws,
									children: ws
								}, ws, false, {
									fileName: _jsxFileName$6,
									lineNumber: 539,
									columnNumber: 17
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 532,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 528,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-whatsapp",
								className: labelCls$1,
								children: "Nomor WhatsApp Tujuan Lamaran *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 547,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-whatsapp",
								type: "tel",
								required: true,
								value: whatsappNumber,
								onChange: (e) => setWhatsappNumber(e.target.value),
								placeholder: "08xxxxxxxxxx",
								className: `${inputCls$1} tabular-nums`
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 550,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 546,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
								htmlFor: "job-deadline",
								className: labelCls$1,
								children: "Tanggal Batas Akhir Lamaran *"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 562,
								columnNumber: 13
							}, this), /* @__PURE__ */ jsxDEV("input", {
								id: "job-deadline",
								type: "date",
								required: true,
								min: getTodayIsoDate(),
								value: deadline,
								onChange: (e) => setDeadline(e.target.value),
								className: `${inputCls$1} tabular-nums`
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 565,
								columnNumber: 13
							}, this)] }, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 561,
								columnNumber: 11
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 387,
						columnNumber: 9
					}, this),
					error && /* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3",
						children: error
					}, void 0, false, {
						fileName: _jsxFileName$6,
						lineNumber: 578,
						columnNumber: 11
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center justify-end flex-wrap gap-3 pt-4 border-t border-[#E5EAF1] dark:border-slate-800",
						children: [
							onCancel && /* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: onCancel,
								className: "px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
								children: "Batal"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 585,
								columnNumber: 13
							}, this),
							/* @__PURE__ */ jsxDEV("button", {
								type: "button",
								disabled: submitting,
								onClick: () => handleSave("draft"),
								className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
								children: [/* @__PURE__ */ jsxDEV(Save, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 599,
									columnNumber: 13
								}, this), "Simpan Draf"]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 593,
								columnNumber: 11
							}, this),
							/* @__PURE__ */ jsxDEV("button", {
								type: "submit",
								disabled: submitting,
								className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00]",
								children: [/* @__PURE__ */ jsxDEV(Eye, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 607,
									columnNumber: 13
								}, this), "Pratinjau & Kirim Moderasi"]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 602,
								columnNumber: 11
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$6,
						lineNumber: 583,
						columnNumber: 9
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$6,
				lineNumber: 216,
				columnNumber: 7
			}, this),
			showPreview && /* @__PURE__ */ jsxDEV("div", {
				className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/70",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Pratinjau Lowongan",
				children: /* @__PURE__ */ jsxDEV("div", {
					className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5",
					children: [
						/* @__PURE__ */ jsxDEV("div", {
							className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1] dark:border-slate-800",
							children: [/* @__PURE__ */ jsxDEV("h3", {
								className: "text-lg font-bold text-[#082B65] dark:text-white",
								children: "Pratinjau Lowongan Sebelum Kirim"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 622,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: () => setShowPreview(false),
								className: "w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F3F6FA] dark:hover:bg-slate-800 dark:text-slate-300",
								"aria-label": "Tutup pratinjau",
								children: /* @__PURE__ */ jsxDEV(X, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 631,
									columnNumber: 17
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 625,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$6,
							lineNumber: 621,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h4", {
									className: "text-xl font-bold text-[#182338] dark:text-white",
									children: title
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 637,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("p", {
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
								}, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 638,
									columnNumber: 17
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 636,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "grid grid-cols-2 gap-3 text-sm bg-[#F3F6FA] dark:bg-slate-800 p-4 rounded-xl",
									children: [
										/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Posisi"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 644,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: position
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 645,
											columnNumber: 19
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 643,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Gaji"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 648,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#182338] dark:text-white tabular-nums",
											children: formatSalaryRange(salaryMin ? Number(salaryMin) : void 0, salaryMax ? Number(salaryMax) : void 0, hideSalary)
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 649,
											columnNumber: 19
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 647,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Pendidikan & Umur"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 658,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: [
												minEducation,
												" · ",
												minAge,
												"–",
												maxAge,
												" tahun"
											]
										}, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 661,
											columnNumber: 19
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 657,
											columnNumber: 17
										}, this),
										/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400 block",
											children: "Batas Lamaran"
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 666,
											columnNumber: 19
										}, this), /* @__PURE__ */ jsxDEV("span", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: formatIndonesianDate(deadline)
										}, void 0, false, {
											fileName: _jsxFileName$6,
											lineNumber: 669,
											columnNumber: 19
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$6,
											lineNumber: 665,
											columnNumber: 17
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 642,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h5", {
									className: "text-sm font-bold text-[#182338] dark:text-white mb-1",
									children: "Deskripsi Pekerjaan"
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 675,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-300 whitespace-pre-line leading-relaxed",
									children: description
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 678,
									columnNumber: 17
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 674,
									columnNumber: 15
								}, this),
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h5", {
									className: "text-sm font-bold text-[#182338] dark:text-white mb-1",
									children: "Persyaratan"
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 683,
									columnNumber: 17
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-300 whitespace-pre-line leading-relaxed",
									children: requirements
								}, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 684,
									columnNumber: 17
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$6,
									lineNumber: 682,
									columnNumber: 15
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$6,
							lineNumber: 635,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV("div", {
							className: "pt-4 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-end gap-3",
							children: [/* @__PURE__ */ jsxDEV("button", {
								type: "button",
								disabled: submitting,
								onClick: () => setShowPreview(false),
								className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-sm font-medium text-[#182338] dark:text-slate-200",
								children: "Kembali Edit"
							}, void 0, false, {
								fileName: _jsxFileName$6,
								lineNumber: 691,
								columnNumber: 15
							}, this), /* @__PURE__ */ jsxDEV("button", {
								type: "button",
								disabled: submitting,
								onClick: () => handleSave("pending"),
								className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C]",
								children: [/* @__PURE__ */ jsxDEV(Send, { className: "w-4 h-4" }, void 0, false, {
									fileName: _jsxFileName$6,
									lineNumber: 705,
									columnNumber: 17
								}, this), submitting ? "Mengirim..." : "Kirim ke Antrean Moderasi"]
							}, void 0, true, {
								fileName: _jsxFileName$6,
								lineNumber: 699,
								columnNumber: 15
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$6,
							lineNumber: 690,
							columnNumber: 13
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$6,
					lineNumber: 620,
					columnNumber: 11
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$6,
				lineNumber: 614,
				columnNumber: 9
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$6,
		lineNumber: 200,
		columnNumber: 5
	}, this);
}
// src/pages/EmployerDashboard.tsx
var _jsxFileName$5 = "/app/applet/src/pages/EmployerDashboard.tsx";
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
				whatsappNumber: job.whatsappNumber,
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
	if (loading || !firebaseUser || !employerProfile) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, {
			rows: 4,
			variant: "cards"
		}, void 0, false, {
			fileName: _jsxFileName$5,
			lineNumber: 228,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$5,
		lineNumber: 227,
		columnNumber: 7
	}, this);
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
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Dashboard Penerbit Lowongan — CariKerjaan.web.id",
			description: "Kelola profil perusahaan, ID CKWI, verifikasi, dan publikasi lowongan kerja di CariKerjaan.web.id.",
			canonicalPath: "/dashboard/penerbit",
			noindex: true
		}, void 0, false, {
			fileName: _jsxFileName$5,
			lineNumber: 271,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(RealLoadingBar, { active: dataLoading || busyAction }, void 0, false, {
			fileName: _jsxFileName$5,
			lineNumber: 278,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "flex flex-col lg:flex-row gap-8 items-start",
				children: [/* @__PURE__ */ jsxDEV("aside", {
					className: "w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 space-y-4",
					children: [/* @__PURE__ */ jsxDEV("div", {
						className: "flex items-center gap-3 p-2.5 border-b border-[#E5EAF1] dark:border-slate-800",
						children: [/* @__PURE__ */ jsxDEV("img", {
							src: employerProfile.logoUrl,
							alt: employerProfile.companyName,
							className: "w-11 h-11 rounded-lg object-contain bg-[#F3F6FA] dark:bg-white border border-[#E5EAF1] dark:border-slate-700 p-1",
							referrerPolicy: "no-referrer"
						}, void 0, false, {
							fileName: _jsxFileName$5,
							lineNumber: 284,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsxDEV("p", {
								className: "text-sm font-bold text-[#182338] dark:text-white truncate",
								children: employerProfile.companyName
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 291,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("p", {
								className: "text-xs font-mono text-[#082B65] dark:text-blue-400 font-semibold",
								children: employerProfile.companyId
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 294,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 290,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$5,
						lineNumber: 283,
						columnNumber: 13
					}, this), /* @__PURE__ */ jsxDEV("nav", {
						"aria-label": "Menu Penerbit Lowongan",
						className: "space-y-1",
						children: [menuItems.map((item) => {
							const Icon = item.Icon;
							const active = activeTab === item.id;
							return /* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: () => {
									if (item.id === "tambah") setEditingJob(null);
									setActiveTab(item.id);
								},
								className: `w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${active ? "bg-[#082B65] dark:bg-blue-700 text-white font-semibold" : "text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
								children: [/* @__PURE__ */ jsxDEV("span", {
									className: "flex items-center gap-2.5 truncate",
									children: [/* @__PURE__ */ jsxDEV(Icon, { className: "w-4 h-4 shrink-0" }, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 321,
										columnNumber: 23
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "truncate",
										children: item.label
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 322,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 320,
									columnNumber: 21
								}, this), typeof item.badge === "number" && item.badge > 0 && /* @__PURE__ */ jsxDEV("span", {
									className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${active ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300"}`,
									children: item.badge
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 325,
									columnNumber: 23
								}, this)]
							}, item.id, true, {
								fileName: _jsxFileName$5,
								lineNumber: 305,
								columnNumber: 19
							}, this);
						}), /* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: async () => {
								await logout();
								navigate("/beranda", { replace: true });
							},
							className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors text-left",
							children: [/* @__PURE__ */ jsxDEV(LogOut, { className: "w-4 h-4 shrink-0" }, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 347,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV("span", { children: "Logout" }, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 348,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 339,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$5,
						lineNumber: 300,
						columnNumber: 13
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$5,
					lineNumber: 282,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("main", {
					className: "flex-1 min-w-0 w-full space-y-6",
					children: [
						activeTab === "ringkasan" && /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-6",
							children: [
								/* @__PURE__ */ jsxDEV("div", {
									className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-center gap-2.5 flex-wrap",
										children: [/* @__PURE__ */ jsxDEV("h1", {
											className: "text-2xl font-bold text-[#082B65] dark:text-white",
											children: employerProfile.companyName
										}, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 359,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV(StatusBadge, { status: employerProfile.verificationStatus }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 362,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 358,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("p", {
										className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
										children: [
											"ID Perusahaan:",
											" ",
											/* @__PURE__ */ jsxDEV("span", {
												className: "font-mono font-semibold text-[#182338] dark:text-slate-200",
												children: employerProfile.companyId
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 366,
												columnNumber: 23
											}, this),
											" ",
											"· ",
											employerProfile.city,
											", ",
											employerProfile.province
										]
									}, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 364,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 357,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("button", {
										type: "button",
										onClick: () => {
											setEditingJob(null);
											setActiveTab("tambah");
										},
										className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
										children: [/* @__PURE__ */ jsxDEV(FilePlus2, { className: "w-4 h-4" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 380,
											columnNumber: 21
										}, this), "Pasang Lowongan Baru"]
									}, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 372,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 356,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
									children: [
										/* @__PURE__ */ jsxDEV("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
											children: [/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Lowongan Aktif"
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 387,
												columnNumber: 21
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
												children: counts.approved
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 388,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$5,
											lineNumber: 386,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
											children: [/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Menunggu Moderasi"
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 393,
												columnNumber: 21
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-2xl font-bold text-[#FF8A00] mt-1 tabular-nums",
												children: counts.pending
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 394,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$5,
											lineNumber: 392,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
											children: [/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Total Dilihat"
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 399,
												columnNumber: 21
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
												children: counts.totalViews
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 400,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$5,
											lineNumber: 398,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
											children: [/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Total Disimpan"
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 405,
												columnNumber: 21
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1 tabular-nums",
												children: counts.totalSaved
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 406,
												columnNumber: 21
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$5,
											lineNumber: 404,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 385,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
										className: "text-sm font-bold text-[#082B65] dark:text-white",
										children: "Halaman Profil Publik Perusahaan"
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 414,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
										children: "Pelamar dapat melihat profil resmi dan seluruh lowongan aktif perusahaan Anda melalui tautan publik."
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 417,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 413,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV(Link, {
										to: `/perusahaan/${employerProfile.slug}`,
										className: "px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 whitespace-nowrap",
										children: "Lihat Halaman Publik"
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 421,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 412,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 355,
							columnNumber: 15
						}, this),
						activeTab === "profil" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6",
							children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white mb-5",
								children: "Profil Perusahaan"
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 433,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV(EmployerProfileForm, {
								initialProfile: employerProfile,
								onSave: async (payload) => {
									await registerOrUpdateEmployerProfile(firebaseUser.uid, payload);
									await refreshProfile();
								}
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 436,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 432,
							columnNumber: 15
						}, this),
						activeTab === "id_ckwi" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsxDEV("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: "ID Perusahaan Unik (CKWI)"
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 448,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: "ID Resmi Perusahaan Anda"
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 453,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("p", {
										className: "text-2xl font-mono font-bold text-[#082B65] dark:text-blue-300 mt-1",
										children: employerProfile.companyId
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 456,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 452,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("button", {
										type: "button",
										onClick: handleCopyId,
										className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
										children: [/* @__PURE__ */ jsxDEV(Copy, { className: "w-4 h-4" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 465,
											columnNumber: 21
										}, this), /* @__PURE__ */ jsxDEV("span", { children: copiedId ? "ID Disalin" : "Salin ID CKWI" }, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 466,
											columnNumber: 21
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 460,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 451,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-300 leading-relaxed",
									children: "ID CKWI dibuat otomatis secara unik untuk setiap perusahaan yang terdaftar, bersifat permanen, dan digunakan pada setiap lowongan serta sistem pelaporan keamanan untuk menjaga kepercayaan pelamar."
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 469,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 447,
							columnNumber: 15
						}, this),
						activeTab === "verifikasi" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsxDEV("div", {
									className: "flex items-center justify-between flex-wrap gap-3",
									children: [/* @__PURE__ */ jsxDEV("h1", {
										className: "text-xl font-bold text-[#082B65] dark:text-white",
										children: "Status Verifikasi Perusahaan"
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 478,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV(StatusBadge, { status: employerProfile.verificationStatus }, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 481,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 477,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-5 space-y-2 text-sm",
									children: [/* @__PURE__ */ jsxDEV("p", {
										className: "font-semibold text-[#182338] dark:text-white",
										children: employerProfile.verificationStatus === "verified" ? "Perusahaan Anda telah terverifikasi resmi oleh administrator CariKerjaan.web.id." : employerProfile.verificationStatus === "pending" ? "Profil perusahaan Anda sedang dalam peninjauan verifikasi oleh tim administrator." : "Status verifikasi membutuhkan perhatian lebih lanjut."
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 484,
										columnNumber: 19
									}, this), employerProfile.verificationReason && /* @__PURE__ */ jsxDEV("p", {
										className: "text-xs text-[#687386] dark:text-slate-400",
										children: ["Catatan Administrator: ", employerProfile.verificationReason]
									}, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 492,
										columnNumber: 21
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 483,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("p", {
									className: "text-xs text-[#687386] dark:text-slate-400 leading-relaxed",
									children: "Pastikan nama perusahaan, alamat lengkap, nomor telepon kantor, dan deskripsi perusahaan terisi dengan akurat agar proses verifikasi berjalan lancar."
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 497,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 476,
							columnNumber: 15
						}, this),
						activeTab === "tambah" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6",
							children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white mb-5",
								children: editingJob ? `Edit Lowongan: ${editingJob.title}` : "Tambah Lowongan Baru"
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 505,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV(JobForm, {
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
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 508,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 504,
							columnNumber: 15
						}, this),
						isJobListTab && /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsxDEV("div", {
								className: "flex items-center justify-between flex-wrap gap-3",
								children: [/* @__PURE__ */ jsxDEV("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: {
										semua: "Semua Lowongan Saya",
										pending: "Lowongan Menunggu Moderasi",
										approved: "Lowongan Disetujui & Tayang",
										rejected: "Lowongan Ditolak",
										closed: "Lowongan Ditutup",
										expired: "Lowongan Kedaluwarsa"
									}[activeTab]
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 527,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("button", {
									type: "button",
									onClick: () => {
										setEditingJob(null);
										setActiveTab("tambah");
									},
									className: "px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]",
									children: "Tambah Lowongan"
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 530,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$5,
								lineNumber: 526,
								columnNumber: 17
							}, this), dataLoading ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, { rows: 4 }, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 543,
								columnNumber: 19
							}, this) : filteredJobs.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
								title: "Belum Ada Lowongan di Kategori Ini",
								description: "Buat lowongan baru dan kirim ke antrean moderasi agar dapat dilihat pelamar di seluruh Indonesia.",
								actionLabel: "Tambah Lowongan",
								onAction: () => {
									setEditingJob(null);
									setActiveTab("tambah");
								}
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 545,
								columnNumber: 19
							}, this) : /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-3",
								children: filteredJobs.map((job) => /* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsxDEV("div", {
											className: "flex items-start justify-between gap-4 flex-wrap",
											children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("div", {
												className: "flex items-center gap-2.5 flex-wrap",
												children: [/* @__PURE__ */ jsxDEV("h2", {
													className: "text-base font-bold text-[#182338] dark:text-white",
													children: job.title
												}, void 0, false, {
													fileName: _jsxFileName$5,
													lineNumber: 564,
													columnNumber: 31
												}, this), /* @__PURE__ */ jsxDEV(StatusBadge, { status: job.status }, void 0, false, {
													fileName: _jsxFileName$5,
													lineNumber: 567,
													columnNumber: 31
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$5,
												lineNumber: 563,
												columnNumber: 29
											}, this), /* @__PURE__ */ jsxDEV("p", {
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
											}, void 0, true, {
												fileName: _jsxFileName$5,
												lineNumber: 569,
												columnNumber: 29
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$5,
												lineNumber: 562,
												columnNumber: 27
											}, this), /* @__PURE__ */ jsxDEV("div", {
												className: "flex items-center gap-2 flex-wrap",
												children: [
													job.status === "approved" && /* @__PURE__ */ jsxDEV(Link, {
														to: `/lowongan/${job.slug}`,
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#082B65] dark:text-blue-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
														children: [/* @__PURE__ */ jsxDEV(Eye, { className: "w-3.5 h-3.5" }, void 0, false, {
															fileName: _jsxFileName$5,
															lineNumber: 580,
															columnNumber: 33
														}, this), "Lihat"]
													}, void 0, true, {
														fileName: _jsxFileName$5,
														lineNumber: 576,
														columnNumber: 31
													}, this),
													/* @__PURE__ */ jsxDEV("button", {
														type: "button",
														onClick: () => {
															setEditingJob(job);
															setActiveTab("tambah");
														},
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
														children: [/* @__PURE__ */ jsxDEV(Edit3, { className: "w-3.5 h-3.5" }, void 0, false, {
															fileName: _jsxFileName$5,
															lineNumber: 592,
															columnNumber: 31
														}, this), "Edit"]
													}, void 0, true, {
														fileName: _jsxFileName$5,
														lineNumber: 584,
														columnNumber: 29
													}, this),
													job.status === "approved" && /* @__PURE__ */ jsxDEV("button", {
														type: "button",
														disabled: busyAction,
														onClick: () => handleCloseJob(job),
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-medium text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
														children: [/* @__PURE__ */ jsxDEV(Lock, { className: "w-3.5 h-3.5" }, void 0, false, {
															fileName: _jsxFileName$5,
															lineNumber: 602,
															columnNumber: 33
														}, this), "Tutup"]
													}, void 0, true, {
														fileName: _jsxFileName$5,
														lineNumber: 596,
														columnNumber: 31
													}, this),
													/* @__PURE__ */ jsxDEV("button", {
														type: "button",
														onClick: () => setDeleteTargetJob(job),
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40",
														children: [/* @__PURE__ */ jsxDEV(Trash2, { className: "w-3.5 h-3.5" }, void 0, false, {
															fileName: _jsxFileName$5,
															lineNumber: 611,
															columnNumber: 31
														}, this), "Hapus"]
													}, void 0, true, {
														fileName: _jsxFileName$5,
														lineNumber: 606,
														columnNumber: 29
													}, this)
												]
											}, void 0, true, {
												fileName: _jsxFileName$5,
												lineNumber: 574,
												columnNumber: 27
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$5,
											lineNumber: 561,
											columnNumber: 25
										}, this),
										job.rejectionReason && job.status === "rejected" && /* @__PURE__ */ jsxDEV("div", {
											className: "bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-3.5 py-2.5 text-xs text-[#B91C1C] dark:text-red-300",
											children: ["Alasan Penolakan: ", job.rejectionReason]
										}, void 0, true, {
											fileName: _jsxFileName$5,
											lineNumber: 618,
											columnNumber: 27
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "flex items-center gap-5 text-xs text-[#687386] dark:text-slate-400 tabular-nums pt-2 border-t border-[#E5EAF1] dark:border-slate-800",
											children: [
												/* @__PURE__ */ jsxDEV("span", { children: ["Dilihat: ", job.viewsCount || 0] }, void 0, true, {
													fileName: _jsxFileName$5,
													lineNumber: 624,
													columnNumber: 27
												}, this),
												/* @__PURE__ */ jsxDEV("span", { children: ["Disimpan: ", job.savedCount || 0] }, void 0, true, {
													fileName: _jsxFileName$5,
													lineNumber: 625,
													columnNumber: 27
												}, this),
												/* @__PURE__ */ jsxDEV("span", { children: [
													job.jobType,
													" (",
													job.workSystem,
													")"
												] }, void 0, true, {
													fileName: _jsxFileName$5,
													lineNumber: 626,
													columnNumber: 27
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$5,
											lineNumber: 623,
											columnNumber: 25
										}, this)
									]
								}, job.id, true, {
									fileName: _jsxFileName$5,
									lineNumber: 557,
									columnNumber: 23
								}, this))
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 555,
								columnNumber: 19
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 525,
							columnNumber: 15
						}, this),
						activeTab === "statistik" && /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-5",
							children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Statistik Performa Lowongan"
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 639,
								columnNumber: 17
							}, this), jobs.length === 0 ? /* @__PURE__ */ jsxDEV(EmptyState, {
								title: "Belum Ada Data Statistik",
								description: "Statistik penayangan dan simpanan akan muncul setelah Anda memasang lowongan."
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 643,
								columnNumber: 19
							}, this) : /* @__PURE__ */ jsxDEV("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-x-auto",
								children: /* @__PURE__ */ jsxDEV("table", {
									className: "w-full text-left border-collapse",
									children: [/* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", {
										className: "border-b border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800/70 text-xs font-semibold text-[#687386] dark:text-slate-300",
										children: [
											/* @__PURE__ */ jsxDEV("th", {
												className: "px-4 py-3",
												children: "Judul Lowongan"
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 652,
												columnNumber: 27
											}, this),
											/* @__PURE__ */ jsxDEV("th", {
												className: "px-4 py-3",
												children: "Status"
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 653,
												columnNumber: 27
											}, this),
											/* @__PURE__ */ jsxDEV("th", {
												className: "px-4 py-3 text-right",
												children: "Dilihat"
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 654,
												columnNumber: 27
											}, this),
											/* @__PURE__ */ jsxDEV("th", {
												className: "px-4 py-3 text-right",
												children: "Disimpan"
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 655,
												columnNumber: 27
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 651,
										columnNumber: 25
									}, this) }, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 650,
										columnNumber: 23
									}, this), /* @__PURE__ */ jsxDEV("tbody", {
										className: "divide-y divide-[#E5EAF1] dark:divide-slate-800 text-sm",
										children: jobs.map((job) => /* @__PURE__ */ jsxDEV("tr", { children: [
											/* @__PURE__ */ jsxDEV("td", {
												className: "px-4 py-3 font-medium text-[#182338] dark:text-white",
												children: job.title
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 661,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("td", {
												className: "px-4 py-3",
												children: /* @__PURE__ */ jsxDEV(StatusBadge, { status: job.status }, void 0, false, {
													fileName: _jsxFileName$5,
													lineNumber: 665,
													columnNumber: 31
												}, this)
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 664,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("td", {
												className: "px-4 py-3 text-right tabular-nums text-[#182338] dark:text-slate-200",
												children: job.viewsCount || 0
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 667,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("td", {
												className: "px-4 py-3 text-right tabular-nums text-[#182338] dark:text-slate-200",
												children: job.savedCount || 0
											}, void 0, false, {
												fileName: _jsxFileName$5,
												lineNumber: 670,
												columnNumber: 29
											}, this)
										] }, job.id, true, {
											fileName: _jsxFileName$5,
											lineNumber: 660,
											columnNumber: 27
										}, this))
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 658,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 649,
									columnNumber: 21
								}, this)
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 648,
								columnNumber: 19
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 638,
							columnNumber: 15
						}, this),
						activeTab === "notifikasi" && /* @__PURE__ */ jsxDEV("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsxDEV("h1", {
								className: "text-xl font-bold text-[#082B65] dark:text-white",
								children: "Notifikasi Perusahaan"
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 684,
								columnNumber: 17
							}, this), /* @__PURE__ */ jsxDEV(NotificationCenter, {
								notifications,
								onMarkRead: handleMarkRead
							}, void 0, false, {
								fileName: _jsxFileName$5,
								lineNumber: 685,
								columnNumber: 17
							}, this)]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 683,
							columnNumber: 15
						}, this),
						activeTab === "pengaturan" && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-6",
							children: [
								/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h1", {
									className: "text-xl font-bold text-[#082B65] dark:text-white",
									children: "Pengaturan Akun Perusahaan"
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 692,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
									children: "Informasi otentikasi dan penghapusan akun Penerbit Lowongan."
								}, void 0, false, {
									fileName: _jsxFileName$5,
									lineNumber: 695,
									columnNumber: 19
								}, this)] }, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 691,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm",
									children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "Email Google Terdaftar"
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 702,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "font-medium text-[#182338] dark:text-white",
										children: userAccount?.email
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 705,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 701,
										columnNumber: 19
									}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("span", {
										className: "text-xs text-[#687386] dark:text-slate-400 block",
										children: "ID Perusahaan"
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 710,
										columnNumber: 21
									}, this), /* @__PURE__ */ jsxDEV("span", {
										className: "font-mono font-bold text-[#082B65] dark:text-blue-300",
										children: employerProfile.companyId
									}, void 0, false, {
										fileName: _jsxFileName$5,
										lineNumber: 713,
										columnNumber: 21
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$5,
										lineNumber: 709,
										columnNumber: 19
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 700,
									columnNumber: 17
								}, this),
								/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 rounded-xl p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsxDEV("h2", {
											className: "text-base font-bold text-[#B91C1C] dark:text-red-300",
											children: "Hapus Akun Perusahaan"
										}, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 720,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("p", {
											className: "text-xs text-[#182338] dark:text-slate-200 leading-relaxed",
											children: "Menghapus akun akan menghapus profil perusahaan Anda dari CariKerjaan.web.id. Pastikan seluruh lowongan aktif sudah ditutup terlebih dahulu."
										}, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 723,
											columnNumber: 19
										}, this),
										/* @__PURE__ */ jsxDEV("button", {
											type: "button",
											onClick: () => setDeleteAccountOpen(true),
											className: "px-4 py-2 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-[#991B1B]",
											children: "Hapus Akun Perusahaan"
										}, void 0, false, {
											fileName: _jsxFileName$5,
											lineNumber: 726,
											columnNumber: 19
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$5,
									lineNumber: 719,
									columnNumber: 17
								}, this)
							]
						}, void 0, true, {
							fileName: _jsxFileName$5,
							lineNumber: 690,
							columnNumber: 15
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$5,
					lineNumber: 353,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$5,
				lineNumber: 281,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$5,
			lineNumber: 280,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(ConfirmationDialog, {
			open: Boolean(deleteTargetJob),
			title: "Hapus Lowongan",
			description: `Apakah Anda yakin ingin menghapus lowongan "${deleteTargetJob?.title || ""}"? Data lowongan yang dihapus tidak dapat dipulihkan.`,
			confirmLabel: "Ya, Hapus Lowongan",
			destructive: true,
			loading: busyAction,
			onCancel: () => setDeleteTargetJob(null),
			onConfirm: handleConfirmDeleteJob
		}, void 0, false, {
			fileName: _jsxFileName$5,
			lineNumber: 740,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV(ConfirmationDialog, {
			open: deleteAccountOpen,
			title: "Konfirmasi Penghapusan Akun Perusahaan",
			description: "Apakah Anda yakin ingin menghapus akun Penerbit Lowongan ini secara permanen?",
			confirmLabel: "Ya, Hapus Akun",
			destructive: true,
			loading: busyAction,
			onCancel: () => setDeleteAccountOpen(false),
			onConfirm: handleDeleteAccount
		}, void 0, false, {
			fileName: _jsxFileName$5,
			lineNumber: 751,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$5,
		lineNumber: 270,
		columnNumber: 5
	}, this);
}
// src/components/admin/AdminComponents.tsx
var _jsxFileName$4 = "/app/applet/src/components/admin/AdminComponents.tsx";
function AdminSidebar({ items, activeId, onSelect, onLogout }) {
	return /* @__PURE__ */ jsxDEV("aside", {
		className: "w-full lg:w-64 shrink-0 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-3 flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsxDEV("nav", {
			"aria-label": "Menu administrator",
			className: "space-y-1",
			children: items.map((item) => {
				const isActive = activeId === item.id;
				const Icon = item.Icon;
				return /* @__PURE__ */ jsxDEV("button", {
					type: "button",
					onClick: () => onSelect(item.id),
					className: `w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${isActive ? "bg-[#082B65] dark:bg-blue-700 text-white font-semibold" : "text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800"}`,
					children: [/* @__PURE__ */ jsxDEV("span", {
						className: "flex items-center gap-2.5 truncate",
						children: [/* @__PURE__ */ jsxDEV(Icon, { className: "w-4 h-4 shrink-0" }, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 40,
							columnNumber: 17
						}, this), /* @__PURE__ */ jsxDEV("span", {
							className: "truncate",
							children: item.label
						}, void 0, false, {
							fileName: _jsxFileName$4,
							lineNumber: 41,
							columnNumber: 17
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$4,
						lineNumber: 39,
						columnNumber: 15
					}, this), typeof item.badgeCount === "number" && item.badgeCount > 0 && /* @__PURE__ */ jsxDEV("span", {
						className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${isActive ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-300"}`,
						children: item.badgeCount
					}, void 0, false, {
						fileName: _jsxFileName$4,
						lineNumber: 44,
						columnNumber: 17
					}, this)]
				}, item.id, true, {
					fileName: _jsxFileName$4,
					lineNumber: 29,
					columnNumber: 13
				}, this);
			})
		}, void 0, false, {
			fileName: _jsxFileName$4,
			lineNumber: 24,
			columnNumber: 7
		}, this), /* @__PURE__ */ jsxDEV("div", {
			className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
			children: /* @__PURE__ */ jsxDEV("button", {
				type: "button",
				onClick: onLogout,
				className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40 transition-colors",
				children: [/* @__PURE__ */ jsxDEV(LogOut, { className: "w-4 h-4" }, void 0, false, {
					fileName: _jsxFileName$4,
					lineNumber: 65,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("span", { children: "Keluar Portal Admin" }, void 0, false, {
					fileName: _jsxFileName$4,
					lineNumber: 66,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$4,
				lineNumber: 60,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$4,
			lineNumber: 59,
			columnNumber: 7
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$4,
		lineNumber: 23,
		columnNumber: 5
	}, this);
}
function AdminHeader({ title, subtitle, adminEmail, actions }) {
	return /* @__PURE__ */ jsxDEV("div", {
		className: "border-b border-[#E5EAF1] dark:border-slate-800 pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
		children: [/* @__PURE__ */ jsxDEV("div", { children: [
			/* @__PURE__ */ jsxDEV("p", {
				className: "text-xs font-semibold text-[#FF8A00]",
				children: ["Portal Administrator · ", adminEmail]
			}, void 0, true, {
				fileName: _jsxFileName$4,
				lineNumber: 87,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("h1", {
				className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1",
				children: title
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 90,
				columnNumber: 9
			}, this),
			/* @__PURE__ */ jsxDEV("p", {
				className: "text-sm text-[#687386] dark:text-slate-400 mt-0.5",
				children: subtitle
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 91,
				columnNumber: 9
			}, this)
		] }, void 0, true, {
			fileName: _jsxFileName$4,
			lineNumber: 86,
			columnNumber: 7
		}, this), actions && /* @__PURE__ */ jsxDEV("div", {
			className: "flex items-center gap-2 shrink-0",
			children: actions
		}, void 0, false, {
			fileName: _jsxFileName$4,
			lineNumber: 93,
			columnNumber: 19
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$4,
		lineNumber: 85,
		columnNumber: 5
	}, this);
}
function DashboardStatistic({ label, value, subtext }) {
	return /* @__PURE__ */ jsxDEV("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4 sm:p-5",
		children: [
			/* @__PURE__ */ jsxDEV("p", {
				className: "text-xs font-medium text-[#687386] dark:text-slate-400",
				children: label
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 109,
				columnNumber: 7
			}, this),
			/* @__PURE__ */ jsxDEV("p", {
				className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1.5 tabular-nums",
				children: value
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 110,
				columnNumber: 7
			}, this),
			subtext && /* @__PURE__ */ jsxDEV("p", {
				className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
				children: subtext
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 111,
				columnNumber: 19
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$4,
		lineNumber: 108,
		columnNumber: 5
	}, this);
}
function DataTable({ columns, rows, keyExtractor, emptyText = "Belum ada data tersedia." }) {
	if (rows.length === 0) return /* @__PURE__ */ jsxDEV("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-8 text-center text-sm text-[#687386] dark:text-slate-400",
		children: emptyText
	}, void 0, false, {
		fileName: _jsxFileName$4,
		lineNumber: 136,
		columnNumber: 7
	}, this);
	return /* @__PURE__ */ jsxDEV("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-x-auto",
		children: /* @__PURE__ */ jsxDEV("table", {
			className: "w-full text-left border-collapse",
			children: [/* @__PURE__ */ jsxDEV("thead", { children: /* @__PURE__ */ jsxDEV("tr", {
				className: "border-b border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800/70",
				children: columns.map((col) => /* @__PURE__ */ jsxDEV("th", {
					className: `px-4 py-3 text-xs font-semibold text-[#687386] dark:text-slate-300 whitespace-nowrap ${col.align === "right" ? "text-right" : "text-left"}`,
					children: col.header
				}, col.key, false, {
					fileName: _jsxFileName$4,
					lineNumber: 148,
					columnNumber: 15
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 146,
				columnNumber: 11
			}, this) }, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 145,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("tbody", {
				className: "divide-y divide-[#E5EAF1] dark:divide-slate-800",
				children: rows.map((row) => /* @__PURE__ */ jsxDEV("tr", {
					className: "hover:bg-[#F3F6FA]/60 dark:hover:bg-slate-800/40 transition-colors",
					children: columns.map((col) => /* @__PURE__ */ jsxDEV("td", {
						className: `px-4 py-3 text-sm text-[#182338] dark:text-slate-200 align-top ${col.align === "right" ? "text-right tabular-nums" : "text-left"}`,
						children: col.render(row)
					}, col.key, false, {
						fileName: _jsxFileName$4,
						lineNumber: 163,
						columnNumber: 17
					}, this))
				}, keyExtractor(row), false, {
					fileName: _jsxFileName$4,
					lineNumber: 161,
					columnNumber: 13
				}, this))
			}, void 0, false, {
				fileName: _jsxFileName$4,
				lineNumber: 159,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$4,
			lineNumber: 144,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$4,
		lineNumber: 143,
		columnNumber: 5
	}, this);
}
// src/components/common/RichTextEditor.tsx
var _jsxFileName$3 = "/app/applet/src/components/common/RichTextEditor.tsx";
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
	return /* @__PURE__ */ jsxDEV("div", {
		className: "space-y-2",
		children: [/* @__PURE__ */ jsxDEV("div", {
			className: "flex items-center justify-between",
			children: [/* @__PURE__ */ jsxDEV("label", {
				className: "block text-sm font-semibold text-[#182338] dark:text-slate-100",
				children: label
			}, void 0, false, {
				fileName: _jsxFileName$3,
				lineNumber: 40,
				columnNumber: 9
			}, this), /* @__PURE__ */ jsxDEV("div", {
				className: "inline-flex rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 p-0.5",
				children: [/* @__PURE__ */ jsxDEV("button", {
					type: "button",
					onClick: () => setPreview(false),
					className: `px-3 py-1 text-xs font-medium rounded-md ${!preview ? "bg-white dark:bg-slate-900 text-[#082B65] dark:text-sky-300 shadow-xs" : "text-[#687386] dark:text-slate-400"}`,
					children: "Editor"
				}, void 0, false, {
					fileName: _jsxFileName$3,
					lineNumber: 42,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("button", {
					type: "button",
					onClick: () => setPreview(true),
					className: `px-3 py-1 text-xs font-medium rounded-md ${preview ? "bg-white dark:bg-slate-900 text-[#082B65] dark:text-sky-300 shadow-xs" : "text-[#687386] dark:text-slate-400"}`,
					children: "Pratinjau"
				}, void 0, false, {
					fileName: _jsxFileName$3,
					lineNumber: 51,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$3,
				lineNumber: 41,
				columnNumber: 9
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$3,
			lineNumber: 39,
			columnNumber: 7
		}, this), !preview ? /* @__PURE__ */ jsxDEV("div", {
			className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl overflow-hidden bg-white dark:bg-slate-900",
			children: [/* @__PURE__ */ jsxDEV("div", {
				className: "flex items-center flex-wrap gap-1 px-3 py-2 border-b border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800",
				children: [
					/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: () => wrapSelection("<h2>", "</h2>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Subjudul H2",
						title: "Subjudul H2",
						children: /* @__PURE__ */ jsxDEV(Heading2, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 73,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 66,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: () => wrapSelection("<h3>", "</h3>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Subjudul H3",
						title: "Subjudul H3",
						children: /* @__PURE__ */ jsxDEV(Heading3, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 82,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 75,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: () => wrapSelection("<strong>", "</strong>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Tebal",
						title: "Tebal",
						children: /* @__PURE__ */ jsxDEV(Bold, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 91,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 84,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: () => wrapSelection("<em>", "</em>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Miring",
						title: "Miring",
						children: /* @__PURE__ */ jsxDEV(Italic, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 100,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 93,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: () => wrapSelection("<ul>\n  <li>", "</li>\n</ul>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Daftar Poin",
						title: "Daftar Poin",
						children: /* @__PURE__ */ jsxDEV(List, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 109,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 102,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: () => wrapSelection("<ol>\n  <li>", "</li>\n</ol>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Daftar Bernomor",
						title: "Daftar Bernomor",
						children: /* @__PURE__ */ jsxDEV(ListOrdered, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 118,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 111,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: () => wrapSelection("<blockquote>", "</blockquote>"),
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Kutipan",
						title: "Kutipan",
						children: /* @__PURE__ */ jsxDEV(Quote, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 127,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 120,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("button", {
						type: "button",
						onClick: insertLink,
						className: "p-1.5 rounded hover:bg-white dark:hover:bg-slate-700 text-[#182338] dark:text-slate-200",
						"aria-label": "Sisipkan Tautan",
						title: "Sisipkan Tautan",
						children: /* @__PURE__ */ jsxDEV(Link$1, { className: "w-4 h-4" }, void 0, false, {
							fileName: _jsxFileName$3,
							lineNumber: 136,
							columnNumber: 15
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$3,
						lineNumber: 129,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$3,
				lineNumber: 65,
				columnNumber: 11
			}, this), /* @__PURE__ */ jsxDEV("textarea", {
				ref: textareaRef,
				rows: 10,
				value,
				onChange: (e) => onChange(e.target.value),
				placeholder: "<p>Tulis konten artikel atau pengumuman Anda di sini...</p>",
				className: "w-full p-4 text-sm text-[#182338] dark:text-slate-100 bg-white dark:bg-slate-900 placeholder:text-[#687386]/60 dark:placeholder:text-slate-500 focus:outline-none font-mono"
			}, void 0, false, {
				fileName: _jsxFileName$3,
				lineNumber: 139,
				columnNumber: 11
			}, this)]
		}, void 0, true, {
			fileName: _jsxFileName$3,
			lineNumber: 64,
			columnNumber: 9
		}, this) : /* @__PURE__ */ jsxDEV("div", {
			className: "border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-5 bg-white dark:bg-slate-900 min-h-[240px] prose-editorial dark:text-slate-200",
			dangerouslySetInnerHTML: { __html: sanitizeRichHtml(value) }
		}, void 0, false, {
			fileName: _jsxFileName$3,
			lineNumber: 149,
			columnNumber: 9
		}, this)]
	}, void 0, true, {
		fileName: _jsxFileName$3,
		lineNumber: 38,
		columnNumber: 5
	}, this);
}
// src/pages/AdminPortalPage.tsx
var _jsxFileName$2 = "/app/applet/src/pages/AdminPortalPage.tsx";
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
		whatsappNumber: "",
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
			whatsappNumber: "",
			deadline: "",
			status: "approved"
		});
	};
	if (loading) return /* @__PURE__ */ jsxDEV("div", {
		className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12",
		children: /* @__PURE__ */ jsxDEV(LoadingSkeleton, { rows: 4 }, void 0, false, {
			fileName: _jsxFileName$2,
			lineNumber: 413,
			columnNumber: 9
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 412,
		columnNumber: 7
	}, this);
	if (!firebaseUser || !isAdmin) return /* @__PURE__ */ jsxDEV(Fragment, { children: [/* @__PURE__ */ jsxDEV(SeoHead, {
		title: "Portal Administrator — CariKerjaan.web.id",
		description: "Akses terbatas hanya untuk administrator resmi CariKerjaan.web.id.",
		canonicalPath: "/admin",
		noindex: true
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 421,
		columnNumber: 9
	}, this), /* @__PURE__ */ jsxDEV("section", {
		className: "max-w-md mx-auto px-4 sm:px-6 py-16",
		children: /* @__PURE__ */ jsxDEV("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-5 text-center",
			children: [
				/* @__PURE__ */ jsxDEV("div", {
					className: "w-12 h-12 rounded-xl bg-[#F3F6FA] dark:bg-slate-800 text-[#082B65] dark:text-blue-400 flex items-center justify-center mx-auto",
					children: /* @__PURE__ */ jsxDEV(Lock, { className: "w-6 h-6" }, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 430,
						columnNumber: 15
					}, this)
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 429,
					columnNumber: 13
				}, this),
				/* @__PURE__ */ jsxDEV("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ jsxDEV("h1", {
						className: "text-xl font-bold text-[#082B65] dark:text-white",
						children: "Portal Administrator"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 433,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 leading-relaxed",
						children: [
							"Halaman ini dikunci khusus untuk akun Google administrator resmi",
							" ",
							/* @__PURE__ */ jsxDEV("span", {
								className: "font-mono font-semibold text-[#182338] dark:text-white",
								children: SITE_CONFIG.adminEmail
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 436,
								columnNumber: 17
							}, this),
							"."
						]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 434,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 432,
					columnNumber: 13
				}, this),
				firebaseUser && !isAdmin && /* @__PURE__ */ jsxDEV("div", {
					className: "border border-[#FECACA] bg-[#FEF2F2] dark:bg-red-950/40 dark:border-red-900 rounded-lg p-3.5 text-xs text-[#B91C1C] dark:text-red-300 text-left",
					children: [
						"Akun yang sedang masuk (",
						firebaseUser.email,
						") bukan akun administrator resmi. Silakan keluar dan masuk dengan akun resmi admin."
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 444,
					columnNumber: 15
				}, this),
				authError && /* @__PURE__ */ jsxDEV("div", {
					className: "border border-[#FECACA] bg-[#FEF2F2] dark:bg-red-950/40 dark:border-red-900 rounded-lg p-3.5 text-xs text-[#B91C1C] dark:text-red-300 text-left",
					children: authError
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 450,
					columnNumber: 15
				}, this),
				/* @__PURE__ */ jsxDEV(RealLoadingBar, { active: signingIn }, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 455,
					columnNumber: 13
				}, this),
				/* @__PURE__ */ jsxDEV("button", {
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
					children: [/* @__PURE__ */ jsxDEV("span", {
						className: "w-5 h-5 rounded-full bg-white flex items-center justify-center shrink-0",
						children: /* @__PURE__ */ jsxDEV(GoogleLogo, { className: "w-3.5 h-3.5" }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 473,
							columnNumber: 17
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 472,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV("span", { children: signingIn ? "Memverifikasi Akun Google..." : "Masuk Sebagai Administrator" }, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 475,
						columnNumber: 15
					}, this)]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 457,
					columnNumber: 13
				}, this),
				firebaseUser && !isAdmin && /* @__PURE__ */ jsxDEV("button", {
					type: "button",
					onClick: () => logout(),
					className: "text-xs font-semibold text-[#687386] dark:text-slate-400 hover:text-[#182338] dark:hover:text-white",
					children: "Keluar dari Akun Saat Ini"
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 479,
					columnNumber: 15
				}, this)
			]
		}, void 0, true, {
			fileName: _jsxFileName$2,
			lineNumber: 428,
			columnNumber: 11
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName$2,
		lineNumber: 427,
		columnNumber: 9
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$2,
		lineNumber: 420,
		columnNumber: 7
	}, this);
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
		if (directJobForm.whatsappNumber.replace(/\D/g, "").length < 8) {
			setDataError("Nomor WhatsApp perusahaan wajib diisi agar pelamar dapat melamar langsung.");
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
					whatsappNumber: directJobForm.whatsappNumber,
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
	const directAdminJobs = jobs.filter((j) => j.employerUid === adminUid || j.companySlug.startsWith("resmi-"));
	return /* @__PURE__ */ jsxDEV(Fragment, { children: [
		/* @__PURE__ */ jsxDEV(SeoHead, {
			title: "Portal Administrator — CariKerjaan.web.id",
			description: "Panel kendali administrator CariKerjaan.web.id.",
			canonicalPath: "/admin",
			noindex: true
		}, void 0, false, {
			fileName: _jsxFileName$2,
			lineNumber: 763,
			columnNumber: 7
		}, this),
		/* @__PURE__ */ jsxDEV("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "flex flex-col lg:flex-row gap-8 items-start",
				children: [/* @__PURE__ */ jsxDEV(AdminSidebar, {
					items: navItems,
					activeId: activeTab,
					onSelect: (id) => {
						setDataError(null);
						setActiveTab(id);
					},
					onLogout: () => logout()
				}, void 0, false, {
					fileName: _jsxFileName$2,
					lineNumber: 772,
					columnNumber: 11
				}, this), /* @__PURE__ */ jsxDEV("main", {
					className: "flex-1 min-w-0 w-full space-y-6",
					children: [
						/* @__PURE__ */ jsxDEV(AdminHeader, {
							title: navItems.find((i) => i.id === activeTab)?.label || "Portal Admin",
							subtitle: "Kelola pengguna, perusahaan, lowongan admin, berita CariKabar, iklan, laporan, dan SEO.",
							adminEmail,
							actions: /* @__PURE__ */ jsxDEV("button", {
								type: "button",
								onClick: loadAllAdminData,
								disabled: dataLoading,
								className: "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 disabled:opacity-60",
								children: [/* @__PURE__ */ jsxDEV(RefreshCw, { className: "w-3.5 h-3.5" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 794,
									columnNumber: 19
								}, this), /* @__PURE__ */ jsxDEV("span", { children: dataLoading ? "Memuat..." : "Muat Ulang Data" }, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 795,
									columnNumber: 19
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 788,
								columnNumber: 17
							}, this)
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 783,
							columnNumber: 13
						}, this),
						/* @__PURE__ */ jsxDEV(RealLoadingBar, { active: dataLoading || savingAction }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 800,
							columnNumber: 13
						}, this),
						actionMessage && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#BBF7D0] dark:border-emerald-800 bg-[#F0FDF4] dark:bg-emerald-950/40 text-[#15803D] dark:text-emerald-300 rounded-lg px-4 py-3 text-sm font-medium",
							children: actionMessage
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 803,
							columnNumber: 15
						}, this),
						dataError && /* @__PURE__ */ jsxDEV("div", {
							className: "border border-[#FECACA] dark:border-red-900 bg-[#FEF2F2] dark:bg-red-950/40 text-[#B91C1C] dark:text-red-300 rounded-lg px-4 py-3 text-sm font-medium",
							children: dataError
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 809,
							columnNumber: 15
						}, this),
						dataLoading && users.length === 0 ? /* @__PURE__ */ jsxDEV(LoadingSkeleton, { rows: 5 }, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 815,
							columnNumber: 15
						}, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
							activeTab === "dashboard" && /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-6",
								children: [/* @__PURE__ */ jsxDEV("div", {
									className: "grid grid-cols-2 lg:grid-cols-4 gap-4",
									children: [
										/* @__PURE__ */ jsxDEV(DashboardStatistic, {
											label: "Total Pencari Kerja",
											value: jobSeekers.length
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 821,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV(DashboardStatistic, {
											label: "Total Perusahaan",
											value: employers.length,
											subtext: `${employers.filter((e) => e.verificationStatus === "verified").length} terverifikasi`
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 825,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV(DashboardStatistic, {
											label: "Lowongan Pending",
											value: pendingJobs.length,
											subtext: `${jobs.filter((j) => j.status === "approved").length} sedang tayang`
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 830,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV(DashboardStatistic, {
											label: "Berita CariKabar & Iklan",
											value: newsList.length,
											subtext: `${adsList.filter((a) => a.isActive).length} iklan aktif · ${openReports.length} aduan`
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 835,
											columnNumber: 23
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 820,
									columnNumber: 21
								}, this), /* @__PURE__ */ jsxDEV("div", {
									className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
									children: [/* @__PURE__ */ jsxDEV("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3",
										children: [/* @__PURE__ */ jsxDEV("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ jsxDEV("h2", {
												className: "text-base font-bold text-[#082B65] dark:text-white",
												children: "Antrean Moderasi Terbaru"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 845,
												columnNumber: 27
											}, this), /* @__PURE__ */ jsxDEV("button", {
												type: "button",
												onClick: () => setActiveTab("moderasi"),
												className: "text-xs font-semibold text-[#FF8A00] hover:underline",
												children: "Buka Semua"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 848,
												columnNumber: 27
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 844,
											columnNumber: 25
										}, this), pendingJobs.length === 0 ? /* @__PURE__ */ jsxDEV("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: "Tidak ada lowongan menunggu moderasi."
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 857,
											columnNumber: 27
										}, this) : /* @__PURE__ */ jsxDEV("div", {
											className: "divide-y divide-[#E5EAF1] dark:divide-slate-800",
											children: pendingJobs.slice(0, 5).map((job) => /* @__PURE__ */ jsxDEV("div", {
												className: "py-2.5 flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ jsxDEV("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ jsxDEV("p", {
														className: "text-sm font-semibold text-[#182338] dark:text-white truncate",
														children: job.title
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 865,
														columnNumber: 35
													}, this), /* @__PURE__ */ jsxDEV("p", {
														className: "text-xs text-[#687386] dark:text-slate-400 truncate",
														children: [
															job.companyName,
															" (",
															job.companyId,
															")"
														]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 868,
														columnNumber: 35
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 864,
													columnNumber: 33
												}, this), /* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => handleApproveJob(job),
													className: "px-3 py-1 rounded-md bg-[#082B65] text-white text-xs font-semibold shrink-0",
													children: "Setujui"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 872,
													columnNumber: 33
												}, this)]
											}, job.id, true, {
												fileName: _jsxFileName$2,
												lineNumber: 863,
												columnNumber: 31
											}, this))
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 861,
											columnNumber: 27
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 843,
										columnNumber: 23
									}, this), /* @__PURE__ */ jsxDEV("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-3",
										children: [/* @__PURE__ */ jsxDEV("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ jsxDEV("h2", {
												className: "text-base font-bold text-[#082B65] dark:text-white",
												children: "Laporan Penipuan Terbaru"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 887,
												columnNumber: 27
											}, this), /* @__PURE__ */ jsxDEV("button", {
												type: "button",
												onClick: () => setActiveTab("reports"),
												className: "text-xs font-semibold text-[#FF8A00] hover:underline",
												children: "Buka Inbox"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 890,
												columnNumber: 27
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 886,
											columnNumber: 25
										}, this), openReports.length === 0 ? /* @__PURE__ */ jsxDEV("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: "Belum ada laporan baru."
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 899,
											columnNumber: 27
										}, this) : /* @__PURE__ */ jsxDEV("div", {
											className: "divide-y divide-[#E5EAF1] dark:divide-slate-800",
											children: openReports.slice(0, 5).map((rep) => /* @__PURE__ */ jsxDEV("div", {
												className: "py-2.5 flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ jsxDEV("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ jsxDEV("p", {
														className: "text-sm font-semibold text-[#182338] dark:text-white truncate",
														children: [
															rep.category,
															" — ",
															rep.companyId
														]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 905,
														columnNumber: 35
													}, this), /* @__PURE__ */ jsxDEV("p", {
														className: "text-xs text-[#687386] dark:text-slate-400 truncate",
														children: ["Pelapor: ", rep.reporterName]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 908,
														columnNumber: 35
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 904,
													columnNumber: 33
												}, this), /* @__PURE__ */ jsxDEV(StatusBadge, { status: rep.status }, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 912,
													columnNumber: 33
												}, this)]
											}, rep.id, true, {
												fileName: _jsxFileName$2,
												lineNumber: 903,
												columnNumber: 31
											}, this))
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 901,
											columnNumber: 27
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 885,
										columnNumber: 23
									}, this)]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 842,
									columnNumber: 21
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 819,
								columnNumber: 19
							}, this),
							activeTab === "admin_post_job" && /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-6",
								children: [/* @__PURE__ */ jsxDEV("form", {
									onSubmit: handleSaveDirectJob,
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
									children: [
										/* @__PURE__ */ jsxDEV("div", {
											className: "flex items-center justify-between flex-wrap gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-4",
											children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: directJobForm.id ? "Edit Lowongan Terbitan Admin" : "Terbitkan Lowongan Langsung (Admin)"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 930,
												columnNumber: 27
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
												children: "Lowongan ini langsung tayang sejajar dengan lowongan perusahaan lain & pelamar diarahkan ke WhatsApp perusahaan yang diinput."
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 935,
												columnNumber: 27
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 929,
												columnNumber: 25
											}, this), directJobForm.id && /* @__PURE__ */ jsxDEV("button", {
												type: "button",
												onClick: resetDirectJobForm,
												className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
												children: "Buat Loker Baru"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 940,
												columnNumber: 27
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 928,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV(ImageUploadField, {
											label: "Logo Perusahaan",
											helperText: "Unggah logo perusahaan terkait (opsional namun sangat disarankan).",
											valueUrl: directJobForm.companyLogoUrl,
											subFolder: "logos",
											enableCrop: false,
											onUploaded: ({ secureUrl }) => setDirectJobForm({
												...directJobForm,
												companyLogoUrl: secureUrl
											})
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 950,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "grid grid-cols-1 md:grid-cols-2 gap-4",
											children: [
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Nama Perusahaan *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 963,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													required: true,
													value: directJobForm.companyName,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														companyName: e.target.value
													}),
													placeholder: "PT Contoh Sejahtera",
													className: inputCls
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 964,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 962,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Nomor WhatsApp Perusahaan (Tujuan Lamaran) *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 976,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "tel",
													required: true,
													value: directJobForm.whatsappNumber,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														whatsappNumber: e.target.value
													}),
													placeholder: "08xxxxxxxxxx (akan membuka WA otomatis saat dilamar)",
													className: `${inputCls} tabular-nums`
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 977,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 975,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "ID CKWI (Opsional, format CKWI-12345678)"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 989,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													value: directJobForm.companyId,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														companyId: e.target.value.toUpperCase()
													}),
													placeholder: "Kosongkan untuk CKWI-00000000",
													className: `${inputCls} font-mono`
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 990,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 988,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", {
													className: "flex items-end pb-2",
													children: /* @__PURE__ */ jsxDEV("label", {
														className: "inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer",
														children: [/* @__PURE__ */ jsxDEV("input", {
															type: "checkbox",
															checked: directJobForm.companyVerified,
															onChange: (e) => setDirectJobForm({
																...directJobForm,
																companyVerified: e.target.checked
															}),
															className: "w-4 h-4 accent-[#082B65]"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1002,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("span", { children: "Tampilkan Lencana Perusahaan Terverifikasi" }, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1013,
															columnNumber: 29
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 1001,
														columnNumber: 27
													}, this)
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1e3,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Judul Lowongan *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1018,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													required: true,
													value: directJobForm.title,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														title: e.target.value
													}),
													placeholder: "Lowongan Operator Produksi",
													className: inputCls
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1019,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1017,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Nama Posisi *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1031,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													required: true,
													value: directJobForm.position,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														position: e.target.value
													}),
													placeholder: "Operator Produksi",
													className: inputCls
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1032,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1030,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Kategori Pekerjaan *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1044,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("select", {
													value: directJobForm.category,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														category: e.target.value,
														subcategory: ""
													}),
													className: inputCls,
													children: availableJobCategories.map((c) => /* @__PURE__ */ jsxDEV("option", {
														value: c,
														children: c
													}, c, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1057,
														columnNumber: 31
													}, this))
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1045,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1043,
													columnNumber: 25
												}, this),
												directJobSubcategories.length > 0 && /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Subkategori Pekerjaan"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1065,
													columnNumber: 29
												}, this), /* @__PURE__ */ jsxDEV("select", {
													value: directJobForm.subcategory,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														subcategory: e.target.value
													}),
													className: inputCls,
													children: [/* @__PURE__ */ jsxDEV("option", {
														value: "",
														children: "Umum / Sesuai Kategori"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1076,
														columnNumber: 31
													}, this), directJobSubcategories.map((sub) => /* @__PURE__ */ jsxDEV("option", {
														value: sub,
														children: sub
													}, sub, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1078,
														columnNumber: 33
													}, this))]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1066,
													columnNumber: 29
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1064,
													columnNumber: 27
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Pendidikan Minimal *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1086,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("select", {
													value: directJobForm.minEducation,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														minEducation: e.target.value
													}),
													className: inputCls,
													children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsxDEV("option", {
														value: lvl,
														children: lvl
													}, lvl, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1095,
														columnNumber: 31
													}, this))
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1087,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1085,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", {
													className: "md:col-span-2",
													children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Deskripsi Pekerjaan *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1102,
														columnNumber: 27
													}, this), /* @__PURE__ */ jsxDEV("textarea", {
														rows: 4,
														required: true,
														value: directJobForm.description,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															description: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1103,
														columnNumber: 27
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1101,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", {
													className: "md:col-span-2",
													children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Persyaratan Pelamar *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1114,
														columnNumber: 27
													}, this), /* @__PURE__ */ jsxDEV("textarea", {
														rows: 4,
														required: true,
														value: directJobForm.requirements,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															requirements: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1115,
														columnNumber: 27
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1113,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Gaji Minimum (IDR)"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1126,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "number",
													min: 0,
													disabled: directJobForm.hideSalary,
													value: directJobForm.salaryMin,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														salaryMin: e.target.value
													}),
													className: `${inputCls} tabular-nums`
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1127,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1125,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Gaji Maksimum (IDR)"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1139,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "number",
													min: 0,
													disabled: directJobForm.hideSalary,
													value: directJobForm.salaryMax,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														salaryMax: e.target.value
													}),
													className: `${inputCls} tabular-nums`
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1140,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1138,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", {
													className: "md:col-span-2",
													children: /* @__PURE__ */ jsxDEV("label", {
														className: "inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer",
														children: [/* @__PURE__ */ jsxDEV("input", {
															type: "checkbox",
															checked: directJobForm.hideSalary,
															onChange: (e) => setDirectJobForm({
																...directJobForm,
																hideSalary: e.target.checked
															}),
															className: "w-4 h-4 accent-[#082B65]"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1153,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("span", { children: "Sembunyikan nominal gaji" }, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1161,
															columnNumber: 29
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 1152,
														columnNumber: 27
													}, this)
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1151,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", {
													className: "md:col-span-2",
													children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Alamat Lengkap Lokasi Kerja *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1165,
														columnNumber: 27
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														required: true,
														value: directJobForm.workAddress,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															workAddress: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1166,
														columnNumber: 27
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1164,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Provinsi *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1177,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("select", {
													value: directJobForm.province,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														province: e.target.value
													}),
													className: inputCls,
													children: INDONESIAN_PROVINCES.map((p) => /* @__PURE__ */ jsxDEV("option", {
														value: p,
														children: p
													}, p, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1186,
														columnNumber: 31
													}, this))
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1178,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1176,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Kabupaten / Kota *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1193,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													required: true,
													value: directJobForm.city,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														city: e.target.value
													}),
													className: inputCls
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1194,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1192,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Kecamatan *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1205,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													required: true,
													value: directJobForm.district,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														district: e.target.value
													}),
													className: inputCls
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1206,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1204,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", {
													className: "grid grid-cols-2 gap-3",
													children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Umur Min *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1218,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "number",
														min: 15,
														max: 80,
														value: directJobForm.minAge,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															minAge: e.target.value
														}),
														className: `${inputCls} tabular-nums`
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1219,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 1217,
														columnNumber: 27
													}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Umur Maks *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1231,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "number",
														min: 15,
														max: 99,
														value: directJobForm.maxAge,
														onChange: (e) => setDirectJobForm({
															...directJobForm,
															maxAge: e.target.value
														}),
														className: `${inputCls} tabular-nums`
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1232,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 1230,
														columnNumber: 27
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1216,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Jenis Pekerjaan *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1245,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("select", {
													value: directJobForm.jobType,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														jobType: e.target.value
													}),
													className: inputCls,
													children: JOB_TYPES.map((t) => /* @__PURE__ */ jsxDEV("option", {
														value: t,
														children: t
													}, t, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1254,
														columnNumber: 31
													}, this))
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1246,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1244,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Sistem Kerja *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1261,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("select", {
													value: directJobForm.workSystem,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														workSystem: e.target.value
													}),
													className: inputCls,
													children: WORK_SYSTEMS.map((ws) => /* @__PURE__ */ jsxDEV("option", {
														value: ws,
														children: ws
													}, ws, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1273,
														columnNumber: 31
													}, this))
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1262,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1260,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Pengalaman Kerja"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1280,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													value: directJobForm.experience,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														experience: e.target.value
													}),
													placeholder: "Fresh graduate / Min. 1 tahun",
													className: inputCls
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1281,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1279,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Jumlah Kebutuhan"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1292,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "number",
													min: 1,
													value: directJobForm.headcount,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														headcount: e.target.value
													}),
													className: `${inputCls} tabular-nums`
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1293,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1291,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Batas Akhir Lamaran *"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1304,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "date",
													required: true,
													min: getTodayIsoDate(),
													value: directJobForm.deadline,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														deadline: e.target.value
													}),
													className: `${inputCls} tabular-nums`
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1305,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1303,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Status Tayang"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1317,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("select", {
													value: directJobForm.status,
													onChange: (e) => setDirectJobForm({
														...directJobForm,
														status: e.target.value
													}),
													className: inputCls,
													children: [
														/* @__PURE__ */ jsxDEV("option", {
															value: "approved",
															children: "Langsung Tayang (Approved)"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1325,
															columnNumber: 29
														}, this),
														/* @__PURE__ */ jsxDEV("option", {
															value: "pending",
															children: "Pending Moderasi"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1326,
															columnNumber: 29
														}, this),
														/* @__PURE__ */ jsxDEV("option", {
															value: "draft",
															children: "Draf"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1327,
															columnNumber: 29
														}, this)
													]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1318,
													columnNumber: 27
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1316,
													columnNumber: 25
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 961,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
											children: /* @__PURE__ */ jsxDEV("button", {
												type: "submit",
												disabled: savingAction,
												className: "px-6 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] disabled:opacity-60",
												children: savingAction ? "Menyimpan..." : directJobForm.id ? "Simpan Perubahan Loker" : "Terbitkan Lowongan Sekarang"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1333,
												columnNumber: 25
											}, this)
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1332,
											columnNumber: 23
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 924,
									columnNumber: 21
								}, this), /* @__PURE__ */ jsxDEV(DataTable, {
									keyExtractor: (row) => row.id,
									emptyText: "Belum ada lowongan yang diterbitkan langsung oleh admin.",
									rows: directAdminJobs,
									columns: [
										{
											key: "job",
											header: "Lowongan & Perusahaan",
											render: (j) => /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: j.title
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1357,
												columnNumber: 31
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: [
													j.companyName,
													" · WA: ",
													j.whatsappNumber
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1358,
												columnNumber: 31
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1356,
												columnNumber: 29
											}, this)
										},
										{
											key: "status",
											header: "Status",
											render: (j) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: j.status }, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1367,
												columnNumber: 42
											}, this)
										},
										{
											key: "actions",
											header: "Kelola",
											align: "right",
											render: (j) => /* @__PURE__ */ jsxDEV("div", {
												className: "inline-flex items-center gap-2",
												children: [j.status === "approved" && /* @__PURE__ */ jsxDEV(Link, {
													to: `/lowongan/${j.slug}`,
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Lihat"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1376,
													columnNumber: 33
												}, this), /* @__PURE__ */ jsxDEV("button", {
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
														whatsappNumber: j.whatsappNumber,
														deadline: j.deadline,
														status: j.status
													}),
													className: "px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
													children: "Edit"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1383,
													columnNumber: 31
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1374,
												columnNumber: 29
											}, this)
										}
									]
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 1347,
									columnNumber: 21
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 923,
								columnNumber: 19
							}, this),
							activeTab === "job_seekers" && /* @__PURE__ */ jsxDEV(DataTable, {
								keyExtractor: (row) => row.uid,
								emptyText: "Belum ada pencari kerja terdaftar.",
								rows: users.filter((u) => u.role === "job_seeker"),
								columns: [
									{
										key: "name",
										header: "Nama & Email",
										render: (u) => {
											const seeker = jobSeekers.find((s) => s.uid === u.uid);
											return /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: seeker?.fullName || u.displayName
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1442,
												columnNumber: 31
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: u.email
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1445,
												columnNumber: 31
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1441,
												columnNumber: 29
											}, this);
										}
									},
									{
										key: "detail",
										header: "Pendidikan & Kelengkapan",
										render: (u) => {
											const seeker = jobSeekers.find((s) => s.uid === u.uid);
											return seeker ? /* @__PURE__ */ jsxDEV("span", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: [
													seeker.education,
													" · ",
													seeker.completeness,
													"%"
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1456,
												columnNumber: 29
											}, this) : /* @__PURE__ */ jsxDEV("span", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: "Belum lengkapi profil"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1460,
												columnNumber: 29
											}, this);
										}
									},
									{
										key: "status",
										header: "Status Akun",
										render: (u) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: u.status }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1469,
											columnNumber: 40
										}, this)
									},
									{
										key: "action",
										header: "Tindakan",
										align: "right",
										render: (u) => /* @__PURE__ */ jsxDEV("button", {
											type: "button",
											onClick: () => handleToggleUserBlock(u),
											className: `px-3 py-1.5 rounded-lg text-xs font-semibold ${u.status === "blocked" ? "bg-[#082B65] text-white" : "border border-[#FECACA] dark:border-red-900 text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40"}`,
											children: u.status === "blocked" ? "Buka Blokir" : "Blokir Akun"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1476,
											columnNumber: 27
										}, this)
									}
								]
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 1430,
								columnNumber: 19
							}, this),
							activeTab === "employers" && /* @__PURE__ */ jsxDEV(DataTable, {
								keyExtractor: (row) => row.uid,
								emptyText: "Belum ada perusahaan penerbit lowongan.",
								rows: employers,
								columns: [
									{
										key: "company",
										header: "Perusahaan & ID CKWI",
										render: (emp) => /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
											className: "font-semibold text-[#182338] dark:text-white",
											children: emp.companyName
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1504,
											columnNumber: 29
										}, this), /* @__PURE__ */ jsxDEV("p", {
											className: "text-xs font-mono text-[#082B65] dark:text-blue-400",
											children: emp.companyId
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1507,
											columnNumber: 29
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1503,
											columnNumber: 27
										}, this)
									},
									{
										key: "location",
										header: "Lokasi & Kontak",
										render: (emp) => /* @__PURE__ */ jsxDEV("div", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: [/* @__PURE__ */ jsxDEV("p", { children: [
												emp.city,
												", ",
												emp.province
											] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1518,
												columnNumber: 29
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "tabular-nums",
												children: ["WA: ", emp.whatsapp]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1521,
												columnNumber: 29
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1517,
											columnNumber: 27
										}, this)
									},
									{
										key: "verif",
										header: "Verifikasi",
										render: (emp) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: emp.verificationStatus }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1528,
											columnNumber: 42
										}, this)
									},
									{
										key: "action",
										header: "Tindakan Akun",
										align: "right",
										render: (emp) => {
											const userObj = users.find((u) => u.uid === emp.uid);
											return /* @__PURE__ */ jsxDEV("div", {
												className: "inline-flex items-center flex-wrap justify-end gap-2",
												children: [userObj && /* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => handleToggleUserBlock(userObj),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#B91C1C] dark:text-red-400 hover:bg-[#FEF2F2] dark:hover:bg-red-950/40",
													children: userObj.status === "blocked" ? "Buka Blokir" : "Blokir"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1539,
													columnNumber: 33
												}, this), /* @__PURE__ */ jsxDEV("button", {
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
													children: [/* @__PURE__ */ jsxDEV(Trash2, { className: "w-3.5 h-3.5" }, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1569,
														columnNumber: 33
													}, this), "Hapus"]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 1547,
													columnNumber: 31
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1537,
												columnNumber: 29
											}, this);
										}
									}
								]
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 1494,
								columnNumber: 19
							}, this),
							activeTab === "verifikasi" && /* @__PURE__ */ jsxDEV(DataTable, {
								keyExtractor: (row) => row.uid,
								emptyText: "Belum ada perusahaan untuk diverifikasi.",
								rows: employers,
								columns: [
									{
										key: "company",
										header: "Perusahaan",
										render: (emp) => /* @__PURE__ */ jsxDEV("div", { children: [
											/* @__PURE__ */ jsxDEV("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: emp.companyName
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1591,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs font-mono text-[#082B65] dark:text-blue-400",
												children: emp.companyId
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1594,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
												children: emp.address
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1597,
												columnNumber: 29
											}, this)
										] }, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1590,
											columnNumber: 27
										}, this)
									},
									{
										key: "status",
										header: "Status Saat Ini",
										render: (emp) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: emp.verificationStatus }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1606,
											columnNumber: 42
										}, this)
									},
									{
										key: "actions",
										header: "Keputusan Verifikasi",
										align: "right",
										render: (emp) => /* @__PURE__ */ jsxDEV("div", {
											className: "inline-flex items-center flex-wrap justify-end gap-2",
											children: [
												/* @__PURE__ */ jsxDEV("button", {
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
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1614,
													columnNumber: 29
												}, this),
												/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "employer_reject",
														targetEmployer: emp,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200",
													children: "Tolak"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1631,
													columnNumber: 29
												}, this),
												/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "employer_revoke",
														targetEmployer: emp,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
													children: "Cabut"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1644,
													columnNumber: 29
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1613,
											columnNumber: 27
										}, this)
									}
								]
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 1581,
								columnNumber: 19
							}, this),
							(activeTab === "moderasi" || activeTab === "all_jobs") && /* @__PURE__ */ jsxDEV(DataTable, {
								keyExtractor: (row) => row.id,
								emptyText: activeTab === "moderasi" ? "Antrean moderasi kosong." : "Belum ada lowongan tercatat.",
								rows: activeTab === "moderasi" ? pendingJobs : jobs,
								columns: [
									{
										key: "title",
										header: "Lowongan & Perusahaan",
										render: (job) => /* @__PURE__ */ jsxDEV("div", { children: [
											/* @__PURE__ */ jsxDEV("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: job.title
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1679,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("p", {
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
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1680,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
												children: ["Batas lamaran: ", formatIndonesianDate(job.deadline)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1683,
												columnNumber: 29
											}, this)
										] }, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1678,
											columnNumber: 27
										}, this)
									},
									{
										key: "status",
										header: "Status",
										render: (job) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: job.status }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1692,
											columnNumber: 42
										}, this)
									},
									{
										key: "actions",
										header: "Moderasi",
										align: "right",
										render: (job) => /* @__PURE__ */ jsxDEV("div", {
											className: "inline-flex items-center flex-wrap justify-end gap-2",
											children: [
												/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => handleApproveJob(job),
													className: "px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
													children: "Setujui"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1700,
													columnNumber: 29
												}, this),
												/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "job_reject",
														targetJob: job,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200",
													children: "Tolak"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1707,
													columnNumber: 29
												}, this),
												/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "job_suspend",
														targetJob: job,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
													children: "Tangguhkan"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1720,
													columnNumber: 29
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1699,
											columnNumber: 27
										}, this)
									}
								]
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 1665,
								columnNumber: 19
							}, this),
							activeTab === "news_categories" && /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-6",
								children: [/* @__PURE__ */ jsxDEV("div", {
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 grid grid-cols-1 sm:grid-cols-5 gap-3 items-end",
									children: [
										/* @__PURE__ */ jsxDEV("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ jsxDEV("label", {
												className: labelCls,
												children: "Nama Kategori Berita *"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1744,
												columnNumber: 25
											}, this), /* @__PURE__ */ jsxDEV("input", {
												type: "text",
												value: newsCategoryInput.name,
												onChange: (e) => setNewsCategoryInput({
													...newsCategoryInput,
													name: e.target.value
												}),
												placeholder: "Contoh: Ekonomi & Bisnis",
												className: inputCls
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1745,
												columnNumber: 25
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1743,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
											className: labelCls,
											children: "Slug (Opsional)"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1756,
											columnNumber: 25
										}, this), /* @__PURE__ */ jsxDEV("input", {
											type: "text",
											value: newsCategoryInput.slug,
											onChange: (e) => setNewsCategoryInput({
												...newsCategoryInput,
												slug: e.target.value
											}),
											placeholder: "ekonomi-bisnis",
											className: inputCls
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1757,
											columnNumber: 25
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1755,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
											className: labelCls,
											children: "Urutan"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1768,
											columnNumber: 25
										}, this), /* @__PURE__ */ jsxDEV("input", {
											type: "number",
											min: 0,
											value: newsCategoryInput.order,
											onChange: (e) => setNewsCategoryInput({
												...newsCategoryInput,
												order: Number(e.target.value)
											}),
											className: `${inputCls} tabular-nums`
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1769,
											columnNumber: 25
										}, this)] }, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1767,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("button", {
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
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 1782,
											columnNumber: 23
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 1742,
									columnNumber: 21
								}, this), /* @__PURE__ */ jsxDEV(DataTable, {
									keyExtractor: (row) => row.id,
									emptyText: "Belum ada kategori berita CariKabar.",
									rows: newsCategories,
									columns: [
										{
											key: "name",
											header: "Kategori Berita",
											render: (cat) => /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
												className: "font-semibold text-[#182338] dark:text-white",
												children: cat.name
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1823,
												columnNumber: 31
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-xs font-mono text-[#687386] dark:text-slate-400",
												children: [
													"/",
													cat.slug,
													" · Urutan #",
													cat.order
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1824,
												columnNumber: 31
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1822,
												columnNumber: 29
											}, this)
										},
										{
											key: "status",
											header: "Status",
											render: (cat) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: cat.isActive ? "active" : "closed" }, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1834,
												columnNumber: 29
											}, this)
										},
										{
											key: "actions",
											header: "Kelola",
											align: "right",
											render: (cat) => /* @__PURE__ */ jsxDEV("div", {
												className: "inline-flex items-center gap-2",
												children: [/* @__PURE__ */ jsxDEV("button", {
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
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1843,
													columnNumber: 31
												}, this), /* @__PURE__ */ jsxDEV("button", {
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
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1858,
													columnNumber: 31
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1842,
												columnNumber: 29
											}, this)
										}
									]
								}, void 0, false, {
									fileName: _jsxFileName$2,
									lineNumber: 1813,
									columnNumber: 21
								}, this)]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 1741,
								columnNumber: 19
							}, this),
							activeTab === "news" && /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-6",
								children: [
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-center justify-between flex-wrap gap-3",
										children: [/* @__PURE__ */ jsxDEV("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: [
												"Berita diterbitkan di ",
												/* @__PURE__ */ jsxDEV("span", {
													className: "font-mono",
													children: "/carikabar/<custom-slug>"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 1888,
													columnNumber: 47
												}, this),
												" lengkap dengan og:image agar tampil di WhatsApp & Google Search Console."
											]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1887,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("button", {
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
											children: [/* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4" }, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1911,
												columnNumber: 25
											}, this), "Tulis Berita CariKabar"]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 1890,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 1886,
										columnNumber: 21
									}, this),
									newsForm && /* @__PURE__ */ jsxDEV("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4",
										children: [
											/* @__PURE__ */ jsxDEV("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: newsForm.id ? "Edit Berita CariKabar" : "Buat Berita CariKabar Baru"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 1918,
												columnNumber: 25
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Judul Berita *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1923,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: newsForm.title,
														onChange: (e) => setNewsForm({
															...newsForm,
															title: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1924,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 1922,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Kategori Berita *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1934,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("select", {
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
														children: [/* @__PURE__ */ jsxDEV("option", {
															value: "",
															children: "-- Pilih Kategori Berita --"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1947,
															columnNumber: 31
														}, this), newsCategories.map((c) => /* @__PURE__ */ jsxDEV("option", {
															value: c.id,
															children: c.name
														}, c.id, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1949,
															columnNumber: 33
														}, this))]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 1935,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 1933,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: [
															/* @__PURE__ */ jsxDEV("div", {
																className: "flex items-center justify-between mb-1",
																children: [/* @__PURE__ */ jsxDEV("label", {
																	className: labelCls,
																	children: "Custom Slug URL *"
																}, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 1957,
																	columnNumber: 31
																}, this), /* @__PURE__ */ jsxDEV("button", {
																	type: "button",
																	onClick: () => setNewsForm({
																		...newsForm,
																		slug: generateSlug(newsForm.title)
																	}),
																	className: "text-[11px] font-semibold text-[#FF8A00] hover:underline",
																	children: "Buat Otomatis dari Judul"
																}, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 1958,
																	columnNumber: 31
																}, this)]
															}, void 0, true, {
																fileName: _jsxFileName$2,
																lineNumber: 1956,
																columnNumber: 29
															}, this),
															/* @__PURE__ */ jsxDEV("input", {
																type: "text",
																value: newsForm.slug,
																onChange: (e) => setNewsForm({
																	...newsForm,
																	slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-")
																}),
																placeholder: "contoh-berita-terbaru-hari-ini",
																className: `${inputCls} font-mono`
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 1971,
																columnNumber: 29
															}, this),
															/* @__PURE__ */ jsxDEV("p", {
																className: "text-[11px] text-[#687386] dark:text-slate-400 mt-1 font-mono",
																children: [
																	"Pratinjau URL: ",
																	SITE_CONFIG.domain,
																	"/carikabar/",
																	generateSlug(newsForm.slug || newsForm.title || "judul-berita")
																]
															}, void 0, true, {
																fileName: _jsxFileName$2,
																lineNumber: 1983,
																columnNumber: 29
															}, this)
														]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 1955,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsxDEV(ImageUploadField, {
															label: "Gambar Utama Berita (Muncul di Artikel & Pratinjau WhatsApp) *",
															helperText: "Unggah gambar dengan ukuran asli tanpa terpotong. Otomatis dipakai sebagai og:image saat link dibagikan di WhatsApp.",
															valueUrl: newsForm.imageUrl,
															subFolder: "news",
															enableCrop: false,
															onUploaded: ({ secureUrl }) => setNewsForm({
																...newsForm,
																imageUrl: secureUrl
															})
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 1989,
															columnNumber: 29
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 1988,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "Ringkasan Berita *"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2001,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("textarea", {
															rows: 2,
															value: newsForm.summary,
															onChange: (e) => setNewsForm({
																...newsForm,
																summary: e.target.value
															}),
															className: inputCls
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2002,
															columnNumber: 29
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2e3,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsxDEV(RichTextEditor, {
															label: "Isi Berita Lengkap *",
															value: newsForm.content,
															onChange: (html) => setNewsForm({
																...newsForm,
																content: html
															})
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2012,
															columnNumber: 29
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2011,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Meta Title SEO (Opsional)"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2019,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: newsForm.metaTitle,
														onChange: (e) => setNewsForm({
															...newsForm,
															metaTitle: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2020,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2018,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Meta Description SEO (Opsional)"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2030,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: newsForm.metaDescription,
														onChange: (e) => setNewsForm({
															...newsForm,
															metaDescription: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2031,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2029,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Keywords SEO (Opsional)"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2041,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: newsForm.keywords,
														onChange: (e) => setNewsForm({
															...newsForm,
															keywords: e.target.value
														}),
														placeholder: "berita kerja, info terkini, karir",
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2042,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2040,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "grid grid-cols-2 gap-3",
														children: [/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "Penulis"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2054,
															columnNumber: 31
														}, this), /* @__PURE__ */ jsxDEV("input", {
															type: "text",
															value: newsForm.author,
															onChange: (e) => setNewsForm({
																...newsForm,
																author: e.target.value
															}),
															className: inputCls
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2055,
															columnNumber: 31
														}, this)] }, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 2053,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "Status Publikasi"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2065,
															columnNumber: 31
														}, this), /* @__PURE__ */ jsxDEV("select", {
															value: newsForm.status,
															onChange: (e) => setNewsForm({
																...newsForm,
																status: e.target.value
															}),
															className: inputCls,
															children: [/* @__PURE__ */ jsxDEV("option", {
																value: "published",
																children: "Diterbitkan"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2076,
																columnNumber: 33
															}, this), /* @__PURE__ */ jsxDEV("option", {
																value: "draft",
																children: "Draf"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2077,
																columnNumber: 33
															}, this)]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 2066,
															columnNumber: 31
														}, this)] }, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 2064,
															columnNumber: 29
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2052,
														columnNumber: 27
													}, this)
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 1921,
												columnNumber: 25
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
												children: [/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => setNewsForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Batal"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2084,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("button", {
													type: "button",
													disabled: savingAction,
													onClick: handleSaveNews,
													className: "px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold disabled:opacity-60",
													children: savingAction ? "Menyimpan..." : "Simpan Berita"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2091,
													columnNumber: 27
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 2083,
												columnNumber: 25
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 1917,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ jsxDEV(DataTable, {
										keyExtractor: (row) => row.id,
										emptyText: "Belum ada berita CariKabar.",
										rows: newsList,
										columns: [
											{
												key: "title",
												header: "Judul & URL Berita",
												render: (item) => /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
													className: "font-semibold text-[#182338] dark:text-white",
													children: item.title
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2113,
													columnNumber: 31
												}, this), /* @__PURE__ */ jsxDEV("p", {
													className: "text-xs font-mono text-[#687386] dark:text-slate-400",
													children: [
														"/carikabar/",
														item.slug,
														" · ",
														item.categoryName
													]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2114,
													columnNumber: 31
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2112,
													columnNumber: 29
												}, this)
											},
											{
												key: "status",
												header: "Status",
												render: (item) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: item.status }, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2123,
													columnNumber: 45
												}, this)
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (item) => /* @__PURE__ */ jsxDEV("div", {
													className: "inline-flex items-center flex-wrap justify-end gap-2",
													children: [
														/* @__PURE__ */ jsxDEV("button", {
															type: "button",
															onClick: async () => {
																const url = `${SITE_CONFIG.domain}/carikabar/${item.slug}`;
																await navigator.clipboard.writeText(url).catch(() => {});
																showToast(`Tautan disalin: ${url}`);
															},
															className: "inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
															children: [/* @__PURE__ */ jsxDEV(Copy, { className: "w-3.5 h-3.5" }, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2140,
																columnNumber: 33
															}, this), "Salin URL"]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 2131,
															columnNumber: 31
														}, this),
														/* @__PURE__ */ jsxDEV("button", {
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
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2143,
															columnNumber: 31
														}, this),
														/* @__PURE__ */ jsxDEV("button", {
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
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2166,
															columnNumber: 31
														}, this)
													]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2130,
													columnNumber: 29
												}, this)
											}
										]
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 2103,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 1885,
								columnNumber: 19
							}, this),
							activeTab === "ads" && /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-6",
								children: [
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex items-center justify-between flex-wrap gap-3",
										children: [/* @__PURE__ */ jsxDEV("p", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: "Buat iklan Poster (dengan link tujuan), Iklan Teks, atau Iklan Video (MP4 / YouTube), lalu atur halaman tayang dan metode pop-up sebelum pindah halaman."
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 2195,
											columnNumber: 23
										}, this), /* @__PURE__ */ jsxDEV("button", {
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
												placementPages: ["all"],
												deliveryMode: "inline_top",
												priority: adsList.length + 1,
												isActive: true
											}),
											className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]",
											children: [/* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4" }, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2218,
												columnNumber: 25
											}, this), "Buat Iklan Baru"]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 2198,
											columnNumber: 23
										}, this)]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 2194,
										columnNumber: 21
									}, this),
									adForm && /* @__PURE__ */ jsxDEV("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
										children: [
											/* @__PURE__ */ jsxDEV("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: adForm.id ? "Edit Iklan" : "Tambah Iklan Baru"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2225,
												columnNumber: 25
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Nama Kampanye Iklan *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2231,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: adForm.title,
														onChange: (e) => setAdForm({
															...adForm,
															title: e.target.value
														}),
														placeholder: "Contoh: Promo Pelatihan Kerja Mei",
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2232,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2230,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Jenis Iklan *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2242,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("select", {
														value: adForm.adType,
														onChange: (e) => setAdForm({
															...adForm,
															adType: e.target.value
														}),
														className: inputCls,
														children: [
															/* @__PURE__ */ jsxDEV("option", {
																value: "poster",
																children: "Iklan Poster / Gambar (+ Link Tujuan)"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2250,
																columnNumber: 31
															}, this),
															/* @__PURE__ */ jsxDEV("option", {
																value: "text",
																children: "Iklan Teks (+ Tombol Link Tujuan)"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2251,
																columnNumber: 31
															}, this),
															/* @__PURE__ */ jsxDEV("option", {
																value: "video",
																children: "Iklan Video URL (MP4 / YouTube)"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2252,
																columnNumber: 31
															}, this)
														]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2243,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2241,
														columnNumber: 27
													}, this),
													adForm.adType === "poster" && /* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsxDEV(ImageUploadField, {
															label: "Poster Iklan *",
															helperText: "Unggah poster/banner iklan tanpa pemotongan otomatis.",
															valueUrl: adForm.imageUrl,
															subFolder: "ads",
															enableCrop: false,
															onUploaded: ({ secureUrl }) => setAdForm({
																...adForm,
																imageUrl: secureUrl
															})
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2258,
															columnNumber: 31
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2257,
														columnNumber: 29
													}, this),
													adForm.adType === "video" && /* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "URL Video (YouTube atau tautan langsung .mp4) *"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2273,
															columnNumber: 31
														}, this), /* @__PURE__ */ jsxDEV("input", {
															type: "url",
															value: adForm.videoUrl,
															onChange: (e) => setAdForm({
																...adForm,
																videoUrl: e.target.value
															}),
															placeholder: "https://www.youtube.com/watch?v=... atau https://.../video.mp4",
															className: inputCls
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2274,
															columnNumber: 31
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2272,
														columnNumber: 29
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: ["Judul Teks Iklan ", adForm.adType === "text" ? "*" : "(Opsional)"]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2285,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: adForm.headline,
														onChange: (e) => setAdForm({
															...adForm,
															headline: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2288,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2284,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Link Tujuan Saat Iklan Diklik (https://...)"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2297,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "url",
														value: adForm.targetUrl,
														onChange: (e) => setAdForm({
															...adForm,
															targetUrl: e.target.value
														}),
														placeholder: "https://contoh-tujuan.com",
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2298,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2296,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Teks Tombol / CTA (Opsional)"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2308,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: adForm.ctaLabel,
														onChange: (e) => setAdForm({
															...adForm,
															ctaLabel: e.target.value
														}),
														placeholder: "Kunjungi Sekarang",
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2309,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2307,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Metode & Posisi Penayangan *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2319,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("select", {
														value: adForm.deliveryMode,
														onChange: (e) => setAdForm({
															...adForm,
															deliveryMode: e.target.value
														}),
														className: inputCls,
														children: [
															/* @__PURE__ */ jsxDEV("option", {
																value: "inline_top",
																children: "Banner Atas Halaman (Inline Top)"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2330,
																columnNumber: 31
															}, this),
															/* @__PURE__ */ jsxDEV("option", {
																value: "inline_bottom",
																children: "Banner Bawah Halaman (Inline Bottom)"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2331,
																columnNumber: 31
															}, this),
															/* @__PURE__ */ jsxDEV("option", {
																value: "popup_before_nav",
																children: "Pop-Up Sebelum Pindah Halaman"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2332,
																columnNumber: 31
															}, this)
														]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2320,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2318,
														columnNumber: 27
													}, this),
													(adForm.adType === "text" || adForm.adType === "video") && /* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "Deskripsi / Isi Pesan Iklan"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2338,
															columnNumber: 31
														}, this), /* @__PURE__ */ jsxDEV("textarea", {
															rows: 2,
															value: adForm.bodyText,
															onChange: (e) => setAdForm({
																...adForm,
																bodyText: e.target.value
															}),
															className: inputCls
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2339,
															columnNumber: 31
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2337,
														columnNumber: 29
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsxDEV("span", {
															className: labelCls,
															children: "Pilih Halaman Penayangan *"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2349,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("div", {
															className: "grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1",
															children: AD_PAGE_OPTIONS.map((opt) => {
																const checked = adForm.placementPages.includes(opt.value);
																return /* @__PURE__ */ jsxDEV("label", {
																	className: "inline-flex items-center gap-2 text-xs text-[#182338] dark:text-slate-200 cursor-pointer border border-[#E5EAF1] dark:border-slate-700 rounded-lg px-2.5 py-2 bg-[#F3F6FA] dark:bg-slate-800/70",
																	children: [/* @__PURE__ */ jsxDEV("input", {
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
																	}, void 0, false, {
																		fileName: _jsxFileName$2,
																		lineNumber: 2358,
																		columnNumber: 37
																	}, this), /* @__PURE__ */ jsxDEV("span", { children: opt.label }, void 0, false, {
																		fileName: _jsxFileName$2,
																		lineNumber: 2381,
																		columnNumber: 37
																	}, this)]
																}, opt.value, true, {
																	fileName: _jsxFileName$2,
																	lineNumber: 2354,
																	columnNumber: 35
																}, this);
															})
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2350,
															columnNumber: 29
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2348,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Prioritas Urutan"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2389,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "number",
														min: 1,
														value: adForm.priority,
														onChange: (e) => setAdForm({
															...adForm,
															priority: Number(e.target.value)
														}),
														className: `${inputCls} tabular-nums`
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2390,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2388,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "flex items-end pb-2",
														children: /* @__PURE__ */ jsxDEV("label", {
															className: "inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer",
															children: [/* @__PURE__ */ jsxDEV("input", {
																type: "checkbox",
																checked: adForm.isActive,
																onChange: (e) => setAdForm({
																	...adForm,
																	isActive: e.target.checked
																}),
																className: "w-4 h-4 accent-[#082B65]"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2403,
																columnNumber: 31
															}, this), /* @__PURE__ */ jsxDEV("span", { children: "Aktifkan Penayangan Iklan Ini" }, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2411,
																columnNumber: 31
															}, this)]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 2402,
															columnNumber: 29
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2401,
														columnNumber: 27
													}, this)
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 2229,
												columnNumber: 25
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
												children: [/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => setAdForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Batal"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2417,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("button", {
													type: "button",
													disabled: savingAction,
													onClick: handleSaveAd,
													className: "px-5 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold disabled:opacity-60",
													children: savingAction ? "Menyimpan..." : "Simpan Iklan"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2424,
													columnNumber: 27
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 2416,
												columnNumber: 25
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 2224,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ jsxDEV(DataTable, {
										keyExtractor: (row) => row.id,
										emptyText: "Belum ada iklan terdaftar.",
										rows: adsList,
										columns: [
											{
												key: "title",
												header: "Kampanye & Jenis",
												render: (ad) => /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
													className: "font-semibold text-[#182338] dark:text-white",
													children: ad.title
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2446,
													columnNumber: 31
												}, this), /* @__PURE__ */ jsxDEV("p", {
													className: "text-xs text-[#687386] dark:text-slate-400",
													children: [
														ad.adType.toUpperCase(),
														" · ",
														ad.deliveryMode,
														" · Prioritas #",
														ad.priority
													]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2447,
													columnNumber: 31
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2445,
													columnNumber: 29
												}, this)
											},
											{
												key: "pages",
												header: "Halaman Tayang",
												render: (ad) => /* @__PURE__ */ jsxDEV("span", {
													className: "text-xs text-[#687386] dark:text-slate-300",
													children: ad.placementPages.join(", ")
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2457,
													columnNumber: 29
												}, this)
											},
											{
												key: "status",
												header: "Status",
												render: (ad) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: ad.isActive ? "active" : "closed" }, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2466,
													columnNumber: 29
												}, this)
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (ad) => /* @__PURE__ */ jsxDEV("div", {
													className: "inline-flex items-center gap-2",
													children: [/* @__PURE__ */ jsxDEV("button", {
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
															placementPages: ad.placementPages,
															deliveryMode: ad.deliveryMode,
															priority: ad.priority,
															isActive: ad.isActive
														}),
														className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
														children: "Edit"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2475,
														columnNumber: 31
													}, this), /* @__PURE__ */ jsxDEV("button", {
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
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2498,
														columnNumber: 31
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2474,
													columnNumber: 29
												}, this)
											}
										]
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 2436,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 2193,
								columnNumber: 19
							}, this),
							activeTab === "reports" && /* @__PURE__ */ jsxDEV(DataTable, {
								keyExtractor: (row) => row.id,
								emptyText: "Belum ada laporan pelanggaran masuk.",
								rows: reports,
								columns: [
									{
										key: "target",
										header: "Target & Pelapor",
										render: (rep) => /* @__PURE__ */ jsxDEV("div", { children: [
											/* @__PURE__ */ jsxDEV("p", {
												className: "font-mono font-bold text-[#082B65] dark:text-blue-400",
												children: rep.companyId
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2535,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs font-semibold text-[#182338] dark:text-white mt-0.5",
												children: rep.category
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2538,
												columnNumber: 29
											}, this),
											/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: [
													rep.reporterName,
													" (",
													rep.reporterEmail,
													")"
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 2541,
												columnNumber: 29
											}, this)
										] }, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 2534,
											columnNumber: 27
										}, this)
									},
									{
										key: "desc",
										header: "Kronologi",
										render: (rep) => /* @__PURE__ */ jsxDEV("div", {
											className: "max-w-sm space-y-1",
											children: [/* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#182338] dark:text-slate-200 line-clamp-3",
												children: rep.description
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2552,
												columnNumber: 29
											}, this), rep.evidenceUrl && /* @__PURE__ */ jsxDEV("a", {
												href: rep.evidenceUrl,
												target: "_blank",
												rel: "noopener noreferrer",
												className: "text-xs font-semibold text-[#082B65] dark:text-blue-400 underline",
												children: "Lihat Bukti Gambar"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2556,
												columnNumber: 31
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 2551,
											columnNumber: 27
										}, this)
									},
									{
										key: "status",
										header: "Status",
										render: (rep) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: rep.status }, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 2571,
											columnNumber: 42
										}, this)
									},
									{
										key: "action",
										header: "Tindak Lanjut",
										align: "right",
										render: (rep) => /* @__PURE__ */ jsxDEV("button", {
											type: "button",
											onClick: () => setReportModal({
												report: rep,
												status: rep.status,
												adminNote: rep.adminNote || ""
											}),
											className: "px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
											children: "Proses Aduan"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 2578,
											columnNumber: 27
										}, this)
									}
								]
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 2525,
								columnNumber: 19
							}, this),
							activeTab === "articles" && /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-6",
								children: [
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ jsxDEV("button", {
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
											children: [/* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4" }, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2618,
												columnNumber: 25
											}, this), "Tulis Artikel Baru"]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 2600,
											columnNumber: 23
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 2599,
										columnNumber: 21
									}, this),
									articleForm && /* @__PURE__ */ jsxDEV("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4",
										children: [
											/* @__PURE__ */ jsxDEV("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: articleForm.id ? "Edit Artikel" : "Buat Artikel Baru"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2625,
												columnNumber: 25
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Judul Artikel *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2630,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: articleForm.title,
														onChange: (e) => setArticleForm({
															...articleForm,
															title: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2631,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2629,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Slug URL (Opsional)"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2641,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: articleForm.slug,
														onChange: (e) => setArticleForm({
															...articleForm,
															slug: e.target.value
														}),
														placeholder: "otomatis-dari-judul",
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2642,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2640,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsxDEV(ImageUploadField, {
															label: "Thumbnail Artikel (Ukuran Penuh Tanpa Potong)",
															valueUrl: articleForm.thumbnailUrl,
															subFolder: "articles",
															enableCrop: false,
															onUploaded: ({ secureUrl }) => setArticleForm({
																...articleForm,
																thumbnailUrl: secureUrl
															})
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2653,
															columnNumber: 29
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2652,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "Ringkasan Singkat *"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2664,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("textarea", {
															rows: 2,
															value: articleForm.summary,
															onChange: (e) => setArticleForm({
																...articleForm,
																summary: e.target.value
															}),
															className: inputCls
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2665,
															columnNumber: 29
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2663,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsxDEV(RichTextEditor, {
															label: "Konten Artikel *",
															value: articleForm.content,
															onChange: (html) => setArticleForm({
																...articleForm,
																content: html
															})
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2675,
															columnNumber: 29
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2674,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Meta Title SEO"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2684,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: articleForm.metaTitle,
														onChange: (e) => setArticleForm({
															...articleForm,
															metaTitle: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2685,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2683,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Status Publikasi"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2695,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("select", {
														value: articleForm.status,
														onChange: (e) => setArticleForm({
															...articleForm,
															status: e.target.value
														}),
														className: inputCls,
														children: [/* @__PURE__ */ jsxDEV("option", {
															value: "published",
															children: "Diterbitkan"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2706,
															columnNumber: 31
														}, this), /* @__PURE__ */ jsxDEV("option", {
															value: "draft",
															children: "Draf"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2707,
															columnNumber: 31
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2696,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2694,
														columnNumber: 27
													}, this)
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 2628,
												columnNumber: 25
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
												children: [/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => setArticleForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Batal"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2713,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("button", {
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
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2720,
													columnNumber: 27
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 2712,
												columnNumber: 25
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 2624,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ jsxDEV(DataTable, {
										keyExtractor: (row) => row.id,
										emptyText: "Belum ada artikel karir.",
										rows: articles,
										columns: [
											{
												key: "title",
												header: "Judul Artikel",
												render: (art) => /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
													className: "font-semibold text-[#182338] dark:text-white",
													children: art.title
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2750,
													columnNumber: 31
												}, this), /* @__PURE__ */ jsxDEV("p", {
													className: "text-xs text-[#687386] dark:text-slate-400",
													children: ["/artikel/", art.slug]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2751,
													columnNumber: 31
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2749,
													columnNumber: 29
												}, this)
											},
											{
												key: "status",
												header: "Status",
												render: (art) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: art.status }, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2760,
													columnNumber: 44
												}, this)
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (art) => /* @__PURE__ */ jsxDEV("div", {
													className: "inline-flex items-center gap-2",
													children: [/* @__PURE__ */ jsxDEV("button", {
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
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2768,
														columnNumber: 31
													}, this), /* @__PURE__ */ jsxDEV("button", {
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
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2789,
														columnNumber: 31
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2767,
													columnNumber: 29
												}, this)
											}
										]
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 2740,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 2598,
								columnNumber: 19
							}, this),
							activeTab === "announcements" && /* @__PURE__ */ jsxDEV("div", {
								className: "space-y-6",
								children: [
									/* @__PURE__ */ jsxDEV("div", {
										className: "flex justify-end",
										children: /* @__PURE__ */ jsxDEV("button", {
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
											children: [/* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4" }, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2833,
												columnNumber: 25
											}, this), "Buat Pengumuman Baru"]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 2818,
											columnNumber: 23
										}, this)
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 2817,
										columnNumber: 21
									}, this),
									announcementForm && /* @__PURE__ */ jsxDEV("div", {
										className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4",
										children: [
											/* @__PURE__ */ jsxDEV("h2", {
												className: "text-lg font-bold text-[#082B65] dark:text-white",
												children: announcementForm.id ? "Edit Pengumuman" : "Buat Pengumuman"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 2840,
												columnNumber: 25
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Judul Pengumuman *"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2845,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "text",
														value: announcementForm.title,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															title: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2846,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2844,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Prioritas"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2859,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("select", {
														value: announcementForm.priority,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															priority: e.target.value
														}),
														className: inputCls,
														children: [
															/* @__PURE__ */ jsxDEV("option", {
																value: "normal",
																children: "Normal"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2870,
																columnNumber: 31
															}, this),
															/* @__PURE__ */ jsxDEV("option", {
																value: "tinggi",
																children: "Tinggi"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2871,
																columnNumber: 31
															}, this),
															/* @__PURE__ */ jsxDEV("option", {
																value: "mendesak",
																children: "Mendesak"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 2872,
																columnNumber: 31
															}, this)
														]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2860,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2858,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsxDEV(ImageUploadField, {
															label: "Gambar Pendukung (Opsional, Ukuran Penuh Tanpa Potong)",
															valueUrl: announcementForm.imageUrl,
															subFolder: "announcements",
															enableCrop: false,
															onUploaded: ({ secureUrl }) => setAnnouncementForm({
																...announcementForm,
																imageUrl: secureUrl
															})
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2876,
															columnNumber: 29
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2875,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsxDEV(RichTextEditor, {
															label: "Isi Pengumuman *",
															value: announcementForm.content,
															onChange: (html) => setAnnouncementForm({
																...announcementForm,
																content: html
															})
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2890,
															columnNumber: 29
														}, this)
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2889,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Status"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2899,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("select", {
														value: announcementForm.status,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															status: e.target.value
														}),
														className: inputCls,
														children: [/* @__PURE__ */ jsxDEV("option", {
															value: "published",
															children: "Diterbitkan"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2910,
															columnNumber: 31
														}, this), /* @__PURE__ */ jsxDEV("option", {
															value: "draft",
															children: "Draf"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 2911,
															columnNumber: 31
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2900,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2898,
														columnNumber: 27
													}, this),
													/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
														className: labelCls,
														children: "Tanggal Berakhir (Opsional)"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2915,
														columnNumber: 29
													}, this), /* @__PURE__ */ jsxDEV("input", {
														type: "date",
														value: announcementForm.expiresAt,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															expiresAt: e.target.value
														}),
														className: inputCls
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2916,
														columnNumber: 29
													}, this)] }, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 2914,
														columnNumber: 27
													}, this)
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 2843,
												columnNumber: 25
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1] dark:border-slate-800",
												children: [/* @__PURE__ */ jsxDEV("button", {
													type: "button",
													onClick: () => setAnnouncementForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Batal"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2931,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("button", {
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
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2938,
													columnNumber: 27
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 2930,
												columnNumber: 25
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 2839,
										columnNumber: 23
									}, this),
									/* @__PURE__ */ jsxDEV(DataTable, {
										keyExtractor: (row) => row.id,
										emptyText: "Belum ada pengumuman.",
										rows: announcements,
										columns: [
											{
												key: "title",
												header: "Judul Pengumuman",
												render: (ann) => /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
													className: "font-semibold text-[#182338] dark:text-white",
													children: ann.title
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2968,
													columnNumber: 31
												}, this), /* @__PURE__ */ jsxDEV("p", {
													className: "text-xs text-[#687386] dark:text-slate-400",
													children: ["Prioritas: ", ann.priority]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2969,
													columnNumber: 31
												}, this)] }, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2967,
													columnNumber: 29
												}, this)
											},
											{
												key: "status",
												header: "Status",
												render: (ann) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: ann.status }, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 2978,
													columnNumber: 44
												}, this)
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (ann) => /* @__PURE__ */ jsxDEV("div", {
													className: "inline-flex items-center gap-2",
													children: [/* @__PURE__ */ jsxDEV("button", {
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
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 2986,
														columnNumber: 31
													}, this), /* @__PURE__ */ jsxDEV("button", {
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
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 3004,
														columnNumber: 31
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 2985,
													columnNumber: 29
												}, this)
											}
										]
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 2958,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 2816,
								columnNumber: 19
							}, this),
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
								return /* @__PURE__ */ jsxDEV("div", {
									className: "space-y-6",
									children: [
										/* @__PURE__ */ jsxDEV("div", {
											className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 space-y-4",
											children: [
												/* @__PURE__ */ jsxDEV("div", {
													className: "flex items-center justify-between flex-wrap gap-2",
													children: [/* @__PURE__ */ jsxDEV("h2", {
														className: "text-base font-bold text-[#082B65] dark:text-white",
														children: categoryInput.id ? `Edit Kategori: ${categoryInput.name}` : "Tambah Kategori & Subkategori Pekerjaan"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 3056,
														columnNumber: 27
													}, this), categories.length < 40 && /* @__PURE__ */ jsxDEV("button", {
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
														children: [/* @__PURE__ */ jsxDEV(RefreshCw, { className: "w-3.5 h-3.5" }, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3084,
															columnNumber: 31
														}, this), /* @__PURE__ */ jsxDEV("span", { children: "Sinkronkan 40 Kategori Standar" }, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3085,
															columnNumber: 31
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 3062,
														columnNumber: 29
													}, this)]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 3055,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", {
													className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end",
													children: [
														/* @__PURE__ */ jsxDEV("div", {
															className: "lg:col-span-2",
															children: [/* @__PURE__ */ jsxDEV("label", {
																className: labelCls,
																children: "Nama Kategori Pekerjaan *"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 3092,
																columnNumber: 29
															}, this), /* @__PURE__ */ jsxDEV("input", {
																type: "text",
																value: categoryInput.name,
																onChange: (e) => setCategoryInput({
																	...categoryInput,
																	name: e.target.value
																}),
																placeholder: "Contoh: IT & Software Development",
																className: inputCls
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 3093,
																columnNumber: 29
															}, this)]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3091,
															columnNumber: 27
														}, this),
														/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "Slug URL SEO (Opsional)"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3104,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("input", {
															type: "text",
															value: categoryInput.slug,
															onChange: (e) => setCategoryInput({
																...categoryInput,
																slug: e.target.value
															}),
															placeholder: "Otomatis dari nama",
															className: `${inputCls} font-mono`
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3105,
															columnNumber: 29
														}, this)] }, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3103,
															columnNumber: 27
														}, this),
														/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "Urutan"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3116,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("input", {
															type: "number",
															min: 0,
															value: categoryInput.order,
															onChange: (e) => setCategoryInput({
																...categoryInput,
																order: Number(e.target.value)
															}),
															className: `${inputCls} tabular-nums`
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3117,
															columnNumber: 29
														}, this)] }, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3115,
															columnNumber: 27
														}, this)
													]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 3090,
													columnNumber: 25
												}, this),
												/* @__PURE__ */ jsxDEV("div", {
													className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end",
													children: [
														/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
															className: labelCls,
															children: "Ikon Kategori"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3134,
															columnNumber: 29
														}, this), /* @__PURE__ */ jsxDEV("div", {
															className: "flex items-center gap-2",
															children: [/* @__PURE__ */ jsxDEV("span", {
																className: "w-9 h-9 rounded-lg border border-[#E5EAF1] dark:border-slate-700 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
																children: /* @__PURE__ */ jsxDEV(CategoryIcon, {
																	iconName: categoryInput.iconName,
																	className: "w-4 h-4"
																}, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 3137,
																	columnNumber: 33
																}, this)
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 3136,
																columnNumber: 31
															}, this), /* @__PURE__ */ jsxDEV("select", {
																value: categoryInput.iconName,
																onChange: (e) => setCategoryInput({
																	...categoryInput,
																	iconName: e.target.value
																}),
																className: inputCls,
																children: CATEGORY_ICON_OPTIONS.map((opt) => /* @__PURE__ */ jsxDEV("option", {
																	value: opt.value,
																	children: opt.label
																}, opt.value, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 3150,
																	columnNumber: 35
																}, this))
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 3139,
																columnNumber: 31
															}, this)]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3135,
															columnNumber: 29
														}, this)] }, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3133,
															columnNumber: 27
														}, this),
														/* @__PURE__ */ jsxDEV("div", {
															className: "lg:col-span-2",
															children: [/* @__PURE__ */ jsxDEV("label", {
																className: labelCls,
																children: "Subkategori (pisahkan dengan koma)"
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 3159,
																columnNumber: 29
															}, this), /* @__PURE__ */ jsxDEV("input", {
																type: "text",
																value: categoryInput.subcategoriesText,
																onChange: (e) => setCategoryInput({
																	...categoryInput,
																	subcategoriesText: e.target.value
																}),
																placeholder: "Contoh: Frontend Developer, Backend Developer, UI/UX Designer",
																className: inputCls
															}, void 0, false, {
																fileName: _jsxFileName$2,
																lineNumber: 3162,
																columnNumber: 29
															}, this)]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3158,
															columnNumber: 27
														}, this),
														/* @__PURE__ */ jsxDEV("div", {
															className: "flex items-center justify-between gap-3",
															children: [/* @__PURE__ */ jsxDEV("label", {
																className: "inline-flex items-center gap-2 text-xs font-semibold text-[#182338] dark:text-slate-200 cursor-pointer",
																children: [/* @__PURE__ */ jsxDEV("input", {
																	type: "checkbox",
																	checked: categoryInput.isActive,
																	onChange: (e) => setCategoryInput({
																		...categoryInput,
																		isActive: e.target.checked
																	}),
																	className: "w-4 h-4 accent-[#082B65]"
																}, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 3178,
																	columnNumber: 31
																}, this), /* @__PURE__ */ jsxDEV("span", { children: "Aktif" }, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 3189,
																	columnNumber: 31
																}, this)]
															}, void 0, true, {
																fileName: _jsxFileName$2,
																lineNumber: 3177,
																columnNumber: 29
															}, this), /* @__PURE__ */ jsxDEV("div", {
																className: "flex items-center gap-2",
																children: [categoryInput.id && /* @__PURE__ */ jsxDEV("button", {
																	type: "button",
																	onClick: resetCategoryInput,
																	className: "px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#687386] dark:text-slate-300",
																	children: "Batal"
																}, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 3194,
																	columnNumber: 33
																}, this), /* @__PURE__ */ jsxDEV("button", {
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
																}, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 3202,
																	columnNumber: 31
																}, this)]
															}, void 0, true, {
																fileName: _jsxFileName$2,
																lineNumber: 3192,
																columnNumber: 29
															}, this)]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3176,
															columnNumber: 27
														}, this)
													]
												}, void 0, true, {
													fileName: _jsxFileName$2,
													lineNumber: 3132,
													columnNumber: 25
												}, this)
											]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 3054,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV("div", {
											className: "flex items-center justify-between flex-wrap gap-3",
											children: [/* @__PURE__ */ jsxDEV("div", {
												className: "relative w-full sm:w-80",
												children: [/* @__PURE__ */ jsxDEV(Search, { className: "w-4 h-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" }, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 3244,
													columnNumber: 27
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													value: categorySearch,
													onChange: (e) => setCategorySearch(e.target.value),
													placeholder: "Cari kategori atau subkategori...",
													className: `${inputCls} pl-9`
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 3245,
													columnNumber: 27
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 3243,
												columnNumber: 25
											}, this), /* @__PURE__ */ jsxDEV("p", {
												className: "text-xs text-[#687386] dark:text-slate-400 tabular-nums",
												children: [
													"Menampilkan ",
													filteredAdminCategories.length,
													" dari",
													" ",
													mergedCategoriesCatalog.length,
													" kategori"
												]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 3253,
												columnNumber: 25
											}, this)]
										}, void 0, true, {
											fileName: _jsxFileName$2,
											lineNumber: 3242,
											columnNumber: 23
										}, this),
										/* @__PURE__ */ jsxDEV(DataTable, {
											keyExtractor: (row) => row.id,
											emptyText: "Tidak ada kategori yang cocok.",
											rows: filteredAdminCategories,
											columns: [
												{
													key: "name",
													header: "Kategori & Slug",
													render: (cat) => /* @__PURE__ */ jsxDEV("div", {
														className: "flex items-start gap-2.5",
														children: [/* @__PURE__ */ jsxDEV(CategoryIcon, {
															iconName: cat.iconName,
															className: "w-4 h-4 text-[#082B65] dark:text-blue-400 mt-1 shrink-0"
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3269,
															columnNumber: 33
														}, this), /* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("p", {
															className: "font-semibold text-[#182338] dark:text-white",
															children: cat.name
														}, void 0, false, {
															fileName: _jsxFileName$2,
															lineNumber: 3274,
															columnNumber: 35
														}, this), /* @__PURE__ */ jsxDEV("p", {
															className: "text-xs font-mono text-[#687386] dark:text-slate-400",
															children: [
																"/kategori/",
																cat.slug,
																" · #",
																cat.order
															]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3277,
															columnNumber: 35
														}, this)] }, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3273,
															columnNumber: 33
														}, this)]
													}, void 0, true, {
														fileName: _jsxFileName$2,
														lineNumber: 3268,
														columnNumber: 31
													}, this)
												},
												{
													key: "subcategories",
													header: "Subkategori",
													render: (cat) => /* @__PURE__ */ jsxDEV("p", {
														className: "text-xs text-[#687386] dark:text-slate-300 max-w-xs line-clamp-2",
														children: (cat.subcategories || []).length > 0 ? (cat.subcategories || []).join(", ") : "Belum ada subkategori"
													}, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 3288,
														columnNumber: 31
													}, this)
												},
												{
													key: "jobCount",
													header: "Lowongan Aktif",
													render: (cat) => {
														const count = jobs.filter((j) => j.status === "approved" && normalizeCategoryKey(j.category) === normalizeCategoryKey(cat.name)).length;
														return /* @__PURE__ */ jsxDEV("span", {
															className: "text-xs font-semibold tabular-nums text-[#082B65] dark:text-blue-300",
															children: [count, " lowongan"]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3306,
															columnNumber: 33
														}, this);
													}
												},
												{
													key: "status",
													header: "Status",
													render: (cat) => /* @__PURE__ */ jsxDEV(StatusBadge, { status: cat.isActive ? "active" : "closed" }, void 0, false, {
														fileName: _jsxFileName$2,
														lineNumber: 3316,
														columnNumber: 31
													}, this)
												},
												{
													key: "actions",
													header: "Kelola",
													align: "right",
													render: (cat) => {
														const isPersistedInDb = categories.some((c) => c.id === cat.id);
														return /* @__PURE__ */ jsxDEV("div", {
															className: "inline-flex items-center gap-2",
															children: [/* @__PURE__ */ jsxDEV("button", {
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
																children: [/* @__PURE__ */ jsxDEV(Edit3, { className: "w-3.5 h-3.5" }, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 3342,
																	columnNumber: 37
																}, this), "Edit"]
															}, void 0, true, {
																fileName: _jsxFileName$2,
																lineNumber: 3327,
																columnNumber: 35
															}, this), isPersistedInDb && /* @__PURE__ */ jsxDEV("button", {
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
																children: [/* @__PURE__ */ jsxDEV(Trash2, { className: "w-3.5 h-3.5" }, void 0, false, {
																	fileName: _jsxFileName$2,
																	lineNumber: 3362,
																	columnNumber: 39
																}, this), "Hapus"]
															}, void 0, true, {
																fileName: _jsxFileName$2,
																lineNumber: 3346,
																columnNumber: 37
															}, this)]
														}, void 0, true, {
															fileName: _jsxFileName$2,
															lineNumber: 3326,
															columnNumber: 33
														}, this);
													}
												}
											]
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 3259,
											columnNumber: 23
										}, this)
									]
								}, void 0, true, {
									fileName: _jsxFileName$2,
									lineNumber: 3053,
									columnNumber: 21
								}, this);
							})(),
							activeTab === "notifications" && /* @__PURE__ */ jsxDEV("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl",
								children: [
									/* @__PURE__ */ jsxDEV("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white",
										children: "Kirim Notifikasi ke Pengguna"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3378,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
										className: labelCls,
										children: "Pilih Akun Penerima *"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3382,
										columnNumber: 23
									}, this), /* @__PURE__ */ jsxDEV("select", {
										value: notifForm.recipientUid,
										onChange: (e) => setNotifForm({
											...notifForm,
											recipientUid: e.target.value
										}),
										className: inputCls,
										children: [/* @__PURE__ */ jsxDEV("option", {
											value: "",
											children: "-- Pilih Pengguna --"
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 3390,
											columnNumber: 25
										}, this), users.map((u) => /* @__PURE__ */ jsxDEV("option", {
											value: u.uid,
											children: [
												u.displayName,
												" (",
												u.email,
												") — ",
												u.role
											]
										}, u.uid, true, {
											fileName: _jsxFileName$2,
											lineNumber: 3392,
											columnNumber: 27
										}, this))]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 3383,
										columnNumber: 23
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 3381,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
										className: labelCls,
										children: "Judul Notifikasi *"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3399,
										columnNumber: 23
									}, this), /* @__PURE__ */ jsxDEV("input", {
										type: "text",
										value: notifForm.title,
										onChange: (e) => setNotifForm({
											...notifForm,
											title: e.target.value
										}),
										className: inputCls
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3400,
										columnNumber: 23
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 3398,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
										className: labelCls,
										children: "Isi Pesan *"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3408,
										columnNumber: 23
									}, this), /* @__PURE__ */ jsxDEV("textarea", {
										rows: 3,
										value: notifForm.message,
										onChange: (e) => setNotifForm({
											...notifForm,
											message: e.target.value
										}),
										className: inputCls
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3409,
										columnNumber: 23
									}, this)] }, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 3407,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("button", {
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
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3416,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 3377,
								columnNumber: 19
							}, this),
							activeTab === "logs" && /* @__PURE__ */ jsxDEV(DataTable, {
								keyExtractor: (row) => row.id,
								emptyText: "Belum ada catatan aktivitas administrator.",
								rows: logs,
								columns: [
									{
										key: "action",
										header: "Aksi",
										render: (l) => /* @__PURE__ */ jsxDEV("span", {
											className: "font-mono text-xs font-bold text-[#082B65] dark:text-blue-400",
											children: l.action
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 3456,
											columnNumber: 27
										}, this)
									},
									{
										key: "details",
										header: "Rincian",
										render: (l) => /* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#182338] dark:text-slate-200",
											children: l.details
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 3465,
											columnNumber: 27
										}, this)
									},
									{
										key: "date",
										header: "Waktu",
										align: "right",
										render: (l) => /* @__PURE__ */ jsxDEV("span", {
											className: "text-xs text-[#687386] dark:text-slate-400",
											children: formatIndonesianDate(l.createdAt)
										}, void 0, false, {
											fileName: _jsxFileName$2,
											lineNumber: 3473,
											columnNumber: 27
										}, this)
									}
								]
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 3447,
								columnNumber: 19
							}, this),
							activeTab === "settings" && /* @__PURE__ */ jsxDEV("div", {
								className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-4 max-w-2xl",
								children: [
									/* @__PURE__ */ jsxDEV("h2", {
										className: "text-lg font-bold text-[#082B65] dark:text-white",
										children: "Pengaturan Situs Global"
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3484,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
										children: [
											/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
												className: labelCls,
												children: "Nama Situs"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 3489,
												columnNumber: 25
											}, this), /* @__PURE__ */ jsxDEV("input", {
												type: "text",
												value: settings.siteName,
												onChange: (e) => setSettings({
													...settings,
													siteName: e.target.value
												}),
												className: inputCls
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 3490,
												columnNumber: 25
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 3488,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
												className: labelCls,
												children: "Slogan"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 3498,
												columnNumber: 25
											}, this), /* @__PURE__ */ jsxDEV("input", {
												type: "text",
												value: settings.slogan,
												onChange: (e) => setSettings({
													...settings,
													slogan: e.target.value
												}),
												className: inputCls
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 3499,
												columnNumber: 25
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 3497,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
												className: labelCls,
												children: "Email Resmi"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 3507,
												columnNumber: 25
											}, this), /* @__PURE__ */ jsxDEV("input", {
												type: "email",
												value: settings.contactEmail,
												onChange: (e) => setSettings({
													...settings,
													contactEmail: e.target.value
												}),
												className: inputCls
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 3508,
												columnNumber: 25
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 3506,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
												className: labelCls,
												children: "WhatsApp Resmi"
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 3518,
												columnNumber: 25
											}, this), /* @__PURE__ */ jsxDEV("input", {
												type: "text",
												value: settings.contactWhatsapp,
												onChange: (e) => setSettings({
													...settings,
													contactWhatsapp: e.target.value
												}),
												className: `${inputCls} tabular-nums`
											}, void 0, false, {
												fileName: _jsxFileName$2,
												lineNumber: 3519,
												columnNumber: 25
											}, this)] }, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 3517,
												columnNumber: 23
											}, this),
											/* @__PURE__ */ jsxDEV("div", {
												className: "sm:col-span-2",
												children: [/* @__PURE__ */ jsxDEV("label", {
													className: labelCls,
													children: "Kode Verifikasi Google Search Console (Opsional)"
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 3529,
													columnNumber: 25
												}, this), /* @__PURE__ */ jsxDEV("input", {
													type: "text",
													value: settings.googleSearchConsoleVerification || "",
													onChange: (e) => setSettings({
														...settings,
														googleSearchConsoleVerification: e.target.value
													}),
													className: inputCls
												}, void 0, false, {
													fileName: _jsxFileName$2,
													lineNumber: 3532,
													columnNumber: 25
												}, this)]
											}, void 0, true, {
												fileName: _jsxFileName$2,
												lineNumber: 3528,
												columnNumber: 23
											}, this)
										]
									}, void 0, true, {
										fileName: _jsxFileName$2,
										lineNumber: 3487,
										columnNumber: 21
									}, this),
									/* @__PURE__ */ jsxDEV("button", {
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
									}, void 0, false, {
										fileName: _jsxFileName$2,
										lineNumber: 3545,
										columnNumber: 21
									}, this)
								]
							}, void 0, true, {
								fileName: _jsxFileName$2,
								lineNumber: 3483,
								columnNumber: 19
							}, this)
						] }, void 0, true, {
							fileName: _jsxFileName$2,
							lineNumber: 817,
							columnNumber: 15
						}, this)
					]
				}, void 0, true, {
					fileName: _jsxFileName$2,
					lineNumber: 782,
					columnNumber: 11
				}, this)]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 771,
				columnNumber: 9
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$2,
			lineNumber: 770,
			columnNumber: 7
		}, this),
		reasonModal && /* @__PURE__ */ jsxDEV("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/70",
			role: "dialog",
			"aria-modal": "true",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl max-w-md w-full p-6 space-y-4",
				children: [
					/* @__PURE__ */ jsxDEV("h3", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: "Masukkan Alasan / Catatan"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 3575,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("textarea", {
						rows: 3,
						value: reasonModal.reason,
						onChange: (e) => setReasonModal({
							...reasonModal,
							reason: e.target.value
						}),
						placeholder: "Tuliskan alasan yang jelas untuk penerbit lowongan...",
						className: inputCls
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 3578,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: () => setReasonModal(null),
							className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
							children: "Batal"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 3586,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: handleSubmitReasonModal,
							className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold",
							children: "Simpan Keputusan"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 3593,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 3585,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 3574,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$2,
			lineNumber: 3569,
			columnNumber: 9
		}, this),
		reportModal && /* @__PURE__ */ jsxDEV("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60 dark:bg-black/70",
			role: "dialog",
			"aria-modal": "true",
			children: /* @__PURE__ */ jsxDEV("div", {
				className: "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-xl max-w-md w-full p-6 space-y-4",
				children: [
					/* @__PURE__ */ jsxDEV("h3", {
						className: "text-base font-bold text-[#082B65] dark:text-white",
						children: [
							"Tindak Lanjut Laporan (",
							reportModal.report.companyId,
							")"
						]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 3612,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						className: labelCls,
						children: "Status Laporan"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 3616,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV("select", {
						value: reportModal.status,
						onChange: (e) => setReportModal({
							...reportModal,
							status: e.target.value
						}),
						className: inputCls,
						children: [
							/* @__PURE__ */ jsxDEV("option", {
								value: "baru",
								children: "Baru"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 3627,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ jsxDEV("option", {
								value: "sedang_diperiksa",
								children: "Sedang Diperiksa"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 3628,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ jsxDEV("option", {
								value: "ditindaklanjuti",
								children: "Ditindaklanjuti"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 3629,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ jsxDEV("option", {
								value: "selesai",
								children: "Selesai"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 3630,
								columnNumber: 17
							}, this),
							/* @__PURE__ */ jsxDEV("option", {
								value: "ditolak",
								children: "Ditolak"
							}, void 0, false, {
								fileName: _jsxFileName$2,
								lineNumber: 3631,
								columnNumber: 17
							}, this)
						]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 3617,
						columnNumber: 15
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 3615,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("div", { children: [/* @__PURE__ */ jsxDEV("label", {
						className: labelCls,
						children: "Catatan Admin"
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 3635,
						columnNumber: 15
					}, this), /* @__PURE__ */ jsxDEV("textarea", {
						rows: 3,
						value: reportModal.adminNote,
						onChange: (e) => setReportModal({
							...reportModal,
							adminNote: e.target.value
						}),
						className: inputCls
					}, void 0, false, {
						fileName: _jsxFileName$2,
						lineNumber: 3636,
						columnNumber: 15
					}, this)] }, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 3634,
						columnNumber: 13
					}, this),
					/* @__PURE__ */ jsxDEV("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ jsxDEV("button", {
							type: "button",
							onClick: () => setReportModal(null),
							className: "px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
							children: "Batal"
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 3646,
							columnNumber: 15
						}, this), /* @__PURE__ */ jsxDEV("button", {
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
						}, void 0, false, {
							fileName: _jsxFileName$2,
							lineNumber: 3653,
							columnNumber: 15
						}, this)]
					}, void 0, true, {
						fileName: _jsxFileName$2,
						lineNumber: 3645,
						columnNumber: 13
					}, this)
				]
			}, void 0, true, {
				fileName: _jsxFileName$2,
				lineNumber: 3611,
				columnNumber: 11
			}, this)
		}, void 0, false, {
			fileName: _jsxFileName$2,
			lineNumber: 3606,
			columnNumber: 9
		}, this),
		/* @__PURE__ */ jsxDEV(ConfirmationDialog, {
			open: Boolean(confirmDelete),
			title: confirmDelete?.title || "",
			description: confirmDelete?.description || "",
			confirmLabel: "Ya, Hapus",
			destructive: true,
			onCancel: () => setConfirmDelete(null),
			onConfirm: () => {
				confirmDelete?.onConfirm();
			}
		}, void 0, false, {
			fileName: _jsxFileName$2,
			lineNumber: 3676,
			columnNumber: 7
		}, this)
	] }, void 0, true, {
		fileName: _jsxFileName$2,
		lineNumber: 762,
		columnNumber: 5
	}, this);
}
// src/App.tsx
var _jsxFileName$1 = "/app/applet/src/App.tsx";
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
function AppShell() {
	return /* @__PURE__ */ jsxDEV(ErrorBoundary, { children: /* @__PURE__ */ jsxDEV(ThemeProvider, { children: /* @__PURE__ */ jsxDEV(AuthProvider, { children: /* @__PURE__ */ jsxDEV(AdProvider, { children: [/* @__PURE__ */ jsxDEV(ScrollToTop, {}, void 0, false, {
		fileName: _jsxFileName$1,
		lineNumber: 56,
		columnNumber: 13
	}, this), /* @__PURE__ */ jsxDEV("div", {
		className: "min-h-screen flex flex-col bg-white dark:bg-[#0B1220] text-[#182338] dark:text-[#F1F5F9] transition-colors",
		children: [
			/* @__PURE__ */ jsxDEV(Header, {}, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 58,
				columnNumber: 15
			}, this),
			/* @__PURE__ */ jsxDEV("div", {
				className: "flex-1",
				children: /* @__PURE__ */ jsxDEV(Routes, { children: [
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/",
						element: /* @__PURE__ */ jsxDEV(HomePage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 61,
							columnNumber: 44
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 61,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/beranda",
						element: /* @__PURE__ */ jsxDEV(HomePage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 62,
							columnNumber: 51
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 62,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/lowongan",
						element: /* @__PURE__ */ jsxDEV(JobsPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 63,
							columnNumber: 52
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 63,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/lowongan/:slug",
						element: /* @__PURE__ */ jsxDEV(JobDetailPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 64,
							columnNumber: 58
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 64,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/kategori",
						element: /* @__PURE__ */ jsxDEV(CategoriesPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 65,
							columnNumber: 52
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 65,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/kategori/:slug",
						element: /* @__PURE__ */ jsxDEV(CategoryDetailPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 66,
							columnNumber: 58
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 66,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/perusahaan",
						element: /* @__PURE__ */ jsxDEV(CompaniesPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 67,
							columnNumber: 54
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 67,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/perusahaan/:slug",
						element: /* @__PURE__ */ jsxDEV(CompanyDetailPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 68,
							columnNumber: 60
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 68,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/carikabar",
						element: /* @__PURE__ */ jsxDEV(CariKabarPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 69,
							columnNumber: 53
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 69,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/carikabar/:slug",
						element: /* @__PURE__ */ jsxDEV(CariKabarDetailPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 70,
							columnNumber: 59
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 70,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/artikel",
						element: /* @__PURE__ */ jsxDEV(ArticlesPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 71,
							columnNumber: 51
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 71,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/artikel/:slug",
						element: /* @__PURE__ */ jsxDEV(ArticleDetailPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 72,
							columnNumber: 57
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 72,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/pengumuman",
						element: /* @__PURE__ */ jsxDEV(AnnouncementsPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 73,
							columnNumber: 54
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 73,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/pengumuman/:slug",
						element: /* @__PURE__ */ jsxDEV(AnnouncementDetailPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 74,
							columnNumber: 60
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 74,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/laporan",
						element: /* @__PURE__ */ jsxDEV(ReportPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 75,
							columnNumber: 51
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 75,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/tentang-kami",
						element: /* @__PURE__ */ jsxDEV(AboutPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 76,
							columnNumber: 56
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 76,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/founder",
						element: /* @__PURE__ */ jsxDEV(FounderPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 77,
							columnNumber: 51
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 77,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/kontak",
						element: /* @__PURE__ */ jsxDEV(ContactPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 78,
							columnNumber: 50
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 78,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/privacy-policy",
						element: /* @__PURE__ */ jsxDEV(PrivacyPolicyPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 79,
							columnNumber: 58
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 79,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/terms-and-conditions",
						element: /* @__PURE__ */ jsxDEV(TermsPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 80,
							columnNumber: 64
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 80,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/disclaimer",
						element: /* @__PURE__ */ jsxDEV(DisclaimerPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 81,
							columnNumber: 54
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 81,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/kebijakan-pelaporan",
						element: /* @__PURE__ */ jsxDEV(ReportingPolicyPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 82,
							columnNumber: 63
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 82,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/login",
						element: /* @__PURE__ */ jsxDEV(LoginPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 83,
							columnNumber: 49
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 83,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/daftar",
						element: /* @__PURE__ */ jsxDEV(RegisterPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 84,
							columnNumber: 50
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 84,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/onboarding/pencari-kerja",
						element: /* @__PURE__ */ jsxDEV(JobSeekerOnboardingPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 85,
							columnNumber: 68
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 85,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/onboarding/penerbit",
						element: /* @__PURE__ */ jsxDEV(EmployerOnboardingPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 86,
							columnNumber: 63
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 86,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/dashboard/pencari-kerja",
						element: /* @__PURE__ */ jsxDEV(JobSeekerDashboard, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 87,
							columnNumber: 67
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 87,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/dashboard/penerbit",
						element: /* @__PURE__ */ jsxDEV(EmployerDashboard, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 88,
							columnNumber: 62
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 88,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/admin",
						element: /* @__PURE__ */ jsxDEV(AdminPortalPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 89,
							columnNumber: 49
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 89,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "/404",
						element: /* @__PURE__ */ jsxDEV(NotFoundPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 90,
							columnNumber: 47
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 90,
						columnNumber: 19
					}, this),
					/* @__PURE__ */ jsxDEV(Route, {
						path: "*",
						element: /* @__PURE__ */ jsxDEV(NotFoundPage, {}, void 0, false, {
							fileName: _jsxFileName$1,
							lineNumber: 91,
							columnNumber: 44
						}, this)
					}, void 0, false, {
						fileName: _jsxFileName$1,
						lineNumber: 91,
						columnNumber: 19
					}, this)
				] }, void 0, true, {
					fileName: _jsxFileName$1,
					lineNumber: 60,
					columnNumber: 17
				}, this)
			}, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 59,
				columnNumber: 15
			}, this),
			/* @__PURE__ */ jsxDEV(Footer, {}, void 0, false, {
				fileName: _jsxFileName$1,
				lineNumber: 94,
				columnNumber: 15
			}, this)
		]
	}, void 0, true, {
		fileName: _jsxFileName$1,
		lineNumber: 57,
		columnNumber: 13
	}, this)] }, void 0, true, {
		fileName: _jsxFileName$1,
		lineNumber: 55,
		columnNumber: 11
	}, this) }, void 0, false, {
		fileName: _jsxFileName$1,
		lineNumber: 54,
		columnNumber: 9
	}, this) }, void 0, false, {
		fileName: _jsxFileName$1,
		lineNumber: 53,
		columnNumber: 7
	}, this) }, void 0, false, {
		fileName: _jsxFileName$1,
		lineNumber: 52,
		columnNumber: 5
	}, this);
}
// src/entry-server.tsx
var _jsxFileName = "/app/applet/src/entry-server.tsx";
function render(url) {
	return renderToString(/* @__PURE__ */ jsxDEV(StaticRouter, {
		location: url,
		children: /* @__PURE__ */ jsxDEV(AppShell, {}, void 0, false, {
			fileName: _jsxFileName,
			lineNumber: 8,
			columnNumber: 7
		}, this)
	}, void 0, false, {
		fileName: _jsxFileName,
		lineNumber: 7,
		columnNumber: 5
	}, this));
}
export { render };
