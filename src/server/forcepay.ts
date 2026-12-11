export interface ForcePayConfig {
  baseUrl: string;
  apiKey: string;
  websiteUrl: string;
}

export interface ForcePayCreateInvoiceResult {
  invoiceId: string;
  amount: number;
  uniqueCode: number;
  totalAmount: number;
  fee: number;
  feePct: number;
  feeMode: string;
  netAmount: number;
  qrisString: string;
  qrisImage: string;
  sandbox: boolean;
  qrisMode: 'real' | 'sandbox';
  sandboxPayUrl: string | null;
  expiredTime: string;
}

export type ForcePayStatusCode = 'WP' | 'OK' | 'CANCELLED' | 'EXP' | 'SIMULATED_PAID' | string;

export interface ForcePayCheckInvoiceResult {
  success: boolean;
  paid: boolean;
  isWaitingPayment: boolean;
  terminal: boolean;
  cancelled: boolean;
  status: ForcePayStatusCode;
  statusLabel: string;
  invoiceId: string;
  amount: number;
  totalAmount: number;
  uniqueCode: number;
  fee: number;
  feePct: number;
  feeMode: string;
  netAmount: number;
  creditedAmount: number;
  paidAt: string | null;
  sandbox: boolean;
}

export interface ForcePayCancelResult {
  success: boolean;
  status: ForcePayStatusCode;
  paid: boolean;
  cancelled: boolean;
}

export interface ForcePayBalanceResult {
  success: boolean;
  balance: number;
  balanceStr: string;
  pending: number;
  paid: number;
}

export class ForcePayApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function getForcePayConfig(): ForcePayConfig | null {
  const rawBase = (process.env.FORCEPAY_BASE || '').trim();
  const apiKey = (process.env.FORCEPAY_API_KEY || '').trim();
  const rawWebsiteUrl = (process.env.WEBSITE_URL || 'https://carikerjaan.web.id').trim();

  if (!rawBase || !apiKey) {
    return null;
  }

  let parsedBase: URL;
  try {
    parsedBase = new URL(rawBase);
  } catch {
    throw new ForcePayApiError(
      500,
      'INVALID_FORCEPAY_BASE',
      'Konfigurasi FORCEPAY_BASE tidak valid. Pastikan menggunakan URL lengkap diawali https://.'
    );
  }

  if (parsedBase.protocol !== 'https:' && parsedBase.protocol !== 'http:') {
    throw new ForcePayApiError(
      500,
      'INVALID_FORCEPAY_BASE',
      'Konfigurasi FORCEPAY_BASE harus menggunakan protokol https://.'
    );
  }

  const baseUrl = `${parsedBase.origin}${parsedBase.pathname}`.replace(/\/+$/, '');
  const websiteUrl = rawWebsiteUrl.replace(/\/+$/, '') || 'https://carikerjaan.web.id';

  return {
    baseUrl,
    apiKey,
    websiteUrl,
  };
}

export function isForcePayConfigured(): boolean {
  try {
    return Boolean(getForcePayConfig());
  } catch {
    return false;
  }
}

function mapForcePayErrorMessage(code: string, fallbackMessage: string): { status: number; message: string } {
  switch (code) {
    case 'TOOLS_NOT_CONFIGURED':
      return {
        status: 503,
        message:
          'Integrasi API Force Pay belum diizinkan untuk domain website ini. Pastikan URL https://carikerjaan.web.id sudah terdaftar di pengaturan API & IP akun Force Pay.',
      };
    case 'QRIS_NOT_CONFIGURED':
      return {
        status: 503,
        message:
          'QRIS pembayaran real di akun Force Pay belum selesai dikonfigurasi. Hubungi administrator untuk mengaktifkan QRIS aktif.',
      };
    case 'ACCOUNT_BANNED':
      return {
        status: 503,
        message: 'Akun gateway pembayaran sedang dibatasi oleh penyedia layanan.',
      };
    case 'RATE_LIMITED':
      return {
        status: 429,
        message: 'Terlalu banyak permintaan pengecekan pembayaran. Tunggu beberapa detik lalu coba lagi.',
      };
    case 'UNIQUE_CODE_EXHAUSTED':
      return {
        status: 503,
        message: 'Antrean kode unik pembayaran sedang penuh. Silakan coba kembali dalam beberapa menit.',
      };
    case 'ALREADY_PAID':
      return {
        status: 409,
        message: 'Invoice pembayaran ini sudah berstatus lunas.',
      };
    case 'NOT_FOUND':
      return {
        status: 404,
        message: 'Invoice pembayaran tidak ditemukan di gateway Force Pay.',
      };
    case 'UNAUTHORIZED':
    case 'INVALID_API_KEY':
      return {
        status: 503,
        message: 'Kredensial gateway pembayaran server belum valid. Hubungi administrator.',
      };
    default:
      return {
        status: 502,
        message: fallbackMessage || 'Gagal berkomunikasi dengan layanan pembayaran Force Pay.',
      };
  }
}

