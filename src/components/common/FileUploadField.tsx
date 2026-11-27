import React, { useRef, useState } from 'react';
import { Upload, Loader2, CheckCircle2 } from 'lucide-react';
import { validatePublicImageFile, validateCvFile } from '../../config/cloudinary';
import {
  uploadCvToCloudinary,
  uploadPublicImageToCloudinary,
} from '../../services/cloudinaryService';
import { ImageCropperModal } from './ImageCropperModal';

interface ImageUploadFieldProps {
  label: string;
  helperText?: string;
  valueUrl?: string;
  circular?: boolean;
  subFolder: 'profiles' | 'logos' | 'articles' | 'announcements' | 'reports';
  enableCrop?: boolean;
  onUploaded: (result: { secureUrl: string; publicId: string }) => void;
}

export function ImageUploadField({
  label,
  helperText,
  valueUrl,
  circular = false,
  subFolder,
  enableCrop = true,
  onUploaded,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);

    const validationError = validatePublicImageFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    if (enableCrop) {
      setCropFile(file);
      return;
    }

    await uploadBlob(file);
  };

  const uploadBlob = async (blob: File | Blob) => {
    setUploading(true);
    setError(null);
    try {
      const res = await uploadPublicImageToCloudinary(blob, subFolder);
      onUploaded({ secureUrl: res.secureUrl, publicId: res.publicId });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-[#182338]">{label}</label>
      <div className="flex items-center gap-4 flex-wrap">
        {valueUrl ? (
          <img
            src={valueUrl}
            alt={label}
            className={`w-20 h-20 object-cover border border-[#E5EAF1] bg-[#F3F6FA] ${
              circular ? 'rounded-full' : 'rounded-xl'
            }`}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className={`w-20 h-20 border border-dashed border-[#E5EAF1] bg-[#F3F6FA] flex items-center justify-center text-xs text-[#687386] ${
              circular ? 'rounded-full' : 'rounded-xl'
            }`}
          >
            Kosong
          </div>
        )}

        <div className="space-y-1.5">
          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5EAF1] bg-white text-sm font-medium text-[#082B65] hover:bg-[#F3F6FA] transition-colors"
          >
            {uploading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Upload className="w-4 h-4" />
            )}
            <span>{uploading ? 'Mengunggah...' : valueUrl ? 'Ganti Gambar' : 'Pilih Gambar'}</span>
          </button>
          {helperText && <p className="text-xs text-[#687386]">{helperText}</p>}
        </div>
      </div>

      {error && <p className="text-xs text-[#B91C1C] font-medium">{error}</p>}

      <ImageCropperModal
        open={Boolean(cropFile)}
        file={cropFile}
        circular={circular}
        title={label}
        onCancel={() => setCropFile(null)}
        onCropped={(blob) => {
          setCropFile(null);
          uploadBlob(blob);
        }}
      />
    </div>
  );
}

interface CvUploadFieldProps {
  currentFileName?: string;
  onUploaded: (result: {
    cvUrl: string;
    cvPublicId: string;
    cvFileName: string;
    cvResourceType: string;
    cvFormat: string;
  }) => void;
}

export function CvUploadField({
  currentFileName,
  onUploaded,
}: CvUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCvChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);

    const validationError = validateCvFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    try {
      const result = await uploadCvToCloudinary(file);
      onUploaded(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah dokumen CV.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-[#182338]">
        Unggah Dokumen CV (Opsional, Privat di Profil)
      </label>
      <div className="border border-[#E5EAF1] rounded-xl p-4 bg-[#F3F6FA] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          {currentFileName ? (
            <p className="text-sm font-medium text-[#15803D] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>CV tersimpan: {currentFileName}</span>
            </p>
          ) : (
            <p className="text-sm text-[#182338]">Belum ada file CV diunggah.</p>
          )}
          <p className="text-xs text-[#687386]">
            Format PDF, JPG, atau PNG (maksimal 10 MB). Data CV hanya ditampilkan di profil pribadi Anda dan admin resmi.
          </p>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept=".pdf,image/jpeg,image/png"
          onChange={handleCvChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0"
        >
          {uploading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Upload className="w-4 h-4" />
          )}
          <span>{uploading ? 'Mengunggah CV...' : currentFileName ? 'Perbarui CV' : 'Pilih File CV'}</span>
        </button>
      </div>
      {error && <p className="text-xs text-[#B91C1C] font-medium">{error}</p>}
    </div>
  );
}
