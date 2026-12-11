
import "server-only";

import crypto from "node:crypto";
import { supabase } from "@/lib/supabase";
import { optimizeImage } from "@/lib/image-optimizer";

const BUCKET = "projects";

export type StoredImageVariant = {
  width: number;
  height: number;
  url: string;
};

export type StoredImageManifest = {
  version: 1;
  format: "webp";
  originalUrl: string;
  variants: StoredImageVariant[];
};

export async function uploadOptimizedImage(
  file: File,
  prefix: "uploads" | "posts" = "uploads",
) {
  const optimized = await optimizeImage(file);
  const folder = `${prefix}/${crypto.randomUUID()}`;
  const uploadedPaths: string[] = [];

  try {
    const variants: StoredImageVariant[] = [];

    for (const variant of optimized.variants) {
      const path = `${folder}/${variant.path}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, variant.buffer, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: false,
        });

      if (error) throw new Error(error.message);

      uploadedPaths.push(path);

      const { data } = supabase.storage
        .from(BUCKET)
        .getPublicUrl(path);

      variants.push({
        width: variant.width,
        height: variant.height,
        url: data.publicUrl,
      });
    }

    const primary = variants[variants.length - 1];

    if (!primary) {
      throw new Error("Optimizer tidak menghasilkan varian gambar.");
    }

    const manifest: StoredImageManifest = {
      version: 1,
      format: "webp",
      originalUrl: primary.url,
      variants,
    };

    const manifestPath = `${folder}/manifest.json`;

    const { error: manifestError } = await supabase.storage
      .from(BUCKET)
      .upload(
        manifestPath,
        new Blob([JSON.stringify(manifest)], {
          type: "application/json",
        }),
        {
          contentType: "application/json",
          cacheControl: "31536000",
          upsert: false,
        },
      );

    if (manifestError) {
      throw new Error(manifestError.message);
    }

    uploadedPaths.push(manifestPath);

    return {
      url: primary.url,
      variants,
      format: "webp" as const,
      manifestUrl: supabase.storage
        .from(BUCKET)
        .getPublicUrl(manifestPath).data.publicUrl,
    };
  } catch (error) {
    if (uploadedPaths.length) {
      await supabase.storage.from(BUCKET).remove(uploadedPaths);
    }

    throw error;
  }
}
