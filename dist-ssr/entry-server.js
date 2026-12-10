import { renderToString } from "react-dom/server";
import { Link, Route, Routes, StaticRouter, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { getApp, getApps, initializeApp } from "firebase/app";
import { Timestamp, collection, deleteDoc, doc, getDoc, getDocFromServer, getDocs, getFirestore, limit, orderBy, query, runTransaction, serverTimestamp, setDoc, startAfter, updateDoc, where } from "firebase/firestore";
import { ReCaptchaV3Provider, initializeAppCheck } from "firebase/app-check";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Activity, AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, Ban, BarChart3, Bell, Bold, Bookmark, Bot, Briefcase, Building2, Calculator, Calendar, CalendarCheck, Car, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, ClipboardList, Clock, Code2, Copy, Edit3, ExternalLink, Eye, Factory, FileEdit, FilePlus2, FileText, Filter, Fingerprint, Fish, Flag, FlaskConical, FolderTree, Globe, GraduationCap, HardHat, Heading2, Heading3, Headphones, History, Home, Hotel, Italic, KeyRound, Landmark, Laptop, LayoutDashboard, Link as Link$1, List, ListOrdered, Loader2, Lock, LogOut, Mail, MapPin, Megaphone, Menu, MessageCircle, MessageSquarePlus, Moon, Newspaper, Package, PenTool, Plus, Quote, Radio, RefreshCw, RotateCcw, Save, Scale, Scissors, Search, Send, Settings, Share2, Shield, ShieldAlert, ShieldCheck, ShoppingBag, SlidersHorizontal, Sparkles, Sprout, Square, Stethoscope, Sun, Tag, TerminalSquare, Trash2, TrendingUp, Truck, Tv, Upload, User, UserCheck, UserCog, Users, Utensils, Video, Wrench, X, XCircle, Zap, ZoomIn, ZoomOut } from "lucide-react";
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
// src/components/common/AdManager.tsx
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
	return /* @__PURE__ */ jsxs(AdContext.Provider, {
		value: {
			ads,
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
function Footer() {
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	return /* @__PURE__ */ jsx("footer", {
		className: "bg-[#F3F6FA] dark:bg-slate-950 border-t border-[#E5EAF1] dark:border-slate-800 text-[#182338] dark:text-slate-200 transition-colors",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16",
			children: [/* @__PURE__ */ jsxs("div", {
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
							children: "Kebijakan & Bantuan"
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
						/* @__PURE__ */ jsxs("a", {
							href: buildContactAdminWhatsappUrl(),
							target: "_blank",
							rel: "noopener noreferrer",
							className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap",
							children: [/* @__PURE__ */ jsx(MessageCircle, { className: "w-4 h-4" }), "Hubungi WhatsApp Admin"]
						})
					] })
				]
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-12 pt-6 border-t border-[#E5EAF1] dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#687386] dark:text-slate-400",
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("header", {
		className: "sticky top-0 z-40 bg-white dark:bg-slate-950 border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-4 sm:gap-8",
			children: [
				/* @__PURE__ */ jsx(Link, {
					to: "/beranda",
					className: "flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#082B65] rounded",
					"aria-label": "Beranda CariKerjaan.web.id",
					children: /* @__PURE__ */ jsx("img", {
						src: SITE_CONFIG.logoHorizontal,
						alt: "CariKerjaan.web.id",
						className: "h-11 sm:h-14 w-auto object-contain",
						referrerPolicy: "no-referrer"
					})
				}),
				/* @__PURE__ */ jsx("nav", {
					"aria-label": "Navigasi utama",
					className: "hidden md:flex items-center gap-6 text-sm font-medium text-[#182338] dark:text-slate-200",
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
					className: "flex items-center gap-2.5 shrink-0",
					children: [
						/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: toggleTheme,
							className: "inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-amber-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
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
							className: "md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 transition-colors",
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
// src/components/jobs/JobCard.tsx
function JobCard({ job }) {
	const logoSrc = optimizeCloudinaryUrl(job.companyLogoUrl, {
		width: 120,
		height: 120,
		crop: "fit"
	});
	return /* @__PURE__ */ jsxs("article", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-5 hover:border-[#082B65]/40 dark:hover:border-blue-500/40 transition-colors flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsxs("div", { children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-3.5",
				children: [logoSrc ? /* @__PURE__ */ jsx("img", {
					src: logoSrc,
					alt: `Logo ${job.companyName}`,
					className: "w-12 h-12 rounded-lg object-contain border border-[#E5EAF1] dark:border-slate-700 bg-white p-1 shrink-0",
					referrerPolicy: "no-referrer"
				}) : /* @__PURE__ */ jsx("div", {
					className: "w-12 h-12 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-[#082B65] dark:text-blue-400 shrink-0",
					children: /* @__PURE__ */ jsx(Building2, { className: "w-5 h-5" })
				}), /* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ jsx(Link, {
						to: `/lowongan/${job.slug}`,
						className: "block text-base font-bold text-[#182338] dark:text-white hover:text-[#082B65] dark:hover:text-blue-300 transition-colors line-clamp-2 leading-snug",
						children: job.title
					}), /* @__PURE__ */ jsxs("div", {
						className: "mt-1 flex items-center gap-1.5 text-sm text-[#687386] dark:text-slate-400",
						children: [/* @__PURE__ */ jsx("span", {
							className: "truncate font-medium text-[#182338] dark:text-slate-200",
							children: job.companyName
						}), job.companyVerified && /* @__PURE__ */ jsx(ShieldCheck, {
							className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0",
							"aria-label": "Perusahaan terverifikasi"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 space-y-1.5 text-xs text-[#687386] dark:text-slate-400",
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
					className: "text-[#182338] dark:text-slate-200 font-medium tabular-nums",
					children: formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#687386] dark:text-slate-400",
				children: [
					/* @__PURE__ */ jsx("span", { children: job.jobType }),
					/* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						children: "·"
					}),
					/* @__PURE__ */ jsx("span", { children: job.workSystem }),
					/* @__PURE__ */ jsx("span", {
						"aria-hidden": "true",
						children: "·"
					}),
					/* @__PURE__ */ jsxs("span", { children: ["Min. ", job.minEducation] })
				]
			})
		] }), /* @__PURE__ */ jsxs("div", {
			className: "pt-3 border-t border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "text-[#687386] dark:text-slate-400 tabular-nums",
				children: ["Batas: ", formatIndonesianDate(job.deadline)]
			}), /* @__PURE__ */ jsx(Link, {
				to: `/lowongan/${job.slug}`,
				className: "font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] transition-colors whitespace-nowrap",
				children: "Lihat Detail"
			})]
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "CariKerjaan.web.id — Info Loker Terbaru & Lowongan Kerja Indonesia",
			description: "Cari loker terbaru 2026–2027 di seluruh Indonesia: kerjaan online WFH, loker lulusan SMA/SMK, fresh graduate, dan profesional. Lamar langsung tanpa perantara.",
			canonicalPath: "/beranda",
			structuredData: organizationLd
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
			children: /* @__PURE__ */ jsx("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 md:pt-12 md:pb-0 lg:pt-14",
				children: /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 md:grid-cols-12 gap-5 md:gap-8 items-center",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "md:col-span-7 lg:col-span-8 md:col-start-1 md:row-start-1 md:self-end",
							children: [
								/* @__PURE__ */ jsxs("p", {
									className: "text-xs font-semibold text-[#FF8A00] mb-2.5 sm:mb-3",
									children: ["Portal Karir Indonesia · ", SITE_CONFIG.location]
								}),
								/* @__PURE__ */ jsx("h1", {
									className: "font-serif text-[2rem] sm:text-4xl lg:text-[3.25rem] font-bold text-[#082B65] dark:text-white tracking-normal leading-[1.15] max-w-2xl",
									children: "Temukan Peluang Kerja, Bangun Masa Depan."
								}),
								/* @__PURE__ */ jsx("p", {
									className: "mt-3 sm:mt-4 text-base sm:text-lg text-[#687386] dark:text-slate-300 leading-relaxed max-w-2xl",
									children: "Jelajahi berbagai peluang pekerjaan dari perusahaan dan penerbit lowongan di seluruh Indonesia melalui CariKerjaan.web.id secara transparan dan langsung terhubung ke tim rekrutmen."
								})
							]
						}),
						/* @__PURE__ */ jsx("div", {
							className: "hidden md:flex md:col-span-5 lg:col-span-4 md:col-start-8 lg:col-start-9 md:row-start-1 md:row-span-2 justify-end self-end",
							children: /* @__PURE__ */ jsxs("div", {
								className: "relative w-full max-w-[330px] lg:max-w-[360px] overflow-hidden",
								children: [/* @__PURE__ */ jsx("img", {
									src: "/assets/aistudio/file_000000007af48207907fdba170b3c31b_e51bede6.png",
									alt: "Pendiri CariKerjaan.web.id mempresentasikan peluang karir",
									className: "w-full h-auto block select-none",
									loading: "eager"
								}), /* @__PURE__ */ jsx("div", {
									"aria-hidden": "true",
									className: "pointer-events-none absolute inset-x-0 bottom-0 h-[23%] bg-gradient-to-t from-white via-white/80 dark:from-[#0B1220] dark:via-[#0B1220]/80 to-transparent"
								})]
							})
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "md:col-span-7 lg:col-span-8 md:col-start-1 md:row-start-2 md:self-start md:pb-12 lg:pb-14",
							children: [/* @__PURE__ */ jsx(SearchBar, { onSearch: ({ query, province }) => {
								const params = new URLSearchParams();
								if (query) params.set("q", query);
								if (province) params.set("provinsi", province);
								navigate(`/lowongan${params.toString() ? `?${params.toString()}` : ""}`);
							} }), /* @__PURE__ */ jsxs("div", {
								className: "mt-5 flex items-center flex-wrap gap-x-6 gap-y-2 text-xs text-[#687386] dark:text-slate-400",
								children: [
									/* @__PURE__ */ jsx("span", { children: "Akses publik tanpa login" }),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ jsx("span", { children: "Moderasi lowongan manual" }),
									/* @__PURE__ */ jsx("span", {
										"aria-hidden": "true",
										children: "·"
									}),
									/* @__PURE__ */ jsx("span", { children: "ID Perusahaan CKWI terdata" })
								]
							})]
						})
					]
				})
			})
		}),
		/* @__PURE__ */ jsx(InlineAdSlot, {
			placement: "inline_top",
			pageKey: "home"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-white dark:bg-[#0B1220] border-b border-[#E5EAF1] dark:border-slate-800 transition-colors",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-end justify-between gap-4 mb-8",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						className: "text-2xl font-bold text-[#082B65] dark:text-white",
						children: "Lowongan Terbaru"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-400 mt-1",
						children: "Daftar lowongan aktif yang telah melalui proses moderasi."
					})] }), /* @__PURE__ */ jsxs(Link, {
						to: "/lowongan",
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
						children: [/* @__PURE__ */ jsx("span", { children: "Jelajahi Semua" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
					})]
				}), loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
					rows: 3,
					variant: "cards",
					label: "Memuat lowongan kerja terbaru..."
				}) : jobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
					title: "Belum Ada Lowongan Tersedia",
					description: "Saat ini belum ada lowongan aktif yang diterbitkan. Perusahaan dapat mendaftar dan mempublikasikan lowongan baru melalui portal penerbit.",
					actionLabel: "Pasang Lowongan Perusahaan",
					actionTo: "/daftar"
				}) : /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
					children: jobs.map((job) => /* @__PURE__ */ jsx(JobCard, { job }, job.id))
				})]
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
								className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
								children: [/* @__PURE__ */ jsx("span", { children: "Semua Kategori" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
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
						}), /* @__PURE__ */ jsx(Link, {
							to: "/kategori",
							className: "text-xs font-medium text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-white transition-colors",
							children: "Buka direktori kategori & subkategori →"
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
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
						children: [/* @__PURE__ */ jsx("span", { children: "Semua Berita" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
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
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00] whitespace-nowrap",
						children: [/* @__PURE__ */ jsx("span", { children: "Daftar Perusahaan" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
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
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "01."
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Cari Lowongan Sesuai Keahlian & Lokasi"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Gunakan filter provinsi, kabupaten/kota, pendidikan, jenis pekerjaan, dan sistem kerja tanpa harus login terlebih dahulu."
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "02."
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Daftar & Lengkapi Profil Kerja"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Daftar dengan Google, lengkapi data diri dan foto formal, serta simpan CV secara privat tanpa biaya apa pun."
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "03."
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338] dark:text-white",
									children: "Lamar Langsung ke WhatsApp Perusahaan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] dark:text-slate-400 mt-1 leading-relaxed",
									children: "Tekan Lamar Sekarang pada detail lowongan untuk membuka pesan lamaran terstruktur langsung menuju kontak WhatsApp perusahaan."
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
						}), /* @__PURE__ */ jsx(Link, {
							to: "/artikel",
							className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
							children: "Semua Artikel"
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
							}), /* @__PURE__ */ jsx(Link, {
								to: "/pengumuman",
								className: "text-sm font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
								children: "Semua Pengumuman"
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
var labelCls$6 = "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
					className: labelCls$6,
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
					className: labelCls$6,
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
					className: labelCls$6,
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
					className: labelCls$6,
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
					className: labelCls$6,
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
					className: labelCls$6,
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
					className: labelCls$6,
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
					className: labelCls$6,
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
					className: labelCls$6,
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
// src/pages/JobsPage.tsx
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Cari Lowongan Kerja Terbaru di Indonesia",
			description: "Temukan ribuan lowongan pekerjaan terbaru di seluruh Indonesia berdasarkan lokasi, pendidikan, gaji, sistem kerja, dan kategori.",
			canonicalPath: "/lowongan"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] dark:bg-slate-900 border-b border-[#E5EAF1] dark:border-slate-800 py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Lowongan Kerja" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65] dark:text-white",
						children: "Cari Lowongan Pekerjaan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] dark:text-slate-300 mt-1 mb-6",
						children: "Gunakan kata kunci dan filter di bawah untuk menyaring peluang kerja yang paling sesuai."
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
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: /* @__PURE__ */ jsxs("div", {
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
						}), /* @__PURE__ */ jsx(Link, {
							to: "/kategori",
							className: "text-xs font-semibold text-[#082B65] dark:text-blue-400 hover:text-[#FF8A00]",
							children: "Jelajahi Semua 40 Kategori →"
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
						className: "grid grid-cols-1 md:grid-cols-2 gap-5",
						children: jobs.map((job) => /* @__PURE__ */ jsx(JobCard, { job }, job.id))
					}), /* @__PURE__ */ jsx(Pagination, {
						currentPage,
						hasPrev: currentPage > 1,
						hasNext: hasMore,
						onPrev: handlePrev,
						onNext: handleNext,
						loading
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
// src/pages/JobDetailPage.tsx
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
	if (loading) return /* @__PURE__ */ jsx("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { variant: "detail" })
	});
	if (!job) return /* @__PURE__ */ jsxs("div", {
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: `${job.title} di ${job.companyName}`,
			description: `Lowongan ${job.position} di ${job.companyName}, ${job.city}, ${job.province}. Pendidikan minimal ${job.minEducation}. Batas lamaran ${formatIndonesianDate(job.deadline)}.`,
			canonicalPath: `/lowongan/${job.slug}`,
			image: job.companyLogoUrl || void 0,
			structuredData: jobPostingSchema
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
							className: "grid grid-cols-1 md:grid-cols-2 gap-4",
							children: related.map((relJob) => /* @__PURE__ */ jsx(JobCard, { job: relJob }, relJob.id))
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
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] dark:text-slate-300 leading-relaxed",
								children: "Lamaran dikirim langsung ke WhatsApp resmi perusahaan dengan format biodata otomatis dari profil CariKerjaan.web.id Anda."
							}),
							/* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: handleApplyWhatsapp,
								className: "w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
								children: [/* @__PURE__ */ jsx(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Lamar Sekarang via WhatsApp" })]
							}),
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
	if (!catLoading && !category) return /* @__PURE__ */ jsx("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16",
		children: /* @__PURE__ */ jsx(EmptyState, {
			title: "Kategori Pekerjaan Tidak Ditemukan",
			description: "Kategori yang Anda tuju tidak tersedia atau sudah dinonaktifkan.",
			actionLabel: "Lihat Semua Kategori",
			actionTo: "/kategori"
		})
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
						className: "grid grid-cols-1 md:grid-cols-2 gap-5",
						children: jobs.map((job) => /* @__PURE__ */ jsx(JobCard, { job }, job.id))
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Daftar Perusahaan & Penerbit Lowongan",
			description: "Telusuri profil perusahaan dan penerbit lowongan kerja resmi di seluruh Indonesia beserta ID CKWI dan status verifikasinya.",
			canonicalPath: "/perusahaan"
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
	if (loading) return /* @__PURE__ */ jsx("div", {
		className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { variant: "detail" })
	});
	if (!company) return /* @__PURE__ */ jsxs("div", {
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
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
						className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
						children: jobs.map((job) => /* @__PURE__ */ jsx(JobCard, { job }, job.id))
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
	const [articles, setArticles] = useState([]);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		getPublishedArticles(30).then(setArticles).catch(() => setArticles([])).finally(() => setLoading(false));
	}, []);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Artikel & Panduan Karir",
			description: "Kumpulan artikel karir, panduan melamar kerja, persiapan wawancara, dan tips profesional dari CariKerjaan.web.id.",
			canonicalPath: "/artikel"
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
	const [article, setArticle] = useState(null);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		if (!slug) {
			setLoading(false);
			return;
		}
		getArticleBySlug(slug).then(setArticle).catch(() => setArticle(null)).finally(() => setLoading(false));
	}, [slug]);
	if (loading) return /* @__PURE__ */ jsx("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat artikel..."
		})
	});
	if (!article) return /* @__PURE__ */ jsxs("div", {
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: article.metaTitle || article.title,
		description: article.metaDescription || article.summary,
		keywords: article.keywords,
		canonicalPath: `/artikel/${article.slug}`,
		ogType: "article",
		ogImage: article.thumbnailUrl || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`,
		structuredData: articleSchema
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
			/* @__PURE__ */ jsx("div", {
				className: "mt-6 prose-editorial",
				dangerouslySetInnerHTML: { __html: sanitizeRichHtml(article.content) }
			})
		]
	})] });
}
// src/pages/CariKabarPage.tsx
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "CariKabar — Berita Terkini, Dunia Kerja & Informasi Indonesia",
			description: "Baca berita terbaru, kabar ketenagakerjaan, ekonomi, dan informasi pilihan di portal berita CariKabar CariKerjaan.web.id.",
			keywords: "carikabar, berita terbaru, berita indonesia, kabar kerja, informasi terkini, carikerjaan",
			canonicalPath: "/carikabar"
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
	if (loading) return /* @__PURE__ */ jsx("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat berita CariKabar..."
		})
	});
	if (!newsItem) return /* @__PURE__ */ jsxs("div", {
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: newsItem.metaTitle || newsItem.title,
		description: newsItem.metaDescription || newsItem.summary,
		keywords: newsItem.keywords || `${newsItem.title}, ${newsItem.categoryName}, carikabar, carikerjaan`,
		canonicalPath: `/carikabar/${newsItem.slug}`,
		ogType: "article",
		ogImage: newsItem.imageUrl || `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`,
		structuredData: newsSchema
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
			/* @__PURE__ */ jsx("div", {
				className: "mt-6 prose-editorial",
				dangerouslySetInnerHTML: { __html: sanitizeRichHtml(newsItem.content) }
			})
		]
	})] });
}
// src/pages/AnnouncementsPage.tsx
function AnnouncementsPage() {
	const [items, setItems] = useState([]);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		getPublishedAnnouncements(30).then(setItems).catch(() => setItems([])).finally(() => setLoading(false));
	}, []);
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Pengumuman Resmi",
			description: "Informasi dan pengumuman resmi terbaru dari pengelola CariKerjaan.web.id.",
			canonicalPath: "/pengumuman"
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
	const [item, setItem] = useState(null);
	const [loading, setLoading] = useState(true);
	useEffect(() => {
		if (!slug) {
			setLoading(false);
			return;
		}
		getAnnouncementBySlug(slug).then(setItem).catch(() => setItem(null)).finally(() => setLoading(false));
	}, [slug]);
	if (loading) return /* @__PURE__ */ jsx("div", {
		className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
		children: /* @__PURE__ */ jsx(LoadingSkeleton, {
			variant: "detail",
			label: "Memuat pengumuman..."
		})
	});
	if (!item) return /* @__PURE__ */ jsxs("div", {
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: item.title,
		description: `Pengumuman resmi CariKerjaan.web.id: ${item.title}`,
		canonicalPath: `/pengumuman/${item.slug}`,
		ogImage: item.imageUrl || void 0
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
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-base font-bold text-[#182338] dark:text-slate-100",
						children: title
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onCancel,
						className: "w-8 h-8 rounded-lg flex items-center justify-center text-[#687386] dark:text-slate-400 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						"aria-label": "Tutup editor gambar",
						children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-xs text-[#687386] dark:text-slate-400 mt-3 mb-4",
					children: "Geser gambar untuk memposisikan area terbaik dan gunakan penggeser pembesaran di bawah."
				}),
				/* @__PURE__ */ jsx("div", {
					className: "flex justify-center",
					children: /* @__PURE__ */ jsx("canvas", {
						ref: previewCanvasRef,
						onPointerDown: handlePointerDown,
						onPointerMove: handlePointerMove,
						onPointerUp: handlePointerUp,
						onPointerLeave: handlePointerUp,
						className: `w-[280px] h-[280px] border border-[#E5EAF1] dark:border-slate-700 cursor-grab active:cursor-grabbing touch-none ${circular ? "rounded-full" : "rounded-xl"}`
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-5 flex items-center gap-3",
					children: [
						/* @__PURE__ */ jsx(ZoomOut, { className: "w-4 h-4 text-[#687386] dark:text-slate-400" }),
						/* @__PURE__ */ jsx("input", {
							type: "range",
							min: "1",
							max: "2.8",
							step: "0.05",
							value: zoom,
							onChange: (e) => setZoom(Number(e.target.value)),
							"aria-label": "Pembesaran gambar",
							className: "flex-1 accent-[#082B65] dark:accent-sky-500"
						}),
						/* @__PURE__ */ jsx(ZoomIn, { className: "w-4 h-4 text-[#687386] dark:text-slate-400" })
					]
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
						children: [/* @__PURE__ */ jsx(Check, { className: "w-4 h-4" }), "Gunakan Gambar"]
					})]
				})
			]
		})
	});
}
// src/components/common/FileUploadField.tsx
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
					className: `${circular ? "w-20 h-20 rounded-full object-cover" : "max-w-[180px] max-h-28 w-auto h-auto rounded-xl object-contain"} border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800`,
					referrerPolicy: "no-referrer"
				}) : /* @__PURE__ */ jsx("div", {
					className: `w-20 h-20 border border-dashed border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-xs text-[#687386] dark:text-slate-400 ${circular ? "rounded-full" : "rounded-xl"}`,
					children: "Kosong"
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
var inputCls$5 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$5 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
									className: labelCls$5,
									children: "ID Perusahaan (CKWI-XXXXXXXX) *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-companyId",
									type: "text",
									required: true,
									value: companyId,
									onChange: (e) => setCompanyId(e.target.value.toUpperCase()),
									placeholder: "CKWI-12345678",
									className: `${inputCls$5} font-mono`
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-jobId",
									className: labelCls$5,
									children: "ID Lowongan (Opsional)"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-jobId",
									type: "text",
									value: jobId,
									onChange: (e) => setJobId(e.target.value),
									placeholder: "ID lowongan terkait jika ada",
									className: inputCls$5
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-name",
									className: labelCls$5,
									children: "Nama Pelapor *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-name",
									type: "text",
									required: true,
									value: reporterName,
									onChange: (e) => setReporterName(e.target.value),
									className: inputCls$5
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-email",
									className: labelCls$5,
									children: "Email Pelapor *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-email",
									type: "email",
									required: true,
									value: reporterEmail,
									onChange: (e) => setReporterEmail(e.target.value),
									className: inputCls$5
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "rep-category",
							className: labelCls$5,
							children: "Kategori Laporan *"
						}), /* @__PURE__ */ jsx("select", {
							id: "rep-category",
							value: category,
							onChange: (e) => setCategory(e.target.value),
							className: inputCls$5,
							children: REPORT_CATEGORIES.map((cat) => /* @__PURE__ */ jsx("option", {
								value: cat,
								children: cat
							}, cat))
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "rep-desc",
							className: labelCls$5,
							children: "Deskripsi Laporan & Kronologi *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "rep-desc",
							rows: 5,
							required: true,
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "Jelaskan kronologi kejadian, bukti percakapan, atau ketidaksesuaian informasi secara rinci...",
							className: inputCls$5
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
								className: labelCls$5,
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
								className: `${inputCls$5} tabular-nums`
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
// src/components/forms/JobSeekerProfileForm.tsx
var inputCls$4 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$4 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
						className: labelCls$4,
						children: "Nama Lengkap *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-fullName",
						type: "text",
						required: true,
						value: fullName,
						onChange: (e) => setFullName(e.target.value),
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-gender",
						className: labelCls$4,
						children: "Jenis Kelamin *"
					}), /* @__PURE__ */ jsxs("select", {
						id: "js-gender",
						value: gender,
						onChange: (e) => setGender(e.target.value),
						className: inputCls$4,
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
						className: labelCls$4,
						children: "Tempat Lahir *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-birthPlace",
						type: "text",
						required: true,
						value: birthPlace,
						onChange: (e) => setBirthPlace(e.target.value),
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-3 gap-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "col-span-2",
							children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "js-birthDate",
								className: labelCls$4,
								children: "Tanggal Lahir *"
							}), /* @__PURE__ */ jsx("input", {
								id: "js-birthDate",
								type: "date",
								required: true,
								value: birthDate,
								onChange: (e) => setBirthDate(e.target.value),
								className: `${inputCls$4} tabular-nums`
							})]
						}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "js-age",
							className: labelCls$4,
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
						className: labelCls$4,
						children: "Pendidikan Terakhir *"
					}), /* @__PURE__ */ jsx("select", {
						id: "js-education",
						value: education,
						onChange: (e) => setEducation(e.target.value),
						className: inputCls$4,
						children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsx("option", {
							value: lvl,
							children: lvl
						}, lvl))
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-whatsapp",
						className: labelCls$4,
						children: "Nomor WhatsApp Aktif *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-whatsapp",
						type: "tel",
						required: true,
						value: whatsapp,
						onChange: (e) => setWhatsapp(e.target.value),
						placeholder: "08xxxxxxxxxx",
						className: `${inputCls$4} tabular-nums`
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "js-address",
							className: labelCls$4,
							children: "Alamat Domisili Lengkap *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "js-address",
							rows: 2,
							required: true,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							className: inputCls$4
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
						className: labelCls$4,
						children: "Keahlian (pisahkan dengan koma)"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-skills",
						type: "text",
						value: skillsText,
						onChange: (e) => setSkillsText(e.target.value),
						placeholder: "Contoh: Microsoft Excel, Administrasi Perkantoran, Akuntansi Dasar",
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-workExp",
						className: labelCls$4,
						children: "Pengalaman Kerja"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-workExp",
						rows: 3,
						value: workExperience,
						onChange: (e) => setWorkExperience(e.target.value),
						placeholder: "Tuliskan pengalaman kerja sebelumnya beserta jabatan dan durasi...",
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-internExp",
						className: labelCls$4,
						children: "Pengalaman Magang"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-internExp",
						rows: 2,
						value: internshipExperience,
						onChange: (e) => setInternshipExperience(e.target.value),
						placeholder: "Tuliskan pengalaman magang atau praktik kerja jika ada...",
						className: inputCls$4
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-bio",
						className: labelCls$4,
						children: "Deskripsi Singkat Diri"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-bio",
						rows: 3,
						value: bio,
						onChange: (e) => setBio(e.target.value),
						placeholder: "Ringkasan profil singkat mengenai minat dan kesiapan kerja Anda...",
						className: inputCls$4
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
var inputCls$3 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$3 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
				helperText: "Format JPG, PNG, atau WebP maksimal 5 MB. Digunakan otomatis pada seluruh lowongan Anda.",
				valueUrl: logoUrl,
				circular: false,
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
							className: labelCls$3,
							children: "Nama Perusahaan / Instansi *"
						}), /* @__PURE__ */ jsx("input", {
							id: "emp-name",
							type: "text",
							required: true,
							value: companyName,
							onChange: (e) => setCompanyName(e.target.value),
							className: inputCls$3
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "emp-address",
							className: labelCls$3,
							children: "Alamat Lengkap *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "emp-address",
							rows: 2,
							required: true,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							className: inputCls$3
						})]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-province",
						className: labelCls$3,
						children: "Provinsi *"
					}), /* @__PURE__ */ jsx("select", {
						id: "emp-province",
						value: province,
						onChange: (e) => setProvince(e.target.value),
						className: inputCls$3,
						children: INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsx("option", {
							value: prov,
							children: prov
						}, prov))
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-city",
						className: labelCls$3,
						children: "Kabupaten / Kota *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-city",
						type: "text",
						required: true,
						value: city,
						onChange: (e) => setCity(e.target.value),
						className: inputCls$3
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-district",
						className: labelCls$3,
						children: "Kecamatan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-district",
						type: "text",
						required: true,
						value: district,
						onChange: (e) => setDistrict(e.target.value),
						className: inputCls$3
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-phone",
						className: labelCls$3,
						children: "Nomor Telepon Perusahaan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-phone",
						type: "tel",
						required: true,
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						className: `${inputCls$3} tabular-nums`
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-whatsapp",
						className: labelCls$3,
						children: "Nomor WhatsApp Perusahaan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-whatsapp",
						type: "tel",
						required: true,
						value: whatsapp,
						onChange: (e) => setWhatsapp(e.target.value),
						placeholder: "08xxxxxxxxxx",
						className: `${inputCls$3} tabular-nums`
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-website",
						className: labelCls$3,
						children: "Website Perusahaan (Opsional)"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-website",
						type: "url",
						value: website,
						onChange: (e) => setWebsite(e.target.value),
						placeholder: "https://perusahaan.co.id",
						className: inputCls$3
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "emp-desc",
							className: labelCls$3,
							children: "Deskripsi Profil Perusahaan *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "emp-desc",
							rows: 4,
							required: true,
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "Jelaskan bidang usaha, budaya kerja, dan profil singkat perusahaan...",
							className: inputCls$3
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
						className: inputCls$3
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
						className: inputCls$3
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
						className: inputCls$3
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
						className: inputCls$3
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
									onClick: () => setActiveTab(item.id),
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
									className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-[#F3F6FA] dark:bg-slate-900 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										className: "text-base font-bold text-[#082B65] dark:text-white",
										children: "Riwayat Lowongan Dilihat"
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] dark:text-slate-400 mt-0.5",
										children: [jobViews.length, " lowongan terakhir yang pernah Anda buka."]
									})] }), /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => setActiveTab("riwayat"),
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
									onClick: () => setActiveTab("edit_profil"),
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
var inputCls$2 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$2 = "block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5";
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
								className: labelCls$2,
								children: "Judul Lowongan *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-title",
								type: "text",
								required: true,
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: "Contoh: Lowongan Staff Administrasi",
								className: inputCls$2
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-position",
								className: labelCls$2,
								children: "Nama Posisi *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-position",
								type: "text",
								required: true,
								value: position,
								onChange: (e) => setPosition(e.target.value),
								placeholder: "Contoh: Staff Administrasi",
								className: inputCls$2
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-category",
								className: labelCls$2,
								children: "Kategori Pekerjaan *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-category",
								required: true,
								value: category,
								onChange: (e) => {
									setCategory(e.target.value);
									setSubcategory("");
								},
								className: inputCls$2,
								children: categoryOptions.map((cat) => /* @__PURE__ */ jsx("option", {
									value: cat,
									children: cat
								}, cat))
							})] }),
							currentSubcategoryOptions.length > 0 && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-subcategory",
								className: labelCls$2,
								children: "Subkategori Pekerjaan"
							}), /* @__PURE__ */ jsxs("select", {
								id: "job-subcategory",
								value: subcategory,
								onChange: (e) => setSubcategory(e.target.value),
								className: inputCls$2,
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
								className: labelCls$2,
								children: "Pendidikan Minimal *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-education",
								value: minEducation,
								onChange: (e) => setMinEducation(e.target.value),
								className: inputCls$2,
								children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsx("option", {
									value: lvl,
									children: lvl
								}, lvl))
							})] })
						]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "job-description",
						className: labelCls$2,
						children: "Deskripsi Pekerjaan *"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "job-description",
						rows: 5,
						required: true,
						value: description,
						onChange: (e) => setDescription(e.target.value),
						placeholder: "Jelaskan tanggung jawab harian, ruang lingkup pekerjaan, dan detail posisi...",
						className: inputCls$2
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "job-requirements",
						className: labelCls$2,
						children: "Persyaratan Pekerjaan *"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "job-requirements",
						rows: 4,
						required: true,
						value: requirements,
						onChange: (e) => setRequirements(e.target.value),
						placeholder: "Tuliskan kualifikasi, keterampilan, dan syarat pelamar...",
						className: inputCls$2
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
								className: `${inputCls$2} tabular-nums`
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
								className: `${inputCls$2} tabular-nums`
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
									className: labelCls$2,
									children: "Alamat Lokasi Kerja *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-address",
									type: "text",
									required: true,
									value: workAddress,
									onChange: (e) => setWorkAddress(e.target.value),
									className: inputCls$2
								})]
							}),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-province",
								className: labelCls$2,
								children: "Provinsi *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-province",
								value: province,
								onChange: (e) => setProvince(e.target.value),
								className: inputCls$2,
								children: INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsx("option", {
									value: prov,
									children: prov
								}, prov))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-city",
								className: labelCls$2,
								children: "Kabupaten / Kota *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-city",
								type: "text",
								required: true,
								value: city,
								onChange: (e) => setCity(e.target.value),
								className: inputCls$2
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-district",
								className: labelCls$2,
								children: "Kecamatan *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-district",
								type: "text",
								required: true,
								value: district,
								onChange: (e) => setDistrict(e.target.value),
								className: inputCls$2
							})] }),
							/* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "job-minAge",
									className: labelCls$2,
									children: "Umur Min. *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-minAge",
									type: "number",
									min: 15,
									max: 80,
									required: true,
									value: minAge,
									onChange: (e) => setMinAge(e.target.value),
									className: `${inputCls$2} tabular-nums`
								})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "job-maxAge",
									className: labelCls$2,
									children: "Umur Maks. *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-maxAge",
									type: "number",
									min: 15,
									max: 99,
									required: true,
									value: maxAge,
									onChange: (e) => setMaxAge(e.target.value),
									className: `${inputCls$2} tabular-nums`
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-experience",
								className: labelCls$2,
								children: "Pengalaman Kerja (Opsional)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-experience",
								type: "text",
								value: experience,
								onChange: (e) => setExperience(e.target.value),
								placeholder: "Contoh: Minimal 1 tahun / Fresh graduate dipersilakan",
								className: inputCls$2
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-headcount",
								className: labelCls$2,
								children: "Jumlah Tenaga Kerja (Opsional)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-headcount",
								type: "number",
								min: 1,
								max: 1e3,
								value: headcount,
								onChange: (e) => setHeadcount(e.target.value),
								className: `${inputCls$2} tabular-nums`
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-type",
								className: labelCls$2,
								children: "Jenis Pekerjaan *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-type",
								value: jobType,
								onChange: (e) => setJobType(e.target.value),
								className: inputCls$2,
								children: JOB_TYPES.map((t) => /* @__PURE__ */ jsx("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-workSystem",
								className: labelCls$2,
								children: "Sistem Kerja *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-workSystem",
								value: workSystem,
								onChange: (e) => setWorkSystem(e.target.value),
								className: inputCls$2,
								children: WORK_SYSTEMS.map((ws) => /* @__PURE__ */ jsx("option", {
									value: ws,
									children: ws
								}, ws))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-whatsapp",
								className: labelCls$2,
								children: "Nomor WhatsApp Tujuan Lamaran *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-whatsapp",
								type: "tel",
								required: true,
								value: whatsappNumber,
								onChange: (e) => setWhatsappNumber(e.target.value),
								placeholder: "08xxxxxxxxxx",
								className: `${inputCls$2} tabular-nums`
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-deadline",
								className: labelCls$2,
								children: "Tanggal Batas Akhir Lamaran *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-deadline",
								type: "date",
								required: true,
								min: getTodayIsoDate(),
								value: deadline,
								onChange: (e) => setDeadline(e.target.value),
								className: `${inputCls$2} tabular-nums`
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
										})] })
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
// src/services/aiAgentService.ts
var DEFAULT_AI_SETTINGS = {
	enabled: true,
	model: "llama-3.3-70b-versatile",
	maxTokens: 4096,
	temperature: .25,
	systemInstructions: "",
	totalRequests: 0,
	totalTokens: 0,
	lastTestedAt: "",
	lastTestStatus: "",
	updatedAt: ""
};
function toIso(val) {
	if (!val) return "";
	if (val instanceof Timestamp) return val.toDate().toISOString();
	if (typeof val === "object" && val !== null && "toDate" in val && typeof val.toDate === "function") return val.toDate().toISOString();
	if (typeof val === "string") return val;
	return "";
}
async function getAdminIdToken() {
	const user = auth.currentUser;
	if (!user) throw new Error("Sesi administrator belum masuk.");
	return user.getIdToken();
}
async function getAiSettings() {
	try {
		const snap = await getDoc(doc(db, "aiSettings", "config"));
		if (!snap.exists()) return { ...DEFAULT_AI_SETTINGS };
		const d = snap.data();
		return {
			enabled: d.enabled !== false,
			model: String(d.model || DEFAULT_AI_SETTINGS.model),
			maxTokens: Number(d.maxTokens || DEFAULT_AI_SETTINGS.maxTokens),
			temperature: typeof d.temperature === "number" ? d.temperature : DEFAULT_AI_SETTINGS.temperature,
			systemInstructions: String(d.systemInstructions || ""),
			totalRequests: Number(d.totalRequests || 0),
			totalTokens: Number(d.totalTokens || 0),
			lastTestedAt: d.lastTestedAt ? String(d.lastTestedAt) : "",
			lastTestStatus: d.lastTestStatus || "",
			updatedAt: toIso(d.updatedAt)
		};
	} catch (err) {
		handleFirestoreError(err, OperationType.GET, "aiSettings/config");
	}
}
async function saveAiSettings(settings) {
	try {
		const existing = await getDoc(doc(db, "aiSettings", "config"));
		const payload = {
			enabled: Boolean(settings.enabled),
			model: settings.model.trim().slice(0, 120) || DEFAULT_AI_SETTINGS.model,
			maxTokens: Math.max(256, Math.min(32768, Math.round(Number(settings.maxTokens || 4096)))),
			temperature: Math.max(0, Math.min(1.5, Number(settings.temperature ?? .25))),
			systemInstructions: (settings.systemInstructions || "").trim().slice(0, 4e3),
			totalRequests: existing.exists() ? Number(existing.data().totalRequests || 0) : Number(settings.totalRequests || 0),
			totalTokens: existing.exists() ? Number(existing.data().totalTokens || 0) : Number(settings.totalTokens || 0),
			lastTestedAt: (settings.lastTestedAt || "").slice(0, 60),
			lastTestStatus: settings.lastTestStatus || "",
			updatedAt: serverTimestamp()
		};
		await setDoc(doc(db, "aiSettings", "config"), payload);
	} catch (err) {
		handleFirestoreError(err, OperationType.WRITE, "aiSettings/config");
	}
}
async function listAiConversations() {
	try {
		const q = query(collection(db, "aiConversations"), orderBy("updatedAt", "desc"), limit(40));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				conversationId: String(data.conversationId || d.id),
				adminId: String(data.adminId || ""),
				title: String(data.title || "Percakapan Baru"),
				messages: Array.isArray(data.messages) ? data.messages : [],
				createdAt: toIso(data.createdAt),
				updatedAt: toIso(data.updatedAt)
			};
		});
	} catch (err) {
		handleFirestoreError(err, OperationType.LIST, "aiConversations");
	}
}
function sanitizeMessagesForFirestore(messages) {
	return messages.slice(-100).map((m) => {
		const clean = {
			id: String(m.id || `${Date.now()}`),
			role: m.role === "user" ? "user" : "assistant",
			content: String(m.content || "").slice(0, 8e3),
			createdAt: m.createdAt || (/* @__PURE__ */ new Date()).toISOString()
		};
		if (m.model) clean.model = String(m.model).slice(0, 120);
		if (typeof m.tokensUsed === "number") clean.tokensUsed = m.tokensUsed;
		if (Array.isArray(m.toolsUsed) && m.toolsUsed.length > 0) clean.toolsUsed = m.toolsUsed.slice(0, 30);
		if (Array.isArray(m.changedTargets) && m.changedTargets.length > 0) clean.changedTargets = m.changedTargets.slice(0, 30);
		if (Array.isArray(m.toolTrace) && m.toolTrace.length > 0) clean.toolTrace = m.toolTrace.slice(0, 25);
		if (Array.isArray(m.pendingConfirmations) && m.pendingConfirmations.length > 0) clean.pendingConfirmations = m.pendingConfirmations.slice(0, 20);
		if (m.confirmationResolved) clean.confirmationResolved = m.confirmationResolved;
		return clean;
	});
}
async function saveAiConversation(params) {
	const path = `aiConversations/${params.conversationId}`;
	const cleanTitle = (params.title || "Percakapan Baru").trim().slice(0, 160) || "Percakapan Baru";
	const cleanMessages = sanitizeMessagesForFirestore(params.messages);
	try {
		const ref = doc(db, "aiConversations", params.conversationId);
		if (params.isNew) await setDoc(ref, {
			conversationId: params.conversationId,
			adminId: params.adminId,
			title: cleanTitle,
			messages: cleanMessages,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		else if (!(await getDoc(ref)).exists()) await setDoc(ref, {
			conversationId: params.conversationId,
			adminId: params.adminId,
			title: cleanTitle,
			messages: cleanMessages,
			createdAt: serverTimestamp(),
			updatedAt: serverTimestamp()
		});
		else await updateDoc(ref, {
			title: cleanTitle,
			messages: cleanMessages,
			updatedAt: serverTimestamp()
		});
	} catch (err) {
		handleFirestoreError(err, OperationType.WRITE, path);
	}
}
async function deleteAiConversation(conversationId) {
	try {
		await deleteDoc(doc(db, "aiConversations", conversationId));
	} catch (err) {
		handleFirestoreError(err, OperationType.DELETE, `aiConversations/${conversationId}`);
	}
}
async function listAiActivityLogs(limitCount = 100) {
	try {
		const q = query(collection(db, "aiActivityLogs"), orderBy("createdAt", "desc"), limit(limitCount));
		return (await getDocs(q)).docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				adminUid: String(data.adminUid || ""),
				adminEmail: String(data.adminEmail || ""),
				conversationId: data.conversationId ? String(data.conversationId) : "",
				prompt: String(data.prompt || ""),
				model: String(data.model || ""),
				toolsExecuted: Array.isArray(data.toolsExecuted) ? data.toolsExecuted.map(String) : [],
				changedTargets: Array.isArray(data.changedTargets) ? data.changedTargets.map(String) : [],
				status: data.status || "success",
				errorMessage: data.errorMessage ? String(data.errorMessage) : "",
				summary: String(data.summary || ""),
				tokensUsed: typeof data.tokensUsed === "number" ? data.tokensUsed : 0,
				createdAt: toIso(data.createdAt)
			};
		});
	} catch (err) {
		handleFirestoreError(err, OperationType.LIST, "aiActivityLogs");
	}
}
async function fetchAiModelsStatus() {
	const token = await getAdminIdToken();
	const resp = await fetch("/api/admin/ai/models", { headers: { Authorization: `Bearer ${token}` } });
	const json = await resp.json();
	if (!resp.ok) throw new Error(json.error || "Gagal memuat status Groq API.");
	return {
		groqConfigured: Boolean(json.groqConfigured),
		models: Array.isArray(json.models) ? json.models : []
	};
}
async function testAiGroqConnection(model) {
	const token = await getAdminIdToken();
	const json = await (await fetch("/api/admin/ai/test", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`
		},
		body: JSON.stringify({ model })
	})).json();
	return {
		ok: Boolean(json.ok),
		model: json.model || model || "",
		latencyMs: Number(json.latencyMs || 0),
		message: json.message || json.error || "Gagal menguji koneksi Groq.",
		suggestedModel: json.suggestedModel,
		availableModels: Array.isArray(json.availableModels) ? json.availableModels : void 0
	};
}
async function streamAiAgentChat(params) {
	const token = await getAdminIdToken();
	const resp = await fetch("/api/admin/ai/chat", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`
		},
		body: JSON.stringify({
			prompt: params.prompt,
			conversationId: params.conversationId,
			history: params.history
		}),
		signal: params.signal
	});
	if (!resp.ok) {
		const errJson = await resp.json().catch(() => ({}));
		throw new Error(errJson.error || `Gagal menjalankan AI Agent (HTTP ${resp.status}).`);
	}
	if (!resp.body) throw new Error("Streaming response tidak tersedia dari server.");
	const reader = resp.body.getReader();
	const decoder = new TextDecoder();
	let buffer = "";
	while (true) {
		const { done, value } = await reader.read();
		if (done) break;
		buffer += decoder.decode(value, { stream: true });
		let newlineIndex = buffer.indexOf("\n");
		while (newlineIndex !== -1) {
			const line = buffer.slice(0, newlineIndex).trim();
			buffer = buffer.slice(newlineIndex + 1);
			if (line) try {
				const parsed = JSON.parse(line);
				params.onEvent(parsed);
			} catch {}
			newlineIndex = buffer.indexOf("\n");
		}
	}
	const tail = buffer.trim();
	if (tail) try {
		const parsed = JSON.parse(tail);
		params.onEvent(parsed);
	} catch {}
}
async function submitAiConfirmationDecision(params) {
	const token = await getAdminIdToken();
	const resp = await fetch("/api/admin/ai/confirm", {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${token}`
		},
		body: JSON.stringify(params)
	});
	const json = await resp.json();
	if (!resp.ok && !json.summary) throw new Error(json.error || "Gagal memproses konfirmasi aksi.");
	return {
		ok: Boolean(json.ok),
		cancelled: json.cancelled,
		summary: json.summary || "Keputusan konfirmasi telah diproses.",
		results: Array.isArray(json.results) ? json.results : []
	};
}
// src/components/admin/AiAssistantPanel.tsx
var QUICK_STARTERS = [
	"Tampilkan ringkasan statistik website CariKerjaan hari ini dan cek apakah ada lowongan atau perusahaan yang menunggu moderasi.",
	"Buatkan 3 draf lowongan kerja realistis untuk wilayah Indramayu pada kategori Administrasi & Perkantoran, Retail & Toko, dan IT.",
	"Cek daftar artikel yang ada lalu buatkan 1 artikel baru tips lolos wawancara kerja lengkap dengan meta SEO.",
	"Analisis lowongan yang sudah kadaluarsa dan tampilkan ringkasan aktivitas admin terbaru."
];
function createLocalId(prefix) {
	return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
function formatShortTime(iso) {
	if (!iso) return "";
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	return d.toLocaleTimeString("id-ID", {
		hour: "2-digit",
		minute: "2-digit"
	});
}
function formatReadableAssistantText(text) {
	const lines = text.split("\n");
	return /* @__PURE__ */ jsx("div", {
		className: "space-y-1.5 text-sm leading-relaxed text-[#182338] dark:text-slate-100 break-words",
		children: lines.map((rawLine, idx) => {
			const line = rawLine.trimEnd();
			if (!line.trim()) return /* @__PURE__ */ jsx("div", { className: "h-1" }, idx);
			const isBullet = /^[-*•]\s+/.test(line.trim()) || /^\d+\.\s+/.test(line.trim());
			const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
			return /* @__PURE__ */ jsx("p", {
				className: isBullet ? "pl-3 border-l-2 border-[#E5EAF1] dark:border-slate-700" : "",
				children: parts.map((part, pIdx) => {
					if (part.startsWith("**") && part.endsWith("**") && part.length > 4) return /* @__PURE__ */ jsx("strong", {
						className: "font-semibold text-[#082B65] dark:text-blue-300",
						children: part.slice(2, -2)
					}, pIdx);
					if (part.startsWith("`") && part.endsWith("`") && part.length > 2) return /* @__PURE__ */ jsx("code", {
						className: "px-1.5 py-0.5 rounded bg-[#F3F6FA] dark:bg-slate-800 font-mono text-xs text-[#082B65] dark:text-blue-300",
						children: part.slice(1, -1)
					}, pIdx);
					return /* @__PURE__ */ jsx(React.Fragment, { children: part }, pIdx);
				})
			}, idx);
		})
	});
}
function AiAssistantPanel({ adminUid, onDataMutated, onOpenSettings, onToast }) {
	const [conversations, setConversations] = useState([]);
	const [activeConvId, setActiveConvId] = useState(() => createLocalId("conv"));
	const [isPersistedConv, setIsPersistedConv] = useState(false);
	const [messages, setMessages] = useState([]);
	const [inputText, setInputText] = useState("");
	const [aiSettings, setAiSettings] = useState(DEFAULT_AI_SETTINGS);
	const [groqConfigured, setGroqConfigured] = useState(null);
	const [loadingInit, setLoadingInit] = useState(true);
	const [mobileHistoryOpen, setMobileHistoryOpen] = useState(false);
	const [isRunning, setIsRunning] = useState(false);
	const [livePhaseText, setLivePhaseText] = useState("");
	const [liveSteps, setLiveSteps] = useState([]);
	const [streamError, setStreamError] = useState(null);
	const [expandedTraceMsgId, setExpandedTraceMsgId] = useState(null);
	const [confirmBusyMsgId, setConfirmBusyMsgId] = useState(null);
	const [deleteConvTarget, setDeleteConvTarget] = useState(null);
	const abortRef = useRef(null);
	const scrollAnchorRef = useRef(null);
	const loadWorkspaceData = useCallback(async () => {
		setLoadingInit(true);
		try {
			const [convList, settingsData, modelsStatus] = await Promise.all([
				listAiConversations().catch(() => []),
				getAiSettings().catch(() => ({ ...DEFAULT_AI_SETTINGS })),
				fetchAiModelsStatus().catch(() => ({
					groqConfigured: false,
					models: []
				}))
			]);
			setConversations(convList);
			setAiSettings(settingsData);
			setGroqConfigured(modelsStatus.groqConfigured);
		} finally {
			setLoadingInit(false);
		}
	}, []);
	useEffect(() => {
		loadWorkspaceData();
	}, [loadWorkspaceData]);
	useEffect(() => {
		scrollAnchorRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "end"
		});
	}, [
		messages.length,
		liveSteps.length,
		livePhaseText
	]);
	const startNewConversation = () => {
		if (isRunning) return;
		setActiveConvId(createLocalId("conv"));
		setIsPersistedConv(false);
		setMessages([]);
		setStreamError(null);
		setLivePhaseText("");
		setLiveSteps([]);
		setMobileHistoryOpen(false);
	};
	const selectConversation = (conv) => {
		if (isRunning) return;
		setActiveConvId(conv.conversationId);
		setIsPersistedConv(true);
		setMessages(conv.messages || []);
		setStreamError(null);
		setLivePhaseText("");
		setLiveSteps([]);
		setMobileHistoryOpen(false);
	};
	const persistConversationMessages = async (convId, nextMessages, wasPersisted) => {
		await saveAiConversation({
			conversationId: convId,
			adminId: adminUid,
			title: (nextMessages.find((m) => m.role === "user")?.content || "Percakapan Baru").replace(/\s+/g, " ").trim().slice(0, 72) || "Percakapan Baru",
			messages: nextMessages,
			isNew: !wasPersisted
		});
		setIsPersistedConv(true);
		const updatedList = await listAiConversations().catch(() => conversations);
		setConversations(updatedList);
	};
	const handleStopGeneration = () => {
		abortRef.current?.abort();
	};
	const handleSendMessage = async (overridePrompt) => {
		const text = (overridePrompt ?? inputText).trim();
		if (!text || isRunning) return;
		setStreamError(null);
		if (!overridePrompt) setInputText("");
		const userMsg = {
			id: createLocalId("msg"),
			role: "user",
			content: text,
			createdAt: (/* @__PURE__ */ new Date()).toISOString()
		};
		const historyPayload = messages.filter((m) => m.content.trim().length > 0).slice(-14).map((m) => ({
			role: m.role,
			content: m.content
		}));
		const nextMessagesWithUser = [...messages, userMsg];
		setMessages(nextMessagesWithUser);
		setIsRunning(true);
		setLivePhaseText("Menghubungi Carikerjaan AI...");
		setLiveSteps([]);
		const controller = new AbortController();
		abortRef.current = controller;
		const toolTraces = [];
		let pendingConfirmations = [];
		let completedAssistantMsg = null;
		let errorFromStream = null;
		try {
			await streamAiAgentChat({
				prompt: text,
				conversationId: activeConvId,
				history: historyPayload,
				signal: controller.signal,
				onEvent: (ev) => {
					if (ev.type === "status") setLivePhaseText(ev.message);
					else if (ev.type === "tool_start") setLiveSteps((prev) => [...prev, {
						id: `${ev.step}_${ev.toolName}_${prev.length}`,
						label: `${ev.toolName}`,
						detail: ev.summary,
						state: "running"
					}]);
					else if (ev.type === "tool_result") {
						toolTraces.push({
							step: ev.step,
							toolName: ev.toolName,
							ok: ev.ok,
							changedTarget: ev.changedTarget,
							summary: ev.summary
						});
						setLiveSteps((prev) => {
							const copy = [...prev];
							for (let i = copy.length - 1; i >= 0; i -= 1) if (copy[i].label === ev.toolName && copy[i].state === "running") {
								copy[i] = {
									...copy[i],
									state: ev.summary.startsWith("Menunggu konfirmasi") ? "waiting" : ev.ok ? "done" : "error",
									detail: ev.summary
								};
								break;
							}
							return copy;
						});
					} else if (ev.type === "confirmation_required") pendingConfirmations = ev.items;
					else if (ev.type === "assistant_message") completedAssistantMsg = {
						id: createLocalId("msg"),
						role: "assistant",
						content: ev.content,
						createdAt: (/* @__PURE__ */ new Date()).toISOString(),
						model: ev.model,
						tokensUsed: ev.tokensUsed,
						toolsUsed: ev.toolsUsed,
						changedTargets: ev.changedTargets,
						toolTrace: toolTraces,
						pendingConfirmations: pendingConfirmations.length > 0 ? pendingConfirmations : void 0
					};
					else if (ev.type === "error") errorFromStream = ev.message;
				}
			});
			if (completedAssistantMsg) {
				const finalList = [...nextMessagesWithUser, completedAssistantMsg];
				setMessages(finalList);
				await persistConversationMessages(activeConvId, finalList, isPersistedConv).catch(() => {});
				const msgObj = completedAssistantMsg;
				if (msgObj.changedTargets && msgObj.changedTargets.length > 0) await onDataMutated();
			} else if (errorFromStream) {
				setStreamError(errorFromStream);
				const errMsg = {
					id: createLocalId("msg"),
					role: "assistant",
					content: `Terjadi kendala saat menjalankan instruksi: ${errorFromStream}`,
					createdAt: (/* @__PURE__ */ new Date()).toISOString(),
					toolTrace: toolTraces
				};
				const finalList = [...nextMessagesWithUser, errMsg];
				setMessages(finalList);
				await persistConversationMessages(activeConvId, finalList, isPersistedConv).catch(() => {});
			}
		} catch (err) {
			const msg = controller.signal.aborted ? "Eksekusi AI dihentikan oleh administrator." : err instanceof Error ? err.message : "Gagal terhubung ke server Carikerjaan AI.";
			setStreamError(msg);
			const errReply = {
				id: createLocalId("msg"),
				role: "assistant",
				content: msg,
				createdAt: (/* @__PURE__ */ new Date()).toISOString(),
				toolTrace: toolTraces
			};
			const finalList = [...nextMessagesWithUser, errReply];
			setMessages(finalList);
			await persistConversationMessages(activeConvId, finalList, isPersistedConv).catch(() => {});
		} finally {
			abortRef.current = null;
			setIsRunning(false);
			setLivePhaseText("");
		}
	};
	const handleConfirmationDecision = async (msg, decision) => {
		if (!msg.pendingConfirmations || msg.pendingConfirmations.length === 0) return;
		setConfirmBusyMsgId(msg.id);
		setStreamError(null);
		try {
			const res = await submitAiConfirmationDecision({
				decision,
				conversationId: activeConvId,
				items: msg.pendingConfirmations
			});
			const resolvedMessages = messages.map((m) => m.id === msg.id ? {
				...m,
				confirmationResolved: decision === "approve" ? "approved" : "cancelled"
			} : m);
			const followUpMsg = {
				id: createLocalId("msg"),
				role: "assistant",
				content: res.summary,
				createdAt: (/* @__PURE__ */ new Date()).toISOString(),
				changedTargets: res.results.map((r) => r.changedTarget).filter((x) => Boolean(x))
			};
			const nextList = [...resolvedMessages, followUpMsg];
			setMessages(nextList);
			await persistConversationMessages(activeConvId, nextList, isPersistedConv).catch(() => {});
			onToast(res.summary);
			if (decision === "approve" && res.ok) await onDataMutated();
		} catch (err) {
			setStreamError(err instanceof Error ? err.message : "Gagal memproses konfirmasi.");
		} finally {
			setConfirmBusyMsgId(null);
		}
	};
	const renderSidebarContent = () => /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col h-full",
		children: [/* @__PURE__ */ jsx("div", {
			className: "p-3 border-b border-[#E5EAF1] dark:border-slate-800",
			children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: startNewConversation,
				disabled: isRunning,
				className: "w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white text-xs font-semibold hover:bg-[#06204C] transition-colors disabled:opacity-50",
				children: [/* @__PURE__ */ jsx(MessageSquarePlus, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Percakapan Baru" })]
			})
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex-1 overflow-y-auto p-2 space-y-1",
			children: [/* @__PURE__ */ jsxs("p", {
				className: "px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#687386] dark:text-slate-400",
				children: [
					"Riwayat Percakapan (",
					conversations.length,
					")"
				]
			}), conversations.length === 0 ? /* @__PURE__ */ jsx("p", {
				className: "px-2.5 py-4 text-xs text-[#687386] dark:text-slate-400",
				children: "Belum ada riwayat tersimpan. Mulai instruksi baru untuk menyimpannya otomatis."
			}) : conversations.map((conv) => {
				const isSelected = conv.conversationId === activeConvId && isPersistedConv;
				return /* @__PURE__ */ jsxs("div", {
					className: `group flex items-center gap-1.5 rounded-lg px-2.5 py-2 transition-colors ${isSelected ? "bg-[#082B65]/10 dark:bg-blue-900/40 text-[#082B65] dark:text-blue-200" : "hover:bg-[#F3F6FA] dark:hover:bg-slate-800 text-[#182338] dark:text-slate-200"}`,
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: () => selectConversation(conv),
						className: "flex-1 min-w-0 text-left",
						children: [/* @__PURE__ */ jsx("p", {
							className: "text-xs font-semibold truncate",
							children: conv.title
						}), /* @__PURE__ */ jsxs("p", {
							className: "text-[11px] text-[#687386] dark:text-slate-400 tabular-nums mt-0.5",
							children: [conv.messages?.length || 0, " pesan"]
						})]
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						"aria-label": `Hapus percakapan ${conv.title}`,
						onClick: () => setDeleteConvTarget(conv),
						className: "p-1.5 rounded text-[#687386] hover:text-[#B91C1C] dark:text-slate-400 dark:hover:text-red-400 opacity-80 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity",
						children: /* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" })
					})]
				}, conv.conversationId);
			})]
		})]
	});
	const isAiReady = groqConfigured === true && aiSettings.enabled;
	return /* @__PURE__ */ jsxs("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 overflow-hidden flex flex-col h-[calc(100vh-14rem)] min-h-[560px]",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "px-4 py-3 border-b border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-800/70 flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3 min-w-0",
					children: [
						/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setMobileHistoryOpen(true),
							"aria-label": "Buka riwayat percakapan",
							className: "lg:hidden min-h-[40px] min-w-[40px] inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-[#082B65] dark:text-slate-200",
							children: /* @__PURE__ */ jsx(History, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ jsx("div", {
							className: "w-9 h-9 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white flex items-center justify-center shrink-0",
							children: /* @__PURE__ */ jsx(Bot, { className: "w-5 h-5" })
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-2 flex-wrap",
								children: [/* @__PURE__ */ jsx("h2", {
									className: "text-sm sm:text-base font-bold text-[#082B65] dark:text-white truncate",
									children: "Carikerjaan AI"
								}), /* @__PURE__ */ jsxs("span", {
									className: `inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded border ${loadingInit ? "border-[#E5EAF1] bg-white text-[#687386] dark:bg-slate-900 dark:border-slate-700 dark:text-slate-300" : isAiReady ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300" : "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"}`,
									children: [/* @__PURE__ */ jsx("span", { className: `w-1.5 h-1.5 rounded-full ${loadingInit ? "bg-slate-400" : isAiReady ? "bg-emerald-600 dark:bg-emerald-400" : "bg-amber-500"}` }), loadingInit ? "Memeriksa..." : !aiSettings.enabled ? "AI Nonaktif" : groqConfigured ? "Groq Terhubung" : "API Key Env Kosong"]
								})]
							}), /* @__PURE__ */ jsxs("p", {
								className: "text-xs text-[#687386] dark:text-slate-400 truncate font-mono",
								children: ["Model: ", aiSettings.model]
							})]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-2 shrink-0",
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: startNewConversation,
						disabled: isRunning,
						className: "hidden sm:inline-flex min-h-[38px] items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800 disabled:opacity-50",
						children: [/* @__PURE__ */ jsx(MessageSquarePlus, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Chat Baru" })]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: onOpenSettings,
						className: "min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#182338] dark:text-slate-200 hover:bg-[#F3F6FA] dark:hover:bg-slate-800",
						children: [/* @__PURE__ */ jsx(Settings, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", {
							className: "hidden sm:inline",
							children: "Pengaturan AI"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex-1 flex min-h-0 relative",
				children: [
					/* @__PURE__ */ jsx("div", {
						className: "hidden lg:block w-64 shrink-0 border-r border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900",
						children: renderSidebarContent()
					}),
					mobileHistoryOpen && /* @__PURE__ */ jsxs("div", {
						className: "lg:hidden absolute inset-0 z-30 flex",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "w-72 max-w-[85vw] bg-white dark:bg-slate-900 border-r border-[#E5EAF1] dark:border-slate-800 h-full flex flex-col",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "px-3 py-2.5 border-b border-[#E5EAF1] dark:border-slate-800 flex items-center justify-between",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-xs font-bold text-[#082B65] dark:text-white",
									children: "Riwayat Percakapan"
								}), /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setMobileHistoryOpen(false),
									className: "p-1.5 rounded text-[#687386] dark:text-slate-400",
									children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
								})]
							}), /* @__PURE__ */ jsx("div", {
								className: "flex-1 min-h-0",
								children: renderSidebarContent()
							})]
						}), /* @__PURE__ */ jsx("button", {
							type: "button",
							"aria-label": "Tutup riwayat",
							onClick: () => setMobileHistoryOpen(false),
							className: "flex-1 bg-black/40"
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex-1 flex flex-col min-w-0 bg-white dark:bg-slate-950/30",
						children: [
							groqConfigured === false && !loadingInit && /* @__PURE__ */ jsxs("div", {
								className: "mx-4 mt-3 border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 rounded-lg p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
									className: "font-semibold",
									children: "GROQ_API_KEY belum terdeteksi di server backend."
								}), /* @__PURE__ */ jsxs("p", {
									className: "mt-0.5",
									children: [
										"Tambahkan ",
										/* @__PURE__ */ jsx("code", {
											className: "font-mono",
											children: "GROQ_API_KEY"
										}),
										" pada environment variables server (atau Vercel Project Settings) agar AI Agent dapat mengeksekusi perintah."
									]
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-5",
								children: [
									messages.length === 0 ? /* @__PURE__ */ jsxs("div", {
										className: "max-w-2xl mx-auto py-6 space-y-6",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "space-y-2",
											children: [
												/* @__PURE__ */ jsxs("div", {
													className: "inline-flex items-center gap-2 text-xs font-semibold text-[#FF8A00]",
													children: [/* @__PURE__ */ jsx(Bot, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Autonomous Administrative Agent · CariKerjaan.web.id" })]
												}),
												/* @__PURE__ */ jsx("h3", {
													className: "text-lg sm:text-xl font-bold text-[#082B65] dark:text-white",
													children: "Perintahkan pengelolaan operasional website dalam bahasa Indonesia"
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-sm text-[#687386] dark:text-slate-400 leading-relaxed",
													children: "Carikerjaan AI terhubung langsung dengan Firestore untuk membuat, memperbarui, memverifikasi perusahaan, menerbitkan lowongan & artikel, menganalisis SEO, serta memantau analitik platform secara nyata."
												})
											]
										}), /* @__PURE__ */ jsx("div", {
											className: "grid grid-cols-1 sm:grid-cols-2 gap-2.5",
											children: QUICK_STARTERS.map((starter, idx) => /* @__PURE__ */ jsx("button", {
												type: "button",
												disabled: isRunning,
												onClick: () => handleSendMessage(starter),
												className: "text-left p-3.5 rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA]/70 dark:bg-slate-900 hover:border-[#082B65] dark:hover:border-blue-500 transition-colors text-xs text-[#182338] dark:text-slate-200 leading-relaxed disabled:opacity-50",
												children: starter
											}, idx))
										})]
									}) : messages.map((msg) => {
										const isUser = msg.role === "user";
										const traceOpen = expandedTraceMsgId === msg.id;
										return /* @__PURE__ */ jsx("div", {
											className: `flex ${isUser ? "justify-end" : "justify-start"}`,
											children: /* @__PURE__ */ jsxs("div", {
												className: `max-w-[92%] sm:max-w-[82%] space-y-2 ${isUser ? "bg-[#082B65] dark:bg-blue-700 text-white rounded-2xl rounded-br-sm px-4 py-3" : "bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-800 rounded-2xl rounded-bl-sm px-4 py-3.5 w-full sm:w-auto"}`,
												children: [
													!isUser && /* @__PURE__ */ jsxs("div", {
														className: "flex items-center justify-between gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-2 mb-1",
														children: [/* @__PURE__ */ jsxs("span", {
															className: "inline-flex items-center gap-1.5 text-xs font-bold text-[#082B65] dark:text-blue-300",
															children: [/* @__PURE__ */ jsx(Bot, { className: "w-3.5 h-3.5 text-[#FF8A00]" }), "Carikerjaan AI"]
														}), /* @__PURE__ */ jsx("span", {
															className: "text-[11px] text-[#687386] dark:text-slate-400 tabular-nums",
															children: formatShortTime(msg.createdAt)
														})]
													}),
													isUser ? /* @__PURE__ */ jsx("p", {
														className: "text-sm whitespace-pre-wrap leading-relaxed",
														children: msg.content
													}) : formatReadableAssistantText(msg.content),
													!isUser && msg.toolTrace && msg.toolTrace.length > 0 && /* @__PURE__ */ jsxs("div", {
														className: "pt-2 border-t border-[#E5EAF1] dark:border-slate-800",
														children: [/* @__PURE__ */ jsxs("button", {
															type: "button",
															onClick: () => setExpandedTraceMsgId(traceOpen ? null : msg.id),
															className: "inline-flex items-center gap-1.5 text-xs font-semibold text-[#687386] dark:text-slate-400 hover:text-[#082B65] dark:hover:text-blue-300",
															children: [
																/* @__PURE__ */ jsx(Wrench, { className: "w-3.5 h-3.5" }),
																/* @__PURE__ */ jsxs("span", { children: [msg.toolTrace.length, " aksi database dijalankan"] }),
																traceOpen ? /* @__PURE__ */ jsx(ChevronUp, { className: "w-3.5 h-3.5" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "w-3.5 h-3.5" })
															]
														}), traceOpen && /* @__PURE__ */ jsx("div", {
															className: "mt-2 space-y-1.5 bg-[#F3F6FA] dark:bg-slate-800/70 rounded-lg p-2.5",
															children: msg.toolTrace.map((t, tIdx) => /* @__PURE__ */ jsxs("div", {
																className: "flex items-start gap-2 text-xs",
																children: [t.ok ? /* @__PURE__ */ jsx(CheckCircle2, { className: "w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" }) : /* @__PURE__ */ jsx(XCircle, { className: "w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", {
																	className: "min-w-0",
																	children: [/* @__PURE__ */ jsx("span", {
																		className: "font-mono font-semibold text-[#082B65] dark:text-blue-300",
																		children: t.toolName
																	}), /* @__PURE__ */ jsx("p", {
																		className: "text-[#687386] dark:text-slate-300",
																		children: t.summary
																	})]
																})]
															}, tIdx))
														})]
													}),
													!isUser && msg.pendingConfirmations && msg.pendingConfirmations.length > 0 && /* @__PURE__ */ jsxs("div", {
														className: "mt-2 border border-red-200 dark:border-red-900 bg-red-50/70 dark:bg-red-950/30 rounded-xl p-3.5 space-y-3",
														children: [
															/* @__PURE__ */ jsxs("div", {
																className: "flex items-start gap-2",
																children: [/* @__PURE__ */ jsx(AlertTriangle, { className: "w-4 h-4 text-[#B91C1C] dark:text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
																	className: "text-xs font-bold text-[#B91C1C] dark:text-red-300",
																	children: "Konfirmasi Penghapusan Permanen"
																}), /* @__PURE__ */ jsx("p", {
																	className: "text-xs text-[#182338] dark:text-slate-200 mt-0.5",
																	children: "Aksi berikut bersifat permanen di Firestore dan membutuhkan persetujuan eksplisit Anda:"
																})] })]
															}),
															/* @__PURE__ */ jsx("ul", {
																className: "space-y-1.5 text-xs",
																children: msg.pendingConfirmations.map((item) => /* @__PURE__ */ jsxs("li", {
																	className: "p-2 rounded-lg bg-white dark:bg-slate-900 border border-red-100 dark:border-red-900/60",
																	children: [/* @__PURE__ */ jsxs("p", {
																		className: "font-semibold text-[#182338] dark:text-white",
																		children: [
																			"[",
																			item.targetType.toUpperCase(),
																			"] ",
																			item.targetLabel
																		]
																	}), /* @__PURE__ */ jsxs("p", {
																		className: "font-mono text-[11px] text-[#687386] dark:text-slate-400",
																		children: [
																			"ID: ",
																			item.targetId,
																			" · ",
																			item.warning
																		]
																	})]
																}, item.actionId))
															}),
															msg.confirmationResolved ? /* @__PURE__ */ jsxs("p", {
																className: "text-xs font-semibold text-[#687386] dark:text-slate-300",
																children: [
																	"Status:",
																	" ",
																	msg.confirmationResolved === "approved" ? "Disetujui & dieksekusi" : "Dibatalkan oleh administrator"
																]
															}) : /* @__PURE__ */ jsxs("div", {
																className: "flex flex-wrap gap-2",
																children: [/* @__PURE__ */ jsx("button", {
																	type: "button",
																	disabled: confirmBusyMsgId === msg.id,
																	onClick: () => handleConfirmationDecision(msg, "approve"),
																	className: "min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#B91C1C] text-white text-xs font-semibold hover:bg-red-800 disabled:opacity-50",
																	children: confirmBusyMsgId === msg.id ? "Menghapus..." : "Ya, Hapus Permanen"
																}), /* @__PURE__ */ jsx("button", {
																	type: "button",
																	disabled: confirmBusyMsgId === msg.id,
																	onClick: () => handleConfirmationDecision(msg, "cancel"),
																	className: "min-h-[38px] px-3.5 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#182338] dark:text-slate-200 disabled:opacity-50",
																	children: "Batalkan"
																})]
															})
														]
													}),
													!isUser && (msg.model || typeof msg.tokensUsed === "number") && /* @__PURE__ */ jsxs("div", {
														className: "pt-1 flex flex-wrap items-center gap-3 text-[11px] text-[#687386] dark:text-slate-400 tabular-nums",
														children: [msg.model && /* @__PURE__ */ jsx("span", {
															className: "font-mono",
															children: msg.model
														}), typeof msg.tokensUsed === "number" && msg.tokensUsed > 0 && /* @__PURE__ */ jsxs("span", { children: [msg.tokensUsed.toLocaleString("id-ID"), " token"] })]
													})
												]
											})
										}, msg.id);
									}),
									isRunning && /* @__PURE__ */ jsxs("div", {
										className: "max-w-[92%] sm:max-w-[82%] border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA] dark:bg-slate-900 rounded-2xl rounded-bl-sm p-4 space-y-2.5",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "flex items-center gap-2 text-xs font-semibold text-[#082B65] dark:text-blue-300",
											children: [/* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin text-[#FF8A00] shrink-0" }), /* @__PURE__ */ jsx("span", { children: livePhaseText || "Memproses instruksi..." })]
										}), liveSteps.length > 0 && /* @__PURE__ */ jsx("div", {
											className: "space-y-1.5 pt-1 border-t border-[#E5EAF1] dark:border-slate-800",
											children: liveSteps.map((step) => /* @__PURE__ */ jsxs("div", {
												className: "flex items-start gap-2 text-xs",
												children: [step.state === "running" ? /* @__PURE__ */ jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" }) : step.state === "done" ? /* @__PURE__ */ jsx(CheckCircle2, { className: "w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" }) : step.state === "waiting" ? /* @__PURE__ */ jsx(AlertTriangle, { className: "w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" }) : /* @__PURE__ */ jsx(XCircle, { className: "w-3.5 h-3.5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ jsx("span", {
														className: "font-mono font-semibold text-[#182338] dark:text-slate-200",
														children: step.label
													}), step.detail && /* @__PURE__ */ jsx("p", {
														className: "text-[#687386] dark:text-slate-400",
														children: step.detail
													})]
												})]
											}, step.id))
										})]
									}),
									/* @__PURE__ */ jsx("div", { ref: scrollAnchorRef })
								]
							}),
							streamError && /* @__PURE__ */ jsxs("div", {
								className: "mx-4 mb-2 border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 rounded-lg px-3 py-2 text-xs text-[#B91C1C] dark:text-red-300 flex items-center justify-between gap-2",
								children: [/* @__PURE__ */ jsx("span", { children: streamError }), /* @__PURE__ */ jsx("button", {
									type: "button",
									onClick: () => setStreamError(null),
									className: "p-1 rounded hover:bg-red-100 dark:hover:bg-red-900/40",
									children: /* @__PURE__ */ jsx(X, { className: "w-3.5 h-3.5" })
								})]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "p-3 sm:p-4 border-t border-[#E5EAF1] dark:border-slate-800 bg-white dark:bg-slate-900",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-end gap-2",
									children: [/* @__PURE__ */ jsx("textarea", {
										rows: 2,
										value: inputText,
										onChange: (e) => setInputText(e.target.value),
										onKeyDown: (e) => {
											if (e.key === "Enter" && !e.shiftKey) {
												e.preventDefault();
												handleSendMessage();
											}
										},
										disabled: isRunning,
										placeholder: "Tulis perintah admin (misal: Buatkan 3 draf loker Indramayu, lalu publikasikan semuanya)...",
										className: "flex-1 resize-none px-3.5 py-2.5 rounded-xl border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA]/50 dark:bg-slate-800 text-sm text-[#182338] dark:text-white focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400 disabled:opacity-60"
									}), isRunning ? /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: handleStopGeneration,
										className: "min-h-[44px] px-4 py-2.5 rounded-xl bg-[#B91C1C] text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 hover:bg-red-800",
										children: [/* @__PURE__ */ jsx(Square, { className: "w-3.5 h-3.5 fill-current" }), /* @__PURE__ */ jsx("span", { children: "Stop" })]
									}) : /* @__PURE__ */ jsxs("button", {
										type: "button",
										disabled: !inputText.trim(),
										onClick: () => handleSendMessage(),
										className: "min-h-[44px] px-4 py-2.5 rounded-xl bg-[#082B65] dark:bg-blue-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 hover:bg-[#06204C] disabled:opacity-50",
										children: [/* @__PURE__ */ jsx(Send, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Kirim" })]
									})]
								}), /* @__PURE__ */ jsx("p", {
									className: "text-[11px] text-[#687386] dark:text-slate-400 mt-1.5",
									children: "Tekan Enter untuk mengirim, Shift+Enter untuk baris baru. Penghapusan permanen selalu meminta konfirmasi Anda."
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ jsx(ConfirmationDialog, {
				open: Boolean(deleteConvTarget),
				title: "Hapus Riwayat Percakapan",
				description: `Hapus percakapan "${deleteConvTarget?.title || ""}" dari riwayat AI Agent?`,
				confirmLabel: "Ya, Hapus",
				destructive: true,
				onCancel: () => setDeleteConvTarget(null),
				onConfirm: async () => {
					if (!deleteConvTarget) return;
					const targetId = deleteConvTarget.conversationId;
					await deleteAiConversation(targetId);
					setConversations((prev) => prev.filter((c) => c.conversationId !== targetId));
					if (targetId === activeConvId) {
						setActiveConvId(createLocalId("conv"));
						setIsPersistedConv(false);
						setMessages([]);
					}
					setDeleteConvTarget(null);
					onToast("Riwayat percakapan dihapus.");
				}
			})
		]
	});
}
// src/components/admin/AiLogsPanel.tsx
var STATUS_BADGE = {
	success: {
		label: "Berhasil",
		cls: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300"
	},
	partial: {
		label: "Sebagian",
		cls: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300"
	},
	awaiting_confirmation: {
		label: "Menunggu Konfirmasi",
		cls: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-300"
	},
	cancelled: {
		label: "Dibatalkan",
		cls: "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
	},
	error: {
		label: "Gagal",
		cls: "border-red-200 bg-red-50 text-[#B91C1C] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
	}
};
function AiLogsPanel() {
	const [logs, setLogs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [search, setSearch] = useState("");
	const [statusFilter, setStatusFilter] = useState("all");
	const loadLogs = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const items = await listAiActivityLogs(120);
			setLogs(items);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal memuat riwayat aktivitas AI.");
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		loadLogs();
	}, [loadLogs]);
	const filtered = logs.filter((log) => {
		if (statusFilter !== "all" && log.status !== statusFilter) return false;
		if (search.trim()) {
			const q = search.toLowerCase();
			if (!`${log.prompt} ${log.summary} ${log.toolsExecuted.join(" ")} ${log.changedTargets.join(" ")} ${log.model}`.toLowerCase().includes(q)) return false;
		}
		return true;
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-2.5 flex-1 min-w-[240px]",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "relative flex-1 max-w-sm",
						children: [/* @__PURE__ */ jsx(Search, { className: "w-4 h-4 text-[#687386] absolute left-3 top-1/2 -translate-y-1/2" }), /* @__PURE__ */ jsx("input", {
							type: "text",
							value: search,
							onChange: (e) => setSearch(e.target.value),
							placeholder: "Cari prompt, tool, atau target...",
							className: "w-full pl-9 pr-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#182338] dark:text-white focus:outline-none focus:border-[#082B65]"
						})]
					}), /* @__PURE__ */ jsxs("select", {
						value: statusFilter,
						onChange: (e) => setStatusFilter(e.target.value),
						className: "px-3 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-[#182338] dark:text-white",
						children: [
							/* @__PURE__ */ jsx("option", {
								value: "all",
								children: "Semua Status"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "success",
								children: "Berhasil"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "awaiting_confirmation",
								children: "Menunggu Konfirmasi"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "partial",
								children: "Sebagian"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "cancelled",
								children: "Dibatalkan"
							}),
							/* @__PURE__ */ jsx("option", {
								value: "error",
								children: "Gagal"
							})
						]
					})]
				}), /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: loadLogs,
					disabled: loading,
					className: "min-h-[38px] inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold text-[#082B65] dark:text-blue-300",
					children: [loading ? /* @__PURE__ */ jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin" }) : /* @__PURE__ */ jsx(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Segarkan Log AI" })]
				})]
			}),
			error && /* @__PURE__ */ jsx("div", {
				className: "border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 rounded-lg p-3 text-xs text-[#B91C1C] dark:text-red-300",
				children: error
			}),
			loading ? /* @__PURE__ */ jsx("div", {
				className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-8 text-center text-sm text-[#687386] dark:text-slate-400",
				children: "Memuat riwayat audit Carikerjaan AI..."
			}) : /* @__PURE__ */ jsx(DataTable, {
				keyExtractor: (row) => row.id,
				emptyText: "Belum ada aktivitas eksekusi Carikerjaan AI yang tercatat.",
				rows: filtered,
				columns: [
					{
						key: "prompt",
						header: "Instruksi & Ringkasan",
						render: (row) => /* @__PURE__ */ jsxs("div", {
							className: "max-w-md space-y-1",
							children: [
								/* @__PURE__ */ jsx("p", {
									className: "text-xs font-semibold text-[#082B65] dark:text-white line-clamp-2",
									children: row.prompt
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-300 line-clamp-2",
									children: row.summary
								}),
								row.errorMessage && /* @__PURE__ */ jsxs("p", {
									className: "text-[11px] text-[#B91C1C] dark:text-red-400",
									children: ["Error: ", row.errorMessage]
								})
							]
						})
					},
					{
						key: "tools",
						header: "Tools & Target Data",
						render: (row) => /* @__PURE__ */ jsxs("div", {
							className: "space-y-1",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-mono text-[11px] text-[#082B65] dark:text-blue-300",
								children: row.toolsExecuted.length > 0 ? row.toolsExecuted.join(", ") : "-"
							}), row.changedTargets.length > 0 && /* @__PURE__ */ jsxs("p", {
								className: "font-mono text-[11px] text-emerald-700 dark:text-emerald-400",
								children: ["Diubah: ", row.changedTargets.join(", ")]
							})]
						})
					},
					{
						key: "model",
						header: "Model & Token",
						render: (row) => /* @__PURE__ */ jsxs("div", {
							className: "text-xs tabular-nums",
							children: [/* @__PURE__ */ jsx("p", {
								className: "font-mono text-[11px] text-[#182338] dark:text-slate-200",
								children: row.model
							}), /* @__PURE__ */ jsxs("p", {
								className: "text-[11px] text-[#687386] dark:text-slate-400",
								children: [(row.tokensUsed || 0).toLocaleString("id-ID"), " token"]
							})]
						})
					},
					{
						key: "status",
						header: "Status",
						render: (row) => {
							const badge = STATUS_BADGE[row.status] || STATUS_BADGE.success;
							return /* @__PURE__ */ jsx("span", {
								className: `inline-flex px-2 py-0.5 rounded border text-[11px] font-semibold ${badge.cls}`,
								children: badge.label
							});
						}
					},
					{
						key: "createdAt",
						header: "Waktu",
						align: "right",
						render: (row) => /* @__PURE__ */ jsx("span", {
							className: "text-xs text-[#687386] dark:text-slate-400 whitespace-nowrap",
							children: formatIndonesianDate(row.createdAt)
						})
					}
				]
			})
		]
	});
}
// src/components/admin/AiSettingsPanel.tsx
var FALLBACK_MODELS = [
	{
		id: "llama-3.3-70b-versatile",
		label: "Llama 3.3 70B Versatile",
		description: "Model utama untuk penalaran multi-langkah & tool calling admin.",
		recommended: true
	},
	{
		id: "meta-llama/llama-4-scout-17b-16e-instruct",
		label: "Llama 4 Scout 17B",
		description: "Cepat dan responsif untuk ringkasan data, tool calling, & manajemen konten harian."
	},
	{
		id: "meta-llama/llama-4-maverick-17b-128e-instruct",
		label: "Llama 4 Maverick 17B",
		description: "Kapasitas konteks luas dan akurat untuk tugas admin kompleks."
	},
	{
		id: "openai/gpt-oss-120b",
		label: "GPT-OSS 120B",
		description: "Kapasitas penalaran besar untuk analisis dan otomasi multi-langkah."
	},
	{
		id: "qwen/qwen3-32b",
		label: "Qwen 3 32B",
		description: "Kuat pada analisis terstruktur, SEO, dan penyusunan lowongan."
	},
	{
		id: "llama-3.1-8b-instant",
		label: "Llama 3.1 8B Instant",
		description: "Latensi sangat rendah dan tersedia hampir di semua akun Groq."
	}
];
var inputCls$1 = "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400";
var labelCls$1 = "block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1";
function AiSettingsPanel({ onToast }) {
	const [settings, setSettings] = useState(DEFAULT_AI_SETTINGS);
	const [models, setModels] = useState(FALLBACK_MODELS);
	const [groqConfigured, setGroqConfigured] = useState(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [testing, setTesting] = useState(false);
	const [testResult, setTestResult] = useState(null);
	const [error, setError] = useState(null);
	const loadData = useCallback(async () => {
		setLoading(true);
		setError(null);
		try {
			const [cfg, modelStatus] = await Promise.all([getAiSettings(), fetchAiModelsStatus().catch(() => ({
				groqConfigured: false,
				models: FALLBACK_MODELS
			}))]);
			setSettings(cfg);
			setGroqConfigured(modelStatus.groqConfigured);
			if (modelStatus.models.length > 0) setModels(modelStatus.models);
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal memuat pengaturan AI.");
		} finally {
			setLoading(false);
		}
	}, []);
	useEffect(() => {
		loadData();
	}, [loadData]);
	const handleSave = async (overrideModel) => {
		setSaving(true);
		setError(null);
		try {
			await saveAiSettings(overrideModel ? {
				...settings,
				model: overrideModel
			} : settings);
			onToast(overrideModel ? `Model aktif diubah menjadi ${overrideModel} dan disimpan.` : "Pengaturan Carikerjaan AI berhasil disimpan.");
			await loadData();
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal menyimpan pengaturan AI.");
		} finally {
			setSaving(false);
		}
	};
	const handleTestGroq = async () => {
		setTesting(true);
		setTestResult(null);
		setError(null);
		try {
			const res = await testAiGroqConnection(settings.model);
			setTestResult({
				ok: res.ok,
				message: res.message,
				latencyMs: res.latencyMs,
				suggestedModel: res.suggestedModel,
				availableModels: res.availableModels
			});
			await loadData();
		} catch (err) {
			setTestResult({
				ok: false,
				message: err instanceof Error ? err.message : "Gagal menguji koneksi Groq API.",
				latencyMs: 0
			});
		} finally {
			setTesting(false);
		}
	};
	if (loading) return /* @__PURE__ */ jsxs("div", {
		className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-8 flex items-center justify-center gap-2 text-sm text-[#687386] dark:text-slate-400",
		children: [/* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }), /* @__PURE__ */ jsx("span", { children: "Memuat konfigurasi Carikerjaan AI..." })]
	});
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-6 max-w-4xl",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "grid grid-cols-1 sm:grid-cols-3 gap-4",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-xs font-medium text-[#687386] dark:text-slate-400",
							children: "Status Environment Groq"
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-2 flex items-center gap-2",
							children: [groqConfigured ? /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" }) : /* @__PURE__ */ jsx(XCircle, { className: "w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" }), /* @__PURE__ */ jsx("span", {
								className: "text-sm font-bold text-[#082B65] dark:text-white",
								children: groqConfigured ? "GROQ_API_KEY Aktif" : "Belum Dikonfigurasi"
							})]
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-[11px] text-[#687386] dark:text-slate-400 mt-1",
							children: "Disimpan aman pada server env backend"
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-xs font-medium text-[#687386] dark:text-slate-400",
							children: "Total Permintaan AI"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1.5 tabular-nums",
							children: settings.totalRequests.toLocaleString("id-ID")
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-[11px] text-[#687386] dark:text-slate-400 mt-1",
							children: "Eksekusi tercatat di server"
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-4",
					children: [
						/* @__PURE__ */ jsx("p", {
							className: "text-xs font-medium text-[#687386] dark:text-slate-400",
							children: "Total Token Terpakai"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-2xl font-bold text-[#082B65] dark:text-white mt-1.5 tabular-nums",
							children: settings.totalTokens.toLocaleString("id-ID")
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-[11px] text-[#687386] dark:text-slate-400 mt-1",
							children: "Akumulasi pemakaian Groq API"
						})
					]
				})
			]
		}), /* @__PURE__ */ jsxs("div", {
			className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl bg-white dark:bg-slate-900 p-6 space-y-5",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center justify-between gap-3 border-b border-[#E5EAF1] dark:border-slate-800 pb-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2.5",
						children: [/* @__PURE__ */ jsx(Bot, { className: "w-5 h-5 text-[#082B65] dark:text-blue-400" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
							className: "text-base font-bold text-[#082B65] dark:text-white",
							children: "Konfigurasi Carikerjaan AI (Groq Engine)"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#687386] dark:text-slate-400",
							children: "Kelola model Groq, batas token, suhu penalaran, dan instruksi operasional agent."
						})] })]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: loadData,
						className: "min-h-[38px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold text-[#182338] dark:text-slate-200",
						children: [/* @__PURE__ */ jsx(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Segarkan" })]
					})]
				}),
				error && /* @__PURE__ */ jsx("div", {
					className: "border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 rounded-lg p-3 text-xs text-[#B91C1C] dark:text-red-300",
					children: error
				}),
				/* @__PURE__ */ jsxs("label", {
					className: "flex items-center justify-between gap-4 p-3.5 rounded-xl border border-[#E5EAF1] dark:border-slate-800 bg-[#F3F6FA]/60 dark:bg-slate-800/40 cursor-pointer",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
						className: "text-sm font-semibold text-[#082B65] dark:text-white",
						children: "Aktifkan Carikerjaan AI Agent"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-xs text-[#687386] dark:text-slate-400",
						children: "Nonaktifkan sementara jika ingin membatasi eksekusi otomatis di portal admin."
					})] }), /* @__PURE__ */ jsx("input", {
						type: "checkbox",
						checked: settings.enabled,
						onChange: (e) => setSettings({
							...settings,
							enabled: e.target.checked
						}),
						className: "w-5 h-5 accent-[#082B65] cursor-pointer"
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 md:grid-cols-2 gap-4",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "md:col-span-2",
							children: [
								/* @__PURE__ */ jsxs("label", {
									className: labelCls$1,
									children: [
										"Model Groq Utama",
										" ",
										models.some((m) => m.liveVerified) && /* @__PURE__ */ jsx("span", {
											className: "ml-1 font-normal text-emerald-700 dark:text-emerald-400",
											children: "(Daftar aktif diverifikasi langsung dari akun Groq Anda)"
										})
									]
								}),
								/* @__PURE__ */ jsxs("select", {
									value: models.some((m) => m.id === settings.model) ? settings.model : "__custom__",
									onChange: (e) => {
										if (e.target.value !== "__custom__") setSettings({
											...settings,
											model: e.target.value
										});
									},
									className: inputCls$1,
									children: [models.map((m) => /* @__PURE__ */ jsxs("option", {
										value: m.id,
										children: [
											m.label,
											" (",
											m.id,
											")",
											m.recommended ? " — Direkomendasikan" : ""
										]
									}, m.id)), !models.some((m) => m.id === settings.model) && /* @__PURE__ */ jsxs("option", {
										value: "__custom__",
										children: [
											"Model Kustom / Tersimpan (",
											settings.model,
											")"
										]
									})]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] dark:text-slate-400 mt-1",
									children: models.find((m) => m.id === settings.model)?.description || "Pilih model Groq yang aktif pada proyek API Anda (Carikerjaan AI juga akan beralih otomatis jika model utama tidak tersedia)."
								}),
								models.some((m) => m.liveVerified) && !models.some((m) => m.id === settings.model) && /* @__PURE__ */ jsxs("div", {
									className: "mt-2 rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-2.5 text-xs text-amber-900 dark:text-amber-200 flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ jsxs("span", { children: [
										"Model ",
										/* @__PURE__ */ jsx("strong", { children: settings.model }),
										" tidak terdeteksi pada daftar izin API key Groq Anda saat ini."
									] }), /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: () => handleSave(models[0].id),
										className: "px-2.5 py-1 rounded bg-[#082B65] text-white font-semibold hover:bg-[#0D3C8A]",
										children: ["Gunakan ", models[0].id]
									})]
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							className: labelCls$1,
							children: "Batas Maksimal Token per Respons (256 – 32768)"
						}), /* @__PURE__ */ jsx("input", {
							type: "number",
							min: 256,
							max: 32768,
							step: 256,
							value: settings.maxTokens,
							onChange: (e) => setSettings({
								...settings,
								maxTokens: Number(e.target.value || 4096)
							}),
							className: `${inputCls$1} tabular-nums`
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsxs("label", {
								className: labelCls$1,
								children: [
									"Temperature (",
									settings.temperature.toFixed(2),
									")"
								]
							}),
							/* @__PURE__ */ jsx("input", {
								type: "range",
								min: 0,
								max: 1.2,
								step: .05,
								value: settings.temperature,
								onChange: (e) => setSettings({
									...settings,
									temperature: Number(e.target.value)
								}),
								className: "w-full mt-2 accent-[#082B65]"
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "flex justify-between text-[11px] text-[#687386] dark:text-slate-400",
								children: [/* @__PURE__ */ jsx("span", { children: "0.0 (Presisi & deterministik)" }), /* @__PURE__ */ jsx("span", { children: "1.2 (Kreatif)" })]
							})
						] }),
						/* @__PURE__ */ jsxs("div", {
							className: "md:col-span-2",
							children: [/* @__PURE__ */ jsx("label", {
								className: labelCls$1,
								children: "Instruksi Tambahan Sistem (Opsional)"
							}), /* @__PURE__ */ jsx("textarea", {
								rows: 3,
								value: settings.systemInstructions,
								onChange: (e) => setSettings({
									...settings,
									systemInstructions: e.target.value
								}),
								placeholder: "Contoh: Selalu prioritaskan wilayah Indramayu & Jawa Barat untuk contoh loker dan gunakan gaya penulisan formal.",
								className: inputCls$1
							})]
						})
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] dark:border-slate-800 rounded-xl p-4 bg-[#F3F6FA]/70 dark:bg-slate-800/40 flex items-start gap-3",
					children: [/* @__PURE__ */ jsx(KeyRound, { className: "w-4 h-4 text-[#082B65] dark:text-blue-400 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", {
						className: "text-xs text-[#687386] dark:text-slate-300 space-y-1",
						children: [/* @__PURE__ */ jsx("p", {
							className: "font-semibold text-[#182338] dark:text-white",
							children: "Keamanan API Key Groq"
						}), /* @__PURE__ */ jsxs("p", { children: [
							"Demi keamanan, ",
							/* @__PURE__ */ jsx("code", {
								className: "font-mono",
								children: "GROQ_API_KEY"
							}),
							" tidak pernah disimpan di database Firestore maupun dikirim ke browser. Atur variabel ",
							/* @__PURE__ */ jsx("code", {
								className: "font-mono",
								children: "GROQ_API_KEY"
							}),
							" langsung di Environment Variables server / Vercel."
						] })]
					})]
				}),
				testResult && /* @__PURE__ */ jsxs("div", {
					className: `rounded-lg p-3.5 text-xs border flex items-start gap-2.5 ${testResult.ok ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300" : "border-red-200 bg-red-50 text-[#B91C1C] dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"}`,
					children: [testResult.ok ? /* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 shrink-0 mt-0.5" }) : /* @__PURE__ */ jsx(XCircle, { className: "w-4 h-4 shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", {
						className: "space-y-2",
						children: [
							/* @__PURE__ */ jsx("p", {
								className: "font-semibold",
								children: testResult.message
							}),
							testResult.suggestedModel && /* @__PURE__ */ jsx("div", {
								className: "flex flex-wrap items-center gap-2",
								children: /* @__PURE__ */ jsxs("button", {
									type: "button",
									disabled: saving,
									onClick: () => {
										setSettings((prev) => ({
											...prev,
											model: testResult.suggestedModel
										}));
										handleSave(testResult.suggestedModel);
									},
									className: "px-3 py-1.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#0D3C8A] disabled:opacity-50",
									children: ["Pakai & Simpan ", testResult.suggestedModel]
								})
							}),
							settings.lastTestedAt && /* @__PURE__ */ jsxs("p", {
								className: "opacity-80",
								children: ["Terakhir diuji: ", formatIndonesianDate(settings.lastTestedAt)]
							})
						]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex flex-wrap items-center gap-3 pt-2",
					children: [/* @__PURE__ */ jsxs("button", {
						type: "button",
						disabled: saving,
						onClick: () => handleSave(),
						className: "min-h-[42px] inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] dark:bg-blue-700 text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-50",
						children: [saving ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ jsx(Save, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: saving ? "Menyimpan..." : "Simpan Pengaturan AI" })]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						disabled: testing,
						onClick: handleTestGroq,
						className: "min-h-[42px] inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 disabled:opacity-50",
						children: [testing ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ jsx(Activity, { className: "w-4 h-4 text-[#FF8A00]" }), /* @__PURE__ */ jsx("span", { children: testing ? "Menguji Koneksi..." : "Tes Koneksi Groq API" })]
					})]
				})
			]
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
								className: "font-mono font-semibold text-[#182338] dark:text-white",
								children: SITE_CONFIG.adminEmail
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
			id: "ai_assistant",
			label: "Carikerjaan AI",
			Icon: Bot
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
			id: "ai_logs",
			label: "Log Eksekusi AI",
			Icon: TerminalSquare
		},
		{
			id: "settings",
			label: "Pengaturan Website",
			Icon: Settings
		},
		{
			id: "ai_settings",
			label: "Pengaturan AI",
			Icon: SlidersHorizontal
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
							subtitle: "Kelola pengguna, perusahaan, lowongan admin, berita CariKabar, iklan, laporan, SEO, dan agen AI.",
							adminEmail,
							actions: /* @__PURE__ */ jsxs("div", {
								className: "flex flex-wrap items-center gap-2",
								children: [activeTab !== "ai_assistant" && /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: () => setActiveTab("ai_assistant"),
									className: "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#082B65] hover:bg-[#0D3C8A] text-white text-xs font-semibold transition-colors",
									children: [/* @__PURE__ */ jsx(Bot, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Carikerjaan AI" })]
								}), /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: loadAllAdminData,
									disabled: dataLoading,
									className: "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-semibold text-[#082B65] dark:text-slate-100 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 disabled:opacity-60",
									children: [/* @__PURE__ */ jsx(RefreshCw, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: dataLoading ? "Memuat..." : "Muat Ulang Data" })]
								})]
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
												children: "Lowongan ini langsung tayang sejajar dengan lowongan perusahaan lain & pelamar diarahkan ke WhatsApp perusahaan yang diinput."
											})] }), directJobForm.id && /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: resetDirectJobForm,
												className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
												children: "Buat Loker Baru"
											})]
										}),
										/* @__PURE__ */ jsx(ImageUploadField, {
											label: "Logo Perusahaan",
											helperText: "Unggah logo perusahaan terkait (opsional namun sangat disarankan).",
											valueUrl: directJobForm.companyLogoUrl,
											subFolder: "logos",
											enableCrop: false,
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
												/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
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
												className: "text-xs text-[#687386] dark:text-slate-400",
												children: [
													j.companyName,
													" · WA: ",
													j.whatsappNumber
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
												children: [j.status === "approved" && /* @__PURE__ */ jsx(Link, {
													to: `/lowongan/${j.slug}`,
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 text-xs font-semibold",
													children: "Lihat"
												}), /* @__PURE__ */ jsx("button", {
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
												})]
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
													className: "px-3 py-1.5 rounded-lg border border-[#FECACA] dark:border-red-900 text-xs font-semibold text-[#B91C1C] dark:text-red-400",
													children: "Tangguhkan"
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
											children: "Buat iklan Poster (dengan link tujuan), Iklan Teks, atau Iklan Video (MP4 / YouTube), lalu atur halaman tayang dan metode pop-up sebelum pindah halaman."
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
												placementPages: ["all"],
												deliveryMode: "inline_top",
												priority: adsList.length + 1,
												isActive: true
											}),
											className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FF8A00] text-white text-xs font-semibold hover:bg-[#E67C00]",
											children: [/* @__PURE__ */ jsx(Plus, { className: "w-4 h-4" }), "Buat Iklan Baru"]
										})]
									}),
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
															label: "Poster Iklan *",
															helperText: "Unggah poster/banner iklan tanpa pemotongan otomatis.",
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
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: labelCls,
														children: "Metode & Posisi Penayangan *"
													}), /* @__PURE__ */ jsxs("select", {
														value: adForm.deliveryMode,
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
															})
														]
													})] }),
													(adForm.adType === "text" || adForm.adType === "video") && /* @__PURE__ */ jsxs("div", {
														className: "md:col-span-2",
														children: [/* @__PURE__ */ jsx("label", {
															className: labelCls,
															children: "Deskripsi / Isi Pesan Iklan"
														}), /* @__PURE__ */ jsx("textarea", {
															rows: 2,
															value: adForm.bodyText,
															onChange: (e) => setAdForm({
																...adForm,
																bodyText: e.target.value
															}),
															className: inputCls
														})]
													}),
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
														children: "Prioritas Urutan"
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
												render: (ad) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
													className: "font-semibold text-[#182338] dark:text-white",
													children: ad.title
												}), /* @__PURE__ */ jsxs("p", {
													className: "text-xs text-[#687386] dark:text-slate-400",
													children: [
														ad.adType.toUpperCase(),
														" · ",
														ad.deliveryMode,
														" · Prioritas #",
														ad.priority
													]
												})] })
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
												render: (ad) => /* @__PURE__ */ jsx(StatusBadge, { status: ad.isActive ? "active" : "closed" })
											},
											{
												key: "actions",
												header: "Kelola",
												align: "right",
												render: (ad) => /* @__PURE__ */ jsxs("div", {
													className: "inline-flex items-center gap-2",
													children: [/* @__PURE__ */ jsx("button", {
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
													}), /* @__PURE__ */ jsx("button", {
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
													})]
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
							activeTab === "ai_assistant" && /* @__PURE__ */ jsx(AiAssistantPanel, {
								adminUid,
								onDataMutated: loadAllAdminData,
								onOpenSettings: () => setActiveTab("ai_settings"),
								onToast: showToast
							}),
							activeTab === "ai_logs" && /* @__PURE__ */ jsx(AiLogsPanel, {}),
							activeTab === "ai_settings" && /* @__PURE__ */ jsx(AiSettingsPanel, { onToast: showToast })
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
function AppShell() {
	return /* @__PURE__ */ jsx(ErrorBoundary, { children: /* @__PURE__ */ jsx(ThemeProvider, { children: /* @__PURE__ */ jsx(AuthProvider, { children: /* @__PURE__ */ jsxs(AdProvider, { children: [/* @__PURE__ */ jsx(ScrollToTop, {}), /* @__PURE__ */ jsxs("div", {
		className: "min-h-screen flex flex-col bg-white dark:bg-[#0B1220] text-[#182338] dark:text-[#F1F5F9] transition-colors",
		children: [
			/* @__PURE__ */ jsx(Header, {}),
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
			/* @__PURE__ */ jsx(Footer, {})
		]
	})] }) }) }) });
}
// src/entry-server.tsx
function render(url) {
	return renderToString(/* @__PURE__ */ jsx(StaticRouter, {
		location: url,
		children: /* @__PURE__ */ jsx(AppShell, {})
	}));
}
export { render };
