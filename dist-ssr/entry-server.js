import { renderToString } from "react-dom/server";
import { Link, Route, Routes, StaticRouter, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { GoogleAuthProvider, getAuth, onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { getApp, getApps, initializeApp } from "firebase/app";
import { Timestamp, collection, deleteDoc, doc, getDoc, getDocFromServer, getDocs, getFirestore, limit, orderBy, query, runTransaction, serverTimestamp, setDoc, startAfter, updateDoc, where } from "firebase/firestore";
import { ReCaptchaV3Provider, initializeAppCheck } from "firebase/app-check";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Activity, AlertCircle, AlertTriangle, ArrowRight, Ban, BarChart3, Bell, Bold, Bookmark, Briefcase, Building2, Calculator, Calendar, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Code2, Copy, Edit3, ExternalLink, Eye, Factory, FileEdit, FilePlus2, FileText, Filter, Fingerprint, Flag, FolderTree, Globe, GraduationCap, Heading2, Heading3, HeartHandshake, History, Italic, LayoutDashboard, Link as Link$1, List, ListOrdered, Loader2, Lock, LogIn, LogOut, Mail, MapPin, Megaphone, Menu, MessageCircle, PenTool, Plus, Quote, RefreshCw, RotateCcw, Save, Search, Send, Settings, Share2, ShieldAlert, ShieldCheck, Trash2, TrendingUp, Truck, Upload, User, UserCheck, UserCog, Users, X, XCircle, ZoomIn, ZoomOut } from "lucide-react";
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
		iconName: "FileText"
	},
	{
		name: "Teknologi Informasi",
		slug: "teknologi-informasi",
		iconName: "Code2"
	},
	{
		name: "Penjualan & Pemasaran",
		slug: "penjualan-pemasaran",
		iconName: "TrendingUp"
	},
	{
		name: "Keuangan & Akuntansi",
		slug: "keuangan-akuntansi",
		iconName: "Calculator"
	},
	{
		name: "Produksi & Manufaktur",
		slug: "produksi-manufaktur",
		iconName: "Factory"
	},
	{
		name: "Logistik & Gudang",
		slug: "logistik-gudang",
		iconName: "Truck"
	},
	{
		name: "Desain & Kreatif",
		slug: "desain-kreatif",
		iconName: "PenTool"
	},
	{
		name: "Kesehatan & Layanan",
		slug: "kesehatan-layanan",
		iconName: "HeartHandshake"
	}
];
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
		await updateDoc(doc(db, "users", uid), {
			displayName: input.fullName.trim().slice(0, 120),
			profileCompleted: true,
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
			await updateDoc(doc(db, "users", uid), {
				displayName: input.companyName.trim().slice(0, 120),
				profileCompleted: true,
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
	const fetchLimit = Math.min(pageSize * 3, 45);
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
				if (!`${job.title} ${job.position} ${job.companyName} ${job.city} ${job.province} ${job.category}`.toLowerCase().includes(needle)) return false;
			}
			if (f?.province && job.province.toLowerCase() !== f.province.toLowerCase()) return false;
			if (f?.city && !job.city.toLowerCase().includes(f.city.toLowerCase())) return false;
			if (f?.education && job.minEducation !== f.education) return false;
			if (f?.jobType && job.jobType !== f.jobType) return false;
			if (f?.workSystem && job.workSystem !== f.workSystem) return false;
			if (f?.category && job.category.toLowerCase() !== f.category.toLowerCase()) return false;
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
		if (snap.empty) return null;
		const company = mapEmployerDoc(snap.docs[0].id, snap.docs[0].data());
		const jobsQ = query(collection(db, "jobs"), where("status", "==", "approved"), where("employerUid", "==", company.uid), orderBy("createdAt", "desc"), limit(30));
		return {
			company,
			jobs: (await getDocs(jobsQ)).docs.map(mapJobDoc).filter((job) => !isJobExpired(job.deadline))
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
			jobSlug: job.slug,
			jobTitle: job.title,
			companyName: job.companyName,
			companyLogoUrl: job.companyLogoUrl || "",
			city: job.city,
			province: job.province,
			jobType: job.jobType,
			workSystem: job.workSystem,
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
async function getActiveCategories() {
	try {
		const q = query(collection(db, "categories"), where("isActive", "==", true), orderBy("order", "asc"), limit(30));
		const snap = await getDocs(q);
		if (snap.empty) return DEFAULT_JOB_CATEGORIES.map((c, idx) => ({
			id: c.slug,
			name: c.name,
			slug: c.slug,
			iconName: c.iconName,
			isActive: true,
			order: idx + 1,
			createdAt: "",
			updatedAt: ""
		}));
		return snap.docs.map((d) => {
			const data = d.data();
			return {
				id: d.id,
				name: String(data.name),
				slug: String(data.slug),
				iconName: String(data.iconName || "Briefcase"),
				isActive: Boolean(data.isActive),
				order: Number(data.order || 0),
				createdAt: toIsoString(data.createdAt),
				updatedAt: toIsoString(data.updatedAt)
			};
		});
	} catch (error) {
		handleFirestoreError(error, OperationType.LIST, "categories");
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
		const [usersSnap, seekersSnap, employersSnap, jobsSnap, reportsSnap, articlesSnap, announcementsSnap, categoriesSnap, logsSnap, settings] = await Promise.all([
			getDocs(query(collection(db, "users"), limit(200))),
			getDocs(query(collection(db, "jobSeekers"), limit(200))),
			getDocs(query(collection(db, "employers"), limit(200))),
			getDocs(query(collection(db, "jobs"), orderBy("createdAt", "desc"), limit(250))),
			getDocs(query(collection(db, "reports"), orderBy("createdAt", "desc"), limit(200))),
			getDocs(query(collection(db, "articles"), orderBy("createdAt", "desc"), limit(100))),
			getDocs(query(collection(db, "announcements"), orderBy("createdAt", "desc"), limit(100))),
			getDocs(query(collection(db, "categories"), orderBy("order", "asc"), limit(50))),
			getDocs(query(collection(db, "adminLogs"), orderBy("createdAt", "desc"), limit(150))),
			getSiteSettings()
		]);
		return {
			users: usersSnap.docs.map((d) => {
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
			}),
			jobSeekers: seekersSnap.docs.map((d) => {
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
			}),
			employers: employersSnap.docs.map((d) => mapEmployerDoc(d.id, d.data())),
			jobs: jobsSnap.docs.map(mapJobDoc),
			reports: reportsSnap.docs.map((d) => {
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
			}),
			articles: articlesSnap.docs.map((d) => {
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
			}),
			announcements: announcementsSnap.docs.map((d) => {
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
			}),
			categories: categoriesSnap.docs.map((d) => {
				const data = d.data();
				return {
					id: d.id,
					name: String(data.name),
					slug: String(data.slug),
					iconName: String(data.iconName || "Briefcase"),
					isActive: Boolean(data.isActive),
					order: Number(data.order || 0),
					createdAt: toIsoString(data.createdAt),
					updatedAt: toIsoString(data.updatedAt)
				};
			}),
			logs: logsSnap.docs.map((d) => {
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
			}),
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
		const slug = generateSlug(c.name);
		const payload = {
			name: c.name.trim().slice(0, 80),
			slug,
			iconName: c.iconName.trim().slice(0, 60) || "Briefcase",
			isActive: Boolean(c.isActive),
			order: Math.max(0, Math.min(1e3, Number(c.order || 0))),
			updatedAt: serverTimestamp()
		};
		if (c.id) await updateDoc(doc(db, "categories", c.id), payload);
		else {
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
			targetId: slug,
			details: `Kategori "${c.name}" disimpan.`
		});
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
			return;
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
			setUserAccount(account);
			if (account?.role === "job_seeker") {
				const seeker = await getJobSeekerProfile(user.uid);
				setJobSeekerProfile(seeker);
				setEmployerProfile(null);
			} else if (account?.role === "employer") {
				const employer = await getEmployerProfile(user.uid);
				setEmployerProfile(employer);
				setJobSeekerProfile(null);
			} else {
				setJobSeekerProfile(null);
				setEmployerProfile(null);
			}
		} catch (err) {
			setAuthError(err instanceof Error ? err.message : "Gagal memuat profil pengguna.");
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
		await loadUserContext(auth.currentUser);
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
				className: "min-h-screen bg-white flex items-center justify-center p-6",
				children: /* @__PURE__ */ jsxs("div", {
					className: "max-w-lg w-full border border-[#E5EAF1] rounded-xl p-8 bg-white",
					children: [
						/* @__PURE__ */ jsx("div", {
							className: "w-12 h-12 rounded-lg bg-[#F3F6FA] flex items-center justify-center text-[#082B65] mb-5",
							children: /* @__PURE__ */ jsx(AlertTriangle, { className: "w-6 h-6" })
						}),
						/* @__PURE__ */ jsx("h1", {
							className: "text-xl font-bold text-[#182338] mb-2",
							children: "Terjadi Gangguan Sistem"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm text-[#687386] leading-relaxed mb-6",
							children: friendlyMessage
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: () => window.location.reload(),
							className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap",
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
		className: "bg-[#F3F6FA] border-t border-[#E5EAF1] text-[#182338]",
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
								className: "text-sm text-[#687386] leading-relaxed",
								children: "Platform pencarian dan penerbitan lowongan pekerjaan profesional yang menghubungkan talenta dengan perusahaan di seluruh Indonesia."
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "space-y-2 text-xs text-[#687386]",
								children: [/* @__PURE__ */ jsxs("p", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4 text-[#082B65] shrink-0" }), /* @__PURE__ */ jsx("span", { children: SITE_CONFIG.location })]
								}), /* @__PURE__ */ jsxs("p", {
									className: "flex items-center gap-2",
									children: [/* @__PURE__ */ jsx(Mail, { className: "w-4 h-4 text-[#082B65] shrink-0" }), /* @__PURE__ */ jsx("a", {
										href: `mailto:${SITE_CONFIG.email}`,
										className: "hover:text-[#082B65] transition-colors",
										children: SITE_CONFIG.email
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
						className: "text-sm font-bold text-[#082B65] mb-4",
						children: "Jelajahi"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "space-y-2.5 text-sm text-[#687386]",
						children: [
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/beranda",
								className: "hover:text-[#082B65] transition-colors",
								children: "Beranda"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/lowongan",
								className: "hover:text-[#082B65] transition-colors",
								children: "Cari Lowongan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/perusahaan",
								className: "hover:text-[#082B65] transition-colors",
								children: "Daftar Perusahaan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/artikel",
								className: "hover:text-[#082B65] transition-colors",
								children: "Artikel Karir"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/pengumuman",
								className: "hover:text-[#082B65] transition-colors",
								children: "Pengumuman Resmi"
							}) })
						]
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
						className: "text-sm font-bold text-[#082B65] mb-4",
						children: "Layanan & Informasi"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "space-y-2.5 text-sm text-[#687386]",
						children: [
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/daftar",
								className: "hover:text-[#082B65] transition-colors",
								children: "Daftar Pencari Kerja"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/daftar",
								className: "hover:text-[#082B65] transition-colors",
								children: "Pasang Lowongan Perusahaan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/laporan",
								className: "hover:text-[#082B65] transition-colors",
								children: "Laporkan Penipuan Lowongan"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/tentang-kami",
								className: "hover:text-[#082B65] transition-colors",
								children: "Tentang Kami"
							}) }),
							/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
								to: "/kontak",
								className: "hover:text-[#082B65] transition-colors",
								children: "Hubungi Kami"
							}) })
						]
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [
						/* @__PURE__ */ jsx("h3", {
							className: "text-sm font-bold text-[#082B65] mb-4",
							children: "Kebijakan & Bantuan"
						}),
						/* @__PURE__ */ jsxs("ul", {
							className: "space-y-2.5 text-sm text-[#687386] mb-5",
							children: [
								/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
									to: "/privacy-policy",
									className: "hover:text-[#082B65] transition-colors",
									children: "Kebijakan Privasi"
								}) }),
								/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
									to: "/terms-and-conditions",
									className: "hover:text-[#082B65] transition-colors",
									children: "Syarat & Ketentuan"
								}) }),
								/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
									to: "/disclaimer",
									className: "hover:text-[#082B65] transition-colors",
									children: "Disclaimer"
								}) }),
								/* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, {
									to: "/kebijakan-pelaporan",
									className: "hover:text-[#082B65] transition-colors",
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
				className: "mt-12 pt-6 border-t border-[#E5EAF1] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#687386]",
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
// src/components/common/MobileNav.tsx
function MobileNav({ open, onClose, navItems, dashboardPath, isAuthenticated }) {
	const location = useLocation();
	if (!open) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: "fixed inset-0 z-50 md:hidden",
		children: [/* @__PURE__ */ jsx("div", {
			className: "fixed inset-0 bg-[#182338]/40",
			onClick: onClose,
			"aria-hidden": "true"
		}), /* @__PURE__ */ jsxs("aside", {
			className: "fixed top-0 right-0 bottom-0 w-72 max-w-[85vw] bg-white border-l border-[#E5EAF1] flex flex-col justify-between p-5",
			children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center justify-between pb-4 border-b border-[#E5EAF1]",
				children: [/* @__PURE__ */ jsx("img", {
					src: SITE_CONFIG.logoHorizontal,
					alt: "CariKerjaan.web.id",
					className: "h-8 w-auto object-contain",
					referrerPolicy: "no-referrer"
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onClose,
					className: "w-10 h-10 inline-flex items-center justify-center rounded-lg border border-[#E5EAF1] text-[#182338]",
					"aria-label": "Tutup menu navigasi",
					children: /* @__PURE__ */ jsx(X, { className: "w-5 h-5" })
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
							className: `px-3 py-3 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-[#F3F6FA] text-[#082B65] font-semibold" : "text-[#182338] hover:bg-[#F3F6FA]"}`,
							children: item.label
						}, item.to);
					}),
					/* @__PURE__ */ jsx(Link, {
						to: "/pengumuman",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]",
						children: "Pengumuman"
					}),
					/* @__PURE__ */ jsx(Link, {
						to: "/tentang-kami",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]",
						children: "Tentang Kami"
					}),
					/* @__PURE__ */ jsx(Link, {
						to: "/kontak",
						onClick: onClose,
						className: "px-3 py-3 rounded-lg text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]",
						children: "Kontak"
					})
				]
			})] }), /* @__PURE__ */ jsx("div", {
				className: "pt-4 border-t border-[#E5EAF1] flex flex-col gap-2",
				children: isAuthenticated ? /* @__PURE__ */ jsx(Link, {
					to: dashboardPath,
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold text-center",
					children: "Dashboard Saya"
				}) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Link, {
					to: "/login",
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#082B65] text-white text-sm font-semibold text-center",
					children: "Masuk"
				}), /* @__PURE__ */ jsx(Link, {
					to: "/daftar",
					onClick: onClose,
					className: "w-full py-3 px-4 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold text-center",
					children: "Daftar Akun"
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
	const [mobileOpen, setMobileOpen] = useState(false);
	const dashboardPath = isAdmin ? "/admin" : userAccount?.role === "employer" ? userAccount.profileCompleted ? "/dashboard/penerbit" : "/onboarding/penerbit" : userAccount?.role === "job_seeker" ? userAccount.profileCompleted ? "/dashboard/pencari-kerja" : "/onboarding/pencari-kerja" : "/daftar";
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("header", {
		className: "sticky top-0 z-40 bg-white border-b border-[#E5EAF1]",
		children: /* @__PURE__ */ jsxs("div", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8",
			children: [
				/* @__PURE__ */ jsx(Link, {
					to: "/beranda",
					className: "flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-[#082B65] rounded",
					"aria-label": "Beranda CariKerjaan.web.id",
					children: /* @__PURE__ */ jsx("img", {
						src: SITE_CONFIG.logoHorizontal,
						alt: "CariKerjaan.web.id",
						className: "h-9 sm:h-10 w-auto object-contain",
						referrerPolicy: "no-referrer"
					})
				}),
				/* @__PURE__ */ jsx("nav", {
					"aria-label": "Navigasi utama",
					className: "hidden md:flex items-center gap-7 text-sm font-medium text-[#182338]",
					children: NAV_ITEMS.map((item) => {
						const isActive = location.pathname === item.to || item.to === "/beranda" && location.pathname === "/" || item.to !== "/beranda" && location.pathname.startsWith(item.to);
						return /* @__PURE__ */ jsx(Link, {
							to: item.to,
							className: `whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${isActive ? "border-[#FF8A00] text-[#082B65] font-semibold" : "border-transparent text-[#687386] hover:text-[#082B65]"}`,
							children: item.label
						}, item.to);
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3 shrink-0",
					children: [firebaseUser ? /* @__PURE__ */ jsxs(Link, {
						to: dashboardPath,
						className: "hidden md:inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0",
						children: [/* @__PURE__ */ jsx(UserCheck, { className: "w-4 h-4" }), "Dashboard Saya"]
					}) : /* @__PURE__ */ jsx(Link, {
						to: "/login",
						className: "hidden md:inline-flex items-center justify-center px-5 py-2 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap shrink-0",
						children: "Masuk / Daftar"
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => setMobileOpen(true),
						className: "md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E5EAF1] text-[#082B65] hover:bg-[#F3F6FA] transition-colors",
						"aria-label": "Buka menu navigasi",
						children: /* @__PURE__ */ jsx(Menu, { className: "w-5 h-5" })
					})]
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
// src/components/common/EmptyState.tsx
function EmptyState({ title, description, actionLabel, actionTo, onAction }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-10 text-center max-w-xl mx-auto",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "w-12 h-12 rounded-xl bg-white border border-[#E5EAF1] text-[#082B65] flex items-center justify-center mx-auto mb-4",
				children: /* @__PURE__ */ jsx(Briefcase, { className: "w-6 h-6" })
			}),
			/* @__PURE__ */ jsx("h3", {
				className: "text-base font-bold text-[#182338] mb-1.5",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#687386] leading-relaxed mb-5",
				children: description
			}),
			actionLabel && actionTo && /* @__PURE__ */ jsx(Link, {
				to: actionTo,
				className: "inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors",
				children: actionLabel
			}),
			actionLabel && onAction && !actionTo && /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: onAction,
				className: "inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors",
				children: actionLabel
			})
		]
	});
}
// src/components/common/LoadingSkeleton.tsx
function LoadingSkeleton({ rows = 3, variant = "cards" }) {
	if (variant === "detail") return /* @__PURE__ */ jsxs("div", {
		className: "animate-pulse space-y-6",
		children: [
			/* @__PURE__ */ jsx("div", { className: "h-8 bg-[#F3F6FA] rounded w-2/3" }),
			/* @__PURE__ */ jsx("div", { className: "h-4 bg-[#F3F6FA] rounded w-1/3" }),
			/* @__PURE__ */ jsx("div", { className: "h-48 bg-[#F3F6FA] rounded-xl" }),
			/* @__PURE__ */ jsx("div", { className: "h-32 bg-[#F3F6FA] rounded-xl" })
		]
	});
	if (variant === "table") return /* @__PURE__ */ jsxs("div", {
		className: "animate-pulse border border-[#E5EAF1] rounded-xl overflow-hidden bg-white",
		children: [/* @__PURE__ */ jsx("div", { className: "h-10 bg-[#F3F6FA] border-b border-[#E5EAF1]" }), Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ jsxs("div", {
			className: "h-12 border-b border-[#E5EAF1] px-4 flex items-center gap-4",
			children: [
				/* @__PURE__ */ jsx("div", { className: "h-3.5 bg-[#F3F6FA] rounded w-1/4" }),
				/* @__PURE__ */ jsx("div", { className: "h-3.5 bg-[#F3F6FA] rounded w-1/3" }),
				/* @__PURE__ */ jsx("div", { className: "h-3.5 bg-[#F3F6FA] rounded w-1/5" })
			]
		}, i))]
	});
	return /* @__PURE__ */ jsx("div", {
		className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5",
		children: Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ jsxs("div", {
			className: "animate-pulse border border-[#E5EAF1] rounded-xl p-5 bg-white space-y-4",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-3",
					children: [/* @__PURE__ */ jsx("div", { className: "w-11 h-11 rounded-lg bg-[#F3F6FA]" }), /* @__PURE__ */ jsxs("div", {
						className: "space-y-2 flex-1",
						children: [/* @__PURE__ */ jsx("div", { className: "h-4 bg-[#F3F6FA] rounded w-3/4" }), /* @__PURE__ */ jsx("div", { className: "h-3 bg-[#F3F6FA] rounded w-1/2" })]
					})]
				}),
				/* @__PURE__ */ jsx("div", { className: "h-3 bg-[#F3F6FA] rounded w-full" }),
				/* @__PURE__ */ jsx("div", { className: "h-3 bg-[#F3F6FA] rounded w-2/3" })
			]
		}, i))
	});
}
// src/components/common/SeoHead.tsx
function upsertMeta(selector, attrName, key, content) {
	let el = document.head.querySelector(selector);
	if (!el) {
		el = document.createElement("meta");
		el.setAttribute(attrName, key);
		document.head.appendChild(el);
	}
	el.setAttribute("content", content);
}
function SeoHead({ title, description, canonicalPath, ogType = "website", ogImage = `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`, noindex = false, structuredData }) {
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
		upsertMeta("meta[name=\"robots\"]", "name", "robots", noindex ? "noindex, nofollow" : "index, follow");
		upsertMeta("meta[property=\"og:title\"]", "property", "og:title", fullTitle);
		upsertMeta("meta[property=\"og:description\"]", "property", "og:description", description);
		upsertMeta("meta[property=\"og:type\"]", "property", "og:type", ogType);
		upsertMeta("meta[property=\"og:url\"]", "property", "og:url", canonicalUrl);
		upsertMeta("meta[property=\"og:image\"]", "property", "og:image", ogImage);
		upsertMeta("meta[name=\"twitter:title\"]", "name", "twitter:title", fullTitle);
		upsertMeta("meta[name=\"twitter:description\"]", "name", "twitter:description", description);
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
		canonicalPath,
		ogType,
		ogImage,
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
		className: "border border-[#E5EAF1] rounded-xl bg-white p-5 hover:border-[#082B65]/40 transition-colors flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-start gap-3.5",
			children: [logoSrc ? /* @__PURE__ */ jsx("img", {
				src: logoSrc,
				alt: `Logo ${company.companyName}`,
				className: "w-12 h-12 rounded-lg object-contain border border-[#E5EAF1] bg-white p-1 shrink-0",
				referrerPolicy: "no-referrer"
			}) : /* @__PURE__ */ jsx("div", {
				className: "w-12 h-12 rounded-lg border border-[#E5EAF1] bg-[#F3F6FA] flex items-center justify-center text-[#082B65] shrink-0",
				children: /* @__PURE__ */ jsx(Building2, { className: "w-5 h-5" })
			}), /* @__PURE__ */ jsxs("div", {
				className: "min-w-0 flex-1",
				children: [/* @__PURE__ */ jsxs(Link, {
					to: `/perusahaan/${company.slug}`,
					className: "flex items-center gap-1.5 text-base font-bold text-[#182338] hover:text-[#082B65] transition-colors",
					children: [/* @__PURE__ */ jsx("span", {
						className: "truncate",
						children: company.companyName
					}), company.verificationStatus === "verified" && /* @__PURE__ */ jsx(ShieldCheck, {
						className: "w-4 h-4 text-[#082B65] shrink-0",
						"aria-label": "Perusahaan terverifikasi"
					})]
				}), /* @__PURE__ */ jsx("p", {
					className: "text-xs font-mono text-[#687386] mt-0.5 tabular-nums",
					children: company.companyId
				})]
			})]
		}), /* @__PURE__ */ jsx("p", {
			className: "mt-3 text-sm text-[#687386] line-clamp-2 leading-relaxed",
			children: company.description
		})] }), /* @__PURE__ */ jsxs("div", {
			className: "pt-3 border-t border-[#E5EAF1] flex items-center justify-between gap-2 text-xs text-[#687386]",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "flex items-center gap-1 truncate",
				children: [/* @__PURE__ */ jsx(MapPin, { className: "w-3.5 h-3.5 text-[#082B65] shrink-0" }), /* @__PURE__ */ jsxs("span", {
					className: "truncate",
					children: [
						company.city,
						", ",
						company.province
					]
				})]
			}), typeof activeJobCount === "number" && /* @__PURE__ */ jsxs("span", {
				className: "font-semibold text-[#082B65] whitespace-nowrap tabular-nums",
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
		className: "border border-[#E5EAF1] rounded-xl bg-white p-5 hover:border-[#082B65]/40 transition-colors flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsxs("div", { children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-3.5",
				children: [logoSrc ? /* @__PURE__ */ jsx("img", {
					src: logoSrc,
					alt: `Logo ${job.companyName}`,
					className: "w-12 h-12 rounded-lg object-contain border border-[#E5EAF1] bg-white p-1 shrink-0",
					referrerPolicy: "no-referrer"
				}) : /* @__PURE__ */ jsx("div", {
					className: "w-12 h-12 rounded-lg border border-[#E5EAF1] bg-[#F3F6FA] flex items-center justify-center text-[#082B65] shrink-0",
					children: /* @__PURE__ */ jsx(Building2, { className: "w-5 h-5" })
				}), /* @__PURE__ */ jsxs("div", {
					className: "min-w-0 flex-1",
					children: [/* @__PURE__ */ jsx(Link, {
						to: `/lowongan/${job.slug}`,
						className: "block text-base font-bold text-[#182338] hover:text-[#082B65] transition-colors line-clamp-2 leading-snug",
						children: job.title
					}), /* @__PURE__ */ jsxs("div", {
						className: "mt-1 flex items-center gap-1.5 text-sm text-[#687386]",
						children: [/* @__PURE__ */ jsx("span", {
							className: "truncate font-medium text-[#182338]",
							children: job.companyName
						}), job.companyVerified && /* @__PURE__ */ jsx(ShieldCheck, {
							className: "w-4 h-4 text-[#082B65] shrink-0",
							"aria-label": "Perusahaan terverifikasi"
						})]
					})]
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-4 space-y-1.5 text-xs text-[#687386]",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "flex items-center gap-1.5",
					children: [/* @__PURE__ */ jsx(MapPin, {
						className: "w-3.5 h-3.5 text-[#082B65] shrink-0",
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
					className: "text-[#182338] font-medium tabular-nums",
					children: formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)
				})]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "mt-3 flex items-center flex-wrap gap-x-2 gap-y-1 text-xs text-[#687386]",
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
			className: "pt-3 border-t border-[#E5EAF1] flex items-center justify-between gap-2 text-xs",
			children: [/* @__PURE__ */ jsxs("span", {
				className: "text-[#687386] tabular-nums",
				children: ["Batas: ", formatIndonesianDate(job.deadline)]
			}), /* @__PURE__ */ jsx(Link, {
				to: `/lowongan/${job.slug}`,
				className: "font-semibold text-[#082B65] hover:text-[#FF8A00] transition-colors whitespace-nowrap",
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
		className: "bg-white border border-[#E5EAF1] rounded-xl p-2 sm:p-2.5 flex flex-col md:flex-row items-stretch md:items-center gap-2 shadow-xs",
		role: "search",
		"aria-label": "Pencarian lowongan pekerjaan",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex-1 flex items-center gap-2.5 px-3 py-2",
				children: [
					/* @__PURE__ */ jsx(Search, {
						className: "w-5 h-5 text-[#687386] shrink-0",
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
						className: "w-full text-sm text-[#182338] placeholder:text-[#687386] focus:outline-none bg-transparent"
					})
				]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "hidden md:block w-px h-7 bg-[#E5EAF1]",
				"aria-hidden": "true"
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "md:w-56 flex items-center gap-2.5 px-3 py-2 border-t md:border-t-0 border-[#E5EAF1]",
				children: [
					/* @__PURE__ */ jsx(MapPin, {
						className: "w-5 h-5 text-[#687386] shrink-0",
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
						className: "w-full text-sm text-[#182338] focus:outline-none bg-transparent",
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
var CATEGORY_ICONS = {
	FileText,
	Code2,
	TrendingUp,
	Calculator,
	Factory,
	Truck,
	PenTool,
	HeartHandshake,
	Briefcase
};
var FALLBACK_CATEGORIES = DEFAULT_JOB_CATEGORIES.map((c, idx) => ({
	id: c.slug,
	name: c.name,
	slug: c.slug,
	iconName: c.iconName,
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
	const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
	const [articles, setArticles] = useState([]);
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
				getSiteSettings()
			]);
			if (!active) return;
			if (results[0].status === "fulfilled") setJobs(results[0].value.jobs);
			if (results[1].status === "fulfilled") setCompanies(results[1].value);
			if (results[2].status === "fulfilled" && results[2].value.length > 0) setCategories(results[2].value);
			if (results[3].status === "fulfilled") setArticles(results[3].value);
			if (results[4].status === "fulfilled") setAnnouncements(results[4].value);
			if (results[5].status === "fulfilled") setSettings(results[5].value);
			setLoading(false);
		}
		loadHomeData();
		return () => {
			active = false;
		};
	}, []);
	const organizationLd = {
		"@context": "https://schema.org",
		"@type": "Organization",
		name: SITE_CONFIG.name,
		url: SITE_CONFIG.domain,
		logo: `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`,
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
			title: "CariKerjaan.web.id — Temukan Pekerjaan Impianmu Sekarang!",
			description: "Jelajahi berbagai peluang pekerjaan terverifikasi dari perusahaan dan penerbit lowongan terpercaya di seluruh Indonesia.",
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
			className: "bg-white border-b border-[#E5EAF1]",
			children: /* @__PURE__ */ jsx("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16",
				children: /* @__PURE__ */ jsxs("div", {
					className: "max-w-4xl",
					children: [
						/* @__PURE__ */ jsxs("p", {
							className: "text-xs font-semibold text-[#FF8A00] mb-3",
							children: ["Portal Karir Indonesia · ", SITE_CONFIG.location]
						}),
						/* @__PURE__ */ jsx("h1", {
							className: "text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#082B65] tracking-tight leading-tight max-w-2xl",
							children: "Temukan Peluang Kerja, Bangun Masa Depan."
						}),
						/* @__PURE__ */ jsx("p", {
							className: "mt-4 text-base sm:text-lg text-[#687386] leading-relaxed max-w-2xl",
							children: "Jelajahi berbagai peluang pekerjaan dari perusahaan dan penerbit lowongan di seluruh Indonesia melalui CariKerjaan.web.id secara transparan dan langsung terhubung ke tim rekrutmen."
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-8",
							children: /* @__PURE__ */ jsx(SearchBar, { onSearch: ({ query, province }) => {
								const params = new URLSearchParams();
								if (query) params.set("q", query);
								if (province) params.set("provinsi", province);
								navigate(`/lowongan${params.toString() ? `?${params.toString()}` : ""}`);
							} })
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "mt-6 flex items-center flex-wrap gap-x-6 gap-y-2 text-xs text-[#687386]",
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
						})
					]
				})
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1]",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-14",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-end justify-between gap-4 mb-7",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						className: "text-2xl font-bold text-[#082B65]",
						children: "Kategori Pekerjaan Populer"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
						children: "Pilih bidang karir yang sesuai dengan keahlian dan minat Anda."
					})] }), /* @__PURE__ */ jsxs(Link, {
						to: "/lowongan",
						className: "hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] hover:text-[#FF8A00] whitespace-nowrap",
						children: [/* @__PURE__ */ jsx("span", { children: "Semua Lowongan" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
					})]
				}), /* @__PURE__ */ jsx("div", {
					className: "grid grid-cols-2 md:grid-cols-4 gap-4",
					children: categories.slice(0, 8).map((cat) => {
						const Icon = CATEGORY_ICONS[cat.iconName] || Briefcase;
						return /* @__PURE__ */ jsxs(Link, {
							to: `/lowongan?kategori=${encodeURIComponent(cat.name)}`,
							className: "bg-white border border-[#E5EAF1] rounded-xl p-4 hover:border-[#082B65]/40 transition-colors flex items-center gap-3.5",
							children: [/* @__PURE__ */ jsx("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] text-[#082B65] flex items-center justify-center shrink-0",
								children: /* @__PURE__ */ jsx(Icon, { className: "w-5 h-5" })
							}), /* @__PURE__ */ jsx("span", {
								className: "text-sm font-semibold text-[#182338] line-clamp-2",
								children: cat.name
							})]
						}, cat.id);
					})
				})]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-white border-b border-[#E5EAF1]",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-end justify-between gap-4 mb-8",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						className: "text-2xl font-bold text-[#082B65]",
						children: "Lowongan Terbaru"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
						children: "Daftar lowongan aktif yang telah melalui proses moderasi."
					})] }), /* @__PURE__ */ jsxs(Link, {
						to: "/lowongan",
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] hover:text-[#FF8A00] whitespace-nowrap",
						children: [/* @__PURE__ */ jsx("span", { children: "Jelajahi Semua" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
					})]
				}), loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
					rows: 3,
					variant: "cards"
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1]",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex items-end justify-between gap-4 mb-8",
					children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
						className: "text-2xl font-bold text-[#082B65]",
						children: "Perusahaan Terverifikasi"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
						children: "Profil instansi dan perusahaan yang telah diverifikasi identitasnya oleh tim kami."
					})] }), /* @__PURE__ */ jsxs(Link, {
						to: "/perusahaan",
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] hover:text-[#FF8A00] whitespace-nowrap",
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
			className: "bg-white border-b border-[#E5EAF1]",
			children: /* @__PURE__ */ jsx("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14",
				children: /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-5",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-2xl font-bold text-[#082B65]",
							children: "Cara Menggunakan CariKerjaan.web.id"
						}), /* @__PURE__ */ jsx("p", {
							className: "mt-2 text-sm text-[#687386] leading-relaxed",
							children: "Dirancang agar pencari kerja dan penerbit lowongan dapat terhubung secara cepat, terstruktur, dan aman."
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "lg:col-span-7 divide-y divide-[#E5EAF1] border border-[#E5EAF1] rounded-xl bg-white",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "01."
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338]",
									children: "Cari Lowongan Sesuai Keahlian & Lokasi"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] mt-1 leading-relaxed",
									children: "Gunakan filter provinsi, kabupaten/kota, pendidikan, jenis pekerjaan, dan sistem kerja tanpa harus login terlebih dahulu."
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "02."
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338]",
									children: "Lengkapi Profil Pencari Kerja"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] mt-1 leading-relaxed",
									children: "Daftar dengan Google sebagai Pencari Kerja, lengkapi data diri dan foto formal, serta simpan CV secara privat jika diperlukan."
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", {
								className: "p-5 flex gap-4",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-sm font-mono font-bold text-[#FF8A00] shrink-0",
									children: "03."
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
									className: "text-base font-bold text-[#182338]",
									children: "Lamar Langsung ke WhatsApp Perusahaan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] mt-1 leading-relaxed",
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
					children: /* @__PURE__ */ jsx(Link, {
						to: "/daftar",
						className: "px-6 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors whitespace-nowrap",
						children: "Pasang Lowongan Sekarang"
					})
				})]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-white border-b border-[#E5EAF1]",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-7",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between mb-6",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-xl font-bold text-[#082B65]",
							children: "Artikel Karir Terbaru"
						}), /* @__PURE__ */ jsx(Link, {
							to: "/artikel",
							className: "text-sm font-semibold text-[#082B65] hover:text-[#FF8A00]",
							children: "Semua Artikel"
						})]
					}), articles.length === 0 ? /* @__PURE__ */ jsx("div", {
						className: "border border-[#E5EAF1] rounded-xl p-6 bg-[#F3F6FA] text-sm text-[#687386]",
						children: "Belum ada artikel yang diterbitkan saat ini."
					}) : /* @__PURE__ */ jsx("div", {
						className: "space-y-4",
						children: articles.map((art) => /* @__PURE__ */ jsxs("article", {
							className: "border border-[#E5EAF1] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row gap-4 bg-white",
							children: [art.thumbnailUrl && /* @__PURE__ */ jsx("img", {
								src: art.thumbnailUrl,
								alt: art.title,
								className: "w-full sm:w-36 h-24 object-cover rounded-lg border border-[#E5EAF1] shrink-0",
								referrerPolicy: "no-referrer"
							}), /* @__PURE__ */ jsxs("div", {
								className: "min-w-0",
								children: [
									/* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386]",
										children: [
											art.author,
											" · ",
											formatIndonesianDate(art.publishedAt || art.createdAt)
										]
									}),
									/* @__PURE__ */ jsx(Link, {
										to: `/artikel/${art.slug}`,
										className: "block text-base font-bold text-[#182338] hover:text-[#082B65] mt-1",
										children: art.title
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-sm text-[#687386] mt-1 line-clamp-2",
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
								className: "text-xl font-bold text-[#082B65]",
								children: "Pengumuman Terbaru"
							}), /* @__PURE__ */ jsx(Link, {
								to: "/pengumuman",
								className: "text-sm font-semibold text-[#082B65] hover:text-[#FF8A00]",
								children: "Semua Pengumuman"
							})]
						}),
						announcements.length === 0 ? /* @__PURE__ */ jsx("div", {
							className: "border border-[#E5EAF1] rounded-xl p-6 bg-[#F3F6FA] text-sm text-[#687386]",
							children: "Belum ada pengumuman resmi terbaru."
						}) : /* @__PURE__ */ jsx("div", {
							className: "border border-[#E5EAF1] rounded-xl divide-y divide-[#E5EAF1] bg-white",
							children: announcements.map((ann) => /* @__PURE__ */ jsxs("div", {
								className: "p-4",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-2 text-xs text-[#687386]",
									children: [
										/* @__PURE__ */ jsx(Megaphone, { className: "w-3.5 h-3.5 text-[#FF8A00]" }),
										/* @__PURE__ */ jsxs("span", {
											className: "capitalize font-semibold text-[#082B65]",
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
									className: "block text-sm font-bold text-[#182338] hover:text-[#082B65] mt-1.5",
									children: ann.title
								})]
							}, ann.id))
						}),
						/* @__PURE__ */ jsx("div", {
							className: "mt-6 border border-[#E5EAF1] rounded-xl p-5 bg-[#F3F6FA]",
							children: /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-3",
								children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "w-5 h-5 text-[#082B65] shrink-0 mt-0.5" }), /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("h3", {
										className: "text-sm font-bold text-[#182338]",
										children: "Waspada Penipuan Rekrutmen"
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-xs text-[#687386] mt-1 leading-relaxed",
										children: "Jangan pernah membayar biaya administrasi atau transfer uang dalam proses rekrutmen. Laporkan lowongan mencurigakan secara langsung."
									}),
									/* @__PURE__ */ jsx(Link, {
										to: "/laporan",
										className: "inline-block mt-2.5 text-xs font-semibold text-[#082B65] hover:text-[#FF8A00]",
										children: "Buka Halaman Pelaporan"
									})
								] })]
							})
						})
					]
				})]
			})
		})
	] });
}
// src/components/common/Breadcrumb.tsx
function Breadcrumb({ items }) {
	return /* @__PURE__ */ jsx("nav", {
		"aria-label": "Breadcrumb",
		className: "flex items-center flex-wrap gap-1.5 text-xs text-[#687386] mb-5",
		children: items.map((item, index) => {
			const isLast = index === items.length - 1;
			return /* @__PURE__ */ jsxs("span", {
				className: "inline-flex items-center gap-1.5",
				children: [index > 0 && /* @__PURE__ */ jsx(ChevronRight, {
					className: "w-3.5 h-3.5 text-[#687386]",
					"aria-hidden": "true"
				}), item.to && !isLast ? /* @__PURE__ */ jsx(Link, {
					to: item.to,
					className: "hover:text-[#082B65] transition-colors",
					children: item.label
				}) : /* @__PURE__ */ jsx("span", {
					className: isLast ? "text-[#182338] font-medium" : "",
					children: item.label
				})]
			}, `${item.label}-${index}`);
		})
	});
}
// src/components/common/ErrorState.tsx
function ErrorState({ title = "Gagal Memuat Data", message, onRetry }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "border border-[#FECACA] rounded-xl bg-[#FEF2F2] p-6 text-center max-w-xl mx-auto",
		children: [
			/* @__PURE__ */ jsx("div", {
				className: "w-10 h-10 rounded-lg bg-white border border-[#FECACA] text-[#B91C1C] flex items-center justify-center mx-auto mb-3",
				children: /* @__PURE__ */ jsx(AlertCircle, { className: "w-5 h-5" })
			}),
			/* @__PURE__ */ jsx("h3", {
				className: "text-base font-bold text-[#991B1B] mb-1",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#7F1D1D] mb-4",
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
		className: "flex items-center justify-between pt-6 border-t border-[#E5EAF1]",
		children: [/* @__PURE__ */ jsxs("span", {
			className: "text-sm text-[#687386] tabular-nums",
			children: ["Halaman ", currentPage]
		}), /* @__PURE__ */ jsxs("div", {
			className: "flex items-center gap-2",
			children: [/* @__PURE__ */ jsxs("button", {
				type: "button",
				disabled: !hasPrev || loading,
				onClick: onPrev,
				className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] text-sm font-medium text-[#182338] hover:bg-[#F3F6FA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors",
				children: [/* @__PURE__ */ jsx(ChevronLeft, { className: "w-4 h-4" }), "Sebelumnya"]
			}), /* @__PURE__ */ jsxs("button", {
				type: "button",
				disabled: !hasNext || loading,
				onClick: onNext,
				className: "inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[#E5EAF1] text-sm font-medium text-[#182338] hover:bg-[#F3F6FA] disabled:opacity-40 disabled:cursor-not-allowed transition-colors",
				children: ["Berikutnya", /* @__PURE__ */ jsx(ChevronRight, { className: "w-4 h-4" })]
			})]
		})]
	});
}
// src/components/jobs/FilterPanel.tsx
function FilterPanel({ filters, categories, onChange, onReset }) {
	const updateField = (key, value) => {
		onChange({
			...filters,
			[key]: value
		});
	};
	return /* @__PURE__ */ jsxs("aside", {
		className: "bg-white border border-[#E5EAF1] rounded-xl p-5 space-y-5",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1]",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-2 text-sm font-bold text-[#082B65]",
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
					className: "block text-xs font-semibold text-[#182338] mb-1.5",
					children: "Provinsi"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-province",
					value: filters.province || "",
					onChange: (e) => updateField("province", e.target.value),
					className: "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]",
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
					className: "block text-xs font-semibold text-[#182338] mb-1.5",
					children: "Kabupaten / Kota"
				}), /* @__PURE__ */ jsx("input", {
					id: "filter-city",
					type: "text",
					value: filters.city || "",
					onChange: (e) => updateField("city", e.target.value),
					placeholder: "Contoh: Indramayu, Bandung",
					className: "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] focus:outline-none focus:border-[#082B65]"
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-category",
					className: "block text-xs font-semibold text-[#182338] mb-1.5",
					children: "Kategori Pekerjaan"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-category",
					value: filters.category || "",
					onChange: (e) => updateField("category", e.target.value),
					className: "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]",
					children: [/* @__PURE__ */ jsx("option", {
						value: "",
						children: "Semua Kategori"
					}), categories.map((cat) => /* @__PURE__ */ jsx("option", {
						value: cat,
						children: cat
					}, cat))]
				})] }),
				/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
					htmlFor: "filter-education",
					className: "block text-xs font-semibold text-[#182338] mb-1.5",
					children: "Pendidikan Minimal"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-education",
					value: filters.education || "",
					onChange: (e) => updateField("education", e.target.value),
					className: "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]",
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
					className: "block text-xs font-semibold text-[#182338] mb-1.5",
					children: "Jenis Pekerjaan"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-jobType",
					value: filters.jobType || "",
					onChange: (e) => updateField("jobType", e.target.value),
					className: "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]",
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
					className: "block text-xs font-semibold text-[#182338] mb-1.5",
					children: "Sistem Kerja"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-workSystem",
					value: filters.workSystem || "",
					onChange: (e) => updateField("workSystem", e.target.value),
					className: "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]",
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
					className: "block text-xs font-semibold text-[#182338] mb-1.5",
					children: "Gaji Minimal (IDR)"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-salary",
					value: filters.minSalary || 0,
					onChange: (e) => updateField("minSalary", Number(e.target.value)),
					className: "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]",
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
					className: "block text-xs font-semibold text-[#182338] mb-1.5",
					children: "Tanggal Publikasi"
				}), /* @__PURE__ */ jsxs("select", {
					id: "filter-date",
					value: filters.publishedWithinDays || 0,
					onChange: (e) => updateField("publishedWithinDays", Number(e.target.value)),
					className: "w-full px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] bg-white focus:outline-none focus:border-[#082B65]",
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
		category: searchParams.get("kategori") || ""
	}));
	const [categories, setCategories] = useState([]);
	const [jobs, setJobs] = useState([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState(null);
	const [cursorStack, setCursorStack] = useState([null]);
	const [currentPage, setCurrentPage] = useState(1);
	const [hasMore, setHasMore] = useState(false);
	useEffect(() => {
		getActiveCategories().then((list) => setCategories(list.map((c) => c.name))).catch(() => {});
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
	}, [filters]);
	const handleFilterChange = (next) => {
		setCurrentPage(1);
		setCursorStack([null]);
		setFilters(next);
		const params = new URLSearchParams();
		if (next.query) params.set("q", next.query);
		if (next.province) params.set("provinsi", next.province);
		if (next.category) params.set("kategori", next.category);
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Lowongan Kerja" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65]",
						children: "Cari Lowongan Pekerjaan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1 mb-6",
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
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-8 items-start",
				children: [/* @__PURE__ */ jsx("div", {
					className: "lg:col-span-3",
					children: /* @__PURE__ */ jsx(FilterPanel, {
						filters,
						categories,
						onChange: handleFilterChange,
						onReset: handleReset
					})
				}), /* @__PURE__ */ jsxs("div", {
					className: "lg:col-span-9 space-y-6",
					children: [/* @__PURE__ */ jsx("div", {
						className: "flex items-center justify-between flex-wrap gap-2",
						children: /* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#687386] tabular-nums",
							children: [
								"Menampilkan ",
								jobs.length,
								" lowongan aktif terverifikasi moderasi"
							]
						})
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
		if (!job) return;
		if (!firebaseUser) {
			navigate(`/login?redirect=${encodeURIComponent(`/lowongan/${job.slug}`)}`);
			return;
		}
		try {
			const nextState = await toggleSaveJob(firebaseUser.uid, job);
			setSaved(nextState);
			setFeedback(nextState ? "Lowongan disimpan ke daftar Anda." : "Lowongan dihapus dari daftar simpan.");
		} catch (err) {
			setFeedback(err instanceof Error ? err.message : "Gagal memperbarui status simpan.");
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: `${job.title} di ${job.companyName}`,
		description: `Lowongan ${job.position} di ${job.companyName}, ${job.city}, ${job.province}. Pendidikan minimal ${job.minEducation}. Batas lamaran ${formatIndonesianDate(job.deadline)}.`,
		canonicalPath: `/lowongan/${job.slug}`,
		structuredData: jobPostingSchema
	}), /* @__PURE__ */ jsxs("div", {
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
					className: "border border-[#E5EAF1] rounded-xl bg-white p-6 sm:p-8",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-[#E5EAF1]",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-4",
								children: [logoSrc ? /* @__PURE__ */ jsx("img", {
									src: logoSrc,
									alt: `Logo ${job.companyName}`,
									className: "w-16 h-16 rounded-xl object-contain border border-[#E5EAF1] bg-white p-1.5 shrink-0",
									referrerPolicy: "no-referrer"
								}) : /* @__PURE__ */ jsx("div", {
									className: "w-16 h-16 rounded-xl border border-[#E5EAF1] bg-[#F3F6FA] flex items-center justify-center text-[#082B65] shrink-0",
									children: /* @__PURE__ */ jsx(Building2, { className: "w-7 h-7" })
								}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
									className: "text-2xl sm:text-3xl font-bold text-[#082B65] leading-snug",
									children: job.title
								}), /* @__PURE__ */ jsxs("div", {
									className: "mt-1.5 flex items-center flex-wrap gap-x-2 gap-y-1 text-sm",
									children: [
										/* @__PURE__ */ jsxs(Link, {
											to: `/perusahaan/${job.companySlug}`,
											className: "font-semibold text-[#182338] hover:text-[#082B65] inline-flex items-center gap-1",
											children: [/* @__PURE__ */ jsx("span", { children: job.companyName }), job.companyVerified && /* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4 text-[#082B65]" })]
										}),
										/* @__PURE__ */ jsx("span", {
											className: "text-[#687386]",
											"aria-hidden": "true",
											children: "·"
										}),
										/* @__PURE__ */ jsx("span", {
											className: "font-mono text-xs text-[#687386]",
											children: job.companyId
										})
									]
								})] })]
							}), /* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-2 shrink-0",
								children: [/* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: handleToggleSave,
									className: `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-semibold transition-colors ${saved ? "border-[#082B65] bg-[#082B65] text-white" : "border-[#E5EAF1] bg-white text-[#182338] hover:bg-[#F3F6FA]"}`,
									children: [/* @__PURE__ */ jsx(Bookmark, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: saved ? "Tersimpan" : "Simpan" })]
								}), /* @__PURE__ */ jsxs("button", {
									type: "button",
									onClick: handleShare,
									className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-xs font-semibold text-[#182338] hover:bg-[#F3F6FA]",
									children: [/* @__PURE__ */ jsx(Share2, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Bagikan" })]
								})]
							})]
						}),
						feedback && /* @__PURE__ */ jsx("div", {
							className: "mt-4 px-4 py-2.5 rounded-lg bg-[#F3F6FA] border border-[#E5EAF1] text-xs font-medium text-[#082B65]",
							children: feedback
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-[#E5EAF1] text-sm",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4 text-[#082B65] mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [
										/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block",
											children: "Lokasi Kerja"
										}),
										/* @__PURE__ */ jsxs("span", {
											className: "font-semibold text-[#182338]",
											children: [
												job.district,
												", ",
												job.city,
												", ",
												job.province
											]
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386] mt-0.5",
											children: job.workAddress
										})
									] })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ jsx(Briefcase, { className: "w-4 h-4 text-[#082B65] mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Jenis & Sistem Kerja"
									}), /* @__PURE__ */ jsxs("span", {
										className: "font-semibold text-[#182338]",
										children: [
											job.jobType,
											" · ",
											job.workSystem
										]
									})] })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ jsx(GraduationCap, { className: "w-4 h-4 text-[#082B65] mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Pendidikan & Rentang Umur"
									}), /* @__PURE__ */ jsxs("span", {
										className: "font-semibold text-[#182338] tabular-nums",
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
									children: [/* @__PURE__ */ jsx(Calendar, { className: "w-4 h-4 text-[#082B65] mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Publikasi & Batas Lamaran"
									}), /* @__PURE__ */ jsxs("span", {
										className: "font-semibold text-[#182338] tabular-nums",
										children: [
											formatIndonesianDate(job.publishedAt || job.createdAt),
											" — s/d ",
											formatIndonesianDate(job.deadline)
										]
									})] })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ jsx(Clock, { className: "w-4 h-4 text-[#082B65] mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Estimasi Gaji"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-semibold text-[#082B65] tabular-nums",
										children: formatSalaryRange(job.salaryMin, job.salaryMax, job.hideSalary)
									})] })]
								}),
								job.headcount && /* @__PURE__ */ jsxs("div", {
									className: "flex items-start gap-3",
									children: [/* @__PURE__ */ jsx(Users, { className: "w-4 h-4 text-[#082B65] mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Kebutuhan Tenaga Kerja"
									}), /* @__PURE__ */ jsxs("span", {
										className: "font-semibold text-[#182338] tabular-nums",
										children: [job.headcount, " orang"]
									})] })]
								})
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "pt-6 space-y-6",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
									className: "text-lg font-bold text-[#082B65] mb-2.5",
									children: "Deskripsi Pekerjaan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm sm:text-base text-[#182338] whitespace-pre-line leading-relaxed",
									children: job.description
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
									className: "text-lg font-bold text-[#082B65] mb-2.5",
									children: "Persyaratan Pelamar"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm sm:text-base text-[#182338] whitespace-pre-line leading-relaxed",
									children: job.requirements
								})] }),
								job.experience && /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
									className: "text-lg font-bold text-[#082B65] mb-1.5",
									children: "Pengalaman Kerja"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#182338]",
									children: job.experience
								})] })
							]
						})
					]
				}), related.length > 0 && /* @__PURE__ */ jsxs("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ jsx("h2", {
						className: "text-xl font-bold text-[#082B65]",
						children: "Lowongan Terkait"
					}), /* @__PURE__ */ jsx("div", {
						className: "grid grid-cols-1 md:grid-cols-2 gap-4",
						children: related.map((relJob) => /* @__PURE__ */ jsx(JobCard, { job: relJob }, relJob.id))
					})]
				})]
			}), /* @__PURE__ */ jsxs("aside", {
				className: "lg:col-span-4 space-y-5 lg:sticky lg:top-24",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4",
					children: [
						/* @__PURE__ */ jsx("h2", {
							className: "text-base font-bold text-[#082B65]",
							children: "Lamar Pekerjaan Ini"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#687386] leading-relaxed",
							children: "Lamaran dikirim langsung ke WhatsApp resmi perusahaan dengan format biodata otomatis dari profil CariKerjaan.web.id Anda."
						}),
						/* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: handleApplyWhatsapp,
							className: "w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00] transition-colors",
							children: [/* @__PURE__ */ jsx(MessageCircle, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Lamar Sekarang via WhatsApp" })]
						}),
						/* @__PURE__ */ jsxs(Link, {
							to: `/laporan?companyId=${encodeURIComponent(job.companyId)}&jobId=${encodeURIComponent(job.id)}`,
							className: "w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#687386] hover:text-[#B91C1C] hover:border-[#FECACA] transition-colors",
							children: [/* @__PURE__ */ jsx(Flag, { className: "w-3.5 h-3.5" }), /* @__PURE__ */ jsx("span", { children: "Laporkan Lowongan Bermasalah" })]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-5 space-y-3",
					children: [
						/* @__PURE__ */ jsx("h3", {
							className: "text-sm font-bold text-[#182338]",
							children: "Informasi Perusahaan"
						}),
						/* @__PURE__ */ jsx("p", {
							className: "text-sm font-semibold text-[#082B65]",
							children: job.companyName
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-xs font-mono text-[#687386]",
							children: ["ID: ", job.companyId]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-xs text-[#687386]",
							children: [
								"Status Verifikasi:",
								" ",
								/* @__PURE__ */ jsx("strong", {
									className: "text-[#182338]",
									children: job.companyVerified ? "Terverifikasi" : "Belum Terverifikasi"
								})
							]
						}),
						/* @__PURE__ */ jsx(Link, {
							to: `/perusahaan/${job.companySlug}`,
							className: "inline-block text-xs font-semibold text-[#082B65] hover:text-[#FF8A00]",
							children: "Lihat Profil Perusahaan"
						})
					]
				})]
			})]
		})]
	})] });
}
// src/components/common/StatusBadge.tsx
var STATUS_MAP = {
	draft: {
		label: "Draf",
		colorClass: "text-[#687386] bg-[#F3F6FA] border-[#E5EAF1]",
		Icon: FileEdit
	},
	pending: {
		label: "Menunggu Moderasi",
		colorClass: "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]",
		Icon: Clock
	},
	approved: {
		label: "Disetujui",
		colorClass: "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]",
		Icon: CheckCircle2
	},
	published: {
		label: "Diterbitkan",
		colorClass: "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]",
		Icon: CheckCircle2
	},
	rejected: {
		label: "Ditolak",
		colorClass: "text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]",
		Icon: XCircle
	},
	ditolak: {
		label: "Ditolak",
		colorClass: "text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]",
		Icon: XCircle
	},
	suspended: {
		label: "Ditangguhkan",
		colorClass: "text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]",
		Icon: Ban
	},
	closed: {
		label: "Ditutup",
		colorClass: "text-[#475569] bg-[#F3F6FA] border-[#E5EAF1]",
		Icon: XCircle
	},
	expired: {
		label: "Kedaluwarsa",
		colorClass: "text-[#687386] bg-[#F3F6FA] border-[#E5EAF1]",
		Icon: Clock
	},
	verified: {
		label: "Terverifikasi",
		colorClass: "text-[#082B65] bg-[#EFF6FF] border-[#BFDBFE]",
		Icon: ShieldCheck
	},
	revoked: {
		label: "Verifikasi Dicabut",
		colorClass: "text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]",
		Icon: AlertCircle
	},
	active: {
		label: "Aktif",
		colorClass: "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]",
		Icon: CheckCircle2
	},
	blocked: {
		label: "Diblokir",
		colorClass: "text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA]",
		Icon: Ban
	},
	baru: {
		label: "Baru",
		colorClass: "text-[#082B65] bg-[#EFF6FF] border-[#BFDBFE]",
		Icon: AlertCircle
	},
	sedang_diperiksa: {
		label: "Sedang Diperiksa",
		colorClass: "text-[#B45309] bg-[#FFFBEB] border-[#FDE68A]",
		Icon: Clock
	},
	ditindaklanjuti: {
		label: "Ditindaklanjuti",
		colorClass: "text-[#082B65] bg-[#F3F6FA] border-[#E5EAF1]",
		Icon: ShieldCheck
	},
	selesai: {
		label: "Selesai",
		colorClass: "text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0]",
		Icon: CheckCircle2
	}
};
function StatusBadge({ status }) {
	const entry = STATUS_MAP[status] || {
		label: status,
		colorClass: "text-[#687386] bg-[#F3F6FA] border-[#E5EAF1]",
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Perusahaan" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65]",
						children: "Daftar Perusahaan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1 mb-6",
						children: "Periksa profil perusahaan, lokasi, ID CKWI, dan lowongan aktif yang tersedia."
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "bg-white border border-[#E5EAF1] rounded-xl p-2.5 flex flex-col sm:flex-row gap-2",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex-1 flex items-center gap-2 px-3 py-2",
							children: [/* @__PURE__ */ jsx(Search, { className: "w-4 h-4 text-[#687386]" }), /* @__PURE__ */ jsx("input", {
								type: "text",
								value: queryText,
								onChange: (e) => setQueryText(e.target.value),
								placeholder: "Cari nama perusahaan atau ID CKWI...",
								"aria-label": "Cari nama perusahaan atau ID CKWI",
								className: "w-full text-sm focus:outline-none"
							})]
						}), /* @__PURE__ */ jsxs("select", {
							value: province,
							onChange: (e) => setProvince(e.target.value),
							"aria-label": "Filter wilayah provinsi",
							className: "sm:w-56 px-3 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white",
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
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: `${company.companyName} (${company.companyId})`,
		description: `Profil resmi ${company.companyName} di ${company.city}, ${company.province}. Cek status verifikasi dan daftar lowongan kerja aktif.`,
		canonicalPath: `/perusahaan/${company.slug}`,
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
	}), /* @__PURE__ */ jsxs("div", {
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
				className: "border border-[#E5EAF1] rounded-xl bg-white p-6 sm:p-8",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-[#E5EAF1]",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-start gap-4",
						children: [logoSrc ? /* @__PURE__ */ jsx("img", {
							src: logoSrc,
							alt: `Logo ${company.companyName}`,
							className: "w-20 h-20 rounded-xl object-contain border border-[#E5EAF1] bg-white p-1.5 shrink-0",
							referrerPolicy: "no-referrer"
						}) : /* @__PURE__ */ jsx("div", {
							className: "w-20 h-20 rounded-xl border border-[#E5EAF1] bg-[#F3F6FA] flex items-center justify-center text-[#082B65]",
							children: /* @__PURE__ */ jsx(Building2, { className: "w-8 h-8" })
						}), /* @__PURE__ */ jsxs("div", { children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center flex-wrap gap-2",
								children: [/* @__PURE__ */ jsx("h1", {
									className: "text-2xl sm:text-3xl font-bold text-[#082B65]",
									children: company.companyName
								}), company.verificationStatus === "verified" && /* @__PURE__ */ jsx(ShieldCheck, { className: "w-5 h-5 text-[#082B65]" })]
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-sm font-mono text-[#687386] mt-1",
								children: ["ID Perusahaan: ", /* @__PURE__ */ jsx("span", {
									className: "font-semibold text-[#182338]",
									children: company.companyId
								})]
							}),
							/* @__PURE__ */ jsx("div", {
								className: "mt-2",
								children: /* @__PURE__ */ jsx(StatusBadge, { status: company.verificationStatus })
							})
						] })]
					}), /* @__PURE__ */ jsx(Link, {
						to: `/laporan?companyId=${encodeURIComponent(company.companyId)}`,
						className: "px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#687386] hover:text-[#B91C1C] hover:border-[#FECACA] self-start sm:self-center",
						children: "Laporkan Perusahaan Ini"
					})]
				}), /* @__PURE__ */ jsxs("div", {
					className: "grid grid-cols-1 md:grid-cols-3 gap-6 pt-6",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2 space-y-4",
						children: [/* @__PURE__ */ jsx("h2", {
							className: "text-lg font-bold text-[#182338]",
							children: "Tentang Perusahaan"
						}), /* @__PURE__ */ jsx("p", {
							className: "text-sm sm:text-base text-[#182338] whitespace-pre-line leading-relaxed",
							children: company.description
						})]
					}), /* @__PURE__ */ jsxs("div", {
						className: "space-y-4 bg-[#F3F6FA] border border-[#E5EAF1] rounded-xl p-5 text-sm",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4 text-[#082B65] mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [
									/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Lokasi"
									}),
									/* @__PURE__ */ jsxs("span", {
										className: "font-medium text-[#182338]",
										children: [
											company.district,
											", ",
											company.city,
											", ",
											company.province
										]
									}),
									/* @__PURE__ */ jsx("p", {
										className: "text-xs text-[#687386] mt-0.5",
										children: company.address
									})
								] })]
							}),
							isSafeHttpUrl(company.website) && /* @__PURE__ */ jsxs("div", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(Globe, { className: "w-4 h-4 text-[#082B65] mt-1 shrink-0" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
									className: "text-xs text-[#687386] block",
									children: "Website Resmi"
								}), /* @__PURE__ */ jsx("a", {
									href: company.website,
									target: "_blank",
									rel: "noopener noreferrer",
									className: "text-sm font-semibold text-[#082B65] hover:underline break-all",
									children: company.website
								})] })]
							}),
							socialLinks.length > 0 && /* @__PURE__ */ jsxs("div", {
								className: "pt-2 border-t border-[#E5EAF1]",
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-xs text-[#687386] block mb-2",
									children: "Media Sosial"
								}), /* @__PURE__ */ jsx("div", {
									className: "flex flex-wrap gap-2",
									children: socialLinks.map((soc) => /* @__PURE__ */ jsx("a", {
										href: soc.url,
										target: "_blank",
										rel: "noopener noreferrer",
										className: "px-3 py-1 rounded-md bg-white border border-[#E5EAF1] text-xs font-semibold text-[#082B65] hover:bg-[#082B65] hover:text-white transition-colors",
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
					className: "text-xl font-bold text-[#082B65]",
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
	})] });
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Artikel" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65]",
						children: "Artikel & Panduan Karir"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
						children: "Wawasan seputar dunia kerja, penyusunan lamaran, dan pengembangan profesional."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
				rows: 3,
				variant: "cards"
			}) : articles.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "Belum Ada Artikel Diterbitkan",
				description: "Artikel panduan karir yang diterbitkan melalui CMS admin akan muncul di halaman ini."
			}) : /* @__PURE__ */ jsx("div", {
				className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6",
				children: articles.map((art) => /* @__PURE__ */ jsxs("article", {
					className: "border border-[#E5EAF1] rounded-xl bg-white overflow-hidden flex flex-col justify-between",
					children: [/* @__PURE__ */ jsxs("div", { children: [art.thumbnailUrl && /* @__PURE__ */ jsx("img", {
						src: art.thumbnailUrl,
						alt: art.title,
						className: "w-full h-44 object-cover border-b border-[#E5EAF1]",
						referrerPolicy: "no-referrer"
					}), /* @__PURE__ */ jsxs("div", {
						className: "p-5",
						children: [
							/* @__PURE__ */ jsxs("p", {
								className: "text-xs text-[#687386]",
								children: [
									art.author,
									" · ",
									formatIndonesianDate(art.publishedAt || art.createdAt)
								]
							}),
							/* @__PURE__ */ jsx(Link, {
								to: `/artikel/${art.slug}`,
								className: "block text-lg font-bold text-[#182338] hover:text-[#082B65] mt-2 leading-snug",
								children: art.title
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] mt-2 line-clamp-3 leading-relaxed",
								children: art.summary
							})
						]
					})] }), /* @__PURE__ */ jsx("div", {
						className: "px-5 pb-5",
						children: /* @__PURE__ */ jsx(Link, {
							to: `/artikel/${art.slug}`,
							className: "text-sm font-semibold text-[#082B65] hover:text-[#FF8A00]",
							children: "Baca Selengkapnya"
						})
					})]
				}, art.id))
			})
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
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { variant: "detail" })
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
				url: `${SITE_CONFIG.domain}${SITE_CONFIG.logoHorizontal}`
			}
		}
	};
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: article.metaTitle || article.title,
		description: article.metaDescription || article.summary,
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
				className: "space-y-3 pb-6 border-b border-[#E5EAF1]",
				children: [
					/* @__PURE__ */ jsxs("p", {
						className: "text-xs text-[#687386]",
						children: [
							article.author,
							" · ",
							formatIndonesianDate(article.publishedAt || article.createdAt)
						]
					}),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-4xl font-extrabold text-[#082B65] leading-tight",
						children: article.title
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-base text-[#687386] leading-relaxed",
						children: article.summary
					})
				]
			}),
			article.thumbnailUrl && /* @__PURE__ */ jsx("div", {
				className: "my-6 rounded-xl overflow-hidden border border-[#E5EAF1]",
				children: /* @__PURE__ */ jsx("img", {
					src: article.thumbnailUrl,
					alt: article.title,
					className: "w-full max-h-[420px] object-cover",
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Pengumuman" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65]",
						children: "Pengumuman Resmi"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
						children: "Pemberitahuan penting terkait operasional layanan, pembaruan sistem, dan informasi rekrutmen."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: loading ? /* @__PURE__ */ jsx(LoadingSkeleton, {
				rows: 3,
				variant: "cards"
			}) : items.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
				title: "Belum Ada Pengumuman",
				description: "Pengumuman resmi yang diterbitkan administrator akan tampil di sini."
			}) : /* @__PURE__ */ jsx("div", {
				className: "space-y-4",
				children: items.map((item) => /* @__PURE__ */ jsxs("article", {
					className: "border border-[#E5EAF1] rounded-xl bg-white p-5 sm:p-6 flex flex-col sm:flex-row gap-5",
					children: [item.imageUrl && /* @__PURE__ */ jsx("img", {
						src: item.imageUrl,
						alt: item.title,
						className: "w-full sm:w-44 h-28 object-cover rounded-lg border border-[#E5EAF1] shrink-0",
						referrerPolicy: "no-referrer"
					}), /* @__PURE__ */ jsxs("div", {
						className: "flex-1",
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center gap-2 text-xs text-[#687386]",
								children: [
									/* @__PURE__ */ jsx(Megaphone, { className: "w-3.5 h-3.5 text-[#FF8A00]" }),
									/* @__PURE__ */ jsxs("span", {
										className: "capitalize font-semibold text-[#082B65]",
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
								className: "block text-lg font-bold text-[#182338] hover:text-[#082B65] mt-1.5",
								children: item.title
							}),
							/* @__PURE__ */ jsx(Link, {
								to: `/pengumuman/${item.slug}`,
								className: "inline-block mt-3 text-sm font-semibold text-[#082B65] hover:text-[#FF8A00]",
								children: "Baca Pengumuman"
							})
						]
					})]
				}, item.id))
			})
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
		children: /* @__PURE__ */ jsx(LoadingSkeleton, { variant: "detail" })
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
		canonicalPath: `/pengumuman/${item.slug}`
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
				className: "pb-6 border-b border-[#E5EAF1]",
				children: [/* @__PURE__ */ jsxs("p", {
					className: "text-xs font-semibold text-[#FF8A00] capitalize",
					children: [
						"Prioritas ",
						item.priority,
						" · ",
						formatIndonesianDate(item.publishedAt || item.createdAt)
					]
				}), /* @__PURE__ */ jsx("h1", {
					className: "text-2xl sm:text-3xl font-extrabold text-[#082B65] mt-2",
					children: item.title
				})]
			}),
			item.imageUrl && /* @__PURE__ */ jsx("div", {
				className: "my-6 rounded-xl overflow-hidden border border-[#E5EAF1]",
				children: /* @__PURE__ */ jsx("img", {
					src: item.imageUrl,
					alt: item.title,
					className: "w-full max-h-[420px] object-cover",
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
async function uploadPublicImageToCloudinary(fileOrBlob, subFolder) {
	if (fileOrBlob instanceof File) {
		const validationError = validatePublicImageFile(fileOrBlob);
		if (validationError) throw new Error(validationError);
	} else if (fileOrBlob.size > CLOUDINARY_CONFIG.maxImageSizeBytes) throw new Error("Ukuran gambar maksimal 5 MB.");
	const formData = new FormData();
	formData.append("file", fileOrBlob);
	formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
	formData.append("tags", subFolder);
	const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`;
	const response = await fetch(endpoint, {
		method: "POST",
		body: formData
	});
	if (!response.ok) {
		const errorPayload = await response.json().catch(() => ({}));
		throw new Error(errorPayload?.error?.message || "Gagal mengunggah gambar ke Cloudinary.");
	}
	const data = await response.json();
	return {
		secureUrl: data.secure_url,
		publicId: data.public_id,
		resourceType: data.resource_type || "image",
		format: data.format || "jpg"
	};
}
async function uploadCvToCloudinary(file) {
	const validationError = validateCvFile(file);
	if (validationError) throw new Error(validationError);
	const resourceType = file.type === "application/pdf" ? "raw" : "image";
	const formData = new FormData();
	formData.append("file", file);
	formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
	formData.append("tags", "cv");
	const uploadResponse = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/${resourceType}/upload`, {
		method: "POST",
		body: formData
	});
	const uploadData = await uploadResponse.json().catch(() => ({}));
	if (!uploadResponse.ok || !uploadData.secure_url) throw new Error(uploadData?.error?.message || "Gagal mengunggah dokumen CV ke Cloudinary.");
	return {
		cvUrl: uploadData.secure_url,
		cvPublicId: uploadData.public_id,
		cvFileName: file.name,
		cvResourceType: uploadData.resource_type || resourceType,
		cvFormat: uploadData.format || (file.type === "application/pdf" ? "pdf" : "jpg")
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
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60",
		role: "dialog",
		"aria-modal": "true",
		"aria-label": title,
		children: /* @__PURE__ */ jsxs("div", {
			className: "bg-white border border-[#E5EAF1] rounded-xl max-w-md w-full p-6 shadow-xl",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1]",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-base font-bold text-[#182338]",
						children: title
					}), /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onCancel,
						className: "w-8 h-8 rounded-lg flex items-center justify-center text-[#687386] hover:bg-[#F3F6FA]",
						"aria-label": "Tutup editor gambar",
						children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
					})]
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-xs text-[#687386] mt-3 mb-4",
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
						className: `w-[280px] h-[280px] border border-[#E5EAF1] cursor-grab active:cursor-grabbing touch-none ${circular ? "rounded-full" : "rounded-xl"}`
					})
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-5 flex items-center gap-3",
					children: [
						/* @__PURE__ */ jsx(ZoomOut, { className: "w-4 h-4 text-[#687386]" }),
						/* @__PURE__ */ jsx("input", {
							type: "range",
							min: "1",
							max: "2.8",
							step: "0.05",
							value: zoom,
							onChange: (e) => setZoom(Number(e.target.value)),
							"aria-label": "Pembesaran gambar",
							className: "flex-1 accent-[#082B65]"
						}),
						/* @__PURE__ */ jsx(ZoomIn, { className: "w-4 h-4 text-[#687386]" })
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "mt-6 flex items-center justify-end gap-3",
					children: [/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onCancel,
						className: "px-4 py-2 rounded-lg border border-[#E5EAF1] text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]",
						children: "Batal"
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						onClick: handleExport,
						className: "inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C]",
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
		setError(null);
		try {
			const res = await uploadPublicImageToCloudinary(blob, subFolder);
			onUploaded({
				secureUrl: res.secureUrl,
				publicId: res.publicId
			});
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal mengunggah gambar.");
		} finally {
			setUploading(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ jsx("label", {
				className: "block text-sm font-semibold text-[#182338]",
				children: label
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-4 flex-wrap",
				children: [valueUrl ? /* @__PURE__ */ jsx("img", {
					src: valueUrl,
					alt: label,
					className: `w-20 h-20 object-cover border border-[#E5EAF1] bg-[#F3F6FA] ${circular ? "rounded-full" : "rounded-xl"}`,
					referrerPolicy: "no-referrer"
				}) : /* @__PURE__ */ jsx("div", {
					className: `w-20 h-20 border border-dashed border-[#E5EAF1] bg-[#F3F6FA] flex items-center justify-center text-xs text-[#687386] ${circular ? "rounded-full" : "rounded-xl"}`,
					children: "Kosong"
				}), /* @__PURE__ */ jsxs("div", {
					className: "space-y-1.5",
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
							className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5EAF1] bg-white text-sm font-medium text-[#082B65] hover:bg-[#F3F6FA] transition-colors",
							children: [uploading ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ jsx(Upload, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: uploading ? "Mengunggah..." : valueUrl ? "Ganti Gambar" : "Pilih Gambar" })]
						}),
						helperText && /* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#687386]",
							children: helperText
						})
					]
				})]
			}),
			error && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-[#B91C1C] font-medium",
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
		try {
			onUploaded(await uploadCvToCloudinary(file));
		} catch (err) {
			setError(err instanceof Error ? err.message : "Gagal mengunggah dokumen CV.");
		} finally {
			setUploading(false);
		}
	};
	return /* @__PURE__ */ jsxs("div", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ jsx("label", {
				className: "block text-sm font-semibold text-[#182338]",
				children: "Unggah Dokumen CV (Opsional, Privat di Profil)"
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] rounded-xl p-4 bg-[#F3F6FA] flex flex-col sm:flex-row sm:items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "space-y-1",
						children: [currentFileName ? /* @__PURE__ */ jsxs("p", {
							className: "text-sm font-medium text-[#15803D] flex items-center gap-1.5",
							children: [/* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsxs("span", { children: ["CV tersimpan: ", currentFileName] })]
						}) : /* @__PURE__ */ jsx("p", {
							className: "text-sm text-[#182338]",
							children: "Belum ada file CV diunggah."
						}), /* @__PURE__ */ jsx("p", {
							className: "text-xs text-[#687386]",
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
						className: "inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0",
						children: [uploading ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ jsx(Upload, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: uploading ? "Mengunggah CV..." : currentFileName ? "Perbarui CV" : "Pilih File CV" })]
					})
				]
			}),
			error && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-[#B91C1C] font-medium",
				children: error
			})
		]
	});
}
// src/pages/ReportPage.tsx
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Pelaporan" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65]",
						children: "Sistem Pelaporan & Keamanan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
						children: "Bantu kami menjaga keamanan ekosistem kerja dengan melaporkan dugaan penipuan atau perusahaan bermasalah."
					})
				]
			})
		}),
		/* @__PURE__ */ jsx("section", {
			className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10",
			children: reportId ? /* @__PURE__ */ jsxs("div", {
				className: "border border-[#BBF7D0] rounded-xl bg-[#F0FDF4] p-8 text-center space-y-3",
				children: [
					/* @__PURE__ */ jsx(CheckCircle2, { className: "w-10 h-10 text-[#15803D] mx-auto" }),
					/* @__PURE__ */ jsx("h2", {
						className: "text-xl font-bold text-[#15803D]",
						children: "Laporan Berhasil Diterima"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#182338]",
						children: "Terima kasih telah melaporkan. Tim administrator akan meninjau laporan Anda dengan nomor referensi:"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-base font-mono font-bold text-[#082B65]",
						children: reportId
					})
				]
			}) : /* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] rounded-xl bg-white p-6 sm:p-8 space-y-6",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] rounded-xl p-4 bg-[#F3F6FA] flex items-start gap-3",
					children: [/* @__PURE__ */ jsx(ShieldAlert, { className: "w-5 h-5 text-[#FF8A00] shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("p", {
						className: "text-xs text-[#687386] leading-relaxed",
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
									className: "block text-sm font-semibold text-[#182338] mb-1.5",
									children: "ID Perusahaan (CKWI-XXXXXXXX) *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-companyId",
									type: "text",
									required: true,
									value: companyId,
									onChange: (e) => setCompanyId(e.target.value.toUpperCase()),
									placeholder: "CKWI-12345678",
									className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm font-mono"
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-jobId",
									className: "block text-sm font-semibold text-[#182338] mb-1.5",
									children: "ID Lowongan (Opsional)"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-jobId",
									type: "text",
									value: jobId,
									onChange: (e) => setJobId(e.target.value),
									placeholder: "ID lowongan terkait jika ada",
									className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-name",
									className: "block text-sm font-semibold text-[#182338] mb-1.5",
									children: "Nama Pelapor *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-name",
									type: "text",
									required: true,
									value: reporterName,
									onChange: (e) => setReporterName(e.target.value),
									className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "rep-email",
									className: "block text-sm font-semibold text-[#182338] mb-1.5",
									children: "Email Pelapor *"
								}), /* @__PURE__ */ jsx("input", {
									id: "rep-email",
									type: "email",
									required: true,
									value: reporterEmail,
									onChange: (e) => setReporterEmail(e.target.value),
									className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "rep-category",
							className: "block text-sm font-semibold text-[#182338] mb-1.5",
							children: "Kategori Laporan *"
						}), /* @__PURE__ */ jsx("select", {
							id: "rep-category",
							value: category,
							onChange: (e) => setCategory(e.target.value),
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white",
							children: REPORT_CATEGORIES.map((cat) => /* @__PURE__ */ jsx("option", {
								value: cat,
								children: cat
							}, cat))
						})] }),
						/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "rep-desc",
							className: "block text-sm font-semibold text-[#182338] mb-1.5",
							children: "Deskripsi Laporan & Kronologi *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "rep-desc",
							rows: 5,
							required: true,
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "Jelaskan kronologi kejadian, bukti percakapan, atau ketidaksesuaian informasi secara rinci...",
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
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
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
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
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
							})]
						}),
						error && /* @__PURE__ */ jsx("p", {
							className: "text-sm text-[#B91C1C] font-medium bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3",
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
// src/pages/StaticAndLegalPages.tsx
function AboutPage() {
	return /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsx(SeoHead, {
			title: "Tentang Kami — CariKerjaan.web.id",
			description: "Mengenal CariKerjaan.web.id, platform portal lowongan kerja Indonesia yang dibangun oleh Denis di Indramayu, Jawa Barat untuk menghubungkan pencari kerja dan perusahaan terpercaya.",
			canonicalPath: "/tentang-kami"
		}),
		/* @__PURE__ */ jsx("section", {
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Tentang Kami" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl sm:text-4xl font-bold text-[#082B65]",
						children: "Tentang CariKerjaan.web.id"
					}),
					/* @__PURE__ */ jsxs("p", {
						className: "text-base text-[#687386] mt-2 max-w-2xl leading-relaxed",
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
							className: "text-xl font-bold text-[#082B65]",
							children: "Visi & Latar Belakang Platform"
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#182338] leading-relaxed",
							children: [
								"CariKerjaan.web.id didirikan dan dikembangkan oleh ",
								/* @__PURE__ */ jsx("strong", { children: SITE_CONFIG.creator }),
								" yang berbasis di ",
								/* @__PURE__ */ jsx("strong", { children: SITE_CONFIG.location }),
								". Platform ini hadir untuk menjawab kebutuhan masyarakat Indonesia akan portal informasi lowongan kerja yang bersih dari iklan penipuan, jelas identitas perusahaannya, serta mudah menghubungkan pelamar langsung kepada pihak rekrutmen resmi."
							]
						}),
						/* @__PURE__ */ jsxs("p", {
							className: "text-sm text-[#687386] leading-relaxed",
							children: [
								"Setiap perusahaan yang bergabung memperoleh ID perusahaan unik berformat ",
								/* @__PURE__ */ jsx("span", {
									className: "font-mono font-semibold text-[#082B65]",
									children: "CKWI-XXXXXXXX"
								}),
								" yang memudahkan pelacakan akuntabilitas, verifikasi profil instansi, dan perlindungan pelamar dari praktik rekrutmen ilegal."
							]
						})
					]
				}), /* @__PURE__ */ jsxs("div", {
					className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-6 space-y-4",
					children: [/* @__PURE__ */ jsx("h3", {
						className: "text-base font-bold text-[#082B65]",
						children: "Standar Keamanan & Moderasi"
					}), /* @__PURE__ */ jsxs("ul", {
						className: "space-y-3 text-sm text-[#182338]",
						children: [
							/* @__PURE__ */ jsxs("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4 text-[#FF8A00] shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: "Setiap lowongan melewati peninjauan administrator sebelum tayang ke publik." })]
							}),
							/* @__PURE__ */ jsxs("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(CheckCircle2, { className: "w-4 h-4 text-[#082B65] shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: "Data pribadi pelamar dan berkas CV tersimpan terpisah dan tidak dibuka untuk publik." })]
							}),
							/* @__PURE__ */ jsxs("li", {
								className: "flex items-start gap-2.5",
								children: [/* @__PURE__ */ jsx(UserCheck, { className: "w-4 h-4 text-[#082B65] shrink-0 mt-0.5" }), /* @__PURE__ */ jsx("span", { children: "Pemisahan peran akun antara Pencari Kerja dan Penerbit Lowongan secara permanen." })]
							})
						]
					})]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "border-t border-[#E5EAF1] pt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h3", {
					className: "text-lg font-bold text-[#082B65]",
					children: "Mulai Langkah Karir atau Rekrutmen Anda"
				}), /* @__PURE__ */ jsx("p", {
					className: "text-sm text-[#687386] mt-1",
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
						children: [/* @__PURE__ */ jsx(Building2, { className: "w-4 h-4" }), "Daftar Sekarang"]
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-5xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kontak" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65]",
						children: "Hubungi Kami"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-2 max-w-2xl",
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
						className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsx("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] text-[#082B65] flex items-center justify-center",
								children: /* @__PURE__ */ jsx(MessageCircle, { className: "w-5 h-5" })
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338]",
								children: "WhatsApp Resmi Admin"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] tabular-nums",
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
						className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsx("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] text-[#082B65] flex items-center justify-center",
								children: /* @__PURE__ */ jsx(Mail, { className: "w-5 h-5" })
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338]",
								children: "Email Resmi"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386] break-all",
								children: SITE_CONFIG.email
							}),
							/* @__PURE__ */ jsxs("a", {
								href: `mailto:${SITE_CONFIG.email}`,
								className: "inline-flex items-center gap-1.5 text-sm font-semibold text-[#082B65] hover:underline",
								children: [/* @__PURE__ */ jsx("span", { children: "Kirim Email" }), /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4" })]
							})
						]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-3",
						children: [
							/* @__PURE__ */ jsx("div", {
								className: "w-10 h-10 rounded-lg bg-[#F3F6FA] text-[#082B65] flex items-center justify-center",
								children: /* @__PURE__ */ jsx(MapPin, { className: "w-5 h-5" })
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338]",
								children: "Lokasi Operasional"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-sm text-[#687386]",
								children: SITE_CONFIG.location
							}),
							/* @__PURE__ */ jsxs("p", {
								className: "text-xs text-[#687386]",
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kebijakan Privasi" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65]",
						children: "Kebijakan Privasi"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Syarat & Ketentuan" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65]",
						children: "Syarat & Ketentuan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Disclaimer" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65]",
						children: "Disclaimer"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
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
			className: "bg-[#F3F6FA] border-b border-[#E5EAF1] py-8",
			children: /* @__PURE__ */ jsxs("div", {
				className: "max-w-4xl mx-auto px-4 sm:px-6 lg:px-8",
				children: [
					/* @__PURE__ */ jsx(Breadcrumb, { items: [{
						label: "Beranda",
						to: "/beranda"
					}, { label: "Kebijakan Pelaporan" }] }),
					/* @__PURE__ */ jsx("h1", {
						className: "text-3xl font-bold text-[#082B65]",
						children: "Kebijakan Pelaporan"
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1",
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
				className: "text-3xl font-bold text-[#082B65]",
				children: "Halaman Tidak Ditemukan"
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#687386] max-w-md mx-auto leading-relaxed",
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
					className: "px-5 py-2.5 rounded-lg border border-[#E5EAF1] text-[#182338] text-sm font-semibold hover:bg-[#F3F6FA] transition-colors",
					children: "Cari Lowongan"
				})]
			})
		]
	})] });
}
// src/components/forms/JobSeekerProfileForm.tsx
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
		if (whatsapp.replace(/\D/g, "").length < 8) {
			setError("Nomor WhatsApp tidak valid.");
			return;
		}
		if (!photoUrl) {
			setError("Foto profil formal wajib diunggah.");
			return;
		}
		setSaving(true);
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
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: handleSubmit,
		className: "space-y-6",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] rounded-xl p-4 bg-[#F3F6FA]",
				children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-between text-sm mb-2",
						children: [/* @__PURE__ */ jsx("span", {
							className: "font-semibold text-[#182338]",
							children: "Kelengkapan Profil"
						}), /* @__PURE__ */ jsxs("span", {
							className: "font-bold text-[#082B65] tabular-nums",
							children: [completeness, "%"]
						})]
					}),
					/* @__PURE__ */ jsx("div", {
						className: "w-full h-2.5 bg-white border border-[#E5EAF1] rounded-full overflow-hidden",
						children: /* @__PURE__ */ jsx("div", {
							className: "h-full bg-[#FF8A00] transition-all duration-300",
							style: { width: `${completeness}%` }
						})
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-xs text-[#687386] mt-2",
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
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Nama Lengkap *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-fullName",
						type: "text",
						required: true,
						value: fullName,
						onChange: (e) => setFullName(e.target.value),
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-gender",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Jenis Kelamin *"
					}), /* @__PURE__ */ jsxs("select", {
						id: "js-gender",
						value: gender,
						onChange: (e) => setGender(e.target.value),
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white",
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
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Tempat Lahir *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-birthPlace",
						type: "text",
						required: true,
						value: birthPlace,
						onChange: (e) => setBirthPlace(e.target.value),
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "grid grid-cols-3 gap-3",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "col-span-2",
							children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "js-birthDate",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Tanggal Lahir *"
							}), /* @__PURE__ */ jsx("input", {
								id: "js-birthDate",
								type: "date",
								required: true,
								value: birthDate,
								onChange: (e) => setBirthDate(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
							})]
						}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "js-age",
							className: "block text-sm font-semibold text-[#182338] mb-1.5",
							children: "Umur"
						}), /* @__PURE__ */ jsx("input", {
							id: "js-age",
							type: "text",
							readOnly: true,
							value: computedAge > 0 ? `${computedAge} th` : "-",
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] bg-[#F3F6FA] text-sm text-[#687386] tabular-nums"
						})] })]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-education",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Pendidikan Terakhir *"
					}), /* @__PURE__ */ jsx("select", {
						id: "js-education",
						value: education,
						onChange: (e) => setEducation(e.target.value),
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white",
						children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsx("option", {
							value: lvl,
							children: lvl
						}, lvl))
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-whatsapp",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Nomor WhatsApp Aktif *"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-whatsapp",
						type: "tel",
						required: true,
						value: whatsapp,
						onChange: (e) => setWhatsapp(e.target.value),
						placeholder: "08xxxxxxxxxx",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "js-address",
							className: "block text-sm font-semibold text-[#182338] mb-1.5",
							children: "Alamat Domisili Lengkap *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "js-address",
							rows: 2,
							required: true,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "pt-4 border-t border-[#E5EAF1] space-y-4",
				children: [
					/* @__PURE__ */ jsx("h3", {
						className: "text-sm font-bold text-[#082B65]",
						children: "Informasi Tambahan (Opsional)"
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-skills",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Keahlian (pisahkan dengan koma)"
					}), /* @__PURE__ */ jsx("input", {
						id: "js-skills",
						type: "text",
						value: skillsText,
						onChange: (e) => setSkillsText(e.target.value),
						placeholder: "Contoh: Microsoft Excel, Administrasi Perkantoran, Akuntansi Dasar",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-workExp",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Pengalaman Kerja"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-workExp",
						rows: 3,
						value: workExperience,
						onChange: (e) => setWorkExperience(e.target.value),
						placeholder: "Tuliskan pengalaman kerja sebelumnya beserta jabatan dan durasi...",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-internExp",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Pengalaman Magang"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-internExp",
						rows: 2,
						value: internshipExperience,
						onChange: (e) => setInternshipExperience(e.target.value),
						placeholder: "Tuliskan pengalaman magang atau praktik kerja jika ada...",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "js-bio",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Deskripsi Singkat Diri"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "js-bio",
						rows: 3,
						value: bio,
						onChange: (e) => setBio(e.target.value),
						placeholder: "Ringkasan profil singkat mengenai minat dan kesiapan kerja Anda...",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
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
				className: "text-sm text-[#B91C1C] font-medium bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3",
				children: error
			}),
			successMessage && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#15803D] font-medium bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-4 py-3",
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
		if (whatsapp.replace(/\D/g, "").length < 8) {
			setError("Nomor WhatsApp perusahaan tidak valid.");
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
		setSaving(true);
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
	return /* @__PURE__ */ jsxs("form", {
		onSubmit: handleSubmit,
		className: "space-y-6",
		children: [
			initialProfile?.companyId && /* @__PURE__ */ jsxs("div", {
				className: "border border-[#E5EAF1] rounded-xl p-4 bg-[#F3F6FA] flex items-center justify-between flex-wrap gap-2",
				children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
					className: "text-xs text-[#687386] block",
					children: "ID Perusahaan Unik"
				}), /* @__PURE__ */ jsx("span", {
					className: "text-base font-mono font-bold text-[#082B65]",
					children: initialProfile.companyId
				})] }), /* @__PURE__ */ jsx("span", {
					className: "text-xs text-[#687386]",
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
							className: "block text-sm font-semibold text-[#182338] mb-1.5",
							children: "Nama Perusahaan / Instansi *"
						}), /* @__PURE__ */ jsx("input", {
							id: "emp-name",
							type: "text",
							required: true,
							value: companyName,
							onChange: (e) => setCompanyName(e.target.value),
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
						})]
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "emp-address",
							className: "block text-sm font-semibold text-[#182338] mb-1.5",
							children: "Alamat Lengkap *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "emp-address",
							rows: 2,
							required: true,
							value: address,
							onChange: (e) => setAddress(e.target.value),
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
						})]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-province",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Provinsi *"
					}), /* @__PURE__ */ jsx("select", {
						id: "emp-province",
						value: province,
						onChange: (e) => setProvince(e.target.value),
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white",
						children: INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsx("option", {
							value: prov,
							children: prov
						}, prov))
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-city",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Kabupaten / Kota *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-city",
						type: "text",
						required: true,
						value: city,
						onChange: (e) => setCity(e.target.value),
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-district",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Kecamatan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-district",
						type: "text",
						required: true,
						value: district,
						onChange: (e) => setDistrict(e.target.value),
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-phone",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Nomor Telepon Perusahaan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-phone",
						type: "tel",
						required: true,
						value: phone,
						onChange: (e) => setPhone(e.target.value),
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-whatsapp",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Nomor WhatsApp Perusahaan *"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-whatsapp",
						type: "tel",
						required: true,
						value: whatsapp,
						onChange: (e) => setWhatsapp(e.target.value),
						placeholder: "08xxxxxxxxxx",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-website",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Website Perusahaan (Opsional)"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-website",
						type: "url",
						value: website,
						onChange: (e) => setWebsite(e.target.value),
						placeholder: "https://perusahaan.co.id",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "md:col-span-2",
						children: [/* @__PURE__ */ jsx("label", {
							htmlFor: "emp-desc",
							className: "block text-sm font-semibold text-[#182338] mb-1.5",
							children: "Deskripsi Profil Perusahaan *"
						}), /* @__PURE__ */ jsx("textarea", {
							id: "emp-desc",
							rows: 4,
							required: true,
							value: description,
							onChange: (e) => setDescription(e.target.value),
							placeholder: "Jelaskan bidang usaha, budaya kerja, dan profil singkat perusahaan...",
							className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
						})]
					})
				]
			}),
			/* @__PURE__ */ jsxs("div", {
				className: "pt-4 border-t border-[#E5EAF1] grid grid-cols-1 md:grid-cols-2 gap-4",
				children: [
					/* @__PURE__ */ jsx("h3", {
						className: "md:col-span-2 text-sm font-bold text-[#082B65]",
						children: "Media Sosial Perusahaan (Opsional)"
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-ig",
						className: "block text-xs font-semibold text-[#182338] mb-1",
						children: "Instagram"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-ig",
						type: "text",
						value: instagram,
						onChange: (e) => setInstagram(e.target.value),
						placeholder: "https://instagram.com/...",
						className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-tt",
						className: "block text-xs font-semibold text-[#182338] mb-1",
						children: "TikTok"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-tt",
						type: "text",
						value: tiktok,
						onChange: (e) => setTiktok(e.target.value),
						placeholder: "https://tiktok.com/@...",
						className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-fb",
						className: "block text-xs font-semibold text-[#182338] mb-1",
						children: "Facebook"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-fb",
						type: "text",
						value: facebook,
						onChange: (e) => setFacebook(e.target.value),
						placeholder: "https://facebook.com/...",
						className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "emp-x",
						className: "block text-xs font-semibold text-[#182338] mb-1",
						children: "X / Twitter"
					}), /* @__PURE__ */ jsx("input", {
						id: "emp-x",
						type: "text",
						value: twitter,
						onChange: (e) => setTwitter(e.target.value),
						placeholder: "https://x.com/...",
						className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
					})] })
				]
			}),
			error && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#B91C1C] font-medium bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3",
				children: error
			}),
			successMessage && /* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#15803D] font-medium bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg px-4 py-3",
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
		children: [loading ? /* @__PURE__ */ jsx(Loader2, { className: "w-4 h-4 animate-spin" }) : /* @__PURE__ */ jsx(LogIn, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: loading ? "Menghubungkan ke Google..." : label })]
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
			className: "border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8 space-y-6",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsx("h1", {
						className: "text-2xl font-bold text-[#082B65]",
						children: "Masuk ke CariKerjaan.web.id"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] leading-relaxed",
						children: "Masuk menggunakan akun Google yang sudah terdaftar sebagai Pencari Kerja atau Penerbit Lowongan."
					})]
				}),
				/* @__PURE__ */ jsx(GoogleButton, {
					label: "Masuk dengan Google",
					loading: submitting,
					onClick: handleLogin
				}),
				authError && /* @__PURE__ */ jsx("div", {
					className: "border border-[#FECACA] bg-[#FEF2F2] rounded-lg p-4 text-sm text-[#B91C1C]",
					children: authError
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "border-t border-[#E5EAF1] pt-5 space-y-3 text-sm text-[#687386]",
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
			className: "border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8 space-y-6",
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-2",
					children: [/* @__PURE__ */ jsx("h1", {
						className: "text-2xl sm:text-3xl font-bold text-[#082B65]",
						children: "Daftar Akun CariKerjaan.web.id"
					}), /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] leading-relaxed",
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
						className: `text-left border rounded-xl p-5 transition-colors ${selectedRole === "job_seeker" ? "border-[#082B65] bg-[#F3F6FA] ring-2 ring-[#082B65]/20" : "border-[#E5EAF1] bg-white hover:border-[#082B65]/40"}`,
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between mb-3",
								children: [/* @__PURE__ */ jsx("div", {
									className: "w-10 h-10 rounded-lg bg-white border border-[#E5EAF1] text-[#082B65] flex items-center justify-center",
									children: /* @__PURE__ */ jsx(Briefcase, { className: "w-5 h-5" })
								}), selectedRole === "job_seeker" && /* @__PURE__ */ jsx(CheckCircle2, { className: "w-5 h-5 text-[#082B65]" })]
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338]",
								children: "Pencari Kerja"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] mt-1.5 leading-relaxed",
								children: "Lengkapi profil pribadi, unggah CV privat, simpan lowongan favorit, dan lamar langsung via WhatsApp perusahaan."
							})
						]
					}), /* @__PURE__ */ jsxs("button", {
						type: "button",
						role: "radio",
						"aria-checked": selectedRole === "employer",
						onClick: () => setSelectedRole("employer"),
						className: `text-left border rounded-xl p-5 transition-colors ${selectedRole === "employer" ? "border-[#FF8A00] bg-[#FFF8F0] ring-2 ring-[#FF8A00]/20" : "border-[#E5EAF1] bg-white hover:border-[#FF8A00]/50"}`,
						children: [
							/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between mb-3",
								children: [/* @__PURE__ */ jsx("div", {
									className: "w-10 h-10 rounded-lg bg-white border border-[#E5EAF1] text-[#FF8A00] flex items-center justify-center",
									children: /* @__PURE__ */ jsx(Building2, { className: "w-5 h-5" })
								}), selectedRole === "employer" && /* @__PURE__ */ jsx(CheckCircle2, { className: "w-5 h-5 text-[#FF8A00]" })]
							}),
							/* @__PURE__ */ jsx("h2", {
								className: "text-base font-bold text-[#182338]",
								children: "Penerbit Lowongan"
							}),
							/* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] mt-1.5 leading-relaxed",
								children: "Dapatkan ID perusahaan unik CKWI, ajukan verifikasi instansi, pasang lowongan kerja, dan pantau statistik pelamar."
							})
						]
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-3 pt-2",
					children: [/* @__PURE__ */ jsx("p", {
						className: "text-xs font-semibold text-[#182338]",
						children: "Langkah 2: Lanjutkan otentikasi Google"
					}), /* @__PURE__ */ jsx(GoogleButton, {
						label: selectedRole === "job_seeker" ? "Daftar Pencari Kerja dengan Google" : selectedRole === "employer" ? "Daftar Penerbit Lowongan dengan Google" : "Pilih Jenis Akun Terlebih Dahulu",
						disabled: !selectedRole,
						loading: submitting,
						onClick: handleRegister
					})]
				}),
				authError && /* @__PURE__ */ jsx("div", {
					className: "border border-[#FECACA] bg-[#FEF2F2] rounded-lg p-4 text-sm text-[#B91C1C]",
					children: authError
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "border-t border-[#E5EAF1] pt-4 flex items-center justify-between flex-wrap gap-2 text-xs text-[#687386]",
					children: [/* @__PURE__ */ jsxs("span", {
						className: "inline-flex items-center gap-1.5",
						children: [/* @__PURE__ */ jsx(ShieldCheck, { className: "w-4 h-4 text-[#082B65]" }), "Login aman menggunakan Google OAuth"]
					}), /* @__PURE__ */ jsx(Link, {
						to: "/login",
						className: "text-[#082B65] font-semibold hover:underline",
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
		className: "max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#687386]",
		children: "Memuat halaman pendaftaran pencari kerja..."
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Lengkapi Profil Pencari Kerja",
		description: "Lengkapi biodata pencari kerja Anda untuk mulai melamar lowongan kerja di CariKerjaan.web.id.",
		canonicalPath: "/onboarding/pencari-kerja",
		noindex: true
	}), /* @__PURE__ */ jsxs("section", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "border-b border-[#E5EAF1] pb-5",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-xs font-semibold text-[#FF8A00]",
					children: "Langkah Terakhir Pendaftaran"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "text-2xl sm:text-3xl font-bold text-[#082B65] mt-1",
					children: "Lengkapi Profil Pencari Kerja"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-sm text-[#687386] mt-1",
					children: "Lengkapi informasi dasar di bawah ini agar Anda dapat masuk ke Dashboard Pencari Kerja."
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8",
			children: /* @__PURE__ */ jsx(JobSeekerProfileForm, {
				initialProfile: jobSeekerProfile,
				defaultName: firebaseUser.displayName || "",
				submitLabel: "Selesaikan & Buka Dashboard",
				onSave: async (payload) => {
					await saveJobSeekerProfile(firebaseUser.uid, payload);
					await refreshProfile();
					navigate("/dashboard/pencari-kerja", { replace: true });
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
		className: "max-w-4xl mx-auto px-4 py-16 text-center text-sm text-[#687386]",
		children: "Memuat halaman pendaftaran perusahaan..."
	});
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(SeoHead, {
		title: "Lengkapi Profil Perusahaan",
		description: "Lengkapi data perusahaan untuk memperoleh ID CKWI unik dan mulai memasang lowongan di CariKerjaan.web.id.",
		canonicalPath: "/onboarding/penerbit",
		noindex: true
	}), /* @__PURE__ */ jsxs("section", {
		className: "max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6",
		children: [/* @__PURE__ */ jsxs("div", {
			className: "border-b border-[#E5EAF1] pb-5",
			children: [
				/* @__PURE__ */ jsx("p", {
					className: "text-xs font-semibold text-[#FF8A00]",
					children: "Registrasi Penerbit Lowongan"
				}),
				/* @__PURE__ */ jsx("h1", {
					className: "text-2xl sm:text-3xl font-bold text-[#082B65] mt-1",
					children: "Lengkapi Profil Perusahaan"
				}),
				/* @__PURE__ */ jsx("p", {
					className: "text-sm text-[#687386] mt-1",
					children: "Setelah profil disimpan, sistem akan membuatkan ID Perusahaan unik (CKWI-XXXXXXXX) untuk instansi Anda."
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8",
			children: /* @__PURE__ */ jsx(EmployerProfileForm, {
				initialProfile: employerProfile,
				submitLabel: "Buat ID Perusahaan & Masuk Dashboard",
				onSave: async (payload) => {
					await registerOrUpdateEmployerProfile(firebaseUser.uid, payload);
					await refreshProfile();
					navigate("/dashboard/penerbit", { replace: true });
				}
			})
		})]
	})] });
}
// src/components/common/ConfirmationDialog.tsx
function ConfirmationDialog({ open, title, description, confirmLabel = "Konfirmasi", cancelLabel = "Batal", destructive = false, loading = false, onConfirm, onCancel }) {
	if (!open) return null;
	return /* @__PURE__ */ jsx("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/50",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "confirm-dialog-title",
		children: /* @__PURE__ */ jsxs("div", {
			className: "bg-white border border-[#E5EAF1] rounded-xl max-w-md w-full p-6 shadow-lg",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ jsx("div", {
					className: `w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${destructive ? "bg-[#FEF2F2] text-[#B91C1C]" : "bg-[#F3F6FA] text-[#082B65]"}`,
					children: /* @__PURE__ */ jsx(AlertTriangle, { className: "w-5 h-5" })
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
					id: "confirm-dialog-title",
					className: "text-base font-bold text-[#182338]",
					children: title
				}), /* @__PURE__ */ jsx("p", {
					className: "mt-1.5 text-sm text-[#687386] leading-relaxed",
					children: description
				})] })]
			}), /* @__PURE__ */ jsxs("div", {
				className: "mt-6 flex items-center justify-end gap-3",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: loading,
					onClick: onCancel,
					className: "px-4 py-2 rounded-lg border border-[#E5EAF1] text-sm font-medium text-[#182338] hover:bg-[#F3F6FA] transition-colors",
					children: cancelLabel
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					disabled: loading,
					onClick: onConfirm,
					className: `px-4 py-2 rounded-lg text-sm font-semibold text-white transition-colors ${destructive ? "bg-[#B91C1C] hover:bg-[#991B1B]" : "bg-[#082B65] hover:bg-[#06204C]"}`,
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
		className: "divide-y divide-[#E5EAF1] border border-[#E5EAF1] rounded-xl bg-white",
		children: notifications.map((item) => /* @__PURE__ */ jsxs("div", {
			className: `p-4 sm:p-5 flex items-start justify-between gap-4 ${item.isRead ? "bg-white" : "bg-[#F3F6FA]"}`,
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-start gap-3",
				children: [/* @__PURE__ */ jsx("div", {
					className: "w-9 h-9 rounded-lg bg-white border border-[#E5EAF1] flex items-center justify-center text-[#082B65] shrink-0",
					children: /* @__PURE__ */ jsx(Bell, { className: "w-4 h-4" })
				}), /* @__PURE__ */ jsxs("div", { children: [
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-2 flex-wrap",
						children: [/* @__PURE__ */ jsx("h4", {
							className: "text-sm font-semibold text-[#182338]",
							children: item.title
						}), !item.isRead && /* @__PURE__ */ jsx("span", {
							className: "text-xs font-semibold text-[#FF8A00]",
							children: "Baru"
						})]
					}),
					/* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#687386] mt-1 leading-relaxed",
						children: item.message
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "mt-2 flex items-center gap-3 text-xs text-[#687386]",
						children: [/* @__PURE__ */ jsx("span", { children: formatIndonesianDate(item.createdAt) }), item.link && /* @__PURE__ */ jsxs(Link, {
							to: item.link,
							className: "inline-flex items-center gap-1 text-[#082B65] font-medium hover:underline",
							children: [/* @__PURE__ */ jsx("span", { children: "Lihat Tautan" }), /* @__PURE__ */ jsx(ExternalLink, { className: "w-3 h-3" })]
						})]
					})
				] })]
			}), !item.isRead && /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: () => onMarkRead(item.id),
				className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] bg-white text-xs font-medium text-[#182338] hover:bg-[#F3F6FA] whitespace-nowrap shrink-0",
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
		loadDashboardData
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
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col lg:flex-row gap-8 items-start",
				children: [/* @__PURE__ */ jsxs("aside", {
					className: "w-full lg:w-64 shrink-0 bg-white border border-[#E5EAF1] rounded-xl p-3 space-y-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3 p-2.5 border-b border-[#E5EAF1]",
						children: [/* @__PURE__ */ jsx("img", {
							src: jobSeekerProfile.photoUrl,
							alt: jobSeekerProfile.fullName,
							className: "w-11 h-11 rounded-full object-cover border border-[#E5EAF1]",
							referrerPolicy: "no-referrer"
						}), /* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-sm font-bold text-[#182338] truncate",
								children: jobSeekerProfile.fullName
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs text-[#687386] truncate",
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
									className: `w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${active ? "bg-[#082B65] text-white font-semibold" : "text-[#182338] hover:bg-[#F3F6FA]"}`,
									children: [/* @__PURE__ */ jsxs("span", {
										className: "flex items-center gap-2.5 truncate",
										children: [/* @__PURE__ */ jsx(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", {
											className: "truncate",
											children: item.label
										})]
									}), typeof item.badge === "number" && item.badge > 0 && /* @__PURE__ */ jsx("span", {
										className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${active ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] text-[#082B65]"}`,
										children: item.badge
									})]
								}, item.id);
							}),
							/* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => setDeleteConfirmOpen(true),
								className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors text-left",
								children: [/* @__PURE__ */ jsx(Trash2, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", { children: "Hapus Akun" })]
							}),
							/* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: async () => {
									await logout();
									navigate("/beranda", { replace: true });
								},
								className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#687386] hover:bg-[#F3F6FA] transition-colors text-left",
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
									className: "border-b border-[#E5EAF1] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("h1", {
										className: "text-2xl font-bold text-[#082B65]",
										children: ["Selamat Datang, ", jobSeekerProfile.fullName]
									}), /* @__PURE__ */ jsx("p", {
										className: "text-sm text-[#687386] mt-0.5",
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
											className: "border border-[#E5EAF1] rounded-xl bg-white p-5",
											children: [
												/* @__PURE__ */ jsx("p", {
													className: "text-xs font-medium text-[#687386]",
													children: "Kelengkapan Profil"
												}),
												/* @__PURE__ */ jsxs("p", {
													className: "text-2xl font-bold text-[#082B65] mt-1 tabular-nums",
													children: [jobSeekerProfile.completeness, "%"]
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-xs text-[#687386] mt-1",
													children: jobSeekerProfile.completeness === 100 ? "Profil sudah lengkap" : "Lengkapi CV & pengalaman"
												})
											]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] rounded-xl bg-white p-5",
											children: [
												/* @__PURE__ */ jsx("p", {
													className: "text-xs font-medium text-[#687386]",
													children: "Lowongan Tersimpan"
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-2xl font-bold text-[#082B65] mt-1 tabular-nums",
													children: savedJobs.length
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-xs text-[#687386] mt-1",
													children: "Siap dilamar kapan saja"
												})
											]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] rounded-xl bg-white p-5",
											children: [
												/* @__PURE__ */ jsx("p", {
													className: "text-xs font-medium text-[#687386]",
													children: "Status Dokumen CV"
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-base font-bold text-[#182338] mt-2",
													children: jobSeekerProfile.cvUrl || jobSeekerProfile.cvPublicId ? "Tersimpan di Profil" : "Belum Diunggah"
												}),
												/* @__PURE__ */ jsx("p", {
													className: "text-xs text-[#687386] mt-1",
													children: jobSeekerProfile.cvFileName || "Unggah PDF/JPG/PNG di menu Upload CV"
												})
											]
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										className: "text-base font-bold text-[#082B65]",
										children: "Riwayat Lowongan Dilihat"
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] mt-0.5",
										children: [jobViews.length, " lowongan terakhir yang pernah Anda buka."]
									})] }), /* @__PURE__ */ jsx("button", {
										type: "button",
										onClick: () => setActiveTab("riwayat"),
										className: "text-sm font-semibold text-[#082B65] hover:underline",
										children: "Lihat Semua Riwayat"
									})]
								})
							]
						}),
						activeTab === "profil" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-6",
							children: [/* @__PURE__ */ jsxs("div", {
								className: "flex items-center justify-between flex-wrap gap-4 pb-5 border-b border-[#E5EAF1]",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "flex items-center gap-4",
									children: [/* @__PURE__ */ jsx("img", {
										src: jobSeekerProfile.photoUrl,
										alt: jobSeekerProfile.fullName,
										className: "w-20 h-20 rounded-full object-cover border border-[#E5EAF1]",
										referrerPolicy: "no-referrer"
									}), /* @__PURE__ */ jsxs("div", { children: [
										/* @__PURE__ */ jsx("h1", {
											className: "text-xl font-bold text-[#082B65]",
											children: jobSeekerProfile.fullName
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-sm text-[#687386]",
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
										className: "text-xs text-[#687386] block",
										children: "Tempat, Tanggal Lahir"
									}), /* @__PURE__ */ jsxs("span", {
										className: "font-medium text-[#182338]",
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
										className: "text-xs text-[#687386] block",
										children: "Jenis Kelamin"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338]",
										children: jobSeekerProfile.gender
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Pendidikan Terakhir"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338]",
										children: jobSeekerProfile.education
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Nomor WhatsApp"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338] tabular-nums",
										children: jobSeekerProfile.whatsapp
									})] }),
									/* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block",
											children: "Alamat Domisili"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-medium text-[#182338]",
											children: jobSeekerProfile.address
										})]
									}),
									jobSeekerProfile.skills && jobSeekerProfile.skills.length > 0 && /* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block mb-1.5",
											children: "Keahlian"
										}), /* @__PURE__ */ jsx("div", {
											className: "flex flex-wrap gap-2",
											children: jobSeekerProfile.skills.map((skill) => /* @__PURE__ */ jsx("span", {
												className: "px-2.5 py-1 rounded-md bg-[#F3F6FA] border border-[#E5EAF1] text-xs font-medium text-[#182338]",
												children: skill
											}, skill))
										})]
									}),
									jobSeekerProfile.workExperience && /* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block mb-1",
											children: "Pengalaman Kerja"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-sm text-[#182338] whitespace-pre-line",
											children: jobSeekerProfile.workExperience
										})]
									}),
									jobSeekerProfile.internshipExperience && /* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block mb-1",
											children: "Pengalaman Magang"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-sm text-[#182338] whitespace-pre-line",
											children: jobSeekerProfile.internshipExperience
										})]
									}),
									jobSeekerProfile.bio && /* @__PURE__ */ jsxs("div", {
										className: "sm:col-span-2",
										children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block mb-1",
											children: "Tentang Saya"
										}), /* @__PURE__ */ jsx("p", {
											className: "text-sm text-[#182338] whitespace-pre-line",
											children: jobSeekerProfile.bio
										})]
									})
								]
							})]
						}),
						activeTab === "edit_profil" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] mb-5",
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
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65]",
									children: "Dokumen CV Saya"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] mt-1",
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
									className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-4 flex items-center justify-between flex-wrap gap-3",
									children: [/* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-2.5",
										children: [/* @__PURE__ */ jsx(FileText, { className: "w-5 h-5 text-[#082B65]" }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
											className: "text-sm font-semibold text-[#182338]",
											children: jobSeekerProfile.cvFileName || "Dokumen CV"
										}), /* @__PURE__ */ jsxs("p", {
											className: "text-xs text-[#687386]",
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
										className: "text-xs text-[#687386]",
										children: "Silakan unggah ulang CV untuk memperbarui tautan dokumen."
									})]
								})
							]
						}),
						activeTab === "tersimpan" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65]",
								children: "Lowongan Tersimpan"
							}), dataLoading ? /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 3 }) : savedJobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
								title: "Belum Ada Lowongan Tersimpan",
								description: "Simpan lowongan yang menarik perhatian Anda agar mudah dibuka kembali.",
								actionLabel: "Telusuri Lowongan",
								actionTo: "/lowongan"
							}) : /* @__PURE__ */ jsx("div", {
								className: "space-y-3",
								children: savedJobs.map((item) => /* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] rounded-xl bg-white p-4 flex items-center justify-between gap-4 flex-wrap",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Link, {
										to: `/lowongan/${item.jobSlug}`,
										className: "text-base font-bold text-[#182338] hover:text-[#082B65]",
										children: item.jobTitle
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] mt-1",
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
											className: "px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]",
											children: "Hapus"
										})]
									})]
								}, item.id))
							})]
						}),
						activeTab === "riwayat" && /* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65]",
								children: "Riwayat Lowongan Dilihat"
							}), dataLoading ? /* @__PURE__ */ jsx(LoadingSkeleton, { rows: 3 }) : jobViews.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
								title: "Belum Ada Riwayat Penelusuran",
								description: "Lowongan yang Anda buka saat masuk akun akan tercatat otomatis di sini.",
								actionLabel: "Cari Lowongan",
								actionTo: "/lowongan"
							}) : /* @__PURE__ */ jsx("div", {
								className: "border border-[#E5EAF1] rounded-xl bg-white divide-y divide-[#E5EAF1]",
								children: jobViews.map((v) => /* @__PURE__ */ jsxs("div", {
									className: "p-4 flex items-center justify-between gap-4 flex-wrap",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx(Link, {
										to: `/lowongan/${v.jobSlug}`,
										className: "text-sm font-bold text-[#182338] hover:text-[#082B65]",
										children: v.jobTitle
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386] mt-0.5",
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
								className: "text-xl font-bold text-[#082B65]",
								children: "Notifikasi"
							}), /* @__PURE__ */ jsx(NotificationCenter, {
								notifications,
								onMarkRead: handleMarkRead
							})]
						}),
						activeTab === "pengaturan" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-6",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65]",
									children: "Pengaturan Akun"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] mt-1",
									children: "Informasi akun Google dan kontrol penghapusan data pribadi."
								})] }),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Email Google"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338]",
										children: userAccount?.email
									})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Jenis Akun (Permanen)"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-semibold text-[#082B65]",
										children: "Pencari Kerja"
									})] })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#FECACA] bg-[#FEF2F2] rounded-xl p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsx("h2", {
											className: "text-base font-bold text-[#B91C1C]",
											children: "Hapus Akun Permanen"
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#182338] leading-relaxed",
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
function JobForm({ employer, initialJob, categories, onSubmit, onCancel }) {
	const categoryOptions = categories && categories.length > 0 ? categories : DEFAULT_JOB_CATEGORIES.map((c) => c.name);
	const [title, setTitle] = useState(initialJob?.title || "");
	const [position, setPosition] = useState(initialJob?.position || "");
	const [category, setCategory] = useState(initialJob?.category || categoryOptions[0]);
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
				className: "border border-[#E5EAF1] rounded-xl p-4 bg-[#F3F6FA] flex items-center gap-3.5",
				children: [/* @__PURE__ */ jsx("img", {
					src: employer.logoUrl,
					alt: employer.companyName,
					className: "w-12 h-12 rounded-lg object-contain bg-white border border-[#E5EAF1] p-1",
					referrerPolicy: "no-referrer"
				}), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
					className: "text-sm font-bold text-[#182338]",
					children: employer.companyName
				}), /* @__PURE__ */ jsxs("p", {
					className: "text-xs text-[#687386]",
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
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Judul Lowongan *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-title",
								type: "text",
								required: true,
								value: title,
								onChange: (e) => setTitle(e.target.value),
								placeholder: "Contoh: Lowongan Staff Administrasi",
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#082B65]"
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-position",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Nama Posisi *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-position",
								type: "text",
								required: true,
								value: position,
								onChange: (e) => setPosition(e.target.value),
								placeholder: "Contoh: Staff Administrasi",
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#082B65]"
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-category",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Kategori Pekerjaan *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-category",
								value: category,
								onChange: (e) => setCategory(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white focus:outline-none focus:border-[#082B65]",
								children: categoryOptions.map((cat) => /* @__PURE__ */ jsx("option", {
									value: cat,
									children: cat
								}, cat))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-education",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Pendidikan Minimal *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-education",
								value: minEducation,
								onChange: (e) => setMinEducation(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white focus:outline-none focus:border-[#082B65]",
								children: EDUCATION_LEVELS.map((lvl) => /* @__PURE__ */ jsx("option", {
									value: lvl,
									children: lvl
								}, lvl))
							})] })
						]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "job-description",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Deskripsi Pekerjaan *"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "job-description",
						rows: 5,
						required: true,
						value: description,
						onChange: (e) => setDescription(e.target.value),
						placeholder: "Jelaskan tanggung jawab harian, ruang lingkup pekerjaan, dan detail posisi...",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#082B65]"
					})] }),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						htmlFor: "job-requirements",
						className: "block text-sm font-semibold text-[#182338] mb-1.5",
						children: "Persyaratan Pekerjaan *"
					}), /* @__PURE__ */ jsx("textarea", {
						id: "job-requirements",
						rows: 4,
						required: true,
						value: requirements,
						onChange: (e) => setRequirements(e.target.value),
						placeholder: "Tuliskan kualifikasi, keterampilan, dan syarat pelamar...",
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#082B65]"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "border border-[#E5EAF1] rounded-xl p-4 space-y-4",
						children: [/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between flex-wrap gap-2",
							children: [/* @__PURE__ */ jsx("h4", {
								className: "text-sm font-bold text-[#182338]",
								children: "Informasi Gaji (Opsional)"
							}), /* @__PURE__ */ jsxs("label", {
								className: "inline-flex items-center gap-2 text-sm text-[#182338] cursor-pointer",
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
								className: "block text-xs font-semibold text-[#687386] mb-1",
								children: "Gaji Minimum (IDR)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-salary-min",
								type: "number",
								min: 0,
								value: salaryMin,
								onChange: (e) => setSalaryMin(e.target.value),
								placeholder: "Contoh: 3500000",
								className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
							})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-salary-max",
								className: "block text-xs font-semibold text-[#687386] mb-1",
								children: "Gaji Maksimum (IDR)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-salary-max",
								type: "number",
								min: 0,
								value: salaryMax,
								onChange: (e) => setSalaryMax(e.target.value),
								placeholder: "Contoh: 5500000",
								className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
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
									className: "block text-sm font-semibold text-[#182338] mb-1.5",
									children: "Alamat Lokasi Kerja *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-address",
									type: "text",
									required: true,
									value: workAddress,
									onChange: (e) => setWorkAddress(e.target.value),
									className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
								})]
							}),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-province",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Provinsi *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-province",
								value: province,
								onChange: (e) => setProvince(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white",
								children: INDONESIAN_PROVINCES.map((prov) => /* @__PURE__ */ jsx("option", {
									value: prov,
									children: prov
								}, prov))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-city",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Kabupaten / Kota *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-city",
								type: "text",
								required: true,
								value: city,
								onChange: (e) => setCity(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-district",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Kecamatan *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-district",
								type: "text",
								required: true,
								value: district,
								onChange: (e) => setDistrict(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
							})] }),
							/* @__PURE__ */ jsxs("div", {
								className: "grid grid-cols-2 gap-3",
								children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "job-minAge",
									className: "block text-sm font-semibold text-[#182338] mb-1.5",
									children: "Umur Min. *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-minAge",
									type: "number",
									min: 15,
									max: 80,
									required: true,
									value: minAge,
									onChange: (e) => setMinAge(e.target.value),
									className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
								})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
									htmlFor: "job-maxAge",
									className: "block text-sm font-semibold text-[#182338] mb-1.5",
									children: "Umur Maks. *"
								}), /* @__PURE__ */ jsx("input", {
									id: "job-maxAge",
									type: "number",
									min: 15,
									max: 99,
									required: true,
									value: maxAge,
									onChange: (e) => setMaxAge(e.target.value),
									className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
								})] })]
							}),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-experience",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Pengalaman Kerja (Opsional)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-experience",
								type: "text",
								value: experience,
								onChange: (e) => setExperience(e.target.value),
								placeholder: "Contoh: Minimal 1 tahun / Fresh graduate dipersilakan",
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-headcount",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Jumlah Tenaga Kerja (Opsional)"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-headcount",
								type: "number",
								min: 1,
								max: 1e3,
								value: headcount,
								onChange: (e) => setHeadcount(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-type",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Jenis Pekerjaan *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-type",
								value: jobType,
								onChange: (e) => setJobType(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white",
								children: JOB_TYPES.map((t) => /* @__PURE__ */ jsx("option", {
									value: t,
									children: t
								}, t))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-workSystem",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Sistem Kerja *"
							}), /* @__PURE__ */ jsx("select", {
								id: "job-workSystem",
								value: workSystem,
								onChange: (e) => setWorkSystem(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white",
								children: WORK_SYSTEMS.map((ws) => /* @__PURE__ */ jsx("option", {
									value: ws,
									children: ws
								}, ws))
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-whatsapp",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Nomor WhatsApp Tujuan Lamaran *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-whatsapp",
								type: "tel",
								required: true,
								value: whatsappNumber,
								onChange: (e) => setWhatsappNumber(e.target.value),
								placeholder: "08xxxxxxxxxx",
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
							})] }),
							/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
								htmlFor: "job-deadline",
								className: "block text-sm font-semibold text-[#182338] mb-1.5",
								children: "Tanggal Batas Akhir Lamaran *"
							}), /* @__PURE__ */ jsx("input", {
								id: "job-deadline",
								type: "date",
								required: true,
								min: getTodayIsoDate(),
								value: deadline,
								onChange: (e) => setDeadline(e.target.value),
								className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
							})] })
						]
					}),
					error && /* @__PURE__ */ jsx("p", {
						className: "text-sm text-[#B91C1C] font-medium bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3",
						children: error
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex items-center justify-end flex-wrap gap-3 pt-4 border-t border-[#E5EAF1]",
						children: [
							onCancel && /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: onCancel,
								className: "px-4 py-2.5 rounded-lg border border-[#E5EAF1] text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]",
								children: "Batal"
							}),
							/* @__PURE__ */ jsxs("button", {
								type: "button",
								disabled: submitting,
								onClick: () => handleSave("draft"),
								className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] text-sm font-semibold text-[#082B65] hover:bg-[#F3F6FA]",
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
				className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60",
				role: "dialog",
				"aria-modal": "true",
				"aria-label": "Pratinjau Lowongan",
				children: /* @__PURE__ */ jsxs("div", {
					className: "bg-white border border-[#E5EAF1] rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5",
					children: [
						/* @__PURE__ */ jsxs("div", {
							className: "flex items-center justify-between pb-3 border-b border-[#E5EAF1]",
							children: [/* @__PURE__ */ jsx("h3", {
								className: "text-lg font-bold text-[#082B65]",
								children: "Pratinjau Lowongan Sebelum Kirim"
							}), /* @__PURE__ */ jsx("button", {
								type: "button",
								onClick: () => setShowPreview(false),
								className: "w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F3F6FA]",
								"aria-label": "Tutup pratinjau",
								children: /* @__PURE__ */ jsx(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "space-y-4",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h4", {
									className: "text-xl font-bold text-[#182338]",
									children: title
								}), /* @__PURE__ */ jsxs("p", {
									className: "text-sm text-[#687386] mt-1",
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
									className: "grid grid-cols-2 gap-3 text-sm bg-[#F3F6FA] p-4 rounded-xl",
									children: [
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block",
											children: "Posisi"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#182338]",
											children: position
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block",
											children: "Gaji"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#182338] tabular-nums",
											children: formatSalaryRange(salaryMin ? Number(salaryMin) : void 0, salaryMax ? Number(salaryMax) : void 0, hideSalary)
										})] }),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386] block",
											children: "Pendidikan & Umur"
										}), /* @__PURE__ */ jsxs("span", {
											className: "font-semibold text-[#182338]",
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
											className: "text-xs text-[#687386] block",
											children: "Batas Lamaran"
										}), /* @__PURE__ */ jsx("span", {
											className: "font-semibold text-[#182338]",
											children: formatIndonesianDate(deadline)
										})] })
									]
								}),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h5", {
									className: "text-sm font-bold text-[#182338] mb-1",
									children: "Deskripsi Pekerjaan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] whitespace-pre-line leading-relaxed",
									children: description
								})] }),
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h5", {
									className: "text-sm font-bold text-[#182338] mb-1",
									children: "Persyaratan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] whitespace-pre-line leading-relaxed",
									children: requirements
								})] })
							]
						}),
						/* @__PURE__ */ jsxs("div", {
							className: "pt-4 border-t border-[#E5EAF1] flex items-center justify-end gap-3",
							children: [/* @__PURE__ */ jsx("button", {
								type: "button",
								disabled: submitting,
								onClick: () => setShowPreview(false),
								className: "px-4 py-2 rounded-lg border border-[#E5EAF1] text-sm font-medium text-[#182338]",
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
	const [notifications, setNotifications] = useState([]);
	const [dataLoading, setDataLoading] = useState(true);
	const [editingJob, setEditingJob] = useState(null);
	const [copiedId, setCopiedId] = useState(false);
	const [deleteTargetJob, setDeleteTargetJob] = useState(null);
	const [deleteAccountOpen, setDeleteAccountOpen] = useState(false);
	const [busyAction, setBusyAction] = useState(false);
	const loadEmployerData = useCallback(async (uid) => {
		setDataLoading(true);
		try {
			const [jobList, catList, notifList] = await Promise.all([
				getEmployerJobs(uid),
				getActiveCategories(),
				getUserNotifications(uid)
			]);
			setJobs(jobList);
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
		loadEmployerData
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
		/* @__PURE__ */ jsx("section", {
			className: "max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-10",
			children: /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col lg:flex-row gap-8 items-start",
				children: [/* @__PURE__ */ jsxs("aside", {
					className: "w-full lg:w-64 shrink-0 bg-white border border-[#E5EAF1] rounded-xl p-3 space-y-4",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "flex items-center gap-3 p-2.5 border-b border-[#E5EAF1]",
						children: [/* @__PURE__ */ jsx("img", {
							src: employerProfile.logoUrl,
							alt: employerProfile.companyName,
							className: "w-11 h-11 rounded-lg object-contain bg-[#F3F6FA] border border-[#E5EAF1] p-1",
							referrerPolicy: "no-referrer"
						}), /* @__PURE__ */ jsxs("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ jsx("p", {
								className: "text-sm font-bold text-[#182338] truncate",
								children: employerProfile.companyName
							}), /* @__PURE__ */ jsx("p", {
								className: "text-xs font-mono text-[#082B65] font-semibold",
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
								className: `w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors text-left ${active ? "bg-[#082B65] text-white font-semibold" : "text-[#182338] hover:bg-[#F3F6FA]"}`,
								children: [/* @__PURE__ */ jsxs("span", {
									className: "flex items-center gap-2.5 truncate",
									children: [/* @__PURE__ */ jsx(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", {
										className: "truncate",
										children: item.label
									})]
								}), typeof item.badge === "number" && item.badge > 0 && /* @__PURE__ */ jsx("span", {
									className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${active ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] text-[#082B65]"}`,
									children: item.badge
								})]
							}, item.id);
						}), /* @__PURE__ */ jsxs("button", {
							type: "button",
							onClick: async () => {
								await logout();
								navigate("/beranda", { replace: true });
							},
							className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors text-left",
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
									className: "border-b border-[#E5EAF1] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
										className: "flex items-center gap-2.5 flex-wrap",
										children: [/* @__PURE__ */ jsx("h1", {
											className: "text-2xl font-bold text-[#082B65]",
											children: employerProfile.companyName
										}), /* @__PURE__ */ jsx(StatusBadge, { status: employerProfile.verificationStatus })]
									}), /* @__PURE__ */ jsxs("p", {
										className: "text-sm text-[#687386] mt-1",
										children: [
											"ID Perusahaan: ",
											/* @__PURE__ */ jsx("span", {
												className: "font-mono font-semibold text-[#182338]",
												children: employerProfile.companyId
											}),
											" · ",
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
											className: "border border-[#E5EAF1] rounded-xl bg-white p-4",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386]",
												children: "Lowongan Aktif"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-2xl font-bold text-[#082B65] mt-1 tabular-nums",
												children: counts.approved
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] rounded-xl bg-white p-4",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386]",
												children: "Menunggu Moderasi"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-2xl font-bold text-[#FF8A00] mt-1 tabular-nums",
												children: counts.pending
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] rounded-xl bg-white p-4",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386]",
												children: "Total Dilihat"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-2xl font-bold text-[#082B65] mt-1 tabular-nums",
												children: counts.totalViews
											})]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "border border-[#E5EAF1] rounded-xl bg-white p-4",
											children: [/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386]",
												children: "Total Disimpan"
											}), /* @__PURE__ */ jsx("p", {
												className: "text-2xl font-bold text-[#082B65] mt-1 tabular-nums",
												children: counts.totalSaved
											})]
										})
									]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h2", {
										className: "text-sm font-bold text-[#082B65]",
										children: "Halaman Profil Publik Perusahaan"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-xs text-[#687386] mt-0.5",
										children: "Pelamar dapat melihat profil resmi dan seluruh lowongan aktif perusahaan Anda melalui tautan publik."
									})] }), /* @__PURE__ */ jsx(Link, {
										to: `/perusahaan/${employerProfile.slug}`,
										className: "px-4 py-2 rounded-lg bg-white border border-[#E5EAF1] text-xs font-semibold text-[#082B65] hover:bg-[#F3F6FA] whitespace-nowrap",
										children: "Lihat Halaman Publik"
									})]
								})
							]
						}),
						activeTab === "profil" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] mb-5",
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
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65]",
									children: "ID Perusahaan Unik (CKWI)"
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
										className: "text-xs text-[#687386]",
										children: "ID Resmi Perusahaan Anda"
									}), /* @__PURE__ */ jsx("p", {
										className: "text-2xl font-mono font-bold text-[#082B65] mt-1",
										children: employerProfile.companyId
									})] }), /* @__PURE__ */ jsxs("button", {
										type: "button",
										onClick: handleCopyId,
										className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C]",
										children: [/* @__PURE__ */ jsx(Copy, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: copiedId ? "ID Disalin" : "Salin ID CKWI" })]
									})]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] leading-relaxed",
									children: "ID CKWI dibuat otomatis secara unik untuk setiap perusahaan yang terdaftar, bersifat permanen, dan digunakan pada setiap lowongan serta sistem pelaporan keamanan untuk menjaga kepercayaan pelamar."
								})
							]
						}),
						activeTab === "verifikasi" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-5",
							children: [
								/* @__PURE__ */ jsxs("div", {
									className: "flex items-center justify-between flex-wrap gap-3",
									children: [/* @__PURE__ */ jsx("h1", {
										className: "text-xl font-bold text-[#082B65]",
										children: "Status Verifikasi Perusahaan"
									}), /* @__PURE__ */ jsx(StatusBadge, { status: employerProfile.verificationStatus })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-5 space-y-2 text-sm",
									children: [/* @__PURE__ */ jsx("p", {
										className: "font-semibold text-[#182338]",
										children: employerProfile.verificationStatus === "verified" ? "Perusahaan Anda telah terverifikasi resmi oleh administrator CariKerjaan.web.id." : employerProfile.verificationStatus === "pending" ? "Profil perusahaan Anda sedang dalam peninjauan verifikasi oleh tim administrator." : "Status verifikasi membutuhkan perhatian lebih lanjut."
									}), employerProfile.verificationReason && /* @__PURE__ */ jsxs("p", {
										className: "text-xs text-[#687386]",
										children: ["Catatan Administrator: ", employerProfile.verificationReason]
									})]
								}),
								/* @__PURE__ */ jsx("p", {
									className: "text-xs text-[#687386] leading-relaxed",
									children: "Pastikan nama perusahaan, alamat lengkap, nomor telepon kantor, dan deskripsi perusahaan terisi dengan akurat agar proses verifikasi berjalan lancar."
								})
							]
						}),
						activeTab === "tambah" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6",
							children: [/* @__PURE__ */ jsx("h1", {
								className: "text-xl font-bold text-[#082B65] mb-5",
								children: editingJob ? `Edit Lowongan: ${editingJob.title}` : "Tambah Lowongan Baru"
							}), /* @__PURE__ */ jsx(JobForm, {
								employer: employerProfile,
								initialJob: editingJob,
								categories,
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
									className: "text-xl font-bold text-[#082B65]",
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
									className: "border border-[#E5EAF1] rounded-xl bg-white p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "flex items-start justify-between gap-4 flex-wrap",
											children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsxs("div", {
												className: "flex items-center gap-2.5 flex-wrap",
												children: [/* @__PURE__ */ jsx("h2", {
													className: "text-base font-bold text-[#182338]",
													children: job.title
												}), /* @__PURE__ */ jsx(StatusBadge, { status: job.status })]
											}), /* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386] mt-1",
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
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-medium text-[#082B65] hover:bg-[#F3F6FA]",
														children: [/* @__PURE__ */ jsx(Eye, { className: "w-3.5 h-3.5" }), "Lihat"]
													}),
													/* @__PURE__ */ jsxs("button", {
														type: "button",
														onClick: () => {
															setEditingJob(job);
															setActiveTab("tambah");
														},
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-medium text-[#182338] hover:bg-[#F3F6FA]",
														children: [/* @__PURE__ */ jsx(Edit3, { className: "w-3.5 h-3.5" }), "Edit"]
													}),
													job.status === "approved" && /* @__PURE__ */ jsxs("button", {
														type: "button",
														disabled: busyAction,
														onClick: () => handleCloseJob(job),
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-medium text-[#687386] hover:bg-[#F3F6FA]",
														children: [/* @__PURE__ */ jsx(Lock, { className: "w-3.5 h-3.5" }), "Tutup"]
													}),
													/* @__PURE__ */ jsxs("button", {
														type: "button",
														onClick: () => setDeleteTargetJob(job),
														className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-medium text-[#B91C1C] hover:bg-[#FEF2F2]",
														children: [/* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" }), "Hapus"]
													})
												]
											})]
										}),
										job.rejectionReason && job.status === "rejected" && /* @__PURE__ */ jsxs("div", {
											className: "bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-3.5 py-2.5 text-xs text-[#B91C1C]",
											children: ["Alasan Penolakan: ", job.rejectionReason]
										}),
										/* @__PURE__ */ jsxs("div", {
											className: "flex items-center gap-5 text-xs text-[#687386] tabular-nums pt-2 border-t border-[#E5EAF1]",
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
								className: "text-xl font-bold text-[#082B65]",
								children: "Statistik Performa Lowongan"
							}), jobs.length === 0 ? /* @__PURE__ */ jsx(EmptyState, {
								title: "Belum Ada Data Statistik",
								description: "Statistik penayangan dan simpanan akan muncul setelah Anda memasang lowongan."
							}) : /* @__PURE__ */ jsx("div", {
								className: "border border-[#E5EAF1] rounded-xl bg-white overflow-x-auto",
								children: /* @__PURE__ */ jsxs("table", {
									className: "w-full text-left border-collapse",
									children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", {
										className: "border-b border-[#E5EAF1] bg-[#F3F6FA] text-xs font-semibold text-[#687386]",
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
										className: "divide-y divide-[#E5EAF1] text-sm",
										children: jobs.map((job) => /* @__PURE__ */ jsxs("tr", { children: [
											/* @__PURE__ */ jsx("td", {
												className: "px-4 py-3 font-medium text-[#182338]",
												children: job.title
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-4 py-3",
												children: /* @__PURE__ */ jsx(StatusBadge, { status: job.status })
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-4 py-3 text-right tabular-nums",
												children: job.viewsCount || 0
											}),
											/* @__PURE__ */ jsx("td", {
												className: "px-4 py-3 text-right tabular-nums",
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
								className: "text-xl font-bold text-[#082B65]",
								children: "Notifikasi Perusahaan"
							}), /* @__PURE__ */ jsx(NotificationCenter, {
								notifications,
								onMarkRead: handleMarkRead
							})]
						}),
						activeTab === "pengaturan" && /* @__PURE__ */ jsxs("div", {
							className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-6",
							children: [
								/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("h1", {
									className: "text-xl font-bold text-[#082B65]",
									children: "Pengaturan Akun Perusahaan"
								}), /* @__PURE__ */ jsx("p", {
									className: "text-sm text-[#687386] mt-1",
									children: "Informasi otentikasi dan penghapusan akun Penerbit Lowongan."
								})] }),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm",
									children: [/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "Email Google Terdaftar"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-medium text-[#182338]",
										children: userAccount?.email
									})] }), /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("span", {
										className: "text-xs text-[#687386] block",
										children: "ID Perusahaan"
									}), /* @__PURE__ */ jsx("span", {
										className: "font-mono font-bold text-[#082B65]",
										children: employerProfile.companyId
									})] })]
								}),
								/* @__PURE__ */ jsxs("div", {
									className: "border border-[#FECACA] bg-[#FEF2F2] rounded-xl p-5 space-y-3",
									children: [
										/* @__PURE__ */ jsx("h2", {
											className: "text-base font-bold text-[#B91C1C]",
											children: "Hapus Akun Perusahaan"
										}),
										/* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#182338] leading-relaxed",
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
		className: "w-full lg:w-64 shrink-0 bg-white border border-[#E5EAF1] rounded-xl p-3 flex flex-col justify-between gap-4",
		children: [/* @__PURE__ */ jsx("nav", {
			"aria-label": "Menu administrator",
			className: "space-y-1",
			children: items.map((item) => {
				const isActive = activeId === item.id;
				const Icon = item.Icon;
				return /* @__PURE__ */ jsxs("button", {
					type: "button",
					onClick: () => onSelect(item.id),
					className: `w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${isActive ? "bg-[#082B65] text-white font-semibold" : "text-[#182338] hover:bg-[#F3F6FA]"}`,
					children: [/* @__PURE__ */ jsxs("span", {
						className: "flex items-center gap-2.5 truncate",
						children: [/* @__PURE__ */ jsx(Icon, { className: "w-4 h-4 shrink-0" }), /* @__PURE__ */ jsx("span", {
							className: "truncate",
							children: item.label
						})]
					}), typeof item.badgeCount === "number" && item.badgeCount > 0 && /* @__PURE__ */ jsx("span", {
						className: `text-xs font-bold px-2 py-0.5 rounded tabular-nums ${isActive ? "bg-[#FF8A00] text-white" : "bg-[#F3F6FA] text-[#082B65]"}`,
						children: item.badgeCount
					})]
				}, item.id);
			})
		}), /* @__PURE__ */ jsx("div", {
			className: "pt-3 border-t border-[#E5EAF1]",
			children: /* @__PURE__ */ jsxs("button", {
				type: "button",
				onClick: onLogout,
				className: "w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors",
				children: [/* @__PURE__ */ jsx(LogOut, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: "Keluar Portal Admin" })]
			})
		})]
	});
}
function AdminHeader({ title, subtitle, adminEmail, actions }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "border-b border-[#E5EAF1] pb-5 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4",
		children: [/* @__PURE__ */ jsxs("div", { children: [
			/* @__PURE__ */ jsxs("p", {
				className: "text-xs font-semibold text-[#FF8A00]",
				children: ["Portal Administrator · ", adminEmail]
			}),
			/* @__PURE__ */ jsx("h1", {
				className: "text-2xl font-bold text-[#082B65] mt-1",
				children: title
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-sm text-[#687386] mt-0.5",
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
		className: "border border-[#E5EAF1] rounded-xl bg-white p-4 sm:p-5",
		children: [
			/* @__PURE__ */ jsx("p", {
				className: "text-xs font-medium text-[#687386]",
				children: label
			}),
			/* @__PURE__ */ jsx("p", {
				className: "text-2xl font-bold text-[#082B65] mt-1.5 tabular-nums",
				children: value
			}),
			subtext && /* @__PURE__ */ jsx("p", {
				className: "text-xs text-[#687386] mt-1",
				children: subtext
			})
		]
	});
}
function DataTable({ columns, rows, keyExtractor, emptyText = "Belum ada data tersedia." }) {
	if (rows.length === 0) return /* @__PURE__ */ jsx("div", {
		className: "border border-[#E5EAF1] rounded-xl bg-[#F3F6FA] p-8 text-center text-sm text-[#687386]",
		children: emptyText
	});
	return /* @__PURE__ */ jsx("div", {
		className: "border border-[#E5EAF1] rounded-xl bg-white overflow-x-auto",
		children: /* @__PURE__ */ jsxs("table", {
			className: "w-full text-left border-collapse",
			children: [/* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsx("tr", {
				className: "border-b border-[#E5EAF1] bg-[#F3F6FA]",
				children: columns.map((col) => /* @__PURE__ */ jsx("th", {
					className: `px-4 py-3 text-xs font-semibold text-[#687386] whitespace-nowrap ${col.align === "right" ? "text-right" : "text-left"}`,
					children: col.header
				}, col.key))
			}) }), /* @__PURE__ */ jsx("tbody", {
				className: "divide-y divide-[#E5EAF1]",
				children: rows.map((row) => /* @__PURE__ */ jsx("tr", {
					className: "hover:bg-[#F3F6FA]/60 transition-colors",
					children: columns.map((col) => /* @__PURE__ */ jsx("td", {
						className: `px-4 py-3 text-sm text-[#182338] align-top ${col.align === "right" ? "text-right tabular-nums" : "text-left"}`,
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
				className: "block text-sm font-semibold text-[#182338]",
				children: label
			}), /* @__PURE__ */ jsxs("div", {
				className: "inline-flex rounded-lg border border-[#E5EAF1] bg-[#F3F6FA] p-0.5",
				children: [/* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => setPreview(false),
					className: `px-3 py-1 text-xs font-medium rounded-md ${!preview ? "bg-white text-[#082B65] shadow-xs" : "text-[#687386]"}`,
					children: "Editor"
				}), /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => setPreview(true),
					className: `px-3 py-1 text-xs font-medium rounded-md ${preview ? "bg-white text-[#082B65] shadow-xs" : "text-[#687386]"}`,
					children: "Pratinjau"
				})]
			})]
		}), !preview ? /* @__PURE__ */ jsxs("div", {
			className: "border border-[#E5EAF1] rounded-xl overflow-hidden bg-white",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex items-center flex-wrap gap-1 px-3 py-2 border-b border-[#E5EAF1] bg-[#F3F6FA]",
				children: [
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<h2>", "</h2>"),
						className: "p-1.5 rounded hover:bg-white text-[#182338]",
						"aria-label": "Subjudul H2",
						title: "Subjudul H2",
						children: /* @__PURE__ */ jsx(Heading2, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<h3>", "</h3>"),
						className: "p-1.5 rounded hover:bg-white text-[#182338]",
						"aria-label": "Subjudul H3",
						title: "Subjudul H3",
						children: /* @__PURE__ */ jsx(Heading3, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<strong>", "</strong>"),
						className: "p-1.5 rounded hover:bg-white text-[#182338]",
						"aria-label": "Tebal",
						title: "Tebal",
						children: /* @__PURE__ */ jsx(Bold, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<em>", "</em>"),
						className: "p-1.5 rounded hover:bg-white text-[#182338]",
						"aria-label": "Miring",
						title: "Miring",
						children: /* @__PURE__ */ jsx(Italic, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<ul>\n  <li>", "</li>\n</ul>"),
						className: "p-1.5 rounded hover:bg-white text-[#182338]",
						"aria-label": "Daftar Poin",
						title: "Daftar Poin",
						children: /* @__PURE__ */ jsx(List, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<ol>\n  <li>", "</li>\n</ol>"),
						className: "p-1.5 rounded hover:bg-white text-[#182338]",
						"aria-label": "Daftar Bernomor",
						title: "Daftar Bernomor",
						children: /* @__PURE__ */ jsx(ListOrdered, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: () => wrapSelection("<blockquote>", "</blockquote>"),
						className: "p-1.5 rounded hover:bg-white text-[#182338]",
						"aria-label": "Kutipan",
						title: "Kutipan",
						children: /* @__PURE__ */ jsx(Quote, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: insertLink,
						className: "p-1.5 rounded hover:bg-white text-[#182338]",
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
				className: "w-full p-4 text-sm text-[#182338] focus:outline-none font-mono"
			})]
		}) : /* @__PURE__ */ jsx("div", {
			className: "border border-[#E5EAF1] rounded-xl p-5 bg-white min-h-[240px] prose-editorial",
			dangerouslySetInnerHTML: { __html: sanitizeRichHtml(value) }
		})]
	});
}
// src/pages/AdminPortalPage.tsx
function AdminPortalPage() {
	const { firebaseUser, isAdmin, loading, signInWithGoogle, logout, authError } = useAuth();
	const [activeTab, setActiveTab] = useState("dashboard");
	const [signingIn, setSigningIn] = useState(false);
	const [dataLoading, setDataLoading] = useState(false);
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
	const [categoryInput, setCategoryInput] = useState({
		id: "",
		name: "",
		iconName: "Briefcase",
		order: 1,
		isActive: true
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
		setTimeout(() => setActionMessage(null), 4e3);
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
			className: "border border-[#E5EAF1] rounded-2xl bg-white p-6 sm:p-8 space-y-5 text-center",
			children: [
				/* @__PURE__ */ jsx("div", {
					className: "w-12 h-12 rounded-xl bg-[#F3F6FA] text-[#082B65] flex items-center justify-center mx-auto",
					children: /* @__PURE__ */ jsx(Lock, { className: "w-6 h-6" })
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "space-y-1.5",
					children: [/* @__PURE__ */ jsx("h1", {
						className: "text-xl font-bold text-[#082B65]",
						children: "Portal Administrator"
					}), /* @__PURE__ */ jsxs("p", {
						className: "text-sm text-[#687386] leading-relaxed",
						children: [
							"Halaman ini dikunci khusus untuk akun Google administrator resmi",
							" ",
							/* @__PURE__ */ jsx("span", {
								className: "font-mono font-semibold text-[#182338]",
								children: SITE_CONFIG.adminEmail
							}),
							"."
						]
					})]
				}),
				firebaseUser && !isAdmin && /* @__PURE__ */ jsxs("div", {
					className: "border border-[#FECACA] bg-[#FEF2F2] rounded-lg p-3.5 text-xs text-[#B91C1C] text-left",
					children: [
						"Akun yang sedang masuk (",
						firebaseUser.email,
						") bukan akun administrator resmi. Silakan keluar dan masuk dengan akun resmi admin."
					]
				}),
				authError && /* @__PURE__ */ jsx("div", {
					className: "border border-[#FECACA] bg-[#FEF2F2] rounded-lg p-3.5 text-xs text-[#B91C1C] text-left",
					children: authError
				}),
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
					className: "w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] transition-colors",
					children: [/* @__PURE__ */ jsx(LogIn, { className: "w-4 h-4" }), /* @__PURE__ */ jsx("span", { children: signingIn ? "Memverifikasi..." : "Masuk Sebagai Administrator" })]
				}),
				firebaseUser && !isAdmin && /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: () => logout(),
					className: "text-xs font-semibold text-[#687386] hover:text-[#182338]",
					children: "Keluar dari Akun Saat Ini"
				})
			]
		})
	})] });
	const pendingJobs = jobs.filter((j) => j.status === "pending");
	const openReports = reports.filter((r) => r.status === "baru" || r.status === "sedang_diperiksa");
	const pendingEmployers = employers.filter((e) => e.verificationStatus === "pending");
	const navItems = [
		{
			id: "dashboard",
			label: "Dashboard Admin",
			Icon: LayoutDashboard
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
					onSelect: (id) => setActiveTab(id),
					onLogout: () => logout()
				}), /* @__PURE__ */ jsxs("main", {
					className: "flex-1 min-w-0 w-full space-y-6",
					children: [
						/* @__PURE__ */ jsx(AdminHeader, {
							title: navItems.find((i) => i.id === activeTab)?.label || "Portal Admin",
							subtitle: "Kelola pengguna, verifikasi perusahaan, moderasi lowongan, laporan, dan konten publik.",
							adminEmail,
							actions: /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: loadAllAdminData,
								disabled: dataLoading,
								className: "inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-xs font-semibold text-[#082B65] hover:bg-[#F3F6FA]",
								children: [/* @__PURE__ */ jsx(RefreshCw, { className: `w-3.5 h-3.5 ${dataLoading ? "animate-spin" : ""}` }), "Muat Ulang Data"]
							})
						}),
						actionMessage && /* @__PURE__ */ jsx("div", {
							className: "border border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D] rounded-lg px-4 py-3 text-sm font-medium",
							children: actionMessage
						}),
						dataError && /* @__PURE__ */ jsx("div", {
							className: "border border-[#FECACA] bg-[#FEF2F2] text-[#B91C1C] rounded-lg px-4 py-3 text-sm font-medium",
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
											label: "Laporan Masuk",
											value: openReports.length,
											subtext: `${reports.length} total aduan`
										})
									]
								}), /* @__PURE__ */ jsxs("div", {
									className: "grid grid-cols-1 lg:grid-cols-2 gap-6",
									children: [/* @__PURE__ */ jsxs("div", {
										className: "border border-[#E5EAF1] rounded-xl bg-white p-5 space-y-3",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ jsx("h2", {
												className: "text-base font-bold text-[#082B65]",
												children: "Antrean Moderasi Terbaru"
											}), /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: () => setActiveTab("moderasi"),
												className: "text-xs font-semibold text-[#FF8A00] hover:underline",
												children: "Buka Semua"
											})]
										}), pendingJobs.length === 0 ? /* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386]",
											children: "Tidak ada lowongan menunggu moderasi."
										}) : /* @__PURE__ */ jsx("div", {
											className: "divide-y divide-[#E5EAF1]",
											children: pendingJobs.slice(0, 5).map((job) => /* @__PURE__ */ jsxs("div", {
												className: "py-2.5 flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ jsxs("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ jsx("p", {
														className: "text-sm font-semibold text-[#182338] truncate",
														children: job.title
													}), /* @__PURE__ */ jsxs("p", {
														className: "text-xs text-[#687386] truncate",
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
										className: "border border-[#E5EAF1] rounded-xl bg-white p-5 space-y-3",
										children: [/* @__PURE__ */ jsxs("div", {
											className: "flex items-center justify-between",
											children: [/* @__PURE__ */ jsx("h2", {
												className: "text-base font-bold text-[#082B65]",
												children: "Laporan Penipuan Terbaru"
											}), /* @__PURE__ */ jsx("button", {
												type: "button",
												onClick: () => setActiveTab("reports"),
												className: "text-xs font-semibold text-[#FF8A00] hover:underline",
												children: "Buka Inbox"
											})]
										}), openReports.length === 0 ? /* @__PURE__ */ jsx("p", {
											className: "text-xs text-[#687386]",
											children: "Belum ada laporan baru."
										}) : /* @__PURE__ */ jsx("div", {
											className: "divide-y divide-[#E5EAF1]",
											children: openReports.slice(0, 5).map((rep) => /* @__PURE__ */ jsxs("div", {
												className: "py-2.5 flex items-center justify-between gap-2",
												children: [/* @__PURE__ */ jsxs("div", {
													className: "min-w-0",
													children: [/* @__PURE__ */ jsxs("p", {
														className: "text-sm font-semibold text-[#182338] truncate",
														children: [
															rep.category,
															" — ",
															rep.companyId
														]
													}), /* @__PURE__ */ jsxs("p", {
														className: "text-xs text-[#687386] truncate",
														children: ["Pelapor: ", rep.reporterName]
													})]
												}), /* @__PURE__ */ jsx(StatusBadge, { status: rep.status })]
											}, rep.id))
										})]
									})]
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
												className: "font-semibold text-[#182338]",
												children: seeker?.fullName || u.displayName
											}), /* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386]",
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
												className: "text-xs text-[#687386]",
												children: [
													seeker.education,
													" · ",
													seeker.completeness,
													"%"
												]
											}) : /* @__PURE__ */ jsx("span", {
												className: "text-xs text-[#687386]",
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
											className: `px-3 py-1.5 rounded-lg text-xs font-semibold ${u.status === "blocked" ? "bg-[#082B65] text-white" : "border border-[#FECACA] text-[#B91C1C] hover:bg-[#FEF2F2]"}`,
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
											className: "font-semibold text-[#182338]",
											children: emp.companyName
										}), /* @__PURE__ */ jsx("p", {
											className: "text-xs font-mono text-[#082B65]",
											children: emp.companyId
										})] })
									},
									{
										key: "location",
										header: "Lokasi & Kontak",
										render: (emp) => /* @__PURE__ */ jsxs("div", {
											className: "text-xs text-[#687386]",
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
											return /* @__PURE__ */ jsx("div", {
												className: "inline-flex items-center gap-2",
												children: userObj && /* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => handleToggleUserBlock(userObj),
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#B91C1C] hover:bg-[#FEF2F2]",
													children: userObj.status === "blocked" ? "Buka Blokir" : "Blokir"
												})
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
												className: "font-semibold text-[#182338]",
												children: emp.companyName
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-xs font-mono text-[#082B65]",
												children: emp.companyId
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-xs text-[#687386] mt-0.5",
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
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#182338]",
													children: "Tolak"
												}),
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "employer_revoke",
														targetEmployer: emp,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]",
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
												className: "font-semibold text-[#182338]",
												children: job.title
											}),
											/* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386]",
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
												className: "text-xs text-[#687386] mt-0.5",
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
													className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#182338]",
													children: "Tolak"
												}),
												/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setReasonModal({
														type: "job_suspend",
														targetJob: job,
														reason: ""
													}),
													className: "px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]",
													children: "Tangguhkan"
												})
											]
										})
									}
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
												className: "font-mono font-bold text-[#082B65]",
												children: rep.companyId
											}),
											/* @__PURE__ */ jsx("p", {
												className: "text-xs font-semibold text-[#182338] mt-0.5",
												children: rep.category
											}),
											/* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386]",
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
												className: "text-xs text-[#182338] line-clamp-3",
												children: rep.description
											}), rep.evidenceUrl && /* @__PURE__ */ jsx("a", {
												href: rep.evidenceUrl,
												target: "_blank",
												rel: "noopener noreferrer",
												className: "text-xs font-semibold text-[#082B65] underline",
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
										className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4",
										children: [
											/* @__PURE__ */ jsx("h2", {
												className: "text-lg font-bold text-[#082B65]",
												children: articleForm.id ? "Edit Artikel" : "Buat Artikel Baru"
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: "block text-xs font-semibold text-[#182338] mb-1",
														children: "Judul Artikel *"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: articleForm.title,
														onChange: (e) => setArticleForm({
															...articleForm,
															title: e.target.value
														}),
														className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: "block text-xs font-semibold text-[#182338] mb-1",
														children: "Slug URL (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: articleForm.slug,
														onChange: (e) => setArticleForm({
															...articleForm,
															slug: e.target.value
														}),
														placeholder: "otomatis-dari-judul",
														className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
													})] }),
													/* @__PURE__ */ jsx("div", {
														className: "md:col-span-2",
														children: /* @__PURE__ */ jsx(ImageUploadField, {
															label: "Thumbnail Artikel",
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
															className: "block text-xs font-semibold text-[#182338] mb-1",
															children: "Ringkasan Singkat *"
														}), /* @__PURE__ */ jsx("textarea", {
															rows: 2,
															value: articleForm.summary,
															onChange: (e) => setArticleForm({
																...articleForm,
																summary: e.target.value
															}),
															className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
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
														className: "block text-xs font-semibold text-[#182338] mb-1",
														children: "Meta Title SEO"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: articleForm.metaTitle,
														onChange: (e) => setArticleForm({
															...articleForm,
															metaTitle: e.target.value
														}),
														className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: "block text-xs font-semibold text-[#182338] mb-1",
														children: "Status Publikasi"
													}), /* @__PURE__ */ jsxs("select", {
														value: articleForm.status,
														onChange: (e) => setArticleForm({
															...articleForm,
															status: e.target.value
														}),
														className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white",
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
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1]",
												children: [/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setArticleForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold",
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
													className: "font-semibold text-[#182338]",
													children: art.title
												}), /* @__PURE__ */ jsxs("p", {
													className: "text-xs text-[#687386]",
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
														className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold",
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
														className: "px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]",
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
										className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4",
										children: [
											/* @__PURE__ */ jsx("h2", {
												className: "text-lg font-bold text-[#082B65]",
												children: announcementForm.id ? "Edit Pengumuman" : "Buat Pengumuman"
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "grid grid-cols-1 md:grid-cols-2 gap-4",
												children: [
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: "block text-xs font-semibold text-[#182338] mb-1",
														children: "Judul Pengumuman *"
													}), /* @__PURE__ */ jsx("input", {
														type: "text",
														value: announcementForm.title,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															title: e.target.value
														}),
														className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: "block text-xs font-semibold text-[#182338] mb-1",
														children: "Prioritas"
													}), /* @__PURE__ */ jsxs("select", {
														value: announcementForm.priority,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															priority: e.target.value
														}),
														className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white",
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
															label: "Gambar Pendukung (Opsional)",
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
														className: "block text-xs font-semibold text-[#182338] mb-1",
														children: "Status"
													}), /* @__PURE__ */ jsxs("select", {
														value: announcementForm.status,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															status: e.target.value
														}),
														className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white",
														children: [/* @__PURE__ */ jsx("option", {
															value: "published",
															children: "Diterbitkan"
														}), /* @__PURE__ */ jsx("option", {
															value: "draft",
															children: "Draf"
														})]
													})] }),
													/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
														className: "block text-xs font-semibold text-[#182338] mb-1",
														children: "Tanggal Berakhir (Opsional)"
													}), /* @__PURE__ */ jsx("input", {
														type: "date",
														value: announcementForm.expiresAt,
														onChange: (e) => setAnnouncementForm({
															...announcementForm,
															expiresAt: e.target.value
														}),
														className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
													})] })
												]
											}),
											/* @__PURE__ */ jsxs("div", {
												className: "flex justify-end gap-3 pt-3 border-t border-[#E5EAF1]",
												children: [/* @__PURE__ */ jsx("button", {
													type: "button",
													onClick: () => setAnnouncementForm(null),
													className: "px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold",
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
													className: "font-semibold text-[#182338]",
													children: ann.title
												}), /* @__PURE__ */ jsxs("p", {
													className: "text-xs text-[#687386]",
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
														className: "px-3 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold",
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
														className: "px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]",
														children: "Hapus"
													})]
												})
											}
										]
									})
								]
							}),
							activeTab === "categories" && /* @__PURE__ */ jsxs("div", {
								className: "space-y-6",
								children: [/* @__PURE__ */ jsxs("div", {
									className: "border border-[#E5EAF1] rounded-xl bg-white p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end",
									children: [
										/* @__PURE__ */ jsxs("div", {
											className: "sm:col-span-2",
											children: [/* @__PURE__ */ jsx("label", {
												className: "block text-xs font-semibold text-[#182338] mb-1",
												children: "Nama Kategori Pekerjaan"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: categoryInput.name,
												onChange: (e) => setCategoryInput({
													...categoryInput,
													name: e.target.value
												}),
												placeholder: "Contoh: Teknologi Informasi",
												className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
											})]
										}),
										/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
											className: "block text-xs font-semibold text-[#182338] mb-1",
											children: "Urutan"
										}), /* @__PURE__ */ jsx("input", {
											type: "number",
											min: 0,
											value: categoryInput.order,
											onChange: (e) => setCategoryInput({
												...categoryInput,
												order: Number(e.target.value)
											}),
											className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
										})] }),
										/* @__PURE__ */ jsx("button", {
											type: "button",
											onClick: async () => {
												if (!categoryInput.name.trim()) return;
												await adminSaveCategory({
													adminUid,
													adminEmail,
													category: {
														id: categoryInput.id || void 0,
														name: categoryInput.name,
														iconName: categoryInput.iconName,
														isActive: categoryInput.isActive,
														order: categoryInput.order
													}
												});
												setCategoryInput({
													id: "",
													name: "",
													iconName: "Briefcase",
													order: categories.length + 1,
													isActive: true
												});
												showToast("Kategori pekerjaan disimpan.");
												await loadAllAdminData();
											},
											className: "px-4 py-2 rounded-lg bg-[#082B65] text-white text-sm font-semibold",
											children: categoryInput.id ? "Perbarui" : "Tambah Kategori"
										})
									]
								}), /* @__PURE__ */ jsx(DataTable, {
									keyExtractor: (row) => row.id,
									emptyText: "Belum ada kategori kustom tersimpan (sedang memakai daftar bawaan).",
									rows: categories,
									columns: [
										{
											key: "name",
											header: "Nama Kategori",
											render: (cat) => /* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("p", {
												className: "font-semibold text-[#182338]",
												children: cat.name
											}), /* @__PURE__ */ jsxs("p", {
												className: "text-xs text-[#687386]",
												children: ["Urutan #", cat.order]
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
											render: (cat) => /* @__PURE__ */ jsxs("button", {
												type: "button",
												onClick: () => setConfirmDelete({
													title: "Hapus Kategori",
													description: `Hapus kategori "${cat.name}"?`,
													onConfirm: async () => {
														await adminDeleteCategory(adminUid, adminEmail, cat);
														setConfirmDelete(null);
														showToast("Kategori dihapus.");
														await loadAllAdminData();
													}
												}),
												className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]",
												children: [/* @__PURE__ */ jsx(Trash2, { className: "w-3.5 h-3.5" }), "Hapus"]
											})
										}
									]
								})]
							}),
							activeTab === "notifications" && /* @__PURE__ */ jsxs("div", {
								className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4 max-w-2xl",
								children: [
									/* @__PURE__ */ jsx("h2", {
										className: "text-lg font-bold text-[#082B65]",
										children: "Kirim Notifikasi ke Pengguna"
									}),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										className: "block text-xs font-semibold text-[#182338] mb-1",
										children: "Pilih Akun Penerima *"
									}), /* @__PURE__ */ jsxs("select", {
										value: notifForm.recipientUid,
										onChange: (e) => setNotifForm({
											...notifForm,
											recipientUid: e.target.value
										}),
										className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white",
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
										className: "block text-xs font-semibold text-[#182338] mb-1",
										children: "Judul Notifikasi *"
									}), /* @__PURE__ */ jsx("input", {
										type: "text",
										value: notifForm.title,
										onChange: (e) => setNotifForm({
											...notifForm,
											title: e.target.value
										}),
										className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
									})] }),
									/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
										className: "block text-xs font-semibold text-[#182338] mb-1",
										children: "Isi Pesan *"
									}), /* @__PURE__ */ jsx("textarea", {
										rows: 3,
										value: notifForm.message,
										onChange: (e) => setNotifForm({
											...notifForm,
											message: e.target.value
										}),
										className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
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
											className: "font-mono text-xs font-bold text-[#082B65]",
											children: l.action
										})
									},
									{
										key: "details",
										header: "Rincian",
										render: (l) => /* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#182338]",
											children: l.details
										})
									},
									{
										key: "date",
										header: "Waktu",
										align: "right",
										render: (l) => /* @__PURE__ */ jsx("span", {
											className: "text-xs text-[#687386]",
											children: formatIndonesianDate(l.createdAt)
										})
									}
								]
							}),
							activeTab === "settings" && /* @__PURE__ */ jsxs("div", {
								className: "border border-[#E5EAF1] rounded-xl bg-white p-6 space-y-4 max-w-2xl",
								children: [
									/* @__PURE__ */ jsx("h2", {
										className: "text-lg font-bold text-[#082B65]",
										children: "Pengaturan Situs Global"
									}),
									/* @__PURE__ */ jsxs("div", {
										className: "grid grid-cols-1 sm:grid-cols-2 gap-4",
										children: [
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
												className: "block text-xs font-semibold text-[#182338] mb-1",
												children: "Nama Situs"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: settings.siteName,
												onChange: (e) => setSettings({
													...settings,
													siteName: e.target.value
												}),
												className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
											})] }),
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
												className: "block text-xs font-semibold text-[#182338] mb-1",
												children: "Slogan"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: settings.slogan,
												onChange: (e) => setSettings({
													...settings,
													slogan: e.target.value
												}),
												className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
											})] }),
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
												className: "block text-xs font-semibold text-[#182338] mb-1",
												children: "Email Resmi"
											}), /* @__PURE__ */ jsx("input", {
												type: "email",
												value: settings.contactEmail,
												onChange: (e) => setSettings({
													...settings,
													contactEmail: e.target.value
												}),
												className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
											})] }),
											/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
												className: "block text-xs font-semibold text-[#182338] mb-1",
												children: "WhatsApp Resmi"
											}), /* @__PURE__ */ jsx("input", {
												type: "text",
												value: settings.contactWhatsapp,
												onChange: (e) => setSettings({
													...settings,
													contactWhatsapp: e.target.value
												}),
												className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
											})] }),
											/* @__PURE__ */ jsxs("div", {
												className: "sm:col-span-2",
												children: [/* @__PURE__ */ jsx("label", {
													className: "block text-xs font-semibold text-[#182338] mb-1",
													children: "Kode Verifikasi Google Search Console (Opsional)"
												}), /* @__PURE__ */ jsx("input", {
													type: "text",
													value: settings.googleSearchConsoleVerification || "",
													onChange: (e) => setSettings({
														...settings,
														googleSearchConsoleVerification: e.target.value
													}),
													className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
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
							})
						] })
					]
				})]
			})
		}),
		reasonModal && /* @__PURE__ */ jsx("div", {
			className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60",
			role: "dialog",
			"aria-modal": "true",
			children: /* @__PURE__ */ jsxs("div", {
				className: "bg-white border border-[#E5EAF1] rounded-xl max-w-md w-full p-6 space-y-4",
				children: [
					/* @__PURE__ */ jsx("h3", {
						className: "text-base font-bold text-[#082B65]",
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
						className: "w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
					}),
					/* @__PURE__ */ jsxs("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setReasonModal(null),
							className: "px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold",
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
			className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60",
			role: "dialog",
			"aria-modal": "true",
			children: /* @__PURE__ */ jsxs("div", {
				className: "bg-white border border-[#E5EAF1] rounded-xl max-w-md w-full p-6 space-y-4",
				children: [
					/* @__PURE__ */ jsxs("h3", {
						className: "text-base font-bold text-[#082B65]",
						children: [
							"Tindak Lanjut Laporan (",
							reportModal.report.companyId,
							")"
						]
					}),
					/* @__PURE__ */ jsxs("div", { children: [/* @__PURE__ */ jsx("label", {
						className: "block text-xs font-semibold text-[#182338] mb-1",
						children: "Status Laporan"
					}), /* @__PURE__ */ jsxs("select", {
						value: reportModal.status,
						onChange: (e) => setReportModal({
							...reportModal,
							status: e.target.value
						}),
						className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm bg-white",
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
						className: "block text-xs font-semibold text-[#182338] mb-1",
						children: "Catatan Admin"
					}), /* @__PURE__ */ jsx("textarea", {
						rows: 3,
						value: reportModal.adminNote,
						onChange: (e) => setReportModal({
							...reportModal,
							adminNote: e.target.value
						}),
						className: "w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm"
					})] }),
					/* @__PURE__ */ jsxs("div", {
						className: "flex justify-end gap-2",
						children: [/* @__PURE__ */ jsx("button", {
							type: "button",
							onClick: () => setReportModal(null),
							className: "px-4 py-2 rounded-lg border border-[#E5EAF1] text-xs font-semibold",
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
function AppShell() {
	return /* @__PURE__ */ jsx(ErrorBoundary, { children: /* @__PURE__ */ jsx(AuthProvider, { children: /* @__PURE__ */ jsxs("div", {
		className: "min-h-screen flex flex-col bg-white text-[#182338]",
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
						path: "/perusahaan",
						element: /* @__PURE__ */ jsx(CompaniesPage, {})
					}),
					/* @__PURE__ */ jsx(Route, {
						path: "/perusahaan/:slug",
						element: /* @__PURE__ */ jsx(CompanyDetailPage, {})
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
	}) }) });
}
// src/entry-server.tsx
function render(url) {
	return renderToString(/* @__PURE__ */ jsx(StaticRouter, {
		location: url,
		children: /* @__PURE__ */ jsx(AppShell, {})
	}));
}
export { render };
