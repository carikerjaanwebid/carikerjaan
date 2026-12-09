import { useState } from 'react';
import { Send } from 'lucide-react';
import {
  adminUpdateSiteSettings,
  sendNotificationFromAdmin,
} from '../../services/adminFirestoreService';
import type {
  AdminLogItem,
  NotificationType,
  SiteSettings,
  UserAccount,
} from '../../types/models';
import { formatIndonesianDateTime } from '../../utils/format';
import { ResponsiveCollection } from '../common/ResponsiveCollection';

const inputCls =
  'w-full min-h-11 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]';
const labelCls = 'block text-xs font-semibold text-[#182338] mb-1.5';

export function NotificationsModule({
  adminUid,
  adminEmail,
  users,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  users: UserAccount[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [recipientUid, setRecipientUid] = useState(users[0]?.uid || '');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [type, setType] = useState<NotificationType>('info');
  const [link, setLink] = useState('');
  const [sending, setSending] = useState(false);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipientUid || title.trim().length < 2 || message.trim().length < 2) {
      onToast('Pilih penerima serta isi judul dan pesan notifikasi (minimal 2 karakter).');
      return;
    }
    setSending(true);
    try {
      await sendNotificationFromAdmin({
        adminUid,
        adminEmail,
        recipientUid,
        title,
        message,
        type,
        link: link.trim() || undefined,
      });
      setTitle('');
      setMessage('');
      setLink('');
      onToast('Notifikasi resmi berhasil dikirim ke akun pengguna.');
      await onRefresh();
    } finally {
      setSending(false);
    }
  };

  return (
    <form
      onSubmit={handleSend}
      className="bg-white border border-[#E5EAF1] rounded-xl p-4 sm:p-6 space-y-4 max-w-2xl"
    >
      <div>
        <h2 className="text-base font-extrabold text-[#082B65]">
          Kirim Notifikasi Resmi ke Pengguna / Perusahaan
        </h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Notifikasi langsung muncul di panel akun pengguna pada CariKerjaan.web.id.
        </p>
      </div>

      <div>
        <label className={labelCls}>Pilih Akun Penerima *</label>
        <select
          value={recipientUid}
          onChange={(e) => setRecipientUid(e.target.value)}
          className={inputCls}
        >
          <option value="">-- Pilih Akun Penerima --</option>
          {users.map((u) => (
            <option key={u.uid} value={u.uid}>
              {u.displayName} ({u.role === 'employer' ? 'Penerbit' : u.role}) · {u.email}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Jenis Notifikasi</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as NotificationType)}
            className={inputCls}
          >
            <option value="info">Informasi</option>
            <option value="success">Sukses / Disetujui</option>
            <option value="warning">Peringatan</option>
            <option value="alert">Penting / Mendesak</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Tautan Tujuan (Opsional)</label>
          <input
            type="text"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="/dashboard/penerbit"
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>Judul Notifikasi *</label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh: Pembaruan Status Akun Perusahaan"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Isi Pesan Notifikasi *</label>
        <textarea
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tuliskan pesan resmi administrator..."
          className="w-full p-3.5 rounded-lg border border-[#E5EAF1] text-sm"
        />
      </div>

      <button
        type="submit"
        disabled={sending}
        className="w-full sm:w-auto min-h-11 px-5 rounded-lg bg-[#082B65] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 disabled:opacity-60"
      >
        <Send className="w-4 h-4" />
        <span>{sending ? 'Mengirim...' : 'Kirim Notifikasi Sekarang'}</span>
      </button>
    </form>
  );
}

export function LogsModule({ logs }: { logs: AdminLogItem[] }) {
  return (
    <ResponsiveCollection
      rows={logs}
      keyExtractor={(l) => l.id}
      searchPlaceholder="Cari aksi, target, atau detail aktivitas..."
      getSearchableText={(l) => `${l.action} ${l.targetType} ${l.targetId} ${l.details}`}
      emptyText="Belum ada catatan log aktivitas administrator."
      pageSize={20}
      columns={[
        {
          key: 'time',
          header: 'Waktu',
          render: (l) => (
            <span className="text-xs font-mono text-[#64748B] whitespace-nowrap tabular-nums">
              {formatIndonesianDateTime(l.createdAt)}
            </span>
          ),
        },
        {
          key: 'action',
          header: 'Tindakan',
          render: (l) => (
            <div>
              <p className="font-bold text-[#082B65] text-xs">{l.action}</p>
              <p className="text-[11px] font-mono text-[#64748B]">
                {l.targetType} · {l.targetId}
              </p>
            </div>
          ),
        },
        {
          key: 'details',
          header: 'Rincian',
          render: (l) => <p className="text-xs text-[#182338] max-w-md">{l.details}</p>,
        },
      ]}
      renderMobileCard={(l) => (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold text-xs text-[#082B65]">{l.action}</p>
            <span className="text-[10px] font-mono text-[#64748B] tabular-nums">
              {formatIndonesianDateTime(l.createdAt)}
            </span>
          </div>
          <p className="text-xs text-[#182338] leading-relaxed">{l.details}</p>
          <p className="text-[10px] font-mono text-[#64748B]">
            {l.targetType} · {l.targetId}
          </p>
        </div>
      )}
    />
  );
}

export function SettingsModule({
  adminUid,
  adminEmail,
  initialSettings,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  initialSettings: SiteSettings;
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState<Omit<SiteSettings, 'updatedAt'>>({
    siteName: initialSettings.siteName,
    slogan: initialSettings.slogan,
    contactEmail: initialSettings.contactEmail,
    contactWhatsapp: initialSettings.contactWhatsapp,
    location: initialSettings.location,
    announcementBanner: initialSettings.announcementBanner || '',
    maintenanceMode: initialSettings.maintenanceMode,
    googleSearchConsoleVerification: initialSettings.googleSearchConsoleVerification || '',
  });
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await adminUpdateSiteSettings({ adminUid, adminEmail, settings: form });
      onToast('Pengaturan global website berhasil diperbarui.');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white border border-[#E5EAF1] rounded-xl p-4 sm:p-6 space-y-4 max-w-3xl"
    >
      <div>
        <h2 className="text-base font-extrabold text-[#082B65]">Pengaturan Website Utama</h2>
        <p className="text-xs text-[#64748B] mt-0.5">
          Perubahan langsung disinkronkan ke dokumen siteSettings/general pada CariKerjaan.web.id.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Nama Website *</label>
          <input
            type="text"
            value={form.siteName}
            onChange={(e) => setForm({ ...form, siteName: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Slogan Website *</label>
          <input
            type="text"
            value={form.slogan}
            onChange={(e) => setForm({ ...form, slogan: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Email Resmi *</label>
          <input
            type="email"
            value={form.contactEmail}
            onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>WhatsApp Resmi *</label>
          <input
            type="tel"
            value={form.contactWhatsapp}
            onChange={(e) => setForm({ ...form, contactWhatsapp: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Lokasi Operasional *</label>
          <input
            type="text"
            value={form.location}
            onChange={(e) => setForm({ ...form, location: e.target.value })}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Kode Verifikasi Google Search Console</label>
          <input
            type="text"
            value={form.googleSearchConsoleVerification}
            onChange={(e) =>
              setForm({ ...form, googleSearchConsoleVerification: e.target.value })
            }
            placeholder="google-site-verification token"
            className={`${inputCls} font-mono`}
          />
        </div>
        <div className="md:col-span-2">
          <label className={labelCls}>Teks Banner Pengumuman Global (Opsional)</label>
          <input
            type="text"
            value={form.announcementBanner}
            onChange={(e) => setForm({ ...form, announcementBanner: e.target.value })}
            placeholder="Contoh: Hati-hati terhadap penipuan berkedok lowongan kerja."
            className={inputCls}
          />
        </div>
      </div>

      <label className="p-3.5 rounded-xl border border-[#E5EAF1] bg-[#F8FAFC] flex items-center gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={form.maintenanceMode}
          onChange={(e) => setForm({ ...form, maintenanceMode: e.target.checked })}
          className="w-4 h-4 accent-[#B91C1C]"
        />
        <div>
          <p className="text-xs font-bold text-[#182338]">Aktifkan Mode Pemeliharaan (Maintenance)</p>
          <p className="text-[11px] text-[#64748B]">
            Mengaktifkan pemberitahuan pemeliharaan pada website utama.
          </p>
        </div>
      </label>

      <div className="flex justify-end pt-2 border-t border-[#E5EAF1]">
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto min-h-11 px-6 rounded-lg bg-[#082B65] text-white text-xs font-semibold disabled:opacity-60"
        >
          {saving ? 'Menyimpan...' : 'Simpan Pengaturan Website'}
        </button>
      </div>
    </form>
  );
}
