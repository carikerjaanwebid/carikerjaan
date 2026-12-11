import type { Express, NextFunction, Request, Response } from 'express';
import { FieldValue, Timestamp, type Firestore } from 'firebase-admin/firestore';
import {
  getAdminFirestore,
  loadFirebaseAppletConfig,
  verifyFirebaseIdToken,
} from './firebaseAdmin.ts';
import {
  ForcePayApiError,
  cancelForcePayInvoice,
  checkForcePayInvoice,
  createForcePayInvoice,
  getForcePayBalance,
  isForcePayConfigured,
  type ForcePayCheckInvoiceResult,
} from './forcepay.ts';

export const PRIORITY_PACKAGE_NAME = 'CariKerjaan PRIORITY';
export const PRIORITY_BASE_AMOUNT = 12700;
export const PRIORITY_DURATION_DAYS = 90;

export type PriorityEligibilityCode =
  | 'OK'
  | 'UNAUTHENTICATED'
  | 'ACCOUNT_BLOCKED'
  | 'NOT_JOB_SEEKER'
  | 'PROFILE_INCOMPLETE';

export interface PriorityMissingField {
  key: string;
  label: string;
}

export interface PriorityEligibilityResult {
  eligible: boolean;
  code: PriorityEligibilityCode;
  reason: string;
  missingFields: PriorityMissingField[];
  role?: string;
}

export interface PrioritySubscriptionDTO {
  uid: string;
  userEmail: string;
  fullName: string;
  whatsapp: string;
  packageName: string;
  status: 'active' | 'expired';
  startDate: string;
  endDate: string;
  durationDays: number;
  invoiceId: string;
  baseAmount: number;
  totalAmount: number;
  activatedAt: string;
  updatedAt: string;
}

export interface PriorityTransactionDTO {
  invoiceId: string;
  uid: string;
  packageName: string;
  durationDays: number;
  baseAmount: number;
  totalAmount: number;
  uniqueCode: number;
  fee: number;
  feeMode: string;
  netAmount: number;
  creditedAmount: number;
  qrisImage: string;
  qrisString: string;
  sandbox: boolean;
  qrisMode: 'real' | 'sandbox';
  sandboxPayUrl?: string | null;
  status: 'WP' | 'PAID' | 'CANCELLED' | 'EXP' | 'SIMULATED_PAID';
  forcepayStatus: string;
  statusLabel: string;
  expiredAt: string;
  paidAt: string;
  createdAt: string;
  updatedAt: string;
}

function normalizeWhatsappDigits(raw: string): string {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) return `62${digits.slice(1)}`;
  if (digits.startsWith('62')) return digits;
  if (digits.startsWith('8')) return `62${digits}`;
  return digits;
}

function calculateAgeYears(birthDate: string, now: Date = new Date()): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate)) return 0;
  const [y, m, d] = birthDate.split('-').map(Number);
  if (!y || !m || !d) return 0;
  let age = now.getFullYear() - y;
  const monthDiff = now.getMonth() + 1 - m;
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < d)) {
    age -= 1;
  }
  return age;
}

export function validateJobSeekerEligibility(
  userDoc: Record<string, unknown> | null,
  seekerDoc: Record<string, unknown> | null,
  now: Date = new Date()
): PriorityEligibilityResult {
  if (!userDoc) {
    return {
      eligible: false,
      code: 'NOT_JOB_SEEKER',
      reason:
        'Akun Anda belum terdaftar sebagai Pencari Kerja. Paket CariKerjaan PRIORITY hanya tersedia untuk akun Pencari Kerja.',
      missingFields: [],
    };
  }

  if (String(userDoc.status || '') === 'blocked') {
    return {
      eligible: false,
      code: 'ACCOUNT_BLOCKED',
      reason: 'Akun Anda sedang diblokir dan tidak dapat membeli langganan PRIORITY.',
      missingFields: [],
      role: String(userDoc.role || ''),
    };
  }

  const role = String(userDoc.role || '');
  if (role !== 'job_seeker') {
    const roleLabel =
      role === 'employer' ? 'Penerbit Lowongan' : role === 'admin' ? 'Administrator' : 'non-Pencari Kerja';
    return {
      eligible: false,
      code: 'NOT_JOB_SEEKER',
      reason: `Akun Anda saat ini terdaftar sebagai ${roleLabel}. Paket CariKerjaan PRIORITY dikhususkan hanya untuk akun Pencari Kerja.`,
      missingFields: [],
      role,
    };
  }

  const missingFields: PriorityMissingField[] = [];
  const profile = seekerDoc || {};

  const fullName = String(profile.fullName || '').trim();
  if (fullName.length < 2) {
    missingFields.push({ key: 'fullName', label: 'Nama Lengkap' });
  }

  const birthPlace = String(profile.birthPlace || '').trim();
  if (birthPlace.length < 2) {
    missingFields.push({ key: 'birthPlace', label: 'Tempat Lahir' });
  }

  const birthDate = String(profile.birthDate || '').trim();
  const age = calculateAgeYears(birthDate, now);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || age < 15 || age > 90) {
    missingFields.push({ key: 'birthDate', label: 'Tanggal Lahir (usia 15–90 tahun)' });
  }

  const gender = String(profile.gender || '').trim();
  if (gender !== 'Laki-laki' && gender !== 'Perempuan') {
    missingFields.push({ key: 'gender', label: 'Jenis Kelamin' });
  }

  const education = String(profile.education || '').trim();
  if (education.length < 2) {
    missingFields.push({ key: 'education', label: 'Pendidikan Terakhir' });
  }

  const address = String(profile.address || '').trim();
  if (address.length < 5) {
    missingFields.push({ key: 'address', label: 'Alamat Domisili Lengkap' });
  }

  const rawWa = String(profile.whatsapp || '').trim();
  const normalizedWa = normalizeWhatsappDigits(rawWa);
  if (rawWa.length < 8 || !normalizedWa.startsWith('628') || normalizedWa.length < 10) {
    missingFields.push({ key: 'whatsapp', label: 'Nomor WhatsApp Aktif' });
  }

  const photoUrl = String(profile.photoUrl || '').trim();
  if (photoUrl.length < 10) {
    missingFields.push({ key: 'photoUrl', label: 'Foto Profil Formal' });
  }

  if (!seekerDoc || missingFields.length > 0 || userDoc.profileCompleted !== true) {
    return {
      eligible: false,
      code: 'PROFILE_INCOMPLETE',
      reason:
        missingFields.length > 0
          ? `Lengkapi terlebih dahulu seluruh kolom wajib profil Pencari Kerja sebelum mengaktifkan CariKerjaan PRIORITY: ${missingFields.map((m) => m.label).join(', ')}.`
          : 'Silakan simpan dan lengkapi profil Pencari Kerja Anda terlebih dahulu sebelum membeli CariKerjaan PRIORITY.',
      missingFields,
      role,
    };
  }

  return {
    eligible: true,
    code: 'OK',
    reason: 'Akun Pencari Kerja dan seluruh kolom wajib profil telah lengkap.',
    missingFields: [],
    role,
  };
}

