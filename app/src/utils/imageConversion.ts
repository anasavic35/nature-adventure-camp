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

  try {
    // Create image bitmap from file
    const imageBitmap = await createImageBitmap(file);

    // Calculate optimal dimensions (max 800px width, maintain aspect ratio)
    const maxWidth = 800;
    const maxHeight = 600;

    let { width, height } = imageBitmap;

    // Resize if too large
    if (width > maxWidth || height > maxHeight) {
      const aspectRatio = width / height;
      if (width > height) {
        width = Math.min(width, maxWidth);
        height = width / aspectRatio;
      } else {
        height = Math.min(height, maxHeight);
        width = height * aspectRatio;
      }
    }

    // Create canvas with calculated dimensions
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not get canvas context");
    }

    // Draw resized image
    ctx.drawImage(imageBitmap, 0, 0, width, height);

    // Start with low quality and reduce aggressively
    let quality = 0.5;
    let webpFile: File;
    let attempts = 0;
    const maxAttempts = 20;

    do {
      // Convert to WebP blob with current quality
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

      // Create File from blob
      const webpFileName = file.name.replace(/\.[^.]+$/, ".webp");
      webpFile = new File([blob], webpFileName, {
        type: "image/webp",
        lastModified: file.lastModified,
      });

      console.log(
        `Attempt ${attempts + 1}: Quality ${quality.toFixed(
          2
        )}, Size: ${formatFileSize(webpFile.size)}`
      );

      // If file is small enough, we're done
      if (webpFile.size <= targetSizeBytes) {
        break;
      }

      // Reduce quality more aggressively
      quality -= 0.03;
      attempts++;

      // If still too large after many attempts, try even smaller dimensions
      if (attempts > 8 && webpFile.size > targetSizeBytes * 2) {
        console.log("File still too large, reducing dimensions further...");
        width = Math.floor(width * 0.8);
        height = Math.floor(height * 0.8);
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(imageBitmap, 0, 0, width, height);
        quality = 0.6; // Reset quality after resize
      }

      // Don't go below 0.1 quality
      if (quality < 0.1) {
        quality = 0.1;
        const finalBlob = await new Promise<Blob>((resolve, reject) => {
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

        webpFile = new File([finalBlob], webpFileName, {
          type: "image/webp",
          lastModified: file.lastModified,
        });
        break;
      }
    } while (
      webpFile.size > targetSizeBytes &&
      quality > 0.1 &&
      attempts < maxAttempts
    );

    // If still too large, try one more aggressive resize
    if (webpFile.size > targetSizeBytes) {
      console.log("Final attempt: aggressive resize to 600x400 max");
      width = Math.min(width, 600);
      height = Math.min(height, 400);
      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(imageBitmap, 0, 0, width, height);

      const finalBlob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error("Failed to convert to WebP"));
            }
          },
          "image/webp",
          0.2 // Very low quality for final attempt
        );
      });

      const webpFileName = file.name.replace(/\.[^.]+$/, ".webp");
      webpFile = new File([finalBlob], webpFileName, {
        type: "image/webp",
        lastModified: file.lastModified,
      });

      // If still too large, try extreme optimization
      if (webpFile.size > targetSizeBytes) {
        console.log("Extreme optimization: 400x300 max with quality 0.1");
        width = Math.min(width, 400);
        height = Math.min(height, 300);
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(imageBitmap, 0, 0, width, height);

        const extremeBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (blob) => {
              if (blob) {
                resolve(blob);
              } else {
                reject(new Error("Failed to convert to WebP"));
              }
            },
            "image/webp",
            0.1 // Extreme low quality
          );
        });

        webpFile = new File([extremeBlob], webpFileName, {
          type: "image/webp",
          lastModified: file.lastModified,
        });
      }
    }

    console.log(
      `Optimized to ${formatFileSize(
        webpFile.size
      )} (target: ${targetSizeKB}KB)`
    );
    console.log(
      `Original dimensions: ${imageBitmap.width}x${imageBitmap.height}`
    );
    console.log(`Optimized dimensions: ${width}x${height}`);
    console.log(
      `Target achieved: ${webpFile.size <= targetSizeBytes ? "YES" : "NO"}`
    );

    return webpFile;
  } catch (error) {
    console.error("Error in convertToWebPOptimized:", error);
    // Fallback to original convertToWebP if optimization fails
    return convertToWebP(file, 0.8);
  }
}
