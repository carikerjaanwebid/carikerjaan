import React, { useMemo, useState } from 'react';
import { EDUCATION_LEVELS } from '../../config/site';
import { useAuth } from '../../hooks/useAuth';
import type { GenderOption, JobSeekerProfile } from '../../types/models';
import {
  calculateAge,
  calculateProfileCompleteness,
  normalizeWhatsappNumber,
} from '../../utils/format';
import { CvUploadField, ImageUploadField } from '../common/FileUploadField';
import { OtpVerificationModal } from '../common/OtpVerificationModal';

interface JobSeekerProfileFormProps {
  initialProfile?: JobSeekerProfile | null;
  defaultName?: string;
  onSave: (
    payload: Omit<JobSeekerProfile, 'uid' | 'completeness' | 'createdAt' | 'updatedAt'>
  ) => Promise<void>;
  submitLabel?: string;
}

const inputCls =
  'w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400';

const labelCls = 'block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5';

export function JobSeekerProfileForm({
  initialProfile,
  defaultName = '',
  onSave,
  submitLabel = 'Simpan Profil Pencari Kerja',
}: JobSeekerProfileFormProps) {
  const { getIdToken } = useAuth();
  const [fullName, setFullName] = useState(initialProfile?.fullName || defaultName);
  const [birthPlace, setBirthPlace] = useState(initialProfile?.birthPlace || '');
  const [birthDate, setBirthDate] = useState(initialProfile?.birthDate || '');
  const [gender, setGender] = useState<GenderOption>(initialProfile?.gender || 'Laki-laki');
  const [education, setEducation] = useState(
    initialProfile?.education || EDUCATION_LEVELS[1]
  );
  const [address, setAddress] = useState(initialProfile?.address || '');
  const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp || '');
  const [photoUrl, setPhotoUrl] = useState(initialProfile?.photoUrl || '');
  const [photoPublicId, setPhotoPublicId] = useState(initialProfile?.photoPublicId || '');
  const [workExperience, setWorkExperience] = useState(
    initialProfile?.workExperience || ''
  );
  const [internshipExperience, setInternshipExperience] = useState(
    initialProfile?.internshipExperience || ''
  );
  const [skillsText, setSkillsText] = useState((initialProfile?.skills || []).join(', '));
  const [bio, setBio] = useState(initialProfile?.bio || '');
  const [cvUrl, setCvUrl] = useState(initialProfile?.cvUrl || '');
  const [cvPublicId, setCvPublicId] = useState(initialProfile?.cvPublicId || '');
  const [cvFileName, setCvFileName] = useState(initialProfile?.cvFileName || '');
  const [cvResourceType, setCvResourceType] = useState(
    initialProfile?.cvResourceType || ''
  );
  const [cvFormat, setCvFormat] = useState(initialProfile?.cvFormat || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [verifiedWhatsapp, setVerifiedWhatsapp] = useState(
    initialProfile?.whatsapp ? normalizeWhatsappNumber(initialProfile.whatsapp) : ''
  );

  const computedAge = useMemo(() => calculateAge(birthDate), [birthDate]);
  const skillsArray = useMemo(
    () =>
      skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 20),
    [skillsText]
  );

  const completeness = useMemo(
    () =>
      calculateProfileCompleteness({
        fullName,
        birthPlace,
        birthDate,
        gender,
        education,
        address,
        whatsapp,
        photoUrl,
        workExperience,
        skills: skillsArray,
        bio,
        cvUrl,
        cvPublicId,
      }),
    [
      fullName,
      birthPlace,
      birthDate,
      gender,
      education,
      address,
      whatsapp,
      photoUrl,
      workExperience,
      skillsArray,
      bio,
      cvUrl,
      cvPublicId,
    ]
  );

  const performSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave({
        fullName: fullName.trim(),
        birthPlace: birthPlace.trim(),
        birthDate,
        gender,
        education,
        address: address.trim(),
        whatsapp: whatsapp.trim(),
        photoUrl,
        photoPublicId,
        workExperience: workExperience.trim(),
        internshipExperience: internshipExperience.trim(),
        skills: skillsArray,
        bio: bio.trim(),
        cvUrl,
        cvPublicId,
        cvFileName,
        cvResourceType,
        cvFormat,
      });
      setVerifiedWhatsapp(normalizeWhatsappNumber(whatsapp));
      setSuccessMessage('Profil pencari kerja berhasil disimpan.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (fullName.trim().length < 2) {
      setError('Nama lengkap wajib diisi minimal 2 karakter.');
      return;
    }
    if (birthPlace.trim().length < 2) {
      setError('Tempat lahir wajib diisi.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(birthDate) || computedAge < 15 || computedAge > 90) {
      setError('Tanggal lahir tidak valid (usia minimal 15 tahun).');
      return;
    }
    if (address.trim().length < 5) {
      setError('Alamat domisili wajib diisi minimal 5 karakter.');
      return;
    }
    const normalizedWa = normalizeWhatsappNumber(whatsapp);
    if (normalizedWa.length < 10 || !normalizedWa.startsWith('628')) {
      setError('Nomor WhatsApp Indonesia tidak valid. Gunakan awalan 08xx atau 628xx.');
      return;
    }
    if (!photoUrl) {
      setError('Foto profil formal wajib diunggah.');
      return;
    }

    const needsOtp = !initialProfile || normalizedWa !== verifiedWhatsapp;
    if (needsOtp) {
      setOtpModalOpen(true);
      return;
    }

    await performSave();
  };

  return (
    <>
      <OtpVerificationModal
        open={otpModalOpen}
        phone={whatsapp}
        role="job_seeker"
        recipientName={fullName}
        getIdToken={getIdToken}
        onClose={() => setOtpModalOpen(false)}
        onVerified={async () => {
          setVerifiedWhatsapp(normalizeWhatsappNumber(whatsapp));
          setOtpModalOpen(false);
          await performSave();
        }}
      />
      <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70">
        <div className="flex items-center justify-between text-sm mb-2">
          <span className="font-semibold text-[#182338] dark:text-white">Kelengkapan Profil</span>
          <span className="font-bold text-[#082B65] dark:text-blue-400 tabular-nums">
            {completeness}%
          </span>
        </div>
        <div className="w-full h-2.5 bg-white dark:bg-slate-900 border border-[#E5EAF1] dark:border-slate-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#FF8A00] transition-all duration-300"
            style={{ width: `${completeness}%` }}
          />
        </div>
        <p className="text-xs text-[#687386] dark:text-slate-400 mt-2">
          Data pribadi Anda (tanggal lahir, alamat lengkap, nomor WhatsApp, dan CV) dijaga privasinya dan tidak dipublikasikan ke pengunjung umum.
        </p>
      </div>

      <ImageUploadField
        label="Foto Profil Formal *"
        helperText="Format JPG, PNG, atau WebP. Akan dipotong berbentuk lingkaran."
        valueUrl={photoUrl}
        circular
        subFolder="profiles"
        enableCrop
        onUploaded={({ secureUrl, publicId }) => {
          setPhotoUrl(secureUrl);
          setPhotoPublicId(publicId);
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="js-fullName" className={labelCls}>
            Nama Lengkap *
          </label>
          <input
            id="js-fullName"
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="js-gender" className={labelCls}>
            Jenis Kelamin *
          </label>
          <select
            id="js-gender"
            value={gender}
            onChange={(e) => setGender(e.target.value as GenderOption)}
            className={inputCls}
          >
            <option value="Laki-laki">Laki-laki</option>
            <option value="Perempuan">Perempuan</option>
          </select>
        </div>

        <div>
          <label htmlFor="js-birthPlace" className={labelCls}>
            Tempat Lahir *
          </label>
          <input
            id="js-birthPlace"
            type="text"
            required
            value={birthPlace}
            onChange={(e) => setBirthPlace(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="col-span-2">
            <label htmlFor="js-birthDate" className={labelCls}>
              Tanggal Lahir *
            </label>
            <input
              id="js-birthDate"
              type="date"
              required
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div>
            <label htmlFor="js-age" className={labelCls}>
              Umur
            </label>
            <input
              id="js-age"
              type="text"
              readOnly
              value={computedAge > 0 ? `${computedAge} th` : '-'}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800/70 text-sm text-[#687386] dark:text-slate-300 tabular-nums"
            />
          </div>
        </div>

        <div>
          <label htmlFor="js-education" className={labelCls}>
            Pendidikan Terakhir *
          </label>
          <select
            id="js-education"
            value={education}
            onChange={(e) => setEducation(e.target.value)}
            className={inputCls}
          >
            {EDUCATION_LEVELS.map((lvl) => (
              <option key={lvl} value={lvl}>
                {lvl}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="js-whatsapp" className={labelCls}>
            Nomor WhatsApp Aktif (Verifikasi OTP) *
          </label>
          <input
            id="js-whatsapp"
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="08xxxxxxxxxx"
            className={`${inputCls} tabular-nums`}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="js-address" className={labelCls}>
            Alamat Domisili Lengkap *
          </label>
          <textarea
            id="js-address"
            rows={2}
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 space-y-4">
        <h3 className="text-sm font-bold text-[#082B65] dark:text-blue-400">
          Informasi Tambahan (Opsional)
        </h3>

        <div>
          <label htmlFor="js-skills" className={labelCls}>
            Keahlian (pisahkan dengan koma)
          </label>
          <input
            id="js-skills"
            type="text"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Contoh: Microsoft Excel, Administrasi Perkantoran, Akuntansi Dasar"
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="js-workExp" className={labelCls}>
            Pengalaman Kerja
          </label>
          <textarea
            id="js-workExp"
            rows={3}
            value={workExperience}
            onChange={(e) => setWorkExperience(e.target.value)}
            placeholder="Tuliskan pengalaman kerja sebelumnya beserta jabatan dan durasi..."
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="js-internExp" className={labelCls}>
            Pengalaman Magang
          </label>
          <textarea
            id="js-internExp"
            rows={2}
            value={internshipExperience}
            onChange={(e) => setInternshipExperience(e.target.value)}
            placeholder="Tuliskan pengalaman magang atau praktik kerja jika ada..."
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="js-bio" className={labelCls}>
            Deskripsi Singkat Diri
          </label>
          <textarea
            id="js-bio"
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Ringkasan profil singkat mengenai minat dan kesiapan kerja Anda..."
            className={inputCls}
          />
        </div>

        <CvUploadField
          currentFileName={cvFileName}
          onUploaded={(res) => {
            setCvUrl(res.cvUrl);
            setCvPublicId(res.cvPublicId);
            setCvFileName(res.cvFileName);
            setCvResourceType(res.cvResourceType);
            setCvFormat(res.cvFormat);
          }}
        />
      </div>

      {error && (
        <p className="text-sm text-[#B91C1C] dark:text-red-300 font-medium bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900 rounded-lg px-4 py-3">
          {error}
        </p>
      )}
      {successMessage && (
        <p className="text-sm text-[#15803D] dark:text-emerald-300 font-medium bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 rounded-lg px-4 py-3">
          {successMessage}
        </p>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-lg bg-[#082B65] text-white text-sm font-semibold hover:bg-[#06204C] disabled:opacity-60 transition-colors"
        >
          {saving ? 'Menyimpan...' : submitLabel}
        </button>
      </div>
      </form>
    </>
  );
}