export type VerificationEvaluation =
  | { action: 'ACTIVATE' }
  | { action: 'WAITING'; message: string }
  | { action: 'CANCELLED'; message: string }
  | { action: 'EXPIRED'; message: string }
  | { action: 'REJECT_SANDBOX'; message: string }
  | { action: 'REJECT_INVALID'; message: string };

export function evaluateForcePayVerification(
  checkRes: ForcePayCheckInvoiceResult,
  expectedInvoiceId: string,
  expectedTotalAmount: number
): VerificationEvaluation {
  if (checkRes.invoiceId && checkRes.invoiceId !== expectedInvoiceId) {
    return {
      action: 'REJECT_INVALID',
      message: 'ID invoice tidak cocok dengan transaksi yang terdaftar.',
    };
  }

  const upperStatus = String(checkRes.status || '').toUpperCase();

  if (upperStatus === 'SIMULATED_PAID' || (checkRes.sandbox && checkRes.paid)) {
    return {
      action: 'REJECT_SANDBOX',
      message:
        'Pembayaran terdeteksi sebagai simulasi / mode Sandbox, bukan pembayaran uang asli. Langganan CariKerjaan PRIORITY tidak diaktifkan.',
    };
  }

  if (upperStatus === 'CANCELLED' || checkRes.cancelled) {
    return {
      action: 'CANCELLED',
      message: 'Tagihan QRIS telah dibatalkan.',
    };
  }

  if (upperStatus === 'EXP') {
    return {
      action: 'EXPIRED',
      message: 'Waktu pembayaran tagihan QRIS telah habis (kedaluwarsa). Silakan buat tagihan baru.',
    };
  }

  if (upperStatus === 'WP' || (checkRes.isWaitingPayment && !checkRes.paid)) {
    return {
      action: 'WAITING',
      message: 'Menunggu pembayaran QRIS diselesaikan.',
    };
  }

  const isRealPaid =
    checkRes.success === true &&
    upperStatus === 'OK' &&
    checkRes.paid === true &&
    checkRes.sandbox === false;

  if (!isRealPaid) {
    return {
      action: 'REJECT_INVALID',
      message: 'Status pembayaran dari gateway belum terkonfirmasi sebagai pembayaran asli yang sah.',
    };
  }

  if (Number(checkRes.amount) !== PRIORITY_BASE_AMOUNT) {
    return {
      action: 'REJECT_INVALID',
      message: 'Nominal dasar pembayaran tidak sesuai dengan harga paket CariKerjaan PRIORITY.',
    };
  }

  if (expectedTotalAmount > 0 && Number(checkRes.totalAmount) !== Number(expectedTotalAmount)) {
    return {
      action: 'REJECT_INVALID',
      message: 'Total nominal pembayaran termasuk kode unik tidak cocok dengan invoice.',
    };
  }

  return { action: 'ACTIVATE' };
}

function isoFromUnknown(val: unknown): string {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (val instanceof Date) return val.toISOString();
  if (typeof val === 'object' && val !== null) {
    const maybeTs = val as { toDate?: () => Date; _seconds?: number };
    if (typeof maybeTs.toDate === 'function') {
      return maybeTs.toDate().toISOString();
    }
    if (typeof maybeTs._seconds === 'number') {
      return new Date(maybeTs._seconds * 1000).toISOString();
    }
  }
  return '';
}

