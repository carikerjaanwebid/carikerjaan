import { useState } from 'react';
import { FolderTree, Plus, RefreshCw } from 'lucide-react';
import {
  adminDeleteCategory,
  adminSaveCategory,
  syncDefaultJobCategoriesToFirestore,
} from '../../services/adminFirestoreService';
import type { CategoryItem } from '../../types/models';
import { CATEGORY_ICON_OPTIONS, CategoryIcon } from '../common/CategoryIcon';
import { ConfirmationDialog } from '../common/ConfirmationDialog';
import { ResponsiveCollection } from '../common/ResponsiveCollection';
import { StatusBadge } from '../common/StatusBadge';

const inputCls =
  'w-full min-h-11 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]';
const labelCls = 'block text-xs font-semibold text-[#182338] mb-1.5';

export function JobCategoriesModule({
  adminUid,
  adminEmail,
  categories,
  onRefresh,
  onToast,
}: {
  adminUid: string;
  adminEmail: string;
  categories: CategoryItem[];
  onRefresh: () => Promise<void>;
  onToast: (msg: string) => void;
}) {
  const [form, setForm] = useState<{
    id?: string;
    name: string;
    slug: string;
    iconName: string;
    subcategoriesText: string;
    isActive: boolean;
    order: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<CategoryItem | null>(null);

  const handleSave = async () => {
    if (!form || form.name.trim().length < 2) {
      onToast('Nama kategori minimal 2 karakter.');
      return;
    }
    const subcategories = form.subcategoriesText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      await adminSaveCategory({
        adminUid,
        adminEmail,
        id: form.id,
        name: form.name,
        slug: form.slug,
        iconName: form.iconName,
        subcategories,
        isActive: form.isActive,
        order: form.order,
      });
      setForm(null);
      onToast('Kategori pekerjaan berhasil disimpan.');
      await onRefresh();
    } finally {
      setSaving(false);
    }
  };

  const handleSyncDefaults = async () => {
    setSyncing(true);
    try {
      const res = await syncDefaultJobCategoriesToFirestore(adminUid, adminEmail);
      onToast(
        `Sinkronisasi 40 kategori Indonesia selesai (${res.created} baru, ${res.updated} diperbarui).`
      );
      await onRefresh();
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <p className="text-xs text-[#64748B]">
          Total {categories.length} kategori terdaftar. Kelola ikon, slug SEO, dan daftar
          subkategori pekerjaan.
        </p>
        <div className="flex flex-col sm:flex-row gap-2">
          <button
            type="button"
            disabled={syncing}
            onClick={handleSyncDefaults}
            className="min-h-11 px-4 rounded-lg border border-[#E5EAF1] bg-white text-xs font-semibold text-[#082B65] inline-flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
            <span>{syncing ? 'Menyinkronkan...' : 'Sinkronkan 40 Kategori Standar'}</span>
          </button>
          <button
            type="button"
            onClick={() =>
              setForm({
                name: '',
                slug: '',
                iconName: 'Briefcase',
                subcategoriesText: '',
                isActive: true,
                order: categories.length + 1,
              })
            }
            className="min-h-11 px-4 rounded-lg bg-[#082B65] text-white text-xs font-semibold inline-flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Kategori</span>
          </button>
        </div>
      </div>

      {form && (
        <div className="border border-[#E5EAF1] rounded-xl bg-white p-4 sm:p-6 space-y-4">
          <h2 className="text-base font-extrabold text-[#082B65] flex items-center gap-2">
            <FolderTree className="w-4 h-4 text-[#2563EB]" />
            <span>{form.id ? 'Edit Kategori Pekerjaan' : 'Tambah Kategori Pekerjaan'}</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
              <label className={labelCls}>Slug URL SEO</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: e.target.value })}
                placeholder="otomatis-dari-nama"
                className={`${inputCls} font-mono`}
              />
            </div>
            <div>
              <label className={labelCls}>Ikon Kategori *</label>
              <select
                value={form.iconName}
                onChange={(e) => setForm({ ...form, iconName: e.target.value })}
                className={inputCls}
              >
                {CATEGORY_ICON_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label} ({opt.value})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Urutan Tampil</label>
              <input
                type="number"
                inputMode="numeric"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className={`${inputCls} tabular-nums`}
              />
            </div>
            <div className="md:col-span-2">
              <label className={labelCls}>
                Subkategori (Pisahkan dengan koma atau baris baru)
              </label>
              <textarea
                rows={3}
                value={form.subcategoriesText}
                onChange={(e) => setForm({ ...form, subcategoriesText: e.target.value })}
                placeholder="Contoh: Staff Administrasi, Data Entry, Sekretaris"
                className="w-full p-3 rounded-lg border border-[#E5EAF1] text-sm"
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
            <span>Aktifkan Kategori Pekerjaan Ini</span>
          </label>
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
              {saving ? 'Menyimpan...' : 'Simpan Kategori'}
            </button>
          </div>
        </div>
      )}

      <ResponsiveCollection
        rows={categories}
        keyExtractor={(c) => c.id}
        searchPlaceholder="Cari kategori atau subkategori pekerjaan..."
        getSearchableText={(c) =>
          `${c.name} ${c.slug} ${(c.subcategories || []).join(' ')}`
        }
        emptyText="Belum ada kategori pekerjaan di database. Gunakan tombol Sinkronkan 40 Kategori Standar."
        columns={[
          {
            key: 'name',
            header: 'Kategori & Subkategori',
            render: (c) => (
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#082B65] flex items-center justify-center shrink-0">
                  <CategoryIcon iconName={c.iconName} className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-[#182338]">
                    #{c.order} · {c.name}
                  </p>
                  <p className="text-[11px] font-mono text-[#64748B]">/kategori/{c.slug}</p>
                  {c.subcategories && c.subcategories.length > 0 && (
                    <p className="text-xs text-[#475569] mt-0.5 line-clamp-1">
                      {c.subcategories.join(', ')}
                    </p>
                  )}
                </div>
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
                  onClick={() =>
                    setForm({
                      id: c.id,
                      name: c.name,
                      slug: c.slug,
                      iconName: c.iconName,
                      subcategoriesText: (c.subcategories || []).join(', '),
                      isActive: c.isActive,
                      order: c.order,
                    })
                  }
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
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-lg bg-[#EFF6FF] text-[#082B65] flex items-center justify-center shrink-0">
                  <CategoryIcon iconName={c.iconName} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-bold text-sm text-[#182338] leading-snug">
                    #{c.order} · {c.name}
                  </p>
                  <p className="text-[11px] font-mono text-[#64748B] truncate">/kategori/{c.slug}</p>
                </div>
              </div>
              <StatusBadge status={c.isActive ? 'active' : 'closed'} />
            </div>
            {c.subcategories && c.subcategories.length > 0 && (
              <p className="text-xs text-[#475569] line-clamp-2">{c.subcategories.join(', ')}</p>
            )}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E5EAF1]">
              <button
                type="button"
                onClick={() =>
                  setForm({
                    id: c.id,
                    name: c.name,
                    slug: c.slug,
                    iconName: c.iconName,
                    subcategoriesText: (c.subcategories || []).join(', '),
                    isActive: c.isActive,
                    order: c.order,
                  })
                }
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
        title="Hapus Kategori Pekerjaan"
        description={`Hapus kategori "${confirmDelete?.name}"?`}
        confirmLabel="Ya, Hapus"
        destructive
        loading={saving}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={async () => {
          if (!confirmDelete) return;
          setSaving(true);
          try {
            await adminDeleteCategory(adminUid, adminEmail, confirmDelete);
            setConfirmDelete(null);
            onToast('Kategori pekerjaan dihapus.');
            await onRefresh();
          } finally {
            setSaving(false);
          }
        }}
      />
    </div>
  );
}
