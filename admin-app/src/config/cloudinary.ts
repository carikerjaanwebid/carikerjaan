export const CLOUDINARY_CONFIG = {
  cloudName: 'gxpm0ac4',
  uploadPreset: 'carikerjaan',
  assetFolder: 'cari/kerjaan',
  maxImageSizeBytes: 5 * 1024 * 1024,
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
};

export function validatePublicImageFile(file: File): string | null {
  if (!CLOUDINARY_CONFIG.allowedImageTypes.includes(file.type)) {
    return 'Format gambar harus JPG, PNG, atau WebP.';
  }
  if (file.size > CLOUDINARY_CONFIG.maxImageSizeBytes) {
    return 'Ukuran gambar maksimal 5 MB.';
  }
  return null;
}
