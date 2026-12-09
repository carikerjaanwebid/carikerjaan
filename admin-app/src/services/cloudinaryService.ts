import { CLOUDINARY_CONFIG, validatePublicImageFile } from '../config/cloudinary';

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  resourceType: string;
  format: string;
}

export type CloudinaryImageFolder =
  | 'profiles'
  | 'logos'
  | 'articles'
  | 'announcements'
  | 'reports'
  | 'news'
  | 'ads';

export async function uploadPublicImageToCloudinary(
  fileOrBlob: File | Blob,
  subFolder: CloudinaryImageFolder,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  if (fileOrBlob instanceof File) {
    const validationError = validatePublicImageFile(fileOrBlob);
    if (validationError) throw new Error(validationError);
  } else if (fileOrBlob.size > CLOUDINARY_CONFIG.maxImageSizeBytes) {
    throw new Error('Ukuran gambar maksimal 5 MB.');
  }

  const formData = new FormData();
  formData.append('file', fileOrBlob);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
  formData.append('tags', subFolder);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`;

  const data = await new Promise<Record<string, unknown>>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.max(1, Math.round((event.loaded / event.total) * 100))));
      }
    };
    xhr.onload = () => {
      let parsed: Record<string, unknown> = {};
      try {
        parsed = JSON.parse(xhr.responseText || '{}') as Record<string, unknown>;
      } catch {
        parsed = {};
      }
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve(parsed);
      } else {
        const errObj = parsed.error as { message?: string } | undefined;
        reject(new Error(errObj?.message || 'Gagal mengunggah gambar ke Cloudinary.'));
      }
    };
    xhr.onerror = () => reject(new Error('Gagal terhubung ke server Cloudinary.'));
    xhr.send(formData);
  });

  return {
    secureUrl: String(data.secure_url || ''),
    publicId: String(data.public_id || ''),
    resourceType: String(data.resource_type || 'image'),
    format: String(data.format || 'jpg'),
  };
}
