import React, { useState } from 'react';
import { Eye, Save, Send, X } from 'lucide-react';
import {
  DEFAULT_JOB_CATEGORIES,
  EDUCATION_LEVELS,
  INDONESIAN_PROVINCES,
  JOB_TYPES,
  WORK_SYSTEMS,
} from '../../config/site';
import type { EmployerProfile, JobPosting, JobType, WorkSystem } from '../../types/models';
import { formatIndonesianDate, formatSalaryRange, getTodayIsoDate } from '../../utils/format';

interface JobFormProps {
  employer: EmployerProfile;
  initialJob?: JobPosting | null;
  categories?: string[];
  onSubmit: (payload: {
    id?: string;
    title: string;
    position: string;
    category: string;
    description: string;
    requirements: string;
    salaryMin?: number;
    salaryMax?: number;
    hideSalary: boolean;
    workAddress: string;
    province: string;
    city: string;
    district: string;
    minEducation: string;
    minAge: number;
    maxAge: number;
    experience?: string;
    headcount?: number;
    jobType: JobType;
    workSystem: WorkSystem;
    whatsappNumber: string;
    deadline: string;
    targetStatus: 'draft' | 'pending' | 'closed';
  }) => Promise<void>;
  onCancel?: () => void;
}

export function JobForm({
  employer,
  initialJob,
  categories,
  onSubmit,
  onCancel,
}: JobFormProps) {
  const categoryOptions =
    categories && categories.length > 0
      ? categories
      : DEFAULT_JOB_CATEGORIES.map((c) => c.name);

  const [title, setTitle] = useState(initialJob?.title || '');
  const [position, setPosition] = useState(initialJob?.position || '');
  const [category, setCategory] = useState(initialJob?.category || categoryOptions[0]);
  const [description, setDescription] = useState(initialJob?.description || '');
  const [requirements, setRequirements] = useState(initialJob?.requirements || '');
  const [salaryMin, setSalaryMin] = useState(
    initialJob?.salaryMin ? String(initialJob.salaryMin) : ''
  );
  const [salaryMax, setSalaryMax] = useState(
    initialJob?.salaryMax ? String(initialJob.salaryMax) : ''
  );
  const [hideSalary, setHideSalary] = useState(initialJob?.hideSalary || false);
  const [workAddress, setWorkAddress] = useState(
    initialJob?.workAddress || employer.address
  );
  const [province, setProvince] = useState(initialJob?.province || employer.province);
  const [city, setCity] = useState(initialJob?.city || employer.city);
  const [district, setDistrict] = useState(initialJob?.district || employer.district);
  const [minEducation, setMinEducation] = useState(
    initialJob?.minEducation || EDUCATION_LEVELS[1]
  );
  const [minAge, setMinAge] = useState(String(initialJob?.minAge || 18));
  const [maxAge, setMaxAge] = useState(String(initialJob?.maxAge || 40));
  const [experience, setExperience] = useState(initialJob?.experience || '');
  const [headcount, setHeadcount] = useState(
    initialJob?.headcount ? String(initialJob.headcount) : '1'
  );
  const [jobType, setJobType] = useState<JobType>(initialJob?.jobType || 'Full Time');
  const [workSystem, setWorkSystem] = useState<WorkSystem>(
    initialJob?.workSystem || 'WFO'
  );
  const [whatsappNumber, setWhatsappNumber] = useState(
    initialJob?.whatsappNumber || employer.whatsapp
  );
  const [deadline, setDeadline] = useState(initialJob?.deadline || '');
  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const validate = (): string | null => {
    if (title.trim().length < 3) return 'Judul lowongan minimal 3 karakter.';
    if (position.trim().length < 2) return 'Nama posisi wajib diisi.';
    if (description.trim().length < 20) return 'Deskripsi pekerjaan minimal 20 karakter.';
    if (requirements.trim().length < 10) return 'Persyaratan pekerjaan minimal 10 karakter.';
    if (workAddress.trim().length < 3) return 'Alamat lokasi kerja wajib diisi.';
    if (!province || !city.trim() || !district.trim()) {
      return 'Provinsi, Kabupaten/Kota, dan Kecamatan wajib diisi.';
    }
    if (Number(minAge) < 15 || Number(maxAge) < Number(minAge)) {
      return 'Rentang umur tidak valid.';
    }
    if (whatsappNumber.replace(/\D/g, '').length < 8) {
      return 'Nomor WhatsApp tujuan tidak valid.';
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
      return 'Tanggal batas akhir lamaran wajib dipilih.';
    }
    if (deadline < getTodayIsoDate()) {
      return 'Tanggal batas akhir lamaran tidak boleh di masa lalu.';
    }
    return null;
  };

  const handleSave = async (targetStatus: 'draft' | 'pending') => {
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
        salaryMin: salaryMin ? Number(salaryMin) : undefined,
        salaryMax: salaryMax ? Number(salaryMax) : undefined,
        hideSalary,
        workAddress: workAddress.trim(),
        province,
        city: city.trim(),
        district: district.trim(),
        minEducation,
        minAge: Number(minAge),
        maxAge: Number(maxAge),
        experience: experience.trim(),
        headcount: headcount ? Number(headcount) : undefined,
        jobType,
        workSystem,
        whatsappNumber: whatsappNumber.trim(),
        deadline,
        targetStatus,
      });
      setShowPreview(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan lowongan.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePreviewClick = (e: React.FormEvent) => {
    e.preventDefault();
    const errMsg = validate();
    if (errMsg) {
      setError(errMsg);
      return;
    }
    setError(null);
    setShowPreview(true);
  };

  return (
    <div className="space-y-6">
      <div className="border border-[#E5EAF1] rounded-xl p-4 bg-[#F3F6FA] flex items-center gap-3.5">
        <img
          src={employer.logoUrl}
          alt={employer.companyName}
          className="w-12 h-12 rounded-lg object-contain bg-white border border-[#E5EAF1] p-1"
          referrerPolicy="no-referrer"
        />
        <div>
          <p className="text-sm font-bold text-[#182338]">{employer.companyName}</p>
          <p className="text-xs text-[#687386]">
            ID Perusahaan: <span className="font-mono font-semibold">{employer.companyId}</span> — Logo otomatis diambil dari profil perusahaan.
          </p>
        </div>
      </div>

      <form onSubmit={handlePreviewClick} className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="job-title" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Judul Lowongan *
            </label>
            <input
              id="job-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Lowongan Staff Administrasi"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#082B65]"
            />
          </div>

          <div>
            <label htmlFor="job-position" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Nama Posisi *
            </label>
            <input
              id="job-position"
              type="text"
              required
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Contoh: Staff Administrasi"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#082B65]"
            />
          </div>

          <div>
            <label htmlFor="job-category" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Kategori Pekerjaan *
            </label>
            <select
              id="job-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white focus:outline-none focus:border-[#082B65]"
            >
              {categoryOptions.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="job-education" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Pendidikan Minimal *
            </label>
            <select
              id="job-education"
              value={minEducation}
              onChange={(e) => setMinEducation(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white focus:outline-none focus:border-[#082B65]"
            >
              {EDUCATION_LEVELS.map((lvl) => (
                <option key={lvl} value={lvl}>
                  {lvl}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="job-description" className="block text-sm font-semibold text-[#182338] mb-1.5">
            Deskripsi Pekerjaan *
          </label>
          <textarea
            id="job-description"
            rows={5}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan tanggung jawab harian, ruang lingkup pekerjaan, dan detail posisi..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#082B65]"
          />
        </div>

        <div>
          <label htmlFor="job-requirements" className="block text-sm font-semibold text-[#182338] mb-1.5">
            Persyaratan Pekerjaan *
          </label>
          <textarea
            id="job-requirements"
            rows={4}
            required
            value={requirements}
            onChange={(e) => setRequirements(e.target.value)}
            placeholder="Tuliskan kualifikasi, keterampilan, dan syarat pelamar..."
            className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm focus:outline-none focus:border-[#082B65]"
          />
        </div>

        <div className="border border-[#E5EAF1] rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h4 className="text-sm font-bold text-[#182338]">Informasi Gaji (Opsional)</h4>
            <label className="inline-flex items-center gap-2 text-sm text-[#182338] cursor-pointer">
              <input
                type="checkbox"
                checked={hideSalary}
                onChange={(e) => setHideSalary(e.target.checked)}
                className="accent-[#082B65] w-4 h-4"
              />
              <span>Sembunyikan nominal gaji</span>
            </label>
          </div>
          {!hideSalary && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="job-salary-min" className="block text-xs font-semibold text-[#687386] mb-1">
                  Gaji Minimum (IDR)
                </label>
                <input
                  id="job-salary-min"
                  type="number"
                  min={0}
                  value={salaryMin}
                  onChange={(e) => setSalaryMin(e.target.value)}
                  placeholder="Contoh: 3500000"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
                />
              </div>
              <div>
                <label htmlFor="job-salary-max" className="block text-xs font-semibold text-[#687386] mb-1">
                  Gaji Maksimum (IDR)
                </label>
                <input
                  id="job-salary-max"
                  type="number"
                  min={0}
                  value={salaryMax}
                  onChange={(e) => setSalaryMax(e.target.value)}
                  placeholder="Contoh: 5500000"
                  className="w-full px-3.5 py-2 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
                />
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="md:col-span-2">
            <label htmlFor="job-address" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Alamat Lokasi Kerja *
            </label>
            <input
              id="job-address"
              type="text"
              required
              value={workAddress}
              onChange={(e) => setWorkAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
            />
          </div>

          <div>
            <label htmlFor="job-province" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Provinsi *
            </label>
            <select
              id="job-province"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white"
            >
              {INDONESIAN_PROVINCES.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="job-city" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Kabupaten / Kota *
            </label>
            <input
              id="job-city"
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
            />
          </div>

          <div>
            <label htmlFor="job-district" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Kecamatan *
            </label>
            <input
              id="job-district"
              type="text"
              required
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="job-minAge" className="block text-sm font-semibold text-[#182338] mb-1.5">
                Umur Min. *
              </label>
              <input
                id="job-minAge"
                type="number"
                min={15}
                max={80}
                required
                value={minAge}
                onChange={(e) => setMinAge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
              />
            </div>
            <div>
              <label htmlFor="job-maxAge" className="block text-sm font-semibold text-[#182338] mb-1.5">
                Umur Maks. *
              </label>
              <input
                id="job-maxAge"
                type="number"
                min={15}
                max={99}
                required
                value={maxAge}
                onChange={(e) => setMaxAge(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
              />
            </div>
          </div>

          <div>
            <label htmlFor="job-experience" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Pengalaman Kerja (Opsional)
            </label>
            <input
              id="job-experience"
              type="text"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              placeholder="Contoh: Minimal 1 tahun / Fresh graduate dipersilakan"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm"
            />
          </div>

          <div>
            <label htmlFor="job-headcount" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Jumlah Tenaga Kerja (Opsional)
            </label>
            <input
              id="job-headcount"
              type="number"
              min={1}
              max={1000}
              value={headcount}
              onChange={(e) => setHeadcount(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="job-type" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Jenis Pekerjaan *
            </label>
            <select
              id="job-type"
              value={jobType}
              onChange={(e) => setJobType(e.target.value as JobType)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white"
            >
              {JOB_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="job-workSystem" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Sistem Kerja *
            </label>
            <select
              id="job-workSystem"
              value={workSystem}
              onChange={(e) => setWorkSystem(e.target.value as WorkSystem)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm bg-white"
            >
              {WORK_SYSTEMS.map((ws) => (
                <option key={ws} value={ws}>
                  {ws}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="job-whatsapp" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Nomor WhatsApp Tujuan Lamaran *
            </label>
            <input
              id="job-whatsapp"
              type="tel"
              required
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
            />
          </div>

          <div>
            <label htmlFor="job-deadline" className="block text-sm font-semibold text-[#182338] mb-1.5">
              Tanggal Batas Akhir Lamaran *
            </label>
            <input
              id="job-deadline"
              type="date"
              required
              min={getTodayIsoDate()}
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] text-sm tabular-nums"
            />
          </div>
        </div>

        {error && (
          <p className="text-sm text-[#B91C1C] font-medium bg-[#FEF2F2] border border-[#FECACA] rounded-lg px-4 py-3">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end flex-wrap gap-3 pt-4 border-t border-[#E5EAF1]">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2.5 rounded-lg border border-[#E5EAF1] text-sm font-medium text-[#182338] hover:bg-[#F3F6FA]"
            >
              Batal
            </button>
          )}
          <button
            type="button"
            disabled={submitting}
            onClick={() => handleSave('draft')}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E5EAF1] text-sm font-semibold text-[#082B65] hover:bg-[#F3F6FA]"
          >
            <Save className="w-4 h-4" />
            Simpan Draf
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#FF8A00] text-white text-sm font-semibold hover:bg-[#E67C00]"
          >
            <Eye className="w-4 h-4" />
            Pratinjau & Kirim Moderasi
          </button>
        </div>
      </form>

      {showPreview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#182338]/60"
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Lowongan"
        >
          <div className="bg-white border border-[#E5EAF1] rounded-xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-[#E5EAF1]">
              <h3 className="text-lg font-bold text-[#082B65]">Pratinjau Lowongan Sebelum Kirim</h3>
              <button
                type="button"
                onClick={() => setShowPreview(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[#F3F6FA]"
                aria-label="Tutup pratinjau"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="text-xl font-bold text-[#182338]">{title}</h4>
                <p className="text-sm text-[#687386] mt-1">
                  {employer.companyName} · {city}, {province} · {jobType} ({workSystem})
                </p>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm bg-[#F3F6FA] p-4 rounded-xl">
                <div>
                  <span className="text-xs text-[#687386] block">Posisi</span>
                  <span className="font-semibold text-[#182338]">{position}</span>
                </div>
                <div>
                  <span className="text-xs text-[#687386] block">Gaji</span>
                  <span className="font-semibold text-[#182338] tabular-nums">
                    {formatSalaryRange(
                      salaryMin ? Number(salaryMin) : undefined,
                      salaryMax ? Number(salaryMax) : undefined,
                      hideSalary
                    )}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#687386] block">Pendidikan & Umur</span>
                  <span className="font-semibold text-[#182338]">
                    {minEducation} · {minAge}–{maxAge} tahun
                  </span>
                </div>
                <div>
                  <span className="text-xs text-[#687386] block">Batas Lamaran</span>
                  <span className="font-semibold text-[#182338]">
                    {formatIndonesianDate(deadline)}
                  </span>
                </div>
              </div>
              <div>
                <h5 className="text-sm font-bold text-[#182338] mb-1">Deskripsi Pekerjaan</h5>
                <p className="text-sm text-[#687386] whitespace-pre-line leading-relaxed">
                  {description}
                </p>
              </div>
              <div>
                <h5 className="text-sm font-bold text-[#182338] mb-1">Persyaratan</h5>
                <p className="text-sm text-[#687386] whitespace-pre-line leading-relaxed">
                  {requirements}
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[#E5EAF1] flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowPreview(false)}
                className="px-4 py-2 rounded-lg border border-[#E5EAF1] text-sm font-medium text-[#182338]"
              >
                Kembali Edit
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSave('pending')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C]"
              >
                <Send className="w-4 h-4" />
                {submitting ? 'Mengirim...' : 'Kirim ke Antrean Moderasi'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
