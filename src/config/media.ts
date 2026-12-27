import type { MediaConfig } from "./schema";

export const mediaData: MediaConfig = {
  cloudinaryCloudName: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME?.trim() || null,
  ogImageAlt: "Build the Future with Agentic AI — GDG Community Workshop",
  gallery: [],
};
