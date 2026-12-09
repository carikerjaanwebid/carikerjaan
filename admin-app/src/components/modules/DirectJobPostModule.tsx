import { useMemo, useState } from 'react';
import {
  DEFAULT_JOB_CATEGORIES,
  EDUCATION_LEVELS,
  INDONESIAN_PROVINCES,
  JOB_TYPES,
  SITE_CONFIG,
  WORK_SYSTEMS,
} from '../../config/site';
import { adminDirectSaveJob } from '../../services/adminFirestoreService';
import type {
  CategoryItem,
  EmployerProfile,
  JobPosting,
  JobStatus,
  JobType,
  WorkSystem,
} from '../../types/models';
import { getTodayIsoDate } from '../../utils/format';
import { ImageUploadField } from '../common/ImageUploadField';

interface DirectJobPostModuleProps {
  adminUid: string;
  adminEmail: string;
  employers: EmployerProfile[];
  categories: CategoryItem[];
  editingJob: JobPosting | null;
  onCancelEdit: () => void;
  onSaved: (message: string) => Promise<void>;
}

const inputCls =
  'w-full min-h-11 px-3.5 py-2 rounded-lg border border-[#E5EAF1] bg-white text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]';
const labelCls = 'block text-xs font-semibold text-[#182338] mb-1.5';

