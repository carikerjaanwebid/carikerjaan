import { useState } from 'react';
import { Copy, Plus } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';
import {
  adminDeleteNews,
  adminDeleteNewsCategory,
  adminSaveNews,
  adminSaveNewsCategory,
} from '../../services/adminFirestoreService';
import type { NewsCategoryItem, NewsItem, PublishStatus } from '../../types/models';
import { generateSlug } from '../../utils/format';
import { ConfirmationDialog } from '../common/ConfirmationDialog';
import { ImageUploadField } from '../common/ImageUploadField';
import { ResponsiveCollection } from '../common/ResponsiveCollection';
import { RichTextEditor } from '../common/RichTextEditor';
import { StatusBadge } from '../common/StatusBadge';

const inputCls =
  'w-full min-h-11 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]';
const labelCls = 'block text-xs font-semibold text-[#182338] mb-1.5';

export function NewsCmsModule({
  adminUid,
  adminEmail,
  newsList,
  newsCategories,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  newsList: NewsItem[];
  newsCategories: NewsCategoryItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState<{
    id?: string;
    title: string;
    slug: string;
    categoryId: string;
    categoryName: string;
    imageUrl: string;
    summary: string;
    content: string;
    metaTitle: string;
    metaDescription: string;
    keywords: string;
    author: string;
    status: PublishStatus;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<NewsItem | null>(null);

  const handleSave = async () => {
    if (!form) return;
    if (form.title.trim().length < 5 || form.summary.trim().length < 10) {
      onToast('Judul minimal 5 karakter dan ringkasan minimal 10 karakter.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveNews({
        adminUid,
        adminEmail,
        ...form,
      });
      setForm(null);
      onToast('Berita CariKabar disimpan.');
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
          onClick={() => {
            const firstCat = newsCategories[0];
            setForm({
              title: '',
              slug: '',
              categoryId: firstCat?.id || 'umum',
              categoryName: firstCat?.name || 'Berita Kerja',
              imageUrl: '',
              summary: '',
              content: '<p>Tulis berita terbaru seputar dunia kerja Indonesia di sini...</p>',
              metaTitle: '',
              metaDescription: '',
              keywords: '',
              author: SITE_CONFIG.creator,
              status: 'published',
            });
          }}
          className="min-h-11 px-4 rounded-lg bg-[#082B65] text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tulis Berita CariKabar
        </button>
      </div>

      {form && (
        <div className="border border-[#E5EAF1] rounded-xl bg-white p-4 sm:p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#082B65]">
            {form.id ? 'Edit Berita CariKabar' : 'Publikasi Berita CariKabar Baru'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Judul Berita *</label>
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
                placeholder={generateSlug(form.title || 'judul-berita')}
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Kategori CariKabar *</label>
              <select
                value={form.categoryId}
                onChange={(e) => {
                  const chosen = newsCategories.find((c) => c.id === e.target.value);
                  setForm({
                    ...form,
                    categoryId: e.target.value,
                    categoryName: chosen?.name || form.categoryName,
                  });
                }}
                className={inputCls}
              >
                {newsCategories.length === 0 && <option value="umum">Berita Kerja</option>}
                {newsCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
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

            <div className="md:col-span-2">
              <ImageUploadField
                label="Gambar Berita CariKabar (Ukuran Penuh Tanpa Potong)"
                valueUrl={form.imageUrl}
                subFolder="news"
                onUploaded={({ secureUrl }) => setForm({ ...form, imageUrl: secureUrl })}
                onClear={() => setForm({ ...form, imageUrl: '' })}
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
                label="Isi Berita CariKabar *"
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
              className="min-h-11 px-5 rounded-lg bg-[#082B65] text-white text-xs font-semibold disabled:opacity-60"
            >
              {saving ? 'Menyimpan...' : 'Simpan Berita'}
            </button>
          </div>
        </div>
      )}

      <ResponsiveCollection
        rows={newsList}
        keyExtractor={(n) => n.id}
        searchPlaceholder="Cari judul atau kategori CariKabar..."
        getSearchableText={(n) => `${n.title} ${n.categoryName} ${n.slug}`}
        emptyText="Belum ada berita CariKabar diterbitkan."
        columns={[
          {
            key: 'title',
            header: 'Judul & URL Berita',
            render: (item) => (
              <div>
                <p className="font-bold text-[#182338]">{item.title}</p>
                <p className="text-xs font-mono text-[#64748B]">
                  /carikabar/{item.slug} · {item.categoryName}
                </p>
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (item) => <StatusBadge status={item.status} />,
          },
          {
            key: 'actions',
            header: 'Kelola',
            align: 'right',
            render: (item) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={async () => {
                    const url = `${SITE_CONFIG.domain}/carikabar/${item.slug}`;
                    await navigator.clipboard.writeText(url).catch(() => {});
                    onToast(`Tautan disalin: ${url}`);
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold inline-flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  URL
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      id: item.id,
                      title: item.title,
                      slug: item.slug,
                      categoryId: item.categoryId,
                      categoryName: item.categoryName,
                      imageUrl: item.imageUrl || '',
                      summary: item.summary,
                      content: item.content,
                      metaTitle: item.metaTitle || '',
                      metaDescription: item.metaDescription || '',
                      keywords: item.keywords || '',
                      author: item.author,
                      status: item.status,
                    })
                  }
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(item)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                >
                  Hapus
                </button>
              </div>
            ),
          },
        ]}
        renderMobileCard={(item) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-bold text-sm text-[#182338] leading-snug">{item.title}</p>
                <p className="text-[11px] font-mono text-[#64748B] truncate mt-0.5">
                  /carikabar/{item.slug} · {item.categoryName}
                </p>
              </div>
              <StatusBadge status={item.status} />
            </div>
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-[#E5EAF1]">
              <button
                type="button"
                onClick={async () => {
                  const url = `${SITE_CONFIG.domain}/carikabar/${item.slug}`;
                  await navigator.clipboard.writeText(url).catch(() => {});
                  onToast(`Tautan disalin: ${url}`);
                }}
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
              >
                Salin URL
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: item.id,
                    title: item.title,
                    slug: item.slug,
                    categoryId: item.categoryId,
                    categoryName: item.categoryName,
                    imageUrl: item.imageUrl || '',
                    summary: item.summary,
                    content: item.content,
                    metaTitle: item.metaTitle || '',
                    metaDescription: item.metaDescription || '',
                    keywords: item.keywords || '',
                    author: item.author,
                    status: item.status,
                  })
                }
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(item)}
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
        title="Hapus Berita CariKabar"
        description={`Hapus berita "${confirmDelete?.title}" secara permanen?`}
        confirmLabel="Ya, Hapus"
        destructive
        loading={saving}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setSaving(true);
          try {
            await adminDeleteNews(adminUid, adminEmail, confirmDelete);
            setConfirmDelete(null);
            onToast('Berita CariKabar dihapus.');
            await onRefresh();
          } finally {
            setSaving(false);
          }
        }}
      />
    </div>
  );
}

