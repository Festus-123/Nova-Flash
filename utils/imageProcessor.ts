import { ImageAttachment, ImageProcessingOptions } from "@/types/chat";

export const defaultProcessingOptions: ImageProcessingOptions = {
  brightness: 0,
  contrast: 0,
  grayscale: false,
  sepia: false,
  invert: false,
  rotation: 0,
  flipH: false,
  flipV: false,
  quality: 0.92,
  maxWidth: 1920,
  maxHeight: 1920,
};

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

export function readFileAsDataUrl(file: File): Promise<ImageAttachment> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      const img = new Image();
      img.onload = () => {
        resolve({
          id: `img_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          name: file.name,
          type: file.type,
          size: file.size,
          dataUrl,
          originalDataUrl: dataUrl,
          width: img.naturalWidth,
          height: img.naturalHeight,
          filters: {
            brightness: 0,
            contrast: 0,
            grayscale: false,
            sepia: false,
            invert: false,
            rotation: 0,
            flipH: false,
            flipV: false,
          },
        });
      };
      img.onerror = () => {
        reject(new Error("Failed to load image metadata"));
      };
      img.src = dataUrl;
    };
    reader.onerror = () => reject(new Error("Failed to read file"));
    reader.readAsDataURL(file);
  });
}

export function processImage(
  dataUrl: string,
  options: ImageProcessingOptions
): Promise<{ dataUrl: string; width: number; height: number; size: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");

        if (!ctx) {
          reject(new Error("Could not get 2D context"));
          return;
        }

        let origWidth = img.naturalWidth;
        let origHeight = img.naturalHeight;

        // Max dimension constraints
        if (options.maxWidth && origWidth > options.maxWidth) {
          const ratio = options.maxWidth / origWidth;
          origWidth = options.maxWidth;
          origHeight = Math.round(origHeight * ratio);
        }
        if (options.maxHeight && origHeight > options.maxHeight) {
          const ratio = options.maxHeight / origHeight;
          origHeight = options.maxHeight;
          origWidth = Math.round(origWidth * ratio);
        }

        const isRotated90or270 = options.rotation === 90 || options.rotation === 270;
        const targetWidth = isRotated90or270 ? origHeight : origWidth;
        const targetHeight = isRotated90or270 ? origWidth : origHeight;

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        ctx.save();

        // Handle rotation & flipping around the center
        ctx.translate(targetWidth / 2, targetHeight / 2);

        if (options.rotation) {
          ctx.rotate((options.rotation * Math.PI) / 180);
        }

        const scaleX = options.flipH ? -1 : 1;
        const scaleY = options.flipV ? -1 : 1;
        ctx.scale(scaleX, scaleY);

        // Draw image centered
        ctx.drawImage(
          img,
          -origWidth / 2,
          -origHeight / 2,
          origWidth,
          origHeight
        );

        ctx.restore();

        // Apply pixel-level filters if needed
        if (
          options.brightness !== 0 ||
          options.contrast !== 0 ||
          options.grayscale ||
          options.sepia ||
          options.invert
        ) {
          const imgData = ctx.getImageData(0, 0, targetWidth, targetHeight);
          const data = imgData.data;

          const brightnessFactor = (options.brightness / 100) * 255;
          const contrastFactor =
            options.contrast !== 0
              ? (259 * (options.contrast + 255)) / (255 * (259 - options.contrast))
              : 1;

          for (let i = 0; i < data.length; i += 4) {
            let r = data[i];
            let g = data[i + 1];
            let b = data[i + 2];

            // Brightness
            if (options.brightness !== 0) {
              r += brightnessFactor;
              g += brightnessFactor;
              b += brightnessFactor;
            }

            // Contrast
            if (options.contrast !== 0) {
              r = contrastFactor * (r - 128) + 128;
              g = contrastFactor * (g - 128) + 128;
              b = contrastFactor * (b - 128) + 128;
            }

            // Invert
            if (options.invert) {
              r = 255 - r;
              g = 255 - g;
              b = 255 - b;
            }

            // Grayscale
            if (options.grayscale) {
              const gray = 0.299 * r + 0.587 * g + 0.114 * b;
              r = gray;
              g = gray;
              b = gray;
            }

            // Sepia
            if (options.sepia) {
              const tr = 0.393 * r + 0.769 * g + 0.189 * b;
              const tg = 0.349 * r + 0.686 * g + 0.168 * b;
              const tb = 0.272 * r + 0.534 * g + 0.131 * b;
              r = tr;
              g = tg;
              b = tb;
            }

            data[i] = Math.min(255, Math.max(0, r));
            data[i + 1] = Math.min(255, Math.max(0, g));
            data[i + 2] = Math.min(255, Math.max(0, b));
          }

          ctx.putImageData(imgData, 0, 0);
        }

        const mimeType = "image/jpeg";
        const processedDataUrl = canvas.toDataURL(mimeType, options.quality ?? 0.92);
        const approxSize = Math.round((processedDataUrl.length * 3) / 4);

        resolve({
          dataUrl: processedDataUrl,
          width: targetWidth,
          height: targetHeight,
          size: approxSize,
        });
      } catch (err) {
        reject(err);
      }
    };
    img.onerror = () => reject(new Error("Failed to render image onto canvas"));
    img.src = dataUrl;
  });
}

export function downloadImage(dataUrl: string, filename = "processed-image.jpg"): void {
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
