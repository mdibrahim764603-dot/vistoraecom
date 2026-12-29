export interface UploadResult {
  url: string;
  publicId?: string;
  width?: number;
  height?: number;
  bytes?: number;
  format?: string;
}

export function formatBytes(bytes?: number): string {
  if (!bytes || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function uploadImageWithProgress(
  file: File,
  onProgress?: (percent: number) => void
): Promise<UploadResult> {
  return new Promise((resolve, reject) => {
    const allowed = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/avif'];
    if (file.type && !allowed.includes(file.type.toLowerCase())) {
      reject(new Error('Only JPG, JPEG, PNG, WebP, or AVIF images are supported.'));
      return;
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', '/api/admin/upload', true);

    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) {
        onProgress(Math.min(95, Math.round((e.loaded / e.total) * 100)));
      }
    };

    xhr.onload = () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.success) {
          onProgress?.(100);
          resolve({
            url: res.url,
            publicId: res.publicId,
            width: res.width,
            height: res.height,
            bytes: res.bytes ?? file.size,
            format: res.format,
          });
        } else {
          reject(new Error(res.message || 'Upload failed'));
        }
      } catch {
        reject(new Error('Unexpected response from upload server'));
      }
    };

    xhr.onerror = () => reject(new Error('Network error during upload'));

    const fd = new FormData();
    fd.append('file', file);
    xhr.send(fd);
  });
}
