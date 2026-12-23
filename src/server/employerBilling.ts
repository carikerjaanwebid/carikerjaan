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
  isForcePayConfigured,
  type ForcePayCheckInvoiceResult,
} from './forcepay.ts';

export const EMPLOYER_LIFETIME_PACKAGE_NAME = 'Akses Pasang Lowongan Selamanya';
export const EMPLOYER_LIFETIME_BASE_AMOUNT = 35000;
export const EMPLOYER_PLATFORM_REACH_LABEL = '1,2 Juta+ Pengguna';

export interface EmployerPostingAccessDTO {
  uid: string;
  companyId: string;
  companyName: string;
  userEmail: string;
  packageName: string;
  status: 'active';
  lifetime: true;
  invoiceId: string;
  baseAmount: number;
  fee: number;
  totalAmount: number;
  activatedAt: string;
  updatedAt: string;
}

export interface EmployerPostingTransactionDTO {
  invoiceId: string;
  uid: string;
  companyId: string;
  companyName: string;
  packageName: string;
  lifetime: true;
  baseAmount: number;
  totalAmount: number;
  uniqueCode: number;
  fee: number;
  feePct: number;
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

export interface EmployerBillingEligibilityResult {
  eligible: boolean;
  code: 'OK' | 'ACCOUNT_BLOCKED' | 'NOT_EMPLOYER' | 'PROFILE_INCOMPLETE';
  reason: string;
}

export function validateEmployerBillingEligibility(
  userDoc: Record<string, unknown> | null,
  employerDoc: Record<string, unknown> | null
): EmployerBillingEligibilityResult {
  if (!userDoc) {
    return {
      eligible: false,
      code: 'NOT_EMPLOYER',
      reason: 'Akun Anda belum terdaftar sebagai Penerbit Lowongan.',
    };
  }

  if (String(userDoc.status || '') === 'blocked') {
    return {
      eligible: false,
      code: 'ACCOUNT_BLOCKED',
      reason: 'Akun perusahaan Anda sedang dibatasi dan tidak dapat melakukan transaksi.',
    };
  }

  const role = String(userDoc.role || '');
  if (role !== 'employer') {
    return {
      eligible: false,
      code: 'NOT_EMPLOYER',
      reason: 'Paket Akses Pasang Lowongan hanya tersedia untuk akun Penerbit Lowongan / Perusahaan.',
    };
  }

  if (userDoc.profileCompleted !== true || !employerDoc || !String(employerDoc.companyId || '').trim()) {
    return {
      eligible: false,
      code: 'PROFILE_INCOMPLETE',
      reason: 'Lengkapi profil perusahaan terlebih dahulu sebelum mengaktifkan akses pasang lowongan.',
    };
  }

  return {
    eligible: true,
    code: 'OK',
    reason: 'Profil perusahaan siap untuk mengaktifkan akses pasang lowongan selamanya.',
  };
}

export type EmployerPaymentVerificationResult =
  | { action: 'ACTIVATE' }
  | { action: 'WAITING'; message: string }
  | { action: 'CANCELLED'; message: string }
  | { action: 'EXPIRED'; message: string }
  | { action: 'REJECT_SANDBOX'; message: string }
  | { action: 'REJECT_INVALID'; message: string };

export function evaluateEmployerForcePayVerification(
  checkRes: ForcePayCheckInvoiceResult,
  expectedInvoiceId: string,
  expectedTotalAmount: number
): EmployerPaymentVerificationResult {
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
        'Pembayaran terdeteksi sebagai simulasi / mode Sandbox, bukan pembayaran uang asli. Akses pasang lowongan belum diaktifkan.',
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
      message: 'Waktu pembayaran tagihan QRIS telah habis. Silakan buat tagihan baru.',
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

  if (Number(checkRes.amount) !== EMPLOYER_LIFETIME_BASE_AMOUNT) {
    return {
      action: 'REJECT_INVALID',
      message: 'Nominal dasar pembayaran tidak sesuai dengan biaya akses pasang lowongan (Rp35.000).',
    };
  }

  if (expectedTotalAmount > 0 && Number(checkRes.totalAmount) !== Number(expectedTotalAmount)) {
    return {
      action: 'REJECT_INVALID',
      message: 'Total nominal pembayaran tidak cocok dengan invoice.',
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

function mapAccessDoc(uid: string, data: Record<string, unknown>): EmployerPostingAccessDTO | null {
  if (String(data.status || '') !== 'active') return null;
  return {
    uid: String(data.uid || uid),
    companyId: String(data.companyId || ''),
    companyName: String(data.companyName || ''),
    userEmail: String(data.userEmail || ''),
    packageName: String(data.packageName || EMPLOYER_LIFETIME_PACKAGE_NAME),
    status: 'active',
    lifetime: true,
    invoiceId: String(data.invoiceId || ''),
    baseAmount: Number(data.baseAmount || EMPLOYER_LIFETIME_BASE_AMOUNT),
    fee: Number(data.fee || 0),
    totalAmount: Number(data.totalAmount || EMPLOYER_LIFETIME_BASE_AMOUNT),
    activatedAt: isoFromUnknown(data.activatedAt),
    updatedAt: isoFromUnknown(data.updatedAt),
  };
}

function mapTransactionDoc(
  id: string,
  data: Record<string, unknown>
): EmployerPostingTransactionDTO {
  const statusRaw = String(data.status || 'WP').toUpperCase();
  const normalizedStatus: EmployerPostingTransactionDTO['status'] =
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
    companyId: String(data.companyId || ''),
    companyName: String(data.companyName || ''),
    packageName: String(data.packageName || EMPLOYER_LIFETIME_PACKAGE_NAME),
    lifetime: true,
    baseAmount: Number(data.baseAmount || EMPLOYER_LIFETIME_BASE_AMOUNT),
    totalAmount: Number(data.totalAmount || EMPLOYER_LIFETIME_BASE_AMOUNT),
    uniqueCode: Number(data.uniqueCode || 0),
    fee: Number(data.fee || 0),
    feePct: Number(data.feePct || 0),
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
    const fields =
      (val.mapValue as { fields?: Record<string, Record<string, unknown>> })?.fields || {};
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

async function activateEmployerPostingAccess(params: {
  db: Firestore;
  uid: string;
  invoiceId: string;
  checkRes: ForcePayCheckInvoiceResult;
  now?: Date;
}): Promise<{ alreadyActivated: boolean; access: EmployerPostingAccessDTO }> {
  const { db, uid, invoiceId, checkRes } = params;
  const now = params.now || new Date();

  const txRef = db.collection('employerPostingTransactions').doc(invoiceId);
  const accessRef = db.collection('employerPostingAccess').doc(uid);
  const userRef = db.collection('users').doc(uid);
  const employerRef = db.collection('employers').doc(uid);

  return db.runTransaction(async (tx) => {
    const [txSnap, accessSnap, userSnap, employerSnap] = await Promise.all([
      tx.get(txRef),
      tx.get(accessRef),
      tx.get(userRef),
      tx.get(employerRef),
    ]);

    if (!txSnap.exists) {
      throw new ForcePayApiError(404, 'TX_NOT_FOUND', 'Data transaksi invoice tidak ditemukan.');
    }

    const txData = txSnap.data() || {};
    if (String(txData.uid || '') !== uid) {
      throw new ForcePayApiError(403, 'FORBIDDEN_INVOICE', 'Invoice bukan milik akun ini.');
    }

    if (String(txData.status || '').toUpperCase() === 'PAID' || txData.activatedAccessId) {
      const existingAccess = accessSnap.exists
        ? mapAccessDoc(uid, accessSnap.data() || {})
        : null;
      return {
        alreadyActivated: true,
        access: existingAccess || {
          uid,
          companyId: String(txData.companyId || ''),
          companyName: String(txData.companyName || ''),
          userEmail: String(txData.userEmail || ''),
          packageName: EMPLOYER_LIFETIME_PACKAGE_NAME,
          status: 'active',
          lifetime: true,
          invoiceId,
          baseAmount: EMPLOYER_LIFETIME_BASE_AMOUNT,
          fee: Number(txData.fee || 0),
          totalAmount: Number(txData.totalAmount || EMPLOYER_LIFETIME_BASE_AMOUNT),
          activatedAt: now.toISOString(),
          updatedAt: now.toISOString(),
        },
      };
    }

    const userData = userSnap.exists ? userSnap.data() || {} : {};
    const employerData = employerSnap.exists ? employerSnap.data() || {} : {};
    const nowTs = Timestamp.fromDate(now);

    const companyId = String(employerData.companyId || txData.companyId || '');
    const companyName = String(employerData.companyName || txData.companyName || 'Perusahaan');
    const userEmail = String(userData.email || txData.userEmail || '');
    const totalAmount = Number(
      checkRes.totalAmount || txData.totalAmount || EMPLOYER_LIFETIME_BASE_AMOUNT
    );
    const fee = Number(checkRes.fee || txData.fee || 0);

    tx.update(txRef, {
      status: 'PAID',
      forcepayStatus: checkRes.status || 'OK',
      statusLabel: checkRes.statusLabel || 'Lunas',
      paidAt: checkRes.paidAt || now.toISOString(),
      fee,
      netAmount: Number(checkRes.netAmount || txData.netAmount || 0),
      creditedAmount: Number(checkRes.creditedAmount || totalAmount),
      activatedAccessId: uid,
      updatedAt: nowTs,
    });

    const accessPayload: Record<string, unknown> = {
      uid,
      companyId,
      companyName,
      userEmail,
      packageName: EMPLOYER_LIFETIME_PACKAGE_NAME,
      status: 'active',
      lifetime: true,
      invoiceId,
      baseAmount: EMPLOYER_LIFETIME_BASE_AMOUNT,
      fee,
      totalAmount,
      activatedAt: nowTs,
      updatedAt: nowTs,
      createdAt: accessSnap.exists ? accessSnap.data()?.createdAt || nowTs : nowTs,
    };

    tx.set(accessRef, accessPayload, { merge: false });

    const notifRef = db.collection('notifications').doc();
    tx.set(notifRef, {
      recipientUid: uid,
      title: 'Akses Pasang Lowongan Aktif Selamanya!',
      message: `Pembayaran QRIS untuk ${companyName} (${companyId}) telah diverifikasi. Anda kini dapat membuat dan menerbitkan lowongan kerja di CariKerjaan.web.id selamanya.`,
      type: 'success',
      link: '/dashboard/penerbit',
      isRead: false,
      createdAt: nowTs,
      updatedAt: nowTs,
    });

    return {
      alreadyActivated: false,
      access: {
        uid,
        companyId,
        companyName,
        userEmail,
        packageName: EMPLOYER_LIFETIME_PACKAGE_NAME,
        status: 'active',
        lifetime: true,
        invoiceId,
        baseAmount: EMPLOYER_LIFETIME_BASE_AMOUNT,
        fee,
        totalAmount,
        activatedAt: now.toISOString(),
        updatedAt: now.toISOString(),
      },
    };
  });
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

export function registerEmployerBillingRoutes(
  app: Express,
  createRateLimiter: (
    maxRequests: number,
    windowMs: number
  ) => (req: Request, res: Response, next: NextFunction) => void
): void {
  // 1. Check employer lifetime posting access status & any waiting invoice
  app.get(
    '/api/employer-billing/status',
    createRateLimiter(60, 60_000),
    async (req: Request, res: Response) => {
      try {
        const caller = await authenticateBearerUser(req);
        const now = new Date();

        let userDoc: Record<string, unknown> | null = null;
        let employerDoc: Record<string, unknown> | null = null;
        let accessDto: EmployerPostingAccessDTO | null = null;
        let activeInvoice: EmployerPostingTransactionDTO | null = null;
        let recentTransactions: EmployerPostingTransactionDTO[] = [];

        try {
          const db = getAdminFirestore();
          const [userSnap, employerSnap, accessSnap, txSnap] = await Promise.all([
            db.collection('users').doc(caller.uid).get(),
            db.collection('employers').doc(caller.uid).get(),
            db.collection('employerPostingAccess').doc(caller.uid).get(),
            db
              .collection('employerPostingTransactions')
              .where('uid', '==', caller.uid)
              .limit(20)
              .get(),
          ]);

          userDoc = userSnap.exists ? (userSnap.data() as Record<string, unknown>) : null;
          employerDoc = employerSnap.exists
            ? (employerSnap.data() as Record<string, unknown>)
            : null;

          if (accessSnap.exists) {
            accessDto = mapAccessDoc(caller.uid, accessSnap.data() as Record<string, unknown>);
          }

          recentTransactions = txSnap.docs
            .map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>))
            .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

          const openWaiting = recentTransactions.find((tx) => tx.status === 'WP');
          if (openWaiting && !accessDto) {
            if (isInvoiceExpiredLocally(openWaiting.expiredAt, now)) {
              await db
                .collection('employerPostingTransactions')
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
              try {
                const checkRes = await checkForcePayInvoice(openWaiting.invoiceId);
                const evalRes = evaluateEmployerForcePayVerification(
                  checkRes,
                  openWaiting.invoiceId,
                  openWaiting.totalAmount
                );
                if (evalRes.action === 'ACTIVATE') {
                  const activated = await activateEmployerPostingAccess({
                    db,
                    uid: caller.uid,
                    invoiceId: openWaiting.invoiceId,
                    checkRes,
                    now,
                  });
                  accessDto = activated.access;
                  openWaiting.status = 'PAID';
                } else if (evalRes.action === 'CANCELLED' || evalRes.action === 'EXPIRED') {
                  const nextSt = evalRes.action === 'CANCELLED' ? 'CANCELLED' : 'EXP';
                  await db
                    .collection('employerPostingTransactions')
                    .doc(openWaiting.invoiceId)
                    .update({
                      status: nextSt,
                      forcepayStatus: nextSt,
                      updatedAt: FieldValue.serverTimestamp(),
                    })
                    .catch(() => {});
                  openWaiting.status = nextSt;
                } else if (evalRes.action === 'WAITING') {
                  activeInvoice = openWaiting;
                }
              } catch {
                activeInvoice = openWaiting;
              }
            } else {
              activeInvoice = openWaiting;
            }
          }
        } catch {
          const [restUser, restEmployer, restAccess] = await Promise.all([
            fetchDocViaCallerFirestoreRest('users', caller.uid, caller.idToken).catch(() => null),
            fetchDocViaCallerFirestoreRest('employers', caller.uid, caller.idToken).catch(
              () => null
            ),
            fetchDocViaCallerFirestoreRest(
              'employerPostingAccess',
              caller.uid,
              caller.idToken
            ).catch(() => null),
          ]);
          userDoc = restUser;
          employerDoc = restEmployer;
          if (restAccess) {
            accessDto = mapAccessDoc(caller.uid, restAccess);
          }
        }

        const eligibility = validateEmployerBillingEligibility(userDoc, employerDoc);
        const hasAccess = Boolean(accessDto && accessDto.status === 'active');

        res.json({
          packageName: EMPLOYER_LIFETIME_PACKAGE_NAME,
          price: EMPLOYER_LIFETIME_BASE_AMOUNT,
          lifetime: true,
          reachLabel: EMPLOYER_PLATFORM_REACH_LABEL,
          gatewayConfigured: isForcePayConfigured(),
          hasAccess,
          access: accessDto,
          eligibility,
          activeInvoice: hasAccess ? null : activeInvoice,
          recentTransactions: recentTransactions.slice(0, 5),
        });
      } catch (err) {
        const status = err instanceof ForcePayApiError ? err.status : 401;
        res.status(status).json({
          error:
            err instanceof Error
              ? err.message
              : 'Gagal memeriksa status akses pasang lowongan perusahaan.',
        });
      }
    }
  );

  // 2. Create (or reuse open WP) Force Pay QRIS Invoice for Rp35.000 (fixed backend nominal)
  app.post(
    '/api/employer-billing/invoice/create',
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
              'Layanan server database belum siap. Pastikan kredensial Firebase Admin sudah terpasang di server.',
          });
          return;
        }

        const [userSnap, employerSnap, accessSnap, txSnap] = await Promise.all([
          db.collection('users').doc(caller.uid).get(),
          db.collection('employers').doc(caller.uid).get(),
          db.collection('employerPostingAccess').doc(caller.uid).get(),
          db
            .collection('employerPostingTransactions')
            .where('uid', '==', caller.uid)
            .limit(20)
            .get(),
        ]);

        const userDoc = userSnap.exists ? (userSnap.data() as Record<string, unknown>) : null;
        const employerDoc = employerSnap.exists
          ? (employerSnap.data() as Record<string, unknown>)
          : null;

        const eligibility = validateEmployerBillingEligibility(userDoc, employerDoc);
        if (!eligibility.eligible) {
          res.status(403).json({
            error: eligibility.reason,
            code: eligibility.code,
          });
          return;
        }

        if (accessSnap.exists) {
          const existingAccess = mapAccessDoc(
            caller.uid,
            accessSnap.data() as Record<string, unknown>
          );
          if (existingAccess) {
            res.status(409).json({
              error: 'Akses pasang lowongan perusahaan Anda sudah aktif selamanya.',
              alreadyActive: true,
              access: existingAccess,
            });
            return;
          }
        }

        const existingTxList = txSnap.docs
          .map((d) => mapTransactionDoc(d.id, d.data() as Record<string, unknown>))
          .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

        const openWaiting = existingTxList.find((tx) => tx.status === 'WP');
        if (openWaiting) {
          if (isInvoiceExpiredLocally(openWaiting.expiredAt, now)) {
            await db
              .collection('employerPostingTransactions')
              .doc(openWaiting.invoiceId)
              .update({
                status: 'EXP',
                forcepayStatus: 'EXP',
                statusLabel: 'Kedaluwarsa',
                updatedAt: FieldValue.serverTimestamp(),
              })
              .catch(() => {});
          } else {
            const checkRes = await checkForcePayInvoice(openWaiting.invoiceId);
            const evalRes = evaluateEmployerForcePayVerification(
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
              const activated = await activateEmployerPostingAccess({
                db,
                uid: caller.uid,
                invoiceId: openWaiting.invoiceId,
                checkRes,
                now,
              });
              res.json({
                alreadyActive: true,
                access: activated.access,
              });
              return;
            }
            const terminalStatus =
              evalRes.action === 'CANCELLED'
                ? 'CANCELLED'
                : evalRes.action === 'REJECT_SANDBOX'
                  ? 'SIMULATED_PAID'
                  : 'EXP';
            await db
              .collection('employerPostingTransactions')
              .doc(openWaiting.invoiceId)
              .update({
                status: terminalStatus,
                forcepayStatus: checkRes.status || terminalStatus,
                updatedAt: FieldValue.serverTimestamp(),
              })
              .catch(() => {});
          }
        }

        const fpInvoice = await createForcePayInvoice(EMPLOYER_LIFETIME_BASE_AMOUNT);
        if (!fpInvoice.invoiceId || !fpInvoice.qrisImage) {
          res.status(502).json({
            error: 'Respons Force Pay tidak lengkap saat membuat kode QRIS.',
          });
          return;
        }

        const nowTs = Timestamp.fromDate(now);
        const companyId = String(employerDoc?.companyId || '');
        const companyName = String(employerDoc?.companyName || '');
        const userEmail = String(userDoc?.email || caller.email || '');

        const txRecord = {
          invoiceId: fpInvoice.invoiceId,
          uid: caller.uid,
          companyId,
          companyName,
          userEmail,
          packageName: EMPLOYER_LIFETIME_PACKAGE_NAME,
          lifetime: true,
          baseAmount: EMPLOYER_LIFETIME_BASE_AMOUNT,
          totalAmount: fpInvoice.totalAmount,
          uniqueCode: fpInvoice.uniqueCode,
          fee: fpInvoice.fee,
          feePct: fpInvoice.feePct,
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
          activatedAccessId: '',
          createdAt: nowTs,
          updatedAt: nowTs,
        };

        await db
          .collection('employerPostingTransactions')
          .doc(fpInvoice.invoiceId)
          .set(txRecord);

        res.json({
          reused: false,
          invoice: mapTransactionDoc(fpInvoice.invoiceId, {
            ...txRecord,
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
          }),
        });
      } catch (err) {
        if (err instanceof ForcePayApiError) {
          res.status(err.status).json({ error: err.message, code: err.code });
          return;
        }
        console.error('Employer billing create invoice error:', err);
        res.status(500).json({
          error: 'Terjadi kesalahan saat membuat tagihan pembayaran QRIS.',
        });
      }
    }
  );

  // 3. Check Force Pay QRIS status & activate lifetime access ONLY on verified real payment
  app.post(
    '/api/employer-billing/invoice/check',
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
          res.status(503).json({ error: 'Layanan verifikasi database server belum tersedia.' });
          return;
        }

        const txRef = db.collection('employerPostingTransactions').doc(rawInvoiceId);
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
          const accessSnap = await db.collection('employerPostingAccess').doc(caller.uid).get();
          const access = accessSnap.exists
            ? mapAccessDoc(caller.uid, accessSnap.data() as Record<string, unknown>)
            : null;
          res.json({
            status: 'PAID',
            paid: true,
            alreadyActivated: true,
            message: 'Pembayaran berhasil diverifikasi. Akses pasang lowongan aktif selamanya.',
            access,
            invoice: mapTransactionDoc(rawInvoiceId, txData),
          });
          return;
        }

        const checkRes = await checkForcePayInvoice(rawInvoiceId);
        const evalRes = evaluateEmployerForcePayVerification(
          checkRes,
          rawInvoiceId,
          Number(txData.totalAmount || EMPLOYER_LIFETIME_BASE_AMOUNT)
        );

        if (evalRes.action === 'ACTIVATE') {
          const activated = await activateEmployerPostingAccess({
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
            message:
              'Pembayaran QRIS berhasil diverifikasi! Akses pasang lowongan perusahaan Anda resmi aktif selamanya.',
            access: activated.access,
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
          res.status(err.status).json({ error: err.message, code: err.code });
          return;
        }
        console.error('Employer billing check invoice error:', err);
        res.status(500).json({ error: 'Gagal memeriksa status pembayaran QRIS.' });
      }
    }
  );

  // 4. Cancel an unpaid WP QRIS Invoice
  app.post(
    '/api/employer-billing/invoice/cancel',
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
          res.status(503).json({ error: 'Layanan database server belum tersedia.' });
          return;
        }

        const txRef = db.collection('employerPostingTransactions').doc(rawInvoiceId);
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
          res.status(409).json({ error: 'Invoice sudah lunas dan tidak dapat dibatalkan.' });
          return;
        }

        try {
          await cancelForcePayInvoice(rawInvoiceId);
        } catch (fpErr) {
          if (fpErr instanceof ForcePayApiError && fpErr.code === 'ALREADY_PAID') {
            res.status(409).json({ error: fpErr.message });
            return;
          }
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
}
