import React, { useState } from 'react';
import { INDONESIAN_PROVINCES } from '../../config/site';
import { useAuth } from '../../hooks/useAuth';
import type { EmployerProfile } from '../../types/models';
import { normalizeWhatsappNumber } from '../../utils/format';
import { ImageUploadField } from '../common/FileUploadField';
import { OtpVerificationModal } from '../common/OtpVerificationModal';

interface EmployerProfileFormProps {
  initialProfile?: EmployerProfile | null;
  onSave: (
    payload: Omit<
      EmployerProfile,
      | 'uid'
      | 'companyId'
      | 'slug'
      | 'verificationStatus'
      | 'verificationReason'
      | 'isActive'
      | 'createdAt'
      | 'updatedAt'
    >
  ) => Promise<void>;
  submitLabel?: string;
}

const inputCls =
  'w-full px-3.5 py-2.5 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-[#182338] dark:text-slate-100 text-sm focus:outline-none focus:border-[#082B65] dark:focus:border-blue-400';

const labelCls = 'block text-sm font-semibold text-[#182338] dark:text-slate-200 mb-1.5';

export function EmployerProfileForm({
  initialProfile,
  onSave,
  submitLabel = 'Simpan Profil Perusahaan',
}: EmployerProfileFormProps) {
  const { getIdToken } = useAuth();
  const [companyName, setCompanyName] = useState(initialProfile?.companyName || '');
  const [address, setAddress] = useState(initialProfile?.address || '');
  const [province, setProvince] = useState(
    initialProfile?.province || INDONESIAN_PROVINCES[11]
  );
  const [city, setCity] = useState(initialProfile?.city || '');
  const [district, setDistrict] = useState(initialProfile?.district || '');
  const [phone, setPhone] = useState(initialProfile?.phone || '');
  const [whatsapp, setWhatsapp] = useState(initialProfile?.whatsapp || '');
  const [website, setWebsite] = useState(initialProfile?.website || '');
  const [instagram, setInstagram] = useState(initialProfile?.instagram || '');
  const [tiktok, setTiktok] = useState(initialProfile?.tiktok || '');
  const [facebook, setFacebook] = useState(initialProfile?.facebook || '');
  const [twitter, setTwitter] = useState(initialProfile?.twitter || '');
  const [logoUrl, setLogoUrl] = useState(initialProfile?.logoUrl || '');
  const [logoPublicId, setLogoPublicId] = useState(initialProfile?.logoPublicId || '');
  const [description, setDescription] = useState(initialProfile?.description || '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [otpModalOpen, setOtpModalOpen] = useState(false);
  const [verifiedWhatsapp, setVerifiedWhatsapp] = useState(
    initialProfile?.whatsapp ? normalizeWhatsappNumber(initialProfile.whatsapp) : ''
  );

  const performSave = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSave({
        companyName: companyName.trim(),
        address: address.trim(),
        province,
        city: city.trim(),
        district: district.trim(),
        phone: phone.trim(),
        whatsapp: whatsapp.trim(),
        website: website.trim(),
        instagram: instagram.trim(),
        tiktok: tiktok.trim(),
        facebook: facebook.trim(),
        twitter: twitter.trim(),
        logoUrl,
        logoPublicId,
        description: description.trim(),
      });
      setVerifiedWhatsapp(normalizeWhatsappNumber(whatsapp));
      setSuccessMessage('Profil perusahaan berhasil disimpan.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menyimpan profil perusahaan.');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (companyName.trim().length < 2) {
      setError('Nama perusahaan wajib diisi.');
      return;
    }
    if (address.trim().length < 5) {
      setError('Alamat lengkap perusahaan wajib diisi.');
      return;
    }
    if (!province || !city.trim() || !district.trim()) {
      setError('Provinsi, Kabupaten/Kota, dan Kecamatan wajib diisi.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 6) {
      setError('Nomor telepon perusahaan tidak valid.');
      return;
    }
    const normalizedWa = normalizeWhatsappNumber(whatsapp);
    if (normalizedWa.length < 10 || !normalizedWa.startsWith('628')) {
      setError('Nomor WhatsApp perusahaan tidak valid. Gunakan awalan 08xx atau 628xx.');
      return;
    }
    if (!logoUrl) {
      setError('Logo perusahaan wajib diunggah.');
      return;
    }
    if (description.trim().length < 10) {
      setError('Deskripsi profil perusahaan minimal 10 karakter.');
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
        role="employer"
        recipientName={companyName}
        getIdToken={getIdToken}
        onClose={() => setOtpModalOpen(false)}
        onVerified={async () => {
          setVerifiedWhatsapp(normalizeWhatsappNumber(whatsapp));
          setOtpModalOpen(false);
          await performSave();
        }}
      />
      <form onSubmit={handleSubmit} className="space-y-6">
      {initialProfile?.companyId && (
        <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70 flex items-center justify-between flex-wrap gap-2">
          <div>
            <span className="text-xs text-[#687386] dark:text-slate-400 block">ID Perusahaan Unik</span>
            <span className="text-base font-mono font-bold text-[#082B65] dark:text-blue-400">
              {initialProfile.companyId}
            </span>
          </div>
          <span className="text-xs text-[#687386] dark:text-slate-400">
            ID perusahaan dibuat otomatis dan bersifat permanen.
          </span>
        </div>
      )}

      <ImageUploadField
        label="Logo Perusahaan *"
        helperText="Format JPG, PNG, atau WebP maksimal 5 MB. Digunakan otomatis pada seluruh lowongan Anda."
        valueUrl={logoUrl}
        circular={false}
        subFolder="logos"
        enableCrop
        onUploaded={({ secureUrl, publicId }) => {
          setLogoUrl(secureUrl);
          setLogoPublicId(publicId);
        }}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label htmlFor="emp-name" className={labelCls}>
            Nama Perusahaan / Instansi *
          </label>
          <input
            id="emp-name"
            type="text"
            required
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="emp-address" className={labelCls}>
            Alamat Lengkap *
          </label>
          <textarea
            id="emp-address"
            rows={2}
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="emp-province" className={labelCls}>
            Provinsi *
          </label>
          <select
            id="emp-province"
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
          <label htmlFor="emp-city" className={labelCls}>
            Kabupaten / Kota *
          </label>
          <input
            id="emp-city"
            type="text"
            required
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="emp-district" className={labelCls}>
            Kecamatan *
          </label>
          <input
            id="emp-district"
            type="text"
            required
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label htmlFor="emp-phone" className={labelCls}>
            Nomor Telepon Perusahaan *
          </label>
          <input
            id="emp-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={`${inputCls} tabular-nums`}
          />
        </div>

        <div>
          <label htmlFor="emp-whatsapp" className={labelCls}>
            Nomor WhatsApp Perusahaan (Verifikasi OTP) *
          </label>
          <input
            id="emp-whatsapp"
            type="tel"
            required
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="08xxxxxxxxxx"
            className={`${inputCls} tabular-nums`}
          />
        </div>

        <div>
          <label htmlFor="emp-website" className={labelCls}>
            Website Perusahaan (Opsional)
          </label>
          <input
            id="emp-website"
            type="url"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="https://perusahaan.co.id"
            className={inputCls}
          />
        </div>

        <div className="md:col-span-2">
          <label htmlFor="emp-desc" className={labelCls}>
            Deskripsi Profil Perusahaan *
          </label>
          <textarea
            id="emp-desc"
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan bidang usaha, budaya kerja, dan profil singkat perusahaan..."
            className={inputCls}
          />
        </div>
      </div>

      <div className="pt-4 border-t border-[#E5EAF1] dark:border-slate-800 grid grid-cols-1 md:grid-cols-2 gap-4">
        <h3 className="md:col-span-2 text-sm font-bold text-[#082B65] dark:text-blue-400">
          Media Sosial Perusahaan (Opsional)
        </h3>
        <div>
          <label htmlFor="emp-ig" className="block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1">
            Instagram
          </label>
          <input
            id="emp-ig"
            type="text"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="https://instagram.com/..."
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="emp-tt" className="block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1">
            TikTok
          </label>
          <input
            id="emp-tt"
            type="text"
            value={tiktok}
            onChange={(e) => setTiktok(e.target.value)}
            placeholder="https://tiktok.com/@..."
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="emp-fb" className="block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1">
            Facebook
          </label>
          <input
            id="emp-fb"
            type="text"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            placeholder="https://facebook.com/..."
            className={inputCls}
          />
        </div>
        <div>
          <label htmlFor="emp-x" className="block text-xs font-semibold text-[#182338] dark:text-slate-200 mb-1">
            X / Twitter
          </label>
          <input
            id="emp-x"
            type="text"
            value={twitter}
            onChange={(e) => setTwitter(e.target.value)}
            placeholder="https://x.com/..."
            className={inputCls}
          />
        </div>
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
