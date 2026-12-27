import Image from "next/image";
import { getCloudinaryUrl } from "@/lib/cloudinary";
import { cn } from "@/lib/cn";

interface SmartImageProps {
  publicId: string | null;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  className?: string;
  priority?: boolean;
  fallback?: React.ReactNode;
}

/**
 * Reusable responsive image component backed by Cloudinary via next/image.
 * Falls back cleanly to a local placeholder slot when Cloudinary or the asset is not configured.
 */
export function SmartImage({
  publicId,
  alt,
  width,
  height,
  sizes = "(max-width: 768px) 100vw, 50vw",
  className,
  priority = false,
  fallback,
}: SmartImageProps) {
  const url = getCloudinaryUrl(publicId, { width: width * 2, height: height * 2, crop: "fill" });

  if (!url) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "relative flex items-center justify-center overflow-hidden bg-slate-900/70",
          className,
        )}
        style={{ aspectRatio: `${width} / ${height}` }}
      >
        {fallback ?? (
          <span className="font-mono text-xs uppercase tracking-widest text-slate-400">
            Visual Placeholder
          </span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={url}
      alt={alt}
      width={width}
      height={height}
      sizes={sizes}
      priority={priority}
      className={cn("object-cover", className)}
    />
  );
}