function mapSubscriptionDoc(
  uid: string,
  data: Record<string, unknown>,
  now: Date = new Date()
): PrioritySubscriptionDTO {
  const endDate = isoFromUnknown(data.endDate) || String(data.endDate || '');
  const endMs = endDate ? Date.parse(endDate) : 0;
  const isActuallyActive = data.status === 'active' && !Number.isNaN(endMs) && endMs > now.getTime();
  return {
    uid: String(data.uid || uid),
    userEmail: String(data.userEmail || ''),
    fullName: String(data.fullName || ''),
    whatsapp: String(data.whatsapp || ''),
    packageName: String(data.packageName || PRIORITY_PACKAGE_NAME),
    status: isActuallyActive ? 'active' : 'expired',
    startDate: isoFromUnknown(data.startDate) || String(data.startDate || ''),
    endDate,
    durationDays: Number(data.durationDays || PRIORITY_DURATION_DAYS),
    invoiceId: String(data.invoiceId || ''),
    baseAmount: Number(data.baseAmount || PRIORITY_BASE_AMOUNT),
    totalAmount: Number(data.totalAmount || PRIORITY_BASE_AMOUNT),
    activatedAt: isoFromUnknown(data.activatedAt),
    updatedAt: isoFromUnknown(data.updatedAt),
  };
}

function mapTransactionDoc(
  id: string,
  data: Record<string, unknown>
): PriorityTransactionDTO {
  const statusRaw = String(data.status || 'WP').toUpperCase();
  const normalizedStatus: PriorityTransactionDTO['status'] =
    statusRaw === 'PAID'
      ? 'PAID'
      : statusRaw === 'CANCELLED'
        ? 'CANCELLED'
        : statusRaw === 'EXP'
          ? 'EXP'
          : statusRaw === 'SIMULATED_PAID'
            ? 'SIMULATED_PAID'
            : 'WP';
  return {
    invoiceId: String(data.invoiceId || id),
    uid: String(data.uid || ''),
    packageName: String(data.packageName || PRIORITY_PACKAGE_NAME),
    durationDays: Number(data.durationDays || PRIORITY_DURATION_DAYS),
    baseAmount: Number(data.baseAmount || PRIORITY_BASE_AMOUNT),
    totalAmount: Number(data.totalAmount || PRIORITY_BASE_AMOUNT),
    uniqueCode: Number(data.uniqueCode || 0),
    fee: Number(data.fee || 0),
    feeMode: String(data.feeMode || ''),
    netAmount: Number(data.netAmount || 0),
    creditedAmount: Number(data.creditedAmount || 0),
    qrisImage: String(data.qrisImage || ''),
    qrisString: String(data.qrisString || ''),
    sandbox: Boolean(data.sandbox),
    qrisMode: data.qrisMode === 'sandbox' || Boolean(data.sandbox) ? 'sandbox' : 'real',
    sandboxPayUrl: data.sandbox && data.sandboxPayUrl ? String(data.sandboxPayUrl) : null,
    status: normalizedStatus,
    forcepayStatus: String(data.forcepayStatus || statusRaw),
    statusLabel: String(data.statusLabel || ''),
    expiredAt: String(data.expiredAt || ''),
    paidAt: String(data.paidAt || ''),
    createdAt: isoFromUnknown(data.createdAt),
    updatedAt: isoFromUnknown(data.updatedAt),
  };
}

function decodeFirestoreRestValue(val: Record<string, unknown>): unknown {
  if ('stringValue' in val) return String(val.stringValue);
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return String(val.timestampValue);
  if ('nullValue' in val) return null;
  if ('arrayValue' in val) {
    const arr = (val.arrayValue as { values?: Array<Record<string, unknown>> })?.values || [];
    return arr.map((v) => decodeFirestoreRestValue(v));
  }
  if ('mapValue' in val) {
    const fields = (val.mapValue as { fields?: Record<string, Record<string, unknown>> })?.fields || {};
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(fields)) {
      out[k] = decodeFirestoreRestValue(v);
    }
    return out;
  }
  return null;
}

