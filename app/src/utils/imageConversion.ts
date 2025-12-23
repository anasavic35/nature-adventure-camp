/**
 * Utility functions for image conversion to WebP format
 * Provides frontend conversion before upload to reduce file sizes by up to 80%
 */

/**
 * Converts an image file to WebP format with specified quality
 * @param file - The original image file (JPG, PNG, etc.)
 * @param quality - WebP quality (0-1, default: 0.8)
 * @returns Promise<File> - Converted WebP file
 */
export async function convertToWebP(
  file: File,
  quality: number = 0.8
): Promise<File> {
  try {
    // Create image bitmap from file
    const imageBitmap = await createImageBitmap(file);

    // Create canvas for conversion
    const canvas = document.createElement("canvas");
    canvas.width = imageBitmap.width;
    canvas.height = imageBitmap.height;

    // Get canvas context and draw image
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not get canvas context");
    }

    ctx.drawImage(imageBitmap, 0, 0);

    // Convert to WebP blob
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(blob);
          } else {
            reject(new Error("Failed to convert to WebP"));
          }
        },
        "image/webp",
        quality
      );
    });

    // Create new File with WebP extension
    const webpFileName = file.name.replace(/\.[^.]+$/, ".webp");
    const webpFile = new File([blob], webpFileName, {
      type: "image/webp",
      lastModified: file.lastModified,
    });

    return webpFile;
  } catch (error) {
    console.error("Error converting to WebP:", error);
    throw new Error(
      `Failed to convert image to WebP: ${
        error instanceof Error ? error.message : "Unknown error"
      }`
    );
  }
}

/**
 * Converts multiple image files to WebP format
 * @param files - Array of image files
 * @param quality - WebP quality (0-1, default: 0.8)
 * @returns Promise<File[]> - Array of converted WebP files
 */
export async function convertMultipleToWebP(
  files: File[],
  quality: number = 0.8
): Promise<File[]> {
  const conversionPromises = files.map((file) => convertToWebP(file, quality));
  return Promise.all(conversionPromises);
}

/**
 * Checks if browser supports WebP format
 * @returns boolean - True if WebP is supported
 */
export function isWebPSupported(): boolean {
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;

  const ctx = canvas.getContext("2d");
  if (!ctx) return false;

  try {
    return canvas.toDataURL("image/webp").indexOf("data:image/webp") === 0;
  } catch {
    return false;
  }
}

/**
 * Gets file size in a human-readable format
 * @param bytes - File size in bytes
 * @returns string - Formatted file size (e.g., "1.2 MB")
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return "0 Bytes";

  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

/**
 * Calculates compression ratio between original and converted file
 * @param originalSize - Original file size in bytes
 * @param convertedSize - Converted file size in bytes
 * @returns number - Compression ratio (0-1, where 0.5 means 50% reduction)
 */
export function calculateCompressionRatio(
  originalSize: number,
  convertedSize: number
): number {
  return (originalSize - convertedSize) / originalSize;
}

/**
 * Converts an image file to WebP format with size optimization to target size
 * @param file - The original image file (JPG, PNG, etc.)
 * @param targetSizeKB - Target size in KB (default: 500)
 * @returns Promise<File> - Converted WebP file optimized for size
 */
export async function convertToWebPOptimized(
  file: File,
  targetSizeKB: number = 500
): Promise<File> {
  const targetSizeBytes = targetSizeKB * 1024;

  // If the original file already meets the size requirement, keep it as-is
  if (file.size <= targetSizeBytes) {
    return file;
  }

  try {
    const imageBitmap = await createImageBitmap(file);

    // Allow larger max dimensions to preserve details
    const maxWidth = 1600;
    const maxHeight = 1200;

    let currentWidth = imageBitmap.width;
    let currentHeight = imageBitmap.height;

    // Resize if too large while maintaining aspect ratio
    if (currentWidth > maxWidth || currentHeight > maxHeight) {
      const aspectRatio = currentWidth / currentHeight;
      if (currentWidth > currentHeight) {
        currentWidth = maxWidth;
        currentHeight = Math.round(maxWidth / aspectRatio);
      } else {
        currentHeight = maxHeight;
        currentWidth = Math.round(maxHeight * aspectRatio);
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = currentWidth;
    canvas.height = currentHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not get canvas context");
    }

    ctx.drawImage(imageBitmap, 0, 0, currentWidth, currentHeight);

    let quality = 0.85;
    const minQuality = 0.5;
    const qualityStep = 0.05;
    const resizeFactor = 0.9;
    const maxAttempts = 15;

    let webpFile: File | null = null;

    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const currentQuality = quality;
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Failed to convert to WebP"));
            }
          },
          "image/webp",
          currentQuality
        );
      });

      const webpFileName = file.name.replace(/\.[^.]+$/, ".webp");
      webpFile = new File([blob], webpFileName, {
        type: "image/webp",
        lastModified: file.lastModified,
      });

      console.debug(
        `Attempt ${attempt + 1}: quality=${quality.toFixed(
          2
        )}, dimensions=${currentWidth}x${currentHeight}, size=${formatFileSize(
          webpFile.size
        )}`
      );

      if (webpFile.size <= targetSizeBytes) {
        break;
      }

      if (quality > minQuality + 0.01) {
        quality = Math.max(minQuality, quality - qualityStep);
        continue;
      }

      const nextWidth = Math.round(currentWidth * resizeFactor);
      const nextHeight = Math.round(currentHeight * resizeFactor);

      // Stop if further resizing would produce overly small images
      if (nextWidth < 600 || nextHeight < 450) {
        break;
      }

      currentWidth = nextWidth;
      currentHeight = nextHeight;
      canvas.width = currentWidth;
      canvas.height = currentHeight;
      ctx.drawImage(imageBitmap, 0, 0, currentWidth, currentHeight);
    }

    if (!webpFile) {
      // Fallback to a standard conversion with decent quality
      return convertToWebP(file, 0.85);
    }

    return webpFile.size <= targetSizeBytes
      ? webpFile
      : convertToWebP(file, 0.85);
  } catch (error) {
    console.error("Error in convertToWebPOptimized:", error);
    return convertToWebP(file, 0.85);
  }
}
