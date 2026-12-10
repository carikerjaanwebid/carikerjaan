import React, { useRef, useState } from 'react';
import { Upload, CheckCircle2 } from 'lucide-react';
import { validatePublicImageFile, validateCvFile } from '../../config/cloudinary';
import {
  uploadCvToCloudinary,
  uploadPublicImageToCloudinary,
  type CloudinaryImageFolder,
} from '../../services/cloudinaryService';
import { ImageCropperModal } from './ImageCropperModal';

interface ImageUploadFieldProps {
  label: string;
  helperText?: string;
  valueUrl?: string;
  circular?: boolean;
  squareCrop?: boolean;
  subFolder: CloudinaryImageFolder;
  enableCrop?: boolean;
  onUploaded: (result: { secureUrl: string; publicId: string }) => void;
}

export function ImageUploadField({
  label,
  helperText,
  valueUrl,
  circular = false,
  squareCrop = false,
  subFolder,
  enableCrop = true,
  onUploaded,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [cropFile, setCropFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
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
    setProgress(5);
    setError(null);
    try {
      const res = await uploadPublicImageToCloudinary(blob, subFolder, (pct) => {
        setProgress(pct);
      });
      onUploaded({ secureUrl: res.secureUrl, publicId: res.publicId });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah gambar.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-[#182338] dark:text-slate-200">{label}</label>
      <div className="flex items-center gap-4 flex-wrap">
        {valueUrl ? (
          <img
            src={valueUrl}
            alt={label}
            className={`${
              circular
                ? 'w-20 h-20 rounded-full object-cover'
                : squareCrop
                  ? 'w-20 h-20 rounded-none object-cover bg-white'
                  : 'max-w-[180px] max-h-28 w-auto h-auto rounded-xl object-contain bg-[#F3F6FA] dark:bg-slate-800'
            } border border-[#E5EAF1] dark:border-slate-700`}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div
            className={`w-20 h-20 border border-dashed border-[#E5EAF1] dark:border-slate-700 bg-[#F3F6FA] dark:bg-slate-800 flex items-center justify-center text-xs text-[#687386] dark:text-slate-400 ${
              circular ? 'rounded-full' : squareCrop ? 'rounded-none' : 'rounded-xl'
            }`}
          >
            {squareCrop ? '1:1' : 'Kosong'}
          </div>
        )}

        <div className="space-y-2 min-w-[200px]">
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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E5EAF1] dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium text-[#082B65] dark:text-blue-300 hover:bg-[#F3F6FA] dark:hover:bg-slate-700 transition-colors disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            <span>
              {uploading
                ? `Mengunggah ${progress}%`
                : valueUrl
                  ? 'Ganti Gambar'
                  : 'Pilih Gambar'}
            </span>
          </button>

          {uploading && (
            <div className="w-48 h-2 rounded-full bg-[#E5EAF1] dark:bg-slate-700 overflow-hidden">
              <div
                className="h-full bg-[#082B65] dark:bg-blue-500 transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {helperText && <p className="text-xs text-[#687386] dark:text-slate-400">{helperText}</p>}
        </div>
      </div>

      {error && <p className="text-xs text-[#B91C1C] dark:text-red-400 font-medium">{error}</p>}

      <ImageCropperModal
        open={Boolean(cropFile)}
        file={cropFile}
        circular={circular}
        squareCrop={squareCrop}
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
  const [progress, setProgress] = useState(0);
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
    setProgress(5);
    try {
      const result = await uploadCvToCloudinary(file, (pct) => setProgress(pct));
      onUploaded(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal mengunggah dokumen CV.');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-[#182338] dark:text-slate-200">
        Unggah Dokumen CV (Opsional, Privat di Profil)
      </label>
      <div className="border border-[#E5EAF1] dark:border-slate-700 rounded-xl p-4 bg-[#F3F6FA] dark:bg-slate-800/70 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            {currentFileName ? (
              <p className="text-sm font-medium text-[#15803D] dark:text-emerald-400 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>CV tersimpan: {currentFileName}</span>
              </p>
            ) : (
              <p className="text-sm text-[#182338] dark:text-slate-200">Belum ada file CV diunggah.</p>
            )}
            <p className="text-xs text-[#687386] dark:text-slate-400">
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
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#082B65] text-white text-xs font-semibold hover:bg-[#06204C] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            <span>
              {uploading
                ? `Mengunggah CV ${progress}%`
                : currentFileName
                  ? 'Perbarui CV'
                  : 'Pilih File CV'}
            </span>
          </button>
        </div>

        {uploading && (
          <div className="w-full h-2 rounded-full bg-[#E5EAF1] dark:bg-slate-700 overflow-hidden">
            <div
              className="h-full bg-[#082B65] dark:bg-blue-500 transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        )}
      </div>
      {error && <p className="text-xs text-[#B91C1C] dark:text-red-400 font-medium">{error}</p>}
    </div>
  );
}