async function fetchDocViaCallerFirestoreRest(
  collectionPath: string,
  docId: string,
  idToken: string
): Promise<Record<string, unknown> | null> {
  const cfg = loadFirebaseAppletConfig();
  const databaseId = cfg.firestoreDatabaseId || '(default)';
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(cfg.projectId)}/databases/${encodeURIComponent(databaseId)}/documents/${collectionPath}/${encodeURIComponent(docId)}`;
  const resp = await fetch(url, {
    headers: {
      Authorization: `Bearer ${idToken}`,
    },
  });
  if (resp.status === 404) return null;
  if (!resp.ok) {
    throw new Error(`Firestore REST error ${resp.status}`);
  }
  const json = (await resp.json()) as { fields?: Record<string, Record<string, unknown>> };
  if (!json.fields) return null;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(json.fields)) {
    out[k] = decodeFirestoreRestValue(v);
  }
  return out;
}

function isInvoiceExpiredLocally(expiredAt: string, now: Date = new Date()): boolean {
  if (!expiredAt) return false;
  const parsed = Date.parse(expiredAt);
  if (Number.isNaN(parsed)) return false;
  return parsed <= now.getTime();
}

export async function activatePriorityFromVerifiedPayment(params: {
  db: Firestore;
  uid: string;
  invoiceId: string;
  checkRes: ForcePayCheckInvoiceResult;
  now?: Date;
}): Promise<{ alreadyActivated: boolean; subscription: PrioritySubscriptionDTO }> {
  const { db, uid, invoiceId, checkRes } = params;
  const now = params.now || new Date();

  const txRef = db.collection('priorityTransactions').doc(invoiceId);
  const subRef = db.collection('prioritySubscriptions').doc(uid);
  const userRef = db.collection('users').doc(uid);
  const seekerRef = db.collection('jobSeekers').doc(uid);

  const result = await db.runTransaction(async (tx) => {
    const [txSnap, subSnap, userSnap, seekerSnap] = await Promise.all([
      tx.get(txRef),
      tx.get(subRef),
      tx.get(userRef),
      tx.get(seekerRef),
    ]);

    if (!txSnap.exists) {
      throw new ForcePayApiError(404, 'TX_NOT_FOUND', 'Data transaksi invoice tidak ditemukan.');
    }

    const txData = txSnap.data() || {};
    if (String(txData.uid || '') !== uid) {
      throw new ForcePayApiError(403, 'FORBIDDEN_INVOICE', 'Invoice bukan milik akun ini.');
    }

    if (String(txData.status || '').toUpperCase() === 'PAID' || txData.activatedSubscriptionId) {
      const existingSub = subSnap.exists
        ? mapSubscriptionDoc(uid, subSnap.data() || {}, now)
        : mapSubscriptionDoc(
            uid,
            {
              uid,
              userEmail: txData.userEmail || '',
              fullName: txData.userName || '',
              whatsapp: txData.whatsapp || '',
              packageName: PRIORITY_PACKAGE_NAME,
              status: 'active',
              startDate: now.toISOString(),
              endDate: new Date(now.getTime() + PRIORITY_DURATION_DAYS * 86_400_000).toISOString(),
              durationDays: PRIORITY_DURATION_DAYS,
              invoiceId,
              baseAmount: PRIORITY_BASE_AMOUNT,
              totalAmount: Number(txData.totalAmount || PRIORITY_BASE_AMOUNT),
            },
            now
          );
      return { alreadyActivated: true, subscription: existingSub };
    }

    const userData = userSnap.exists ? (userSnap.data() || {}) : {};
    const seekerData = seekerSnap.exists ? (seekerSnap.data() || {}) : {};

    let startDateMs = now.getTime();
    if (subSnap.exists) {
      const prevSub = subSnap.data() || {};
      const prevEnd = isoFromUnknown(prevSub.endDate);
      const prevEndMs = prevEnd ? Date.parse(prevEnd) : 0;
      if (prevSub.status === 'active' && !Number.isNaN(prevEndMs) && prevEndMs > now.getTime()) {
        startDateMs = prevEndMs;
      }
    }

    const endDateMs = startDateMs + PRIORITY_DURATION_DAYS * 86_400_000;
    const startIso = new Date(startDateMs).toISOString();
    const endIso = new Date(endDateMs).toISOString();
    const nowTs = Timestamp.fromDate(now);

    const fullName = String(seekerData.fullName || txData.userName || userData.displayName || 'Pencari Kerja');
    const whatsapp = String(seekerData.whatsapp || txData.whatsapp || '');
    const userEmail = String(userData.email || txData.userEmail || '');

    tx.update(txRef, {
      status: 'PAID',
      forcepayStatus: checkRes.status || 'OK',
      statusLabel: checkRes.statusLabel || 'Lunas',
      paidAt: checkRes.paidAt || now.toISOString(),
      netAmount: Number(checkRes.netAmount || txData.netAmount || 0),
      creditedAmount: Number(checkRes.creditedAmount || txData.totalAmount || PRIORITY_BASE_AMOUNT),
      activatedSubscriptionId: uid,
      updatedAt: nowTs,
    });

    const subPayload: Record<string, unknown> = {
      uid,
      userEmail,
      fullName,
      whatsapp,
      packageName: PRIORITY_PACKAGE_NAME,
      status: 'active',
      startDate: startIso,
      endDate: endIso,
      durationDays: PRIORITY_DURATION_DAYS,
      invoiceId,
      baseAmount: PRIORITY_BASE_AMOUNT,
      totalAmount: Number(checkRes.totalAmount || txData.totalAmount || PRIORITY_BASE_AMOUNT),
      activatedAt: nowTs,
      updatedAt: nowTs,
    };

    if (!subSnap.exists) {
      subPayload.createdAt = nowTs;
    } else {
      subPayload.createdAt = subSnap.data()?.createdAt || nowTs;
    }

    tx.set(subRef, subPayload, { merge: false });

    const notifRef = db.collection('notifications').doc();
    tx.set(notifRef, {
      recipientUid: uid,
      title: 'CariKerjaan PRIORITY Resmi Aktif!',
      message: `Selamat! Langganan CariKerjaan PRIORITY Anda aktif selama 3 bulan (hingga ${new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(endIso))}). Informasi lowongan terbaru akan dikirim melalui WhatsApp ${whatsapp || 'terdaftar'}.`,
      type: 'success',
      link: '/dashboard/pencari-kerja',
      isRead: false,
      createdAt: nowTs,
      updatedAt: nowTs,
    });

    return {
      alreadyActivated: false,
      subscription: {
        uid,
        userEmail,
        fullName,
        whatsapp,
        packageName: PRIORITY_PACKAGE_NAME,
        status: 'active' as const,
        startDate: startIso,
        endDate: endIso,
        durationDays: PRIORITY_DURATION_DAYS,
        invoiceId,
        baseAmount: PRIORITY_BASE_AMOUNT,
        totalAmount: Number(checkRes.totalAmount || txData.totalAmount || PRIORITY_BASE_AMOUNT),
        activatedAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    };
  });

  return result;
}

async function authenticateBearerUser(req: Request): Promise<{
  uid: string;
  email: string;
  idToken: string;
}> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new ForcePayApiError(401, 'UNAUTHENTICATED', 'Silakan login terlebih dahulu.');
  }
  const idToken = authHeader.slice('Bearer '.length).trim();
  if (!idToken) {
    throw new ForcePayApiError(401, 'UNAUTHENTICATED', 'Token autentikasi kosong.');
  }
  try {
    const decoded = await verifyFirebaseIdToken(authHeader);
    return {
      uid: decoded.uid,
      email: String(decoded.email || ''),
      idToken,
    };
  } catch (err) {
    throw new ForcePayApiError(
      401,
      'INVALID_TOKEN',
      err instanceof Error ? err.message : 'Sesi login tidak valid. Silakan masuk ulang.'
    );
  }
}

export function registerPriorityRoutes(
  app: Express,
  createRateLimiter: (maxRequests: number, windowMs: number) => (req: Request, res: Response, next: NextFunction) => void,
  authenticateOfficialAdminRequest: (req: Request) => Promise<{ uid: string; email: string; idToken: string }>
): void {
  // 1. Check eligibility, active subscription, and any open waiting invoice
  app.get(
    '/api/priority/status',
    createRateLimiter(60, 60_000),
    async (req: Request, res: Response) => {
      try {
        const caller = await authenticateBearerUser(req);
        const now = new Date();

        let userDoc: Record<string, unknown> | null = null;
        let seekerDoc: Record<string, unknown> | null = null;
        let subDto: PrioritySubscriptionDTO | null = null;
        let activeInvoice: PriorityTransactionDTO | null = null;
        let recentTransactions: PriorityTransactionDTO[] = [];

        try {
          const db = getAdminFirestore();
          const [userSnap, seekerSnap, subSnap, txSnap] = await Promise.all([
            db.collection('users').doc(caller.uid).get(),
            db.collection('jobSeekers').doc(caller.uid).get(),
            db.collection('prioritySubscriptions').doc(caller.uid).get(),
            db.collection('priorityTransactions').where('uid', '==', caller.uid).limit(20).get(),
          ]);

          userDoc = userSnap.exists ? (userSnap.data() as Record<string, unknown>) : null;
          seekerDoc = seekerSnap.exists ? (seekerSnap.data() as Record<string, unknown>) : null;

          if (subSnap.exists) {
            subDto = mapSubscriptionDoc(caller.uid, subSnap.data() as Record<string, unknown>, now);
          }

          recentTransactions = txSnap.docs
            .map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

          const openWaiting = recentTransactions.find((tx) => tx.status === 'WP');
          if (openWaiting) {
            if (isInvoiceExpiredLocally(openWaiting.expiredAt, now)) {
              await db
                .collection('priorityTransactions')
                .doc(openWaiting.invoiceId)
                .update({
                  status: 'EXP',
                  forcepayStatus: 'EXP',
                  statusLabel: 'Kedaluwarsa',
                  updatedAt: FieldValue.serverTimestamp(),
                })
                .catch(() => {});
              openWaiting.status = 'EXP';
            } else if (isForcePayConfigured()) {
              // Sync once with Force Pay in case buyer already completed payment before reload
              try {
                const checkRes = await checkForcePayInvoice(openWaiting.invoiceId);
                const evalRes = evaluateForcePayVerification(
                  checkRes,
                  openWaiting.invoiceId,
                  openWaiting.totalAmount
                );
                if (evalRes.action === 'ACTIVATE') {
                  const activated = await activatePriorityFromVerifiedPayment({
                    db,
                    uid: caller.uid,
                    invoiceId: openWaiting.invoiceId,
                    checkRes,
                    now,
                  });
                  subDto = activated.subscription;
                  openWaiting.status = 'PAID';
                } else if (evalRes.action === 'CANCELLED') {
                  await db
                    .collection('priorityTransactions')
                    .doc(openWaiting.invoiceId)
                    .update({
                      status: 'CANCELLED',
                      forcepayStatus: 'CANCELLED',
                      updatedAt: FieldValue.serverTimestamp(),
                    })
                    .catch(() => {});
                  openWaiting.status = 'CANCELLED';
                } else if (evalRes.action === 'EXPIRED') {
                  await db
                    .collection('priorityTransactions')
                    .doc(openWaiting.invoiceId)
                    .update({
                      status: 'EXP',
                      forcepayStatus: 'EXP',
                      updatedAt: FieldValue.serverTimestamp(),
                    })
                    .catch(() => {});
                  openWaiting.status = 'EXP';
                } else if (evalRes.action === 'WAITING') {
                  activeInvoice = openWaiting;
                }
              } catch {
                // Keep locally open WP invoice if transient Force Pay network failure
                activeInvoice = openWaiting;
              }
            } else {
              activeInvoice = openWaiting;
            }
          }
        } catch {
          // Read-only fallback via caller's own Firestore REST token if Admin SDK IAM isn't active in preview
          const [restUser, restSeeker, restSub] = await Promise.all([
            fetchDocViaCallerFirestoreRest('users', caller.uid, caller.idToken).catch(() => null),
            fetchDocViaCallerFirestoreRest('jobSeekers', caller.uid, caller.idToken).catch(() => null),
            fetchDocViaCallerFirestoreRest('prioritySubscriptions', caller.uid, caller.idToken).catch(() => null),
          ]);
          userDoc = restUser;
          seekerDoc = restSeeker;
          if (restSub) {
            subDto = mapSubscriptionDoc(caller.uid, restSub, now);
          }
        }

        const eligibility = validateJobSeekerEligibility(userDoc, seekerDoc, now);
        const isActivePremium = Boolean(subDto && subDto.status === 'active');

        res.json({
          packageName: PRIORITY_PACKAGE_NAME,
          price: PRIORITY_BASE_AMOUNT,
          durationDays: PRIORITY_DURATION_DAYS,
          gatewayConfigured: isForcePayConfigured(),
          isActivePremium,
          subscription: subDto,
          eligibility,
          activeInvoice: isActivePremium ? null : activeInvoice,
          recentTransactions: recentTransactions.slice(0, 5),
        });
      } catch (err) {
        const status = err instanceof ForcePayApiError ? err.status : 401;
        res.status(status).json({
          error: err instanceof Error ? err.message : 'Gagal memeriksa status langganan PRIORITY.',
        });
      }
    }
  );

  // 2. Create (or reuse active WP) Force Pay QRIS Invoice with strict backend eligibility gate
  app.post(
    '/api/priority/invoice/create',
    createRateLimiter(15, 60_000),
    async (req: Request, res: Response) => {
      try {
        const caller = await authenticateBearerUser(req);
        const now = new Date();

        let db: Firestore;
        try {
          db = getAdminFirestore();
        } catch {
          res.status(503).json({
            error:
              'Layanan server database Firestore Admin belum siap. Pastikan FIREBASE_CLIENT_EMAIL dan FIREBASE_PRIVATE_KEY (atau IAM Cloud Firestore) sudah terpasang di server.',
          });
          return;
        }

        const [userSnap, seekerSnap, subSnap, txSnap] = await Promise.all([
          db.collection('users').doc(caller.uid).get(),
          db.collection('jobSeekers').doc(caller.uid).get(),
          db.collection('prioritySubscriptions').doc(caller.uid).get(),
          db.collection('priorityTransactions').where('uid', '==', caller.uid).limit(20).get(),
        ]);

        const userDoc = userSnap.exists ? (userSnap.data() as Record<string, unknown>) : null;
        const seekerDoc = seekerSnap.exists ? (seekerSnap.data() as Record<string, unknown>) : null;

        // Enforce mandatory eligibility validation on backend BEFORE calling Force Pay
        const eligibility = validateJobSeekerEligibility(userDoc, seekerDoc, now);
        if (!eligibility.eligible) {
          res.status(403).json({
            error: eligibility.reason,
            eligibilityCode: eligibility.code,
            missingFields: eligibility.missingFields,
          });
          return;
        }

        // Block creating invoice if user already has an active PRIORITY subscription
        if (subSnap.exists) {
          const existingSub = mapSubscriptionDoc(caller.uid, subSnap.data() as Record<string, unknown>, now);
          if (existingSub.status === 'active') {
            res.status(409).json({
              error: 'Langganan CariKerjaan PRIORITY Anda masih aktif.',
              alreadyActive: true,
              subscription: existingSub,
            });
            return;
          }
        }

        // Reuse existing waiting invoice ('WP') so user doesn't create duplicate invoices on reload/reopen
        const existingTxList = txSnap.docs
          .map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

        const openWaiting = existingTxList.find((tx) => tx.status === 'WP');
        if (openWaiting) {
          if (isInvoiceExpiredLocally(openWaiting.expiredAt, now)) {
            await db
              .collection('priorityTransactions')
              .doc(openWaiting.invoiceId)
              .update({
                status: 'EXP',
                forcepayStatus: 'EXP',
                statusLabel: 'Kedaluwarsa',
                updatedAt: FieldValue.serverTimestamp(),
              })
              .catch(() => {});
          } else {
            // Check live status at Force Pay before reusing
            const checkRes = await checkForcePayInvoice(openWaiting.invoiceId);
            const evalRes = evaluateForcePayVerification(
              checkRes,
              openWaiting.invoiceId,
              openWaiting.totalAmount
            );
            if (evalRes.action === 'WAITING') {
              res.json({
                reused: true,
                invoice: openWaiting,
              });
              return;
            }
            if (evalRes.action === 'ACTIVATE') {
              const activated = await activatePriorityFromVerifiedPayment({
                db,
                uid: caller.uid,
                invoiceId: openWaiting.invoiceId,
                checkRes,
                now,
              });
              res.json({
                alreadyActive: true,
                subscription: activated.subscription,
              });
              return;
            }
            // Mark terminal state (EXP / CANCELLED / SIMULATED_PAID) and fall through to create a fresh one
            const terminalStatus =
              evalRes.action === 'CANCELLED'
                ? 'CANCELLED'
                : evalRes.action === 'EXPIRED'
                  ? 'EXP'
                  : evalRes.action === 'REJECT_SANDBOX'
                    ? 'SIMULATED_PAID'
                    : 'EXP';
            await db
              .collection('priorityTransactions')
              .doc(openWaiting.invoiceId)
              .update({
                status: terminalStatus,
                forcepayStatus: checkRes.status || terminalStatus,
                updatedAt: FieldValue.serverTimestamp(),
              })
              .catch(() => {});
          }
        }

        // Create fresh Force Pay QRIS invoice for Rp12.700 (fixed backend nominal)
        const fpInvoice = await createForcePayInvoice(PRIORITY_BASE_AMOUNT);
        if (!fpInvoice.invoiceId || !fpInvoice.qrisImage) {
          res.status(502).json({
            error: 'Respons Force Pay tidak lengkap saat membuat QRIS.',
          });
          return;
        }

        const nowTs = Timestamp.fromDate(now);
        const fullName = String(seekerDoc?.fullName || userDoc?.displayName || '');
        const whatsapp = String(seekerDoc?.whatsapp || '');
        const userEmail = String(userDoc?.email || caller.email || '');

        const txRecord = {
          invoiceId: fpInvoice.invoiceId,
          uid: caller.uid,
          userEmail,
          userName: fullName,
          whatsapp,
          packageName: PRIORITY_PACKAGE_NAME,
          durationDays: PRIORITY_DURATION_DAYS,
          baseAmount: PRIORITY_BASE_AMOUNT,
          totalAmount: fpInvoice.totalAmount,
          uniqueCode: fpInvoice.uniqueCode,
          fee: fpInvoice.fee,
          feeMode: fpInvoice.feeMode,
          netAmount: fpInvoice.netAmount,
          creditedAmount: 0,
          qrisImage: fpInvoice.qrisImage,
          qrisString: fpInvoice.qrisString,
          sandbox: fpInvoice.sandbox,
          qrisMode: fpInvoice.qrisMode,
          sandboxPayUrl: fpInvoice.sandbox && fpInvoice.sandboxPayUrl ? fpInvoice.sandboxPayUrl : '',
          status: 'WP',
          forcepayStatus: 'WP',
          statusLabel: 'Menunggu Pembayaran',
          expiredAt: fpInvoice.expiredTime,
          paidAt: '',
          activatedSubscriptionId: '',
          createdAt: nowTs,
          updatedAt: nowTs,
        };

        await db.collection('priorityTransactions').doc(fpInvoice.invoiceId).set(txRecord);

        const invoiceDto = mapTransactionDoc(fpInvoice.invoiceId, {
          ...txRecord,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        });

        res.json({
          reused: false,
          invoice: invoiceDto,
        });
      } catch (err) {
        if (err instanceof ForcePayApiError) {
          res.status(err.status).json({
            error: err.message,
            code: err.code,
          });
          return;
        }
        console.error('Priority create invoice error:', err);
        res.status(500).json({
          error: 'Terjadi kesalahan saat membuat tagihan pembayaran QRIS.',
        });
      }
    }
  );

  // 3. Check Force Pay QRIS Invoice Status & Activate ONLY on real verified payment
  app.post(
    '/api/priority/invoice/check',
    createRateLimiter(90, 60_000),
    async (req: Request, res: Response) => {
      try {
        const caller = await authenticateBearerUser(req);
        const rawInvoiceId = typeof req.body?.invoiceId === 'string' ? req.body.invoiceId.trim() : '';
        if (!rawInvoiceId || !/^[a-zA-Z0-9_-]{3,128}$/.test(rawInvoiceId)) {
          res.status(400).json({ error: 'ID invoice tidak valid.' });
          return;
        }

        let db: Firestore;
        try {
          db = getAdminFirestore();
        } catch {
          res.status(503).json({
            error: 'Layanan verifikasi database server belum tersedia.',
          });
          return;
        }

        const txRef = db.collection('priorityTransactions').doc(rawInvoiceId);
        const txSnap = await txRef.get();
        if (!txSnap.exists) {
          res.status(404).json({ error: 'Transaksi invoice tidak ditemukan.' });
          return;
        }

        const txData = txSnap.data() as Record<string, unknown>;
        if (String(txData.uid || '') !== caller.uid) {
          res.status(403).json({ error: 'Akses ditolak. Invoice bukan milik akun Anda.' });
          return;
        }

        // Idempotent short-circuit if already activated
        if (String(txData.status || '').toUpperCase() === 'PAID') {
          const subSnap = await db.collection('prioritySubscriptions').doc(caller.uid).get();
          const subscription = subSnap.exists
            ? mapSubscriptionDoc(caller.uid, subSnap.data() as Record<string, unknown>)
            : null;
          res.json({
            status: 'PAID',
            paid: true,
            alreadyActivated: true,
            message: 'Pembayaran berhasil diverifikasi dan CariKerjaan PRIORITY aktif.',
            subscription,
            invoice: mapTransactionDoc(rawInvoiceId, txData),
          });
          return;
        }

        const checkRes = await checkForcePayInvoice(rawInvoiceId);
        const evalRes = evaluateForcePayVerification(
          checkRes,
          rawInvoiceId,
          Number(txData.totalAmount || PRIORITY_BASE_AMOUNT)
        );

        if (evalRes.action === 'ACTIVATE') {
          const activated = await activatePriorityFromVerifiedPayment({
            db,
            uid: caller.uid,
            invoiceId: rawInvoiceId,
            checkRes,
          });
          const updatedSnap = await txRef.get();
          res.json({
            status: 'PAID',
            paid: true,
            alreadyActivated: activated.alreadyActivated,
            message: 'Pembayaran QRIS berhasil diverifikasi! CariKerjaan PRIORITY resmi aktif selama 3 bulan.',
            subscription: activated.subscription,
            invoice: mapTransactionDoc(
              rawInvoiceId,
              (updatedSnap.data() as Record<string, unknown>) || txData
            ),
          });
          return;
        }

        if (evalRes.action === 'WAITING') {
          res.json({
            status: 'WP',
            paid: false,
            message: evalRes.message,
            invoice: mapTransactionDoc(rawInvoiceId, txData),
          });
          return;
        }

        const nextStatus =
          evalRes.action === 'CANCELLED'
            ? 'CANCELLED'
            : evalRes.action === 'EXPIRED'
              ? 'EXP'
              : evalRes.action === 'REJECT_SANDBOX'
                ? 'SIMULATED_PAID'
                : String(txData.status || 'WP');

        if (nextStatus !== txData.status) {
          await txRef.update({
            status: nextStatus,
            forcepayStatus: checkRes.status || nextStatus,
            statusLabel: checkRes.statusLabel || evalRes.message,
            updatedAt: FieldValue.serverTimestamp(),
          });
        }

        const updatedSnap = await txRef.get();
        res.json({
          status: nextStatus,
          paid: false,
          sandboxRejected: evalRes.action === 'REJECT_SANDBOX',
          message: evalRes.message,
          invoice: mapTransactionDoc(
            rawInvoiceId,
            (updatedSnap.data() as Record<string, unknown>) || txData
          ),
        });
      } catch (err) {
        if (err instanceof ForcePayApiError) {
          res.status(err.status).json({
            error: err.message,
            code: err.code,
          });
          return;
        }
        console.error('Priority check invoice error:', err);
        res.status(500).json({
          error: 'Gagal memeriksa status pembayaran QRIS.',
        });
      }
    }
  );

  // 4. Cancel an unpaid WP QRIS Invoice
  app.post(
    '/api/priority/invoice/cancel',
    createRateLimiter(20, 60_000),
    async (req: Request, res: Response) => {
      try {
        const caller = await authenticateBearerUser(req);
        const rawInvoiceId = typeof req.body?.invoiceId === 'string' ? req.body.invoiceId.trim() : '';
        if (!rawInvoiceId || !/^[a-zA-Z0-9_-]{3,128}$/.test(rawInvoiceId)) {
          res.status(400).json({ error: 'ID invoice tidak valid.' });
          return;
        }

        let db: Firestore;
        try {
          db = getAdminFirestore();
        } catch {
          res.status(503).json({
            error: 'Layanan database server belum tersedia.',
          });
          return;
        }

        const txRef = db.collection('priorityTransactions').doc(rawInvoiceId);
        const txSnap = await txRef.get();
        if (!txSnap.exists) {
          res.status(404).json({ error: 'Transaksi invoice tidak ditemukan.' });
          return;
        }

        const txData = txSnap.data() as Record<string, unknown>;
        if (String(txData.uid || '') !== caller.uid) {
          res.status(403).json({ error: 'Akses ditolak. Invoice bukan milik akun Anda.' });
          return;
        }

        if (String(txData.status || '').toUpperCase() === 'PAID') {
          res.status(409).json({
            error: 'Invoice sudah lunas dan tidak dapat dibatalkan.',
          });
          return;
        }

        try {
          await cancelForcePayInvoice(rawInvoiceId);
        } catch (fpErr) {
          if (fpErr instanceof ForcePayApiError && fpErr.code === 'ALREADY_PAID') {
            res.status(409).json({ error: fpErr.message });
            return;
          }
          // If already expired/not found at Force Pay, still mark cancelled locally
        }

        await txRef.update({
          status: 'CANCELLED',
          forcepayStatus: 'CANCELLED',
          statusLabel: 'Dibatalkan Pengguna',
          updatedAt: FieldValue.serverTimestamp(),
        });

        res.json({
          ok: true,
          status: 'CANCELLED',
          invoiceId: rawInvoiceId,
        });
      } catch (err) {
        if (err instanceof ForcePayApiError) {
          res.status(err.status).json({ error: err.message, code: err.code });
          return;
        }
        res.status(500).json({ error: 'Gagal membatalkan tagihan pembayaran.' });
      }
    }
  );

  // 5. Admin-only Force Pay balance check
  app.get(
    '/api/priority/admin/balance',
    createRateLimiter(20, 60_000),
    async (req: Request, res: Response) => {
      try {
        await authenticateOfficialAdminRequest(req);
      } catch (err) {
        res.status(401).json({
          error: err instanceof Error ? err.message : 'Autentikasi admin gagal.',
        });
        return;
      }

      try {
        const balance = await getForcePayBalance();
        res.json(balance);
      } catch (err) {
        if (err instanceof ForcePayApiError) {
          res.status(err.status).json({ error: err.message, code: err.code });
          return;
        }
        res.status(500).json({ error: 'Gagal mengambil saldo Force Pay.' });
      }
    }
  );
}