export function DirectJobPostModule({
  adminUid,
  adminEmail,
  employers,
  categories,
  editingJob,
  onCancelEdit,
  onSaved,
}: DirectJobPostModuleProps) {
  const defaultCat = categories[0]?.name || DEFAULT_JOB_CATEGORIES[0].name;

  const [companyId, setCompanyId] = useState(editingJob?.companyId || 'CKWI-00000001');
  const [companyName, setCompanyName] = useState(editingJob?.companyName || SITE_CONFIG.name);
  const [companyLogoUrl, setCompanyLogoUrl] = useState(editingJob?.companyLogoUrl || '');
  const [companyVerified, setCompanyVerified] = useState(editingJob?.companyVerified ?? true);
  const [title, setTitle] = useState(editingJob?.title || '');
  const [position, setPosition] = useState(editingJob?.position || '');
  const [category, setCategory] = useState(editingJob?.category || defaultCat);
  const [subcategory, setSubcategory] = useState(editingJob?.subcategory || '');
  const [description, setDescription] = useState(editingJob?.description || '');
  const [requirements, setRequirements] = useState(editingJob?.requirements || '');
  const [salaryMin, setSalaryMin] = useState(editingJob?.salaryMin ? String(editingJob.salaryMin) : '');
  const [salaryMax, setSalaryMax] = useState(editingJob?.salaryMax ? String(editingJob.salaryMax) : '');
  const [hideSalary, setHideSalary] = useState(editingJob?.hideSalary ?? false);
  const [workAddress, setWorkAddress] = useState(editingJob?.workAddress || '');
  const [province, setProvince] = useState(editingJob?.province || 'Jawa Barat');
  const [city, setCity] = useState(editingJob?.city || '');
  const [district, setDistrict] = useState(editingJob?.district || '');
  const [minEducation, setMinEducation] = useState(editingJob?.minEducation || EDUCATION_LEVELS[1]);
  const [minAge, setMinAge] = useState(String(editingJob?.minAge || 18));
  const [maxAge, setMaxAge] = useState(String(editingJob?.maxAge || 40));
  const [experience, setExperience] = useState(editingJob?.experience || '');
  const [headcount, setHeadcount] = useState(editingJob?.headcount ? String(editingJob.headcount) : '1');
  const [jobType, setJobType] = useState<JobType>(editingJob?.jobType || 'Full Time');
  const [workSystem, setWorkSystem] = useState<WorkSystem>(editingJob?.workSystem || 'WFO');
  const [whatsappNumber, setWhatsappNumber] = useState(editingJob?.whatsappNumber || SITE_CONFIG.whatsappLocal);
  const [deadline, setDeadline] = useState(editingJob?.deadline || getTodayIsoDate(new Date(Date.now() + 30 * 86400000)));
  const [status, setStatus] = useState<JobStatus>(editingJob?.status || 'approved');

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const availableCategories = categories.length > 0 ? categories : DEFAULT_JOB_CATEGORIES;
  const activeSubcategories = useMemo(() => {
    const found = availableCategories.find((c) => c.name === category);
    return found?.subcategories || [];
  }, [availableCategories, category]);

  const handleApplyEmployerTemplate = (empUid: string) => {
    const emp = employers.find((e) => e.uid === empUid);
    if (!emp) return;
    setCompanyId(emp.companyId);
    setCompanyName(emp.companyName);
    setCompanyLogoUrl(emp.logoUrl);
    setCompanyVerified(emp.verificationStatus === 'verified');
    setProvince(emp.province || 'Jawa Barat');
    setCity(emp.city || '');
    setDistrict(emp.district || '');
    setWorkAddress(emp.address || '');
    setWhatsappNumber(emp.whatsapp || SITE_CONFIG.whatsappLocal);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (title.trim().length < 3) {
      setError('Judul lowongan minimal 3 karakter.');
      return;
    }
    if (position.trim().length < 2) {
      setError('Nama posisi minimal 2 karakter.');
      return;
    }
    if (description.trim().length < 20) {
      setError('Deskripsi pekerjaan minimal 20 karakter (sesuai aturan keamanan database).');
      return;
    }
    if (requirements.trim().length < 10) {
      setError('Persyaratan pelamar minimal 10 karakter.');
      return;
    }
    if (workAddress.trim().length < 3 || city.trim().length < 2 || district.trim().length < 2) {
      setError('Alamat kerja, kota/kabupaten, dan kecamatan wajib dilengkapi.');
      return;
    }

    setSaving(true);
    try {
      await adminDirectSaveJob({
        adminUid,
        adminEmail,
        payload: {
          id: editingJob?.id,
          companyId,
          companyName,
          companyLogoUrl,
          companyVerified,
          title,
          position,
          category,
          subcategory,
          description,
          requirements,
          salaryMin: salaryMin ? Number(salaryMin) : undefined,
          salaryMax: salaryMax ? Number(salaryMax) : undefined,
          hideSalary,
          workAddress,
          province,
          city,
          district,
          minEducation,
          minAge: Number(minAge) || 18,
          maxAge: Number(maxAge) || 40,
          experience,
          headcount: headcount ? Number(headcount) : undefined,
          jobType,
          workSystem,
          whatsappNumber,
          deadline,
          status,
        },
      });
      if (!editingJob) {
        setTitle('');
        setPosition('');
        setDescription('');
        setRequirements('');
        setWorkAddress('');
        setCity('');
        setDistrict('');
      }
      await onSaved(
        editingJob
          ? 'Perubahan lowongan berhasil disimpan.'
          : 'Lowongan berhasil diterbitkan langsung oleh administrator.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan lowongan.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white border border-[#E5EAF1] rounded-xl p-4 sm:p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5EAF1]">
        <div>
          <h2 className="text-base sm:text-lg font-extrabold text-[#082B65]">
            {editingJob ? `Edit Lowongan: ${editingJob.title}` : 'Terbitkan Lowongan Langsung (Admin)'}
          </h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Lowongan yang diterbitkan administrator dapat langsung berstatus Disetujui & Tayang.
          </p>
        </div>
        {editingJob && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="min-h-10 px-4 rounded-lg border border-[#E5EAF1] text-xs font-semibold text-[#182338]"
          >
            Batal Edit
          </button>
        )}
      </div>

      {employers.length > 0 && !editingJob && (
        <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E5EAF1] space-y-2">
          <label className="block text-xs font-bold text-[#082B65]">
            Pilih Template Perusahaan Terdaftar (Opsional)
          </label>
          <select
            defaultValue=""
            onChange={(e) => handleApplyEmployerTemplate(e.target.value)}
            className={inputCls}
          >
            <option value="">-- Gunakan Entitas Resmi / Isi Manual --</option>
            {employers.map((emp) => (
              <option key={emp.uid} value={emp.uid}>
                {emp.companyName} ({emp.companyId}) · {emp.city}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <div className="p-3.5 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C]">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>ID Perusahaan (Format CKWI-XXXXXXXX) *</label>
          <input
            type="text"
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
            className={`${inputCls} font-mono`}
          />
        </div>
        <div>
          <label className={labelCls}>Nama Perusahaan *</label>
          <input
            type="text"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="md:col-span-2">
          <ImageUploadField
            label="Logo Perusahaan (Opsional)"
            valueUrl={companyLogoUrl}
            subFolder="logos"
            onUploaded={({ secureUrl }) => setCompanyLogoUrl(secureUrl)}
            onClear={() => setCompanyLogoUrl('')}
          />
        </div>

        <div>
          <label className={labelCls}>Judul Lowongan *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Lowongan Staff Administrasi Gudang"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Posisi / Jabatan *</label>
          <input
            type="text"
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            placeholder="Contoh: Staff Administrasi"
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Kategori Pekerjaan *</label>
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setSubcategory('');
            }}
            className={inputCls}
          >
            {availableCategories.map((c) => (
              <option key={c.slug} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Subkategori (Opsional)</label>
          <select
            value={subcategory}
            onChange={(e) => setSubcategory(e.target.value)}
            className={inputCls}
          >
            <option value="">-- Pilih Subkategori --</option>
            {activeSubcategories.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Tipe Pekerjaan *</label>
          <select
            value={jobType}
            onChange={(e) => setJobType(e.target.value as JobType)}
            className={inputCls}
          >
            {JOB_TYPES.map((jt) => (
              <option key={jt} value={jt}>
                {jt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Sistem Kerja *</label>
          <select
            value={workSystem}
            onChange={(e) => setWorkSystem(e.target.value as WorkSystem)}
            className={inputCls}
          >
            {WORK_SYSTEMS.map((ws) => (
              <option key={ws} value={ws}>
                {ws}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={labelCls}>Pendidikan Minimal *</label>
          <select
            value={minEducation}
            onChange={(e) => setMinEducation(e.target.value)}
            className={inputCls}
          >
            {EDUCATION_LEVELS.map((edu) => (
              <option key={edu} value={edu}>
                {edu}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={labelCls}>Usia Min *</label>
            <input
              type="number"
              inputMode="numeric"
              min={15}
              max={80}
              value={minAge}
              onChange={(e) => setMinAge(e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label className={labelCls}>Usia Maks *</label>
            <input
              type="number"
              inputMode="numeric"
              min={15}
              max={99}
              value={maxAge}
              onChange={(e) => setMaxAge(e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Gaji Minimum (Rp)</label>
          <input
            type="number"
            inputMode="numeric"
            disabled={hideSalary}
            value={salaryMin}
            onChange={(e) => setSalaryMin(e.target.value)}
            placeholder="Contoh: 3500000"
            className={`${inputCls} tabular-nums disabled:bg-[#F6F8FC]`}
          />
        </div>
        <div>
          <label className={labelCls}>Gaji Maksimum (Rp)</label>
          <input
            type="number"
            inputMode="numeric"
            disabled={hideSalary}
            value={salaryMax}
            onChange={(e) => setSalaryMax(e.target.value)}
            placeholder="Contoh: 5500000"
            className={`${inputCls} tabular-nums disabled:bg-[#F6F8FC]`}
          />
        </div>

        <div className="md:col-span-2 flex flex-wrap gap-5 pt-1">
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#182338] cursor-pointer">
            <input
              type="checkbox"
              checked={hideSalary}
              onChange={(e) => setHideSalary(e.target.checked)}
              className="w-4 h-4 accent-[#082B65]"
            />
            <span>Sembunyikan Nominal Gaji</span>
          </label>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#182338] cursor-pointer">
            <input
              type="checkbox"
              checked={companyVerified}
              onChange={(e) => setCompanyVerified(e.target.checked)}
              className="w-4 h-4 accent-[#082B65]"
            />
            <span>Tampilkan Badge Perusahaan Terverifikasi</span>
          </label>
        </div>

        <div>
          <label className={labelCls}>Provinsi *</label>
          <select
            value={province}
            onChange={(e) => setProvince(e.target.value)}
            className={inputCls}
          >
            {INDONESIAN_PROVINCES.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelCls}>Kota / Kabupaten *</label>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Contoh: Indramayu"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Kecamatan *</label>
          <input
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            placeholder="Contoh: Jatibarang"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Alamat Lokasi Kerja *</label>
          <input
            type="text"
            value={workAddress}
            onChange={(e) => setWorkAddress(e.target.value)}
            placeholder="Jl. Raya..."
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>WhatsApp HRD / Lamaran *</label>
          <input
            type="tel"
            inputMode="tel"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="082379474173"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Batas Akhir Lamaran *</label>
          <input
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Pengalaman & Kebutuhan (Opsional)</label>
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Min. 1 tahun"
              className={inputCls}
            />
            <input
              type="number"
              inputMode="numeric"
              min={1}
              value={headcount}
              onChange={(e) => setHeadcount(e.target.value)}
              placeholder="Kuota"
              className={`${inputCls} tabular-nums`}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Status Publikasi *</label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as JobStatus)}
            className={inputCls}
          >
            <option value="approved">Disetujui (Langsung Tayang)</option>
            <option value="pending">Menunggu Moderasi</option>
            <option value="draft">Draf</option>
            <option value="closed">Ditutup</option>
          </select>
        </div>

        <div className="md:col-span-2">
          <label className={labelCls}>Deskripsi Pekerjaan (Minimal 20 karakter) *</label>
          <textarea
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan tanggung jawab harian dan rincian pekerjaan..."
            className="w-full p-3.5 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]"
          />
        </div>

        <div className="md:col-span-2">
          <label className={labelCls}>Persyaratan Pelamar (Minimal 10 karakter) *</label>
          <textarea
            rows={4}
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Tuliskan kualifikasi pendidikan, keahlian, dan berkas..."
            className="w-full p-3.5 rounded-lg border border-[#E5EAF1] text-sm text-[#182338] focus:outline-none focus:border-[#2563EB]"
          />
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-[#E5EAF1]">
        {editingJob && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="min-h-11 px-5 rounded-lg border border-[#E5EAF1] text-sm font-semibold text-[#182338]"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 px-6 rounded-lg bg-[#082B65] hover:bg-[#06204C] text-white text-sm font-semibold disabled:opacity-60"
        >
          {saving
            ? 'Menyimpan Lowongan...'
            : editingJob
              ? 'Simpan Perubahan Lowongan'
              : 'Terbitkan Lowongan Sekarang'}
        </button>
      </div>
    </form>
  );
}
