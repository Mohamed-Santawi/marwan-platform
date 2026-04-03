export const deriveThumbnail = (publicId: string): string => {
  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
  if (!cloudName) {
    console.error("VITE_CLOUDINARY_CLOUD_NAME is explicitly missing from environment variables.");
    return "";
  }
  return `https://res.cloudinary.com/${cloudName}/video/upload/so_5/${publicId}.jpg`;
};

export const uploadVideo = (
  file: File,
  onProgress: (percent: number) => void
): { promise: Promise<{ url: string; publicId: string }>; abort: () => void } => {
  const xhr = new XMLHttpRequest();

  const promise = new Promise<{ url: string; publicId: string }>((resolve, reject) => {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

    if (!cloudName || !uploadPreset) {
      reject(new Error("Missing Cloudinary configuration in .env"));
      return;
    }

    const url = `https://api.cloudinary.com/v1_1/${cloudName}/video/upload`;
    
    xhr.open("POST", url, true);

    xhr.upload.addEventListener("progress", (event) => {
      if (event.lengthComputable) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    });

    xhr.addEventListener("load", () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const response = JSON.parse(xhr.responseText);
          resolve({
            url: response.secure_url,
            publicId: response.public_id,
          });
        } catch (error) {
          reject(new Error("Failed to parse Cloudinary response"));
        }
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}: ${xhr.responseText}`));
      }
    });

    xhr.addEventListener("error", () => {
      reject(new Error("Network error occurred during upload"));
    });

    xhr.addEventListener("abort", () => {
      reject(new Error("Upload aborted by user"));
    });

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    formData.append("resource_type", "video");

    xhr.send(formData);
  });

  return { promise, abort: () => xhr.abort() };
};
