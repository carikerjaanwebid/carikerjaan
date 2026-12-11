import {
  CLOUDINARY_CONFIG,
  validateCvFile,
  validatePublicImageFile,
} from '../config/cloudinary';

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
  | 'ads'
  | 'carishop';

function uploadFormDataWithProgress(
  endpoint: string,
  formData: FormData,
  fallbackError: string,
  onProgress?: (percent: number) => void
): Promise<Record<string, unknown>> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        const pct = Math.min(99, Math.max(1, Math.round((event.loaded / event.total) * 100)));
        onProgress(pct);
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
        reject(new Error(errObj?.message || fallbackError));
      }
    };

    xhr.onerror = () => {
      reject(new Error(fallbackError));
    };

    xhr.send(formData);
  });
}

export async function uploadPublicImageToCloudinary(
  fileOrBlob: File | Blob,
  subFolder: CloudinaryImageFolder,
  onProgress?: (percent: number) => void
): Promise<CloudinaryUploadResult> {
  if (fileOrBlob instanceof File) {
    const validationError = validatePublicImageFile(fileOrBlob);
    if (validationError) {
      throw new Error(validationError);
    }
  } else if (fileOrBlob.size > CLOUDINARY_CONFIG.maxImageSizeBytes) {
    throw new Error('Ukuran gambar maksimal 5 MB.');
  }

  const formData = new FormData();
  formData.append('file', fileOrBlob);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
  formData.append('tags', subFolder);

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/image/upload`;
  const data = await uploadFormDataWithProgress(
    endpoint,
    formData,
    'Gagal mengunggah gambar ke Cloudinary.',
    onProgress
  );

  return {
    secureUrl: String(data.secure_url || ''),
    publicId: String(data.public_id || ''),
    resourceType: String(data.resource_type || 'image'),
    format: String(data.format || 'jpg'),
  };
}

export async function uploadCvToCloudinary(
  file: File,
  onProgress?: (percent: number) => void
): Promise<{
  cvUrl: string;
  cvPublicId: string;
  cvFileName: string;
  cvResourceType: string;
  cvFormat: string;
}> {
  const validationError = validateCvFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const resourceType = file.type === 'application/pdf' ? 'raw' : 'image';
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
  formData.append('tags', 'cv');

  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/${resourceType}/upload`;
  const uploadData = await uploadFormDataWithProgress(
    endpoint,
    formData,
    'Gagal mengunggah dokumen CV ke Cloudinary.',
    onProgress
  );

  if (!uploadData.secure_url) {
    throw new Error('Gagal mengunggah dokumen CV ke Cloudinary.');
  }

  return {
    cvUrl: String(uploadData.secure_url),
    cvPublicId: String(uploadData.public_id || ''),
    cvFileName: file.name,
    cvResourceType: String(uploadData.resource_type || resourceType),
    cvFormat: String(
      uploadData.format || (file.type === 'application/pdf' ? 'pdf' : 'jpg')
    ),
  };
}
