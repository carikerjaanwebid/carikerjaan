import { useState } from 'react';
import { Plus } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import {
  adminDeleteAnnouncement,
  adminDeleteArticle,
  adminSaveAnnouncement,
  adminSaveArticle,
} from '../../services/adminFirestoreService';
import type {
  AnnouncementItem,
  AnnouncementPriority,
  ArticleItem,
  PublishStatus,
} from '../../types/models';
import { ConfirmationDialog } from '../common/ConfirmationDialog';
import { ImageUploadField } from '../common/ImageUploadField';
import { ResponsiveCollection } from '../common/ResponsiveCollection';
import { RichTextEditor } from '../common/RichTextEditor';
import { StatusBadge } from '../common/StatusBadge';

const inputCls =
  'w-full min-h-11 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]';
const labelCls = 'block text-xs font-semibold text-[#182338] mb-1.5';

export function ArticlesModule({
  adminUid,
  adminEmail,
  articles,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  articles: ArticleItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState<{
    id?: string;
    title: string;
    slug: string;
    thumbnailUrl: string;
    summary: string;
    content: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    author: string;
    status: PublishStatus;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<ArticleItem | null>(null);

  const handleSave = async () => {
    if (!form || form.title.trim().length < 5 || form.summary.trim().length < 10) {
      onToast('Judul artikel minimal 5 karakter dan ringkasan minimal 10 karakter.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveArticle({ adminUid, adminEmail, ...form });
      setForm(null);
      onToast('Artikel berhasil disimpan.');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setForm({
              title: '',
              slug: '',
              thumbnailUrl: '',
              summary: '',
              content: '<p>Tulis panduan karir bermanfaat di sini...</p>',
              metaTitle: '',
              metaDescription: '',
              keywords: '',
              author: SITE_CONFIG.creator,
              status: 'published',
            })
          }
          className="min-h-11 px-4 rounded-lg bg-[#082B65] text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tulis Artikel Baru
        </button>
      </div>

      {form && (
        <div className="border border-[#E5EAF1] rounded-xl bg-white p-4 sm:p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#082B65]">
            {form.id ? 'Edit Artikel' : 'Buat Artikel Baru'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Judul Artikel *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Slug URL (Opsional)</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="otomatis-dari-judul"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div className="md:col-span-2">
              <ImageUploadField
                label="Thumbnail Artikel (Ukuran Penuh Tanpa Potong)"
                valueUrl={form.thumbnailUrl}
                subFolder="articles"
                onUploaded={({ secureUrl }) => setForm({ ...form, thumbnailUrl: secureUrl })}
                onClear={() => setForm({ ...form, thumbnailUrl: '' })}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Ringkasan Singkat *</label>
              <textarea
                rows={2}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full p-3 rounded-lg border border-[#E5EAF1] text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <RichTextEditor
                label="Konten Artikel *"
                value={form.content}
                onChange={(html) => setForm({ ...form, content: html })}
              />
            </div>
            <div>
              <label className={labelCls}>Meta Title SEO</label>
              <input
                type="text"
                value={form.metaTitle}
                onChange={(e) => setForm({ ...form, metaTitle: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Kata Kunci SEO</label>
              <input
                type="text"
                value={form.keywords}
                onChange={(e) => setForm({ ...form, keywords: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Penulis</label>
              <input
                type="text"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Status Publikasi</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}
                className={inputCls}
              >
                <option value="published">Diterbitkan</option>
                <option value="draft">Draf</option>
              </select>
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>Meta Description SEO</label>
              <textarea
                rows={2}
                value={form.metaDescription}
                onChange={(e) => setForm({ ...form, metaDescription: e.target.value })}
                className="w-full p-3 rounded-lg border border-[#E5EAF1] text-sm"
              />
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
              {saving ? 'Menyimpan...' : 'Simpan Artikel'}
            </button>
          </div>
        </div>
      )}

      <ResponsiveCollection
        rows={articles}
        keyExtractor={(a) => a.id}
        searchPlaceholder="Cari judul artikel..."
        getSearchableText={(a) => `${a.title} ${a.slug} ${a.author}`}
        emptyText="Belum ada artikel diterbitkan."
        columns={[
          {
            key: 'title',
            header: 'Judul & Slug',
            render: (a) => (
              <div>
                <p className="font-bold text-[#182338]">{a.title}</p>
                <p className="text-xs font-mono text-[#64748B]">/artikel/{a.slug}</p>
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (a) => <StatusBadge status={a.status} />,
          },
          {
            key: 'actions',
            header: 'Kelola',
            align: 'right',
            render: (a) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      id: a.id,
                      title: a.title,
                      slug: a.slug,
                      thumbnailUrl: a.thumbnailUrl || '',
                      summary: a.summary,
                      content: a.content,
                      metaTitle: a.metaTitle || '',
                      metaDescription: a.metaDescription || '',
                      keywords: a.keywords || '',
                      author: a.author,
                      status: a.status,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(a)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                >
                  Hapus
                </button>
              </div>
            ),
          },
        ]}
        renderMobileCard={(a) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#182338] leading-snug">{a.title}</p>
                <p className="text-[11px] font-mono text-[#64748B] truncate mt-0.5">
                  /artikel/{a.slug}
                </p>
              </div>
              <StatusBadge status={a.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5EAF1]">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: a.id,
                    title: a.title,
                    slug: a.slug,
                    thumbnailUrl: a.thumbnailUrl || '',
                    summary: a.summary,
                    content: a.content,
                    metaTitle: a.metaTitle || '',
                    metaDescription: a.metaDescription || '',
                    keywords: a.keywords || '',
                    author: a.author,
                    status: a.status,
                  })
                }
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(a)}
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
        title="Hapus Artikel"
        description={`Hapus artikel "${confirmDelete?.title}"?`}
        confirmLabel="Ya, Hapus"
        destructive
        loading={saving}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setSaving(true);
          try {
            await adminDeleteArticle(adminUid, adminEmail, confirmDelete);
            setConfirmDelete(null);
            onToast('Artikel dihapus.');
            await onRefresh();
          } finally {
            setSaving(false);
          }
        }}
      />
    </div>
  );
}

export function AnnouncementsModule({
  adminUid,
  adminEmail,
  announcements,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  announcements: AnnouncementItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState<{
    id?: string;
    title: string;
    slug: string;
    content: string;
    imageUrl: string;
    priority: AnnouncementPriority;
    status: PublishStatus;
    expiresAt: string;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<AnnouncementItem | null>(null);

  const handleSave = async () => {
    if (!form || form.title.trim().length < 5 || form.content.trim().length < 10) {
      onToast('Judul pengumuman minimal 5 karakter dan konten minimal 10 karakter.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveAnnouncement({ adminUid, adminEmail, ...form });
      setForm(null);
      onToast('Pengumuman berhasil disimpan.');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() =>
            setForm({
              title: '',
              slug: '',
              content: '<p>Informasi resmi dari tim CariKerjaan.web.id...</p>',
              imageUrl: '',
              priority: 'normal',
              status: 'published',
              expiresAt: '',
            })
          }
          className="min-h-11 px-4 rounded-lg bg-[#082B65] text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Buat Pengumuman Baru
        </button>
      </div>

      {form && (
        <div className="border border-[#E5EAF1] rounded-xl bg-white p-4 sm:p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#082B65]">
            {form.id ? 'Edit Pengumuman' : 'Buat Pengumuman Baru'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Judul Pengumuman *</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Prioritas</label>
              <select
                value={form.priority}
                onChange={(e) =>
                  setForm({ ...form, priority: e.target.value as AnnouncementPriority })
                }
                className={inputCls}
              >
                <option value="normal">Normal</option>
                <option value="tinggi">Tinggi</option>
                <option value="mendesak">Mendesak</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Status Publikasi</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}
                className={inputCls}
              >
                <option value="published">Diterbitkan</option>
                <option value="draft">Draf</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Kedaluwarsa (Opsional)</label>
              <input
                type="date"
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
                className={inputCls}
              />
            </div>
            <div className="md:col-span-2">
              <ImageUploadField
                label="Gambar Pengumuman (Opsional)"
                valueUrl={form.imageUrl}
                subFolder="announcements"
                onUploaded={({ secureUrl }) => setForm({ ...form, imageUrl: secureUrl })}
                onClear={() => setForm({ ...form, imageUrl: '' })}
              />
            </div>
            <div className="md:col-span-2">
              <RichTextEditor
                label="Isi Pengumuman *"
                value={form.content}
                onChange={(html) => setForm({ ...form, content: html })}
              />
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
              {saving ? 'Menyimpan...' : 'Simpan Pengumuman'}
            </button>
          </div>
        </div>
      )}

      <ResponsiveCollection
        rows={announcements}
        keyExtractor={(a) => a.id}
        searchPlaceholder="Cari pengumuman..."
        getSearchableText={(a) => `${a.title} ${a.priority} ${a.slug}`}
        emptyText="Belum ada pengumuman resmi."
        columns={[
          {
            key: 'title',
            header: 'Judul & Prioritas',
            render: (a) => (
              <div>
                <p className="font-bold text-[#182338]">{a.title}</p>
                <p className="text-xs text-[#64748B] capitalize">
                  Prioritas {a.priority} · /pengumuman/{a.slug}
                </p>
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (a) => <StatusBadge status={a.status} />,
          },
          {
            key: 'actions',
            header: 'Kelola',
            align: 'right',
            render: (a) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      id: a.id,
                      title: a.title,
                      slug: a.slug,
                      content: a.content,
                      imageUrl: a.imageUrl || '',
                      priority: a.priority,
                      status: a.status,
                      expiresAt: a.expiresAt || '',
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(a)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                >
                  Hapus
                </button>
              </div>
            ),
          },
        ]}
        renderMobileCard={(a) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#182338] leading-snug">{a.title}</p>
                <p className="text-[11px] text-[#64748B] capitalize mt-0.5">
                  Prioritas {a.priority}
                </p>
              </div>
              <StatusBadge status={a.status} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5EAF1]">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: a.id,
                    title: a.title,
                    slug: a.slug,
                    content: a.content,
                    imageUrl: a.imageUrl || '',
                    priority: a.priority,
                    status: a.status,
                    expiresAt: a.expiresAt || '',
                  })
                }
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(a)}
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
        title="Hapus Pengumuman"
        description={`Hapus pengumuman "${confirmDelete?.title}"?`}
        confirmLabel="Ya, Hapus"
        destructive
        loading={saving}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setSaving(true);
          try {
            await adminDeleteAnnouncement(adminUid, adminEmail, confirmDelete);
            setConfirmDelete(null);
            onToast('Pengumuman dihapus.');
            await onRefresh();
          } finally {
            setSaving(false);
          }
        }}
      />
    </div>
  );
}
