export const CLOUDINARY_CONFIG = {
  cloudName: 'gxpm0ac4',
  uploadPreset: 'carikerjaan',
  assetFolder: 'cari/kerjaan',
  maxImageSizeBytes: 5 * 1024 * 1024,
  maxCvSizeBytes: 10 * 1024 * 1024,
  allowedImageTypes: ['image/jpeg', 'image/png', 'image/webp'],
  allowedCvTypes: ['application/pdf', 'image/jpeg', 'image/png'],
};

export function optimizeCloudinaryUrl(
  url: string | undefined,
  options?: { width?: number; height?: number; crop?: 'fill' | 'fit' | 'thumb' }
): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/upload/')) {
    return url;
  }
  const transforms = ['f_auto', 'q_auto'];
  if (options?.width) transforms.push(`w_${options.width}`);
  if (options?.height) transforms.push(`h_${options.height}`);
  if (options?.crop) transforms.push(`c_${options.crop}`);
  const transformSegment = transforms.join(',');
  return url.replace('/upload/', `/upload/${transformSegment}/`);
}

export function validatePublicImageFile(file: File): string | null {
  if (!CLOUDINARY_CONFIG.allowedImageTypes.includes(file.type)) {
    return 'Format gambar harus JPG, PNG, atau WebP.';
  }
  if (file.size > CLOUDINARY_CONFIG.maxImageSizeBytes) {
    return 'Ukuran gambar maksimal 5 MB.';
  }
  return null;
}

export function validateCvFile(file: File): string | null {
  if (!CLOUDINARY_CONFIG.allowedCvTypes.includes(file.type)) {
    return 'Format CV harus PDF, JPG, atau PNG.';
  }
  if (file.size > CLOUDINARY_CONFIG.maxCvSizeBytes) {
    return 'Ukuran file CV maksimal 10 MB.';
  }
  return null;
}
