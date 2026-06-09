/** Loads an image from the public folder and returns a data URL with dimensions */
export async function loadImageAsset(
  path: string,
  mime: 'image/jpeg' | 'image/png' = 'image/jpeg',
): Promise<{ dataUrl: string; width: number; height: number }> {
  const url = `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not read image canvas.'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      resolve({
        dataUrl: canvas.toDataURL(mime),
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => reject(new Error(`Failed to load image: ${path}`));
    img.src = url;
  });
}

/** Applies opacity via canvas and returns a PNG data URL (reliable transparency in jsPDF) */
export async function loadImageWithOpacity(
  path: string,
  opacity: number,
): Promise<{ dataUrl: string; width: number; height: number }> {
  const url = `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.naturalWidth;
      canvas.height = img.naturalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not read image canvas.'));
        return;
      }
      ctx.globalAlpha = opacity;
      ctx.drawImage(img, 0, 0);
      resolve({
        dataUrl: canvas.toDataURL('image/png'),
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => reject(new Error(`Failed to load image: ${path}`));
    img.src = url;
  });
}

/** Scales image dimensions to a target width while preserving aspect ratio */
export function scaleToWidth(
  width: number,
  height: number,
  targetWidth: number,
): { width: number; height: number } {
  const ratio = targetWidth / width;
  return { width: targetWidth, height: height * ratio };
}
