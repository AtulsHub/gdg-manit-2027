/**
 * Builds a responsive Cloudinary delivery URL when a public cloud name is configured.
 * Returns null if Cloudinary is not configured so components fall back to local placeholders.
 */
export function getCloudinaryUrl(
  publicId: string | null,
  options?: { width?: number; height?: number; crop?: "fill" | "fit" | "limit" },
): string | null {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim();
  if (!cloudName || !publicId) return null;

  const transforms = ["f_auto", "q_auto"];
  if (options?.width) transforms.push(`w_${options.width}`);
  if (options?.height) transforms.push(`h_${options.height}`);
  if (options?.crop) transforms.push(`c_${options.crop}`);

  const cleanId = publicId.replace(/^\/+/, "");
  return `https://res.cloudinary.com/${encodeURIComponent(cloudName)}/image/upload/${transforms.join(",")}/${cleanId}`;
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim());
}