async function callForcePay<T>(
  endpoint: string,
  options: { method: 'GET' | 'POST'; body?: Record<string, unknown> }
): Promise<T> {
  const cfg = getForcePayConfig();
  if (!cfg) {
    throw new ForcePayApiError(
      503,
      'FORCEPAY_NOT_CONFIGURED',
      'Gateway pembayaran QRIS Force Pay belum dikonfigurasi pada server (FORCEPAY_BASE & FORCEPAY_API_KEY).'
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);

  try {
    const response = await fetch(`${cfg.baseUrl}${endpoint}`, {
      method: options.method,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'x-api-key': cfg.apiKey,
        Origin: cfg.websiteUrl,
        Referer: `${cfg.websiteUrl}/`,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: Record<string, unknown> = {};
    try {
      parsed = rawText ? (JSON.parse(rawText) as Record<string, unknown>) : {};
    } catch {
      parsed = {};
    }

    if (!response.ok || parsed.success === false) {
      const code = String(parsed.code || parsed.error_code || (response.status === 401 ? 'INVALID_API_KEY' : 'FORCEPAY_ERROR'));
      const rawMsg = String(parsed.message || parsed.error || '');
      const mapped = mapForcePayErrorMessage(code, rawMsg);
      throw new ForcePayApiError(
        response.status >= 400 && response.status < 500 && mapped.status === 502
          ? response.status
          : mapped.status,
        code,
        mapped.message
      );
    }

    return parsed as T;
  } catch (err) {
    if (err instanceof ForcePayApiError) {
      throw err;
    }
    if (err instanceof Error && err.name === 'AbortError') {
      throw new ForcePayApiError(
        504,
        'FORCEPAY_TIMEOUT',
        'Waktu koneksi ke server pembayaran QRIS habis. Silakan coba lagi.'
      );
    }
    throw new ForcePayApiError(
      502,
      'FORCEPAY_NETWORK_ERROR',
      'Tidak dapat terhubung ke gateway pembayaran QRIS saat ini. Silakan coba beberapa saat lagi.'
    );
  } finally {
    clearTimeout(timeout);
  }
}

export async function createForcePayInvoice(amount: number): Promise<ForcePayCreateInvoiceResult> {
  const data = await callForcePay<Record<string, unknown>>('/api/tools/send', {
    method: 'POST',
    body: { amount },
  });

  // Intentionally omit check_url because it contains ?apikey=...
  return {
    invoiceId: String(data.invoice_id || ''),
    amount: Number(data.amount || amount),
    uniqueCode: Number(data.unique_code || 0),
    totalAmount: Number(data.total_amount || data.amount || amount),
    fee: Number(data.fee || 0),
    feePct: Number(data.fee_pct || 0),
    feeMode: String(data.fee_mode || ''),
    netAmount: Number(data.net_amount || 0),
    qrisString: String(data.qris_string || ''),
    qrisImage: String(data.qris_image || ''),
    sandbox: Boolean(data.sandbox),
    qrisMode: data.qris_mode === 'sandbox' || Boolean(data.sandbox) ? 'sandbox' : 'real',
    sandboxPayUrl: data.sandbox_pay_url ? String(data.sandbox_pay_url) : null,
    expiredTime: String(data.expired_time || ''),
  };
}

export async function checkForcePayInvoice(invoiceId: string): Promise<ForcePayCheckInvoiceResult> {
  const data = await callForcePay<Record<string, unknown>>('/api/tools/check', {
    method: 'POST',
    body: { invoice: invoiceId },
  });

  return {
    success: Boolean(data.success),
    paid: Boolean(data.paid),
    isWaitingPayment: Boolean(data.is_waiting_payment),
    terminal: Boolean(data.terminal),
    cancelled: Boolean(data.cancelled),
    status: String(data.status || '') as ForcePayStatusCode,
    statusLabel: String(data.status_label || ''),
    invoiceId: String(data.invoice_id || invoiceId),
    amount: Number(data.amount || 0),
    totalAmount: Number(data.total_amount || 0),
    uniqueCode: Number(data.unique_code || 0),
    fee: Number(data.fee || 0),
    feePct: Number(data.fee_pct || 0),
    feeMode: String(data.fee_mode || ''),
    netAmount: Number(data.net_amount || 0),
    creditedAmount: Number(data.credited_amount || 0),
    paidAt: data.paid_at ? String(data.paid_at) : null,
    sandbox: Boolean(data.sandbox),
  };
}

export async function cancelForcePayInvoice(invoiceId: string): Promise<ForcePayCancelResult> {
  const data = await callForcePay<Record<string, unknown>>('/api/tools/cancel', {
    method: 'POST',
    body: { invoice: invoiceId },
  });

  return {
    success: Boolean(data.success),
    status: String(data.status || 'CANCELLED'),
    paid: Boolean(data.paid),
    cancelled: Boolean(data.cancelled),
  };
}

export async function getForcePayBalance(): Promise<ForcePayBalanceResult> {
  const data = await callForcePay<Record<string, unknown>>('/api/tools/balance', {
    method: 'GET',
  });

  return {
    success: Boolean(data.success),
    balance: Number(data.balance || 0),
    balanceStr: String(data.balance_str || 'Rp 0'),
    pending: Number(data.pending || 0),
    paid: Number(data.paid || 0),
  };
}
