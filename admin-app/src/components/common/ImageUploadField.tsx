import React, { useRef, useState } from 'react';
import { Image as ImageIcon, Upload, X } from 'lucide-react';
import { validatePublicImageFile } from '../../config/cloudinary';
import {
  uploadPublicImageToCloudinary,
  type CloudinaryImageFolder,
} from '../../services/cloudinaryService';

interface ImageUploadFieldProps {
  label: string;
  helperText?: string;
  valueUrl?: string;
  subFolder: CloudinaryImageFolder;
  onUploaded: (result: { secureUrl: string; publicId: string }) => void;
  onClear?: () => void;
}

export function ImageUploadField({
  label,
  helperText,
  valueUrl,
  subFolder,
  onUploaded,
  onClear,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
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

    setUploading(true);
    setProgress(8);
    try {
      const res = await uploadPublicImageToCloudinary(file, subFolder, (pct) => setProgress(pct));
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
      <label className="block text-xs font-semibold text-[#182338]">{label}</label>
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 p-3 rounded-lg border border-[#E5EAF1] bg-[#F8FAFC]">
        {valueUrl ? (
          <div className="relative inline-block shrink-0">
            <img
              src={valueUrl}
              alt={label}
              className="max-w-[160px] max-h-24 w-auto h-auto rounded-md border border-[#E5EAF1] bg-white object-contain"
              referrerPolicy="no-referrer"
            />
            {onClear && (
              <button
                type="button"
                onClick={onClear}
                aria-label="Hapus gambar"
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-white border border-[#E5EAF1] text-[#64748B] flex items-center justify-center shadow-xs"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        ) : (
          <div className="w-20 h-20 rounded-md border border-dashed border-[#CBD5E1] bg-white flex flex-col items-center justify-center text-[11px] text-[#64748B] shrink-0">
            <ImageIcon className="w-4 h-4 mb-1" />
            <span>Kosong</span>
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-2">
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
            className="min-h-11 inline-flex items-center gap-2 px-4 rounded-lg border border-[#E5EAF1] bg-white text-xs font-semibold text-[#082B65] hover:bg-[#EFF6FF] transition-colors disabled:opacity-60"
          >
            <Upload className="w-4 h-4" />
            <span>
              {uploading
                ? `Mengunggah ${progress}%`
                : valueUrl
                  ? 'Ganti Gambar'
                  : 'Unggah Gambar'}
            </span>
          </button>

          {uploading && (
            <div className="w-full max-w-xs h-1.5 rounded bg-[#E5EAF1] overflow-hidden">
              <div
                className="h-full bg-[#2563EB] transition-all duration-150"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}

          {helperText && <p className="text-[11px] text-[#64748B] leading-snug">{helperText}</p>}
        </div>
      </div>

      {error && <p className="text-xs font-medium text-[#B91C1C]">{error}</p>}
    </div>
  );
}
