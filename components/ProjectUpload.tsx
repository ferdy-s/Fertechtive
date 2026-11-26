
"use client";

import { useCallback, useEffect, useState } from "react";
import { supabaseClient } from "@/lib/supabase-client";
import {
  ImagePlus,
  Star,
  Trash2,
  Loader2,
} from "lucide-react";

/* =======================================================
   Types
   ======================================================= */

type ProjectUploadProps = {
  initialImages?: string[];
  initialThumbnail?: string | null;
  inputId?: string;
};

/* =======================================================
   Constants
   ======================================================= */

const MAX_FILES = 10;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

const ALLOWED_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
];

const EMPTY_IMAGES: string[] = [];

/* =======================================================
   Component
   ======================================================= */

export default function ProjectUpload({
  initialImages = EMPTY_IMAGES,
  initialThumbnail = null,
  inputId = "images-input",
}: ProjectUploadProps) {
  const [images, setImages] = useState<string[]>(initialImages);

  const [thumbnail, setThumbnail] = useState<string | null>(
    initialThumbnail ?? initialImages[0] ?? null,
  );

  const [uploading, setUploading] = useState(false);

  /* =====================================================
     Sync hidden input
     ===================================================== */

  const syncToInput = useCallback(
    (
      nextImages: string[],
      nextThumbnail: string | null,
    ) => {
      const input = document.getElementById(
        inputId,
      ) as HTMLInputElement | null;

      if (!input) {
        console.warn(
          `[ProjectUpload] Hidden input #${inputId} tidak ditemukan.`,
        );
        return;
      }

      input.value = JSON.stringify({
        images: nextImages,
        thumbnail: nextThumbnail,
      });
    },
    [inputId],
  );

  /* =====================================================
     Initialize existing images
     ===================================================== */

  useEffect(() => {
    const validImages = [...new Set(initialImages)];

    const validThumbnail =
      initialThumbnail && validImages.includes(initialThumbnail)
        ? initialThumbnail
        : validImages[0] ?? null;

    setImages(validImages);
    setThumbnail(validThumbnail);

    syncToInput(validImages, validThumbnail);
  }, [initialImages, initialThumbnail, syncToInput]);

  /* =====================================================
     File validation
     ===================================================== */

  function validateFiles(
    files: File[],
    currentCount: number,
  ): string | null {
    if (currentCount + files.length > MAX_FILES) {
      return `Maksimal ${MAX_FILES} gambar dalam satu project.`;
    }

    for (const file of files) {
      const extension = file.name
        .slice(file.name.lastIndexOf("."))
        .toLowerCase();

      if (
        !ALLOWED_TYPES.includes(file.type) ||
        !ALLOWED_EXTENSIONS.includes(extension)
      ) {
        return `Format file "${file.name}" tidak didukung. Gunakan JPG, PNG, atau WebP.`;
      }

      if (file.size <= 0) {
        return `File "${file.name}" kosong atau tidak valid.`;
      }

      if (file.size > MAX_FILE_SIZE) {
        return `Ukuran "${file.name}" melebihi batas 5 MB.`;
      }
    }

    return null;
  }

  /* =====================================================
     Upload images
     ===================================================== */

  async function handleUpload(files: FileList | null) {
    if (!files?.length || uploading) return;

    const selected = Array.from(files);

    const validationError = validateFiles(
      selected,
      images.length,
    );

    if (validationError) {
      alert(validationError);
      return;
    }

    setUploading(true);

    const uploaded: string[] = [];
    const failed: string[] = [];

    try {
      for (const file of selected) {
        try {
          const safeName = file.name.replace(
            /[^a-zA-Z0-9._-]/g,
            "-",
          );

          const filePath = `projects/${crypto.randomUUID()}-${safeName}`;

          const { error } = await supabaseClient.storage
            .from("projects")
            .upload(filePath, file, {
              contentType: file.type,
              upsert: false,
            });

          if (error) {
            throw error;
          }

          const { data } = supabaseClient.storage
            .from("projects")
            .getPublicUrl(filePath);

          if (!data?.publicUrl) {
            throw new Error("Public URL tidak tersedia.");
          }

          uploaded.push(data.publicUrl);
        } catch (error) {
          console.error(
            `[ProjectUpload] Gagal mengunggah ${file.name}:`,
            error,
          );

          failed.push(file.name);
        }
      }

      if (uploaded.length > 0) {
        const nextImages = [...images, ...uploaded];

        const nextThumbnail =
          thumbnail ?? nextImages[0] ?? null;

        setImages(nextImages);
        setThumbnail(nextThumbnail);

        syncToInput(nextImages, nextThumbnail);
      }

      if (failed.length > 0) {
        alert(
          `${uploaded.length} gambar berhasil diunggah.\n` +
            `${failed.length} gambar gagal diunggah:\n` +
            failed.join("\n"),
        );
      }
    } catch (error) {
      console.error("[ProjectUpload]", error);
      alert("Terjadi kesalahan saat mengunggah gambar.");
    } finally {
      setUploading(false);
    }
  }

  /* =====================================================
     Remove image
     ===================================================== */

  function removeImage(url: string) {
    if (uploading) return;

    const nextImages = images.filter(
      (image) => image !== url,
    );

    const nextThumbnail =
      thumbnail === url
        ? nextImages[0] ?? null
        : thumbnail;

    setImages(nextImages);
    setThumbnail(nextThumbnail);

    syncToInput(nextImages, nextThumbnail);
  }

  /* =====================================================
     Set thumbnail
     ===================================================== */

  function setAsThumbnail(url: string) {
    if (uploading || !images.includes(url)) return;

    setThumbnail(url);

    syncToInput(images, url);
  }

  /* =====================================================
     Render
     ===================================================== */

  return (
    <div className="space-y-4">
      {/* Upload input */}

      <div className="space-y-2">
        <label
          htmlFor={`${inputId}-file`}
          className="block text-sm font-medium text-foreground"
        >
          Project Images
        </label>

        <input
          id={`${inputId}-file`}
          type="file"
          multiple
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading || images.length >= MAX_FILES}
          onChange={(event) => {
            const files = event.currentTarget.files;

            void handleUpload(files);

            event.currentTarget.value = "";
          }}
          className="block w-full rounded-lg border border-input bg-background p-3 text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-primary-foreground disabled:cursor-not-allowed disabled:opacity-50"
        />

        <p className="text-xs text-muted-foreground">
          JPG, PNG, WebP. Maksimal 10 gambar dan 5 MB per gambar.
        </p>
      </div>

      {/* Upload progress */}

      {uploading && (
        <div
          className="flex items-center gap-2 rounded-md border bg-muted/30 p-3 text-sm text-muted-foreground"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="h-4 w-4 animate-spin" />
          Uploading images...
        </div>
      )}

      {/* Image gallery */}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {images.map((url, index) => (
          <div
            key={url}
            className={`group relative overflow-hidden rounded-lg border bg-muted ${
              thumbnail === url
                ? "border-primary ring-2 ring-primary"
                : "border-border"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={url}
              alt={`Project image ${index + 1}`}
              loading="lazy"
              className="aspect-square w-full object-cover"
            />

            {/* Image actions */}

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-black/75 p-2">
              <button
                type="button"
                onClick={() => setAsThumbnail(url)}
                disabled={uploading}
                aria-label={
                  thumbnail === url
                    ? "Current thumbnail"
                    : "Set as thumbnail"
                }
                className="flex min-w-0 items-center gap-1 rounded px-1 py-1 text-xs text-white transition-colors hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Star
                  className={`h-3.5 w-3.5 shrink-0 ${
                    thumbnail === url
                      ? "fill-yellow-400 text-yellow-400"
                      : ""
                  }`}
                />

                <span className="truncate">
                  {thumbnail === url
                    ? "Thumbnail"
                    : "Set thumbnail"}
                </span>
              </button>

              <button
                type="button"
                onClick={() => removeImage(url)}
                disabled={uploading}
                aria-label={`Remove image ${index + 1}`}
                className="rounded p-1 text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Thumbnail indicator */}

            {thumbnail === url && (
              <div className="absolute left-2 top-2 rounded bg-primary px-2 py-1 text-[10px] font-semibold text-primary-foreground">
                MAIN IMAGE
              </div>
            )}
          </div>
        ))}

        {/* Empty state */}

        {images.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-muted/20 p-8 text-center">
            <ImagePlus className="mb-2 h-8 w-8 text-muted-foreground" />

            <p className="text-sm font-medium text-foreground">
              No images selected
            </p>

            <p className="mt-1 text-xs text-muted-foreground">
              Upload images for your project gallery.
            </p>
          </div>
        )}
      </div>

      {/* Gallery information */}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
        <span>
          {images.length} / {MAX_FILES} images
        </span>

        <span>
          {thumbnail ? "Thumbnail selected" : "No thumbnail selected"}
        </span>
      </div>
    </div>
  );
}
