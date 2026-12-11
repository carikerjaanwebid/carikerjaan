import { useState } from 'react';
import { Plus } from 'lucide-react';
import { AD_PAGE_OPTIONS } from '../../config/site';
import { adminDeleteAd, adminSaveAd } from '../../services/adminFirestoreService';
import type { AdDeliveryMode, AdItem, AdPlacementPage, AdType } from '../../types/models';
import { ConfirmationDialog } from '../common/ConfirmationDialog';
import { ImageUploadField } from '../common/ImageUploadField';
import { ResponsiveCollection } from '../common/ResponsiveCollection';
import { StatusBadge } from '../common/StatusBadge';

const inputCls =
  'w-full min-h-11 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]';
const labelCls = 'block text-xs font-semibold text-[#182338] mb-1.5';

export function AdsModule({
  adminUid,
  adminEmail,
  adsList,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  adsList: AdItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState<{
    id?: string;
    title: string;
    adType: AdType;
    imageUrl: string;
    videoUrl: string;
    headline: string;
    bodyText: string;
    ctaLabel: string;
    targetUrl: string;
    backgroundColor: string;
    placementPages: AdPlacementPage[];
    deliveryMode: AdDeliveryMode;
    priority: number;
    isActive: boolean;
    startAt: string;
    endAt: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<AdItem | null>(null);

  const handleSave = async () => {
    if (!form || form.title.trim().length < 2) {
      onToast('Nama kampanye iklan minimal 2 karakter.');
      return;
    }
    if (form.adType === 'poster' && !form.imageUrl.trim()) {
      onToast('Unggah poster gambar terlebih dahulu.');
      return;
    }
    if (form.adType === 'video' && !form.videoUrl.trim()) {
      onToast('Masukkan URL video iklan.');
      return;
    }
    if (
      form.startAt.trim() &&
      form.endAt.trim() &&
      Date.parse(form.endAt) < Date.parse(form.startAt)
    ) {
      onToast('Jadwal berakhir iklan tidak boleh lebih awal dari jadwal mulai.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveAd({ adminUid, adminEmail, ...form });
      setForm(null);
      onToast('Data iklan berhasil disimpan.');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p className="text-xs text-[#64748B]">
          Kelola iklan Poster, Teks, atau Video beserta posisi penayangan dan pop-up antar halaman.
        </p>
        <button
          type="button"
          onClick={() =>
            setForm({
              title: '',
              adType: 'poster',
              imageUrl: '',
              videoUrl: '',
              headline: '',
              bodyText: '',
              ctaLabel: 'Kunjungi Sekarang',
              targetUrl: '',
              backgroundColor: '#F3F6FA',
              placementPages: ['all'],
              deliveryMode: 'inline_top',
              priority: adsList.length + 1,
              isActive: true,
              startAt: '',
              endAt: '',
            })
          }
          className="min-h-11 px-4 rounded-lg bg-[#082B65] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          Buat Iklan Baru
        </button>
      </div>

      {form && (
        <div className="border border-[#E5EAF1] rounded-xl bg-white p-4 sm:p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#082B65]">
            {form.id ? 'Edit Kampanye Iklan' : 'Tambah Iklan Baru'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Nama Kampanye Iklan *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Jenis Iklan *</label>
              <select
                value={form.adType}
                onChange={(e) => setForm({ ...form, adType: e.target.value as AdType })}
                className={inputCls}
              >
                <option value="poster">Iklan Poster / Gambar</option>
                <option value="text">Iklan Teks (+ Tombol CTA)</option>
                <option value="video">Iklan Video URL (MP4 / YouTube)</option>
              </select>
            </div>

            {form.adType === 'poster' && (
              <div className="md:col-span-2">
                <ImageUploadField
                  label="Poster Iklan *"
                  valueUrl={form.imageUrl}
                  subFolder="ads"
                  onUploaded={({ secureUrl }) => setForm({ ...form, imageUrl: secureUrl })}
                  onClear={() => setForm({ ...form, imageUrl: '' })}
                />
              </div>
            )}

            {form.adType === 'video' && (
              <div className="md:col-span-2">
                <label className={labelCls}>URL Video (YouTube atau .mp4) *</label>
                <input
                  type="url"
                  value={form.videoUrl}
                  onChange={(e) => setForm({ ...form, videoUrl: e.target.value })}
                  className={inputCls}
                />
              </div>
            )}

            <div>
              <label className={labelCls}>Judul Iklan / Headline</label>
              <input
                type="text"
                value={form.headline}
                onChange={(e) => setForm({ ...form, headline: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Link Tujuan (https://...)</label>
              <input
                type="url"
                value={form.targetUrl}
                onChange={(e) => setForm({ ...form, targetUrl: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Teks Tombol / CTA</label>
              <input
                type="text"
                value={form.ctaLabel}
                onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Posisi & Mode Tayang *</label>
              <select
                value={form.deliveryMode === 'under_header' ? 'scroll_display' : form.deliveryMode}
                onChange={(e) =>
                  setForm({ ...form, deliveryMode: e.target.value as AdDeliveryMode })
                }
                className={inputCls}
              >
                <option value="inline_top">Banner Atas Halaman (Inline Top)</option>
                <option value="inline_bottom">Banner Bawah Halaman (Inline Bottom)</option>
                <option value="popup_before_nav">Pop-Up Sebelum Pindah Halaman</option>
                <option value="scroll_display">Advertisement Scroll Display</option>
              </select>
            </div>

            {(form.deliveryMode === 'scroll_display' || form.deliveryMode === 'under_header') && (
              <div className="md:col-span-2">
                <label className={labelCls}>Warna Latar Belakang Materi Iklan</label>
                <input
                  type="text"
                  value={form.backgroundColor}
                  onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                  placeholder="#F3F6FA"
                  maxLength={20}
                  className={inputCls}
                />
              </div>
            )}

            <div className="md:col-span-2">
              <label className={labelCls}>
                Isi Pesan Iklan {form.adType === 'poster' ? '(Opsional)' : ''}
              </label>
              <textarea
                rows={2}
                value={form.bodyText}
                onChange={(e) => setForm({ ...form, bodyText: e.target.value })}
                className="w-full p-3 rounded-lg border border-[#E5EAF1] text-sm"
              />
            </div>

            <div>
              <label className={labelCls}>Jadwal Mulai Tayang (Opsional)</label>
              <input
                type="datetime-local"
                value={form.startAt}
                onChange={(e) => setForm({ ...form, startAt: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Jadwal Berakhir Tayang (Opsional)</label>
              <input
                type="datetime-local"
                value={form.endAt}
                onChange={(e) => setForm({ ...form, endAt: e.target.value })}
                className={inputCls}
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <span className={labelCls}>Halaman Penayangan *</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                {AD_PAGE_OPTIONS.map((opt) => {
                  const checked = form.placementPages.includes(opt.value);
                  return (
                    <label
                      key={opt.value}
                      className="min-h-10 px-3 py-2 rounded-lg border border-[#E5EAF1] bg-[#F8FAFC] flex items-center gap-2 text-xs font-medium text-[#182338] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          let next = [...form.placementPages];
                          if (e.target.checked) {
                            next =
                              opt.value === 'all'
                                ? ['all']
                                : [...next.filter((p) => p !== 'all'), opt.value];
                          } else {
                            next = next.filter((p) => p !== opt.value);
                          }
                          setForm({
                            ...form,
                            placementPages: next.length > 0 ? next : ['all'],
                          });
                        }}
                        className="w-4 h-4 accent-[#082B65]"
                      />
                      <span>{opt.label}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={labelCls}>Prioritas Urutan</label>
              <input
                type="number"
                inputMode="numeric"
                min={1}
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
                className={`${inputCls} tabular-nums`}
              />
            </div>

            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#182338]">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="w-4 h-4 accent-[#082B65]"
                />
                <span>Aktifkan Penayangan Iklan Ini</span>
              </label>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-[#E5EAF1]">
            <button
              type="button"
              onClick={() => setForm(null)}
              className="min-h-11 px-4 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="min-h-11 px-5 rounded-lg bg-[#082B65] text-white text-xs font-semibold"
            >
              {saving ? 'Menyimpan...' : 'Simpan Iklan'}
            </button>
          </div>
        </div>
      )}

      <ResponsiveCollection
        rows={adsList}
        keyExtractor={(a) => a.id}
        searchPlaceholder="Cari kampanye iklan..."
        getSearchableText={(a) => `${a.title} ${a.adType} ${a.deliveryMode}`}
        emptyText="Belum ada iklan terdaftar."
        columns={[
          {
            key: 'title',
            header: 'Kampanye & Format',
            render: (ad) => (
              <div>
                <p className="font-bold text-[#182338]">{ad.title}</p>
                <p className="text-xs text-[#64748B]">
                  {ad.adType.toUpperCase()} · {ad.deliveryMode} · Prioritas #{ad.priority}
                </p>
              </div>
            ),
          },
          {
            key: 'pages',
            header: 'Halaman Tayang',
            render: (ad) => <span className="text-xs text-[#475569]">{ad.placementPages.join(', ')}</span>,
          },
          {
            key: 'status',
            header: 'Status',
            render: (ad) => <StatusBadge status={ad.isActive ? 'active' : 'closed'} />,
          },
          {
            key: 'actions',
            header: 'Kelola',
            align: 'right',
            render: (ad) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      id: ad.id,
                      title: ad.title,
                      adType: ad.adType,
                      imageUrl: ad.imageUrl || '',
                      videoUrl: ad.videoUrl || '',
                      headline: ad.headline || '',
                      bodyText: ad.bodyText || '',
                      ctaLabel: ad.ctaLabel || '',
                      targetUrl: ad.targetUrl || '',
                      backgroundColor: ad.backgroundColor || '#F3F6FA',
                      placementPages: ad.placementPages,
                      deliveryMode:
                        ad.deliveryMode === 'under_header' ? 'scroll_display' : ad.deliveryMode,
                      priority: ad.priority,
                      isActive: ad.isActive,
                      startAt: ad.startAt || '',
                      endAt: ad.endAt || '',
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(ad)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                >
                  Hapus
                </button>
              </div>
            ),
          },
        ]}
        renderMobileCard={(ad) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#182338]">{ad.title}</p>
                <p className="text-xs text-[#64748B] mt-0.5">
                  {ad.adType.toUpperCase()} · {ad.deliveryMode} · Prioritas #{ad.priority}
                </p>
                <p className="text-[11px] text-[#64748B] mt-1">
                  Halaman: {ad.placementPages.join(', ')}
                </p>
              </div>
              <StatusBadge status={ad.isActive ? 'active' : 'closed'} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5EAF1]">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: ad.id,
                    title: ad.title,
                    adType: ad.adType,
                    imageUrl: ad.imageUrl || '',
                    videoUrl: ad.videoUrl || '',
                    headline: ad.headline || '',
                    bodyText: ad.bodyText || '',
                    ctaLabel: ad.ctaLabel || '',
                    targetUrl: ad.targetUrl || '',
                    backgroundColor: ad.backgroundColor || '#F3F6FA',
                    placementPages: ad.placementPages,
                    deliveryMode:
                      ad.deliveryMode === 'under_header' ? 'scroll_display' : ad.deliveryMode,
                    priority: ad.priority,
                    isActive: ad.isActive,
                    startAt: ad.startAt || '',
                    endAt: ad.endAt || '',
                  })
                }
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(ad)}
                className="min-h-11 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
              >
                Hapus
              </button>
            </div>
          </>
        )}
      />

      <ConfirmationDialog
        open={Boolean(confirmDelete)}
        title="Hapus Iklan"
        description={`Hapus iklan "${confirmDelete?.title}" secara permanen?`}
        confirmLabel="Ya, Hapus"
        destructive
        loading={saving}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setSaving(true);
          try {
            await adminDeleteAd(adminUid, adminEmail, confirmDelete);
            setConfirmDelete(null);
            onToast('Iklan dihapus.');
            await onRefresh();
          } finally {
            setSaving(false);
          }
        }}
      />
    </div>
  );
}