export function NewsCategoriesModule({
  adminUid,
  adminEmail,
  newsCategories,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  newsCategories: NewsCategoryItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState<{
    id?: string;
    name: string;
    slug: string;
    isActive: boolean;
    order: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<NewsCategoryItem | null>(null);

  const handleSave = async () => {
    if (!form || form.name.trim().length < 2) {
      onToast('Nama kategori CariKabar minimal 2 karakter.');
      return;
    }
    setSaving(true);
    try {
      await adminSaveNewsCategory({ adminUid, adminEmail, ...form });
      setForm(null);
      onToast('Kategori CariKabar disimpan.');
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
              name: '',
              slug: '',
              isActive: true,
              order: newsCategories.length + 1,
            })
          }
          className="min-h-11 px-4 rounded-lg bg-[#082B65] text-white text-xs font-semibold inline-flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah Kategori CariKabar
        </button>
      </div>

      {form && (
        <div className="border border-[#E5EAF1] rounded-xl bg-white p-4 sm:p-5 space-y-4">
          <h2 className="text-base font-extrabold text-[#082B65]">
            {form.id ? 'Edit Kategori CariKabar' : 'Kategori CariKabar Baru'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Nama Kategori *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Slug URL</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="otomatis-dari-nama"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Urutan</label>
              <input
                type="number"
                inputMode="numeric"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#182338]">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="w-4 h-4 accent-[#082B65]"
            />
            <span>Aktifkan Kategori Ini</span>
          </label>
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2 border-t border-[#E5EAF1]">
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
              {saving ? 'Menyimpan...' : 'Simpan'}
            </button>
          </div>
        </div>
      )}

      <ResponsiveCollection
        rows={newsCategories}
        keyExtractor={(c) => c.id}
        emptyText="Belum ada kategori CariKabar."
        columns={[
          {
            key: 'name',
            header: 'Kategori',
            render: (c) => (
              <div>
                <p className="font-bold text-[#182338]">{c.name}</p>
                <p className="text-xs font-mono text-[#64748B]">/{c.slug} · Urutan #{c.order}</p>
              </div>
            ),
          },
          {
            key: 'status',
            header: 'Status',
            render: (c) => <StatusBadge status={c.isActive ? 'active' : 'closed'} />,
          },
          {
            key: 'actions',
            header: 'Kelola',
            align: 'right',
            render: (c) => (
              <div className="inline-flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setForm({ id: c.id, name: c.name, slug: c.slug, isActive: c.isActive, order: c.order })}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmDelete(c)}
                  className="px-2.5 py-1.5 rounded-lg border border-[#FECACA] text-xs font-semibold text-[#B91C1C]"
                >
                  Hapus
                </button>
              </div>
            ),
          },
        ]}
        renderMobileCard={(c) => (
          <>
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-bold text-sm text-[#182338]">{c.name}</p>
                <p className="text-[11px] font-mono text-[#64748B]">/{c.slug} · Urutan #{c.order}</p>
              </div>
              <StatusBadge status={c.isActive ? 'active' : 'closed'} />
            </div>
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5EAF1]">
              <button
                type="button"
                onClick={() => setForm({ id: c.id, name: c.name, slug: c.slug, isActive: c.isActive, order: c.order })}
                className="min-h-11 rounded-lg border border-[#E5EAF1] text-xs font-semibold"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(c)}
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
        title="Hapus Kategori CariKabar"
        description={`Hapus kategori "${confirmDelete?.name}"?`}
        confirmLabel="Ya, Hapus"
        destructive
        loading={saving}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setSaving(true);
          try {
            await adminDeleteNewsCategory(adminUid, adminEmail, confirmDelete);
            setConfirmDelete(null);
            onToast('Kategori CariKabar dihapus.');
            await onRefresh();
          } finally {
            setSaving(false);
          }
        }}
      />
    </div>
  );
}
