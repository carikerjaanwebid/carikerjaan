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

export async function uploadPublicImageToCloudinary(
  fileOrBlob: File | Blob,
  subFolder: 'profiles' | 'logos' | 'articles' | 'announcements' | 'reports'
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
  const response = await fetch(endpoint, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorPayload = await response.json().catch(() => ({}));
    throw new Error(
      errorPayload?.error?.message || 'Gagal mengunggah gambar ke Cloudinary.'
    );
  }

  const data = await response.json();
  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
    resourceType: data.resource_type || 'image',
    format: data.format || 'jpg',
  };
}

export async function uploadCvToCloudinary(
  file: File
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

  const uploadResponse = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/${resourceType}/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  const uploadData = await uploadResponse.json().catch(() => ({}));
  if (!uploadResponse.ok || !uploadData.secure_url) {
    throw new Error(
      uploadData?.error?.message || 'Gagal mengunggah dokumen CV ke Cloudinary.'
    );
  }

  return {
    cvUrl: uploadData.secure_url,
    cvPublicId: uploadData.public_id,
    cvFileName: file.name,
    cvResourceType: uploadData.resource_type || resourceType,
    cvFormat: uploadData.format || (file.type === 'application/pdf' ? 'pdf' : 'jpg'),
  };
}
