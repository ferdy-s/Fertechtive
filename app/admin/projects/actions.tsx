
"use server";

import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import {
  deriveCategory,
  normalizeTags,
  type CategoryValue,
} from "@/lib/categories";

/* =======================================================
   Constants
   ======================================================= */

const MAX_FILES = 10;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const ALLOWED_EXT = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
]);

/* =======================================================
   Helpers
   ======================================================= */

const slugify = (input?: string) =>
  (input ?? "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const toNull = (value?: string | null) => {
  const result = (value ?? "").trim();
  return result.length ? result : null;
};

const fixUrl = (url?: string) => {
  const value = (url ?? "").trim();

  if (!value) return "";

  if (/^https?:\/\//i.test(value)) {
    return value;
  }

  return `https://${value}`;
};

const csvToArray = (value?: string | null) =>
  (value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const clampLen = (value: string, max: number) =>
  value.length > max ? value.slice(0, max) : value;

function isValidImageUrl(value: string) {
  try {
    const url = new URL(value);

    return (
      ["https:", "http:"].includes(url.protocol) &&
      Boolean(url.hostname)
    );
  } catch {
    return false;
  }
}

/* =======================================================
   Image payload validation
   ======================================================= */

const ImagePayloadSchema = z
  .object({
    images: z
      .array(
        z
          .string()
          .url("URL gambar tidak valid.")
          .refine(isValidImageUrl, "URL gambar harus HTTP/HTTPS."),
      )
      .max(MAX_FILES, `Maksimal ${MAX_FILES} gambar.`),

    thumbnail: z
      .string()
      .url("URL thumbnail tidak valid.")
      .refine(isValidImageUrl, "URL thumbnail harus HTTP/HTTPS.")
      .nullable(),
  })
  .refine(
    (data) =>
      data.thumbnail === null ||
      data.images.includes(data.thumbnail),
    {
      message: "Thumbnail harus berasal dari daftar gambar project.",
    },
  )
  .refine(
    (data) => new Set(data.images).size === data.images.length,
    {
      message: "Terdapat gambar duplikat.",
    },
  );

function parseImagePayload(raw: FormDataEntryValue | null) {
  if (raw === null) {
    return null;
  }

  if (typeof raw !== "string" || !raw.trim()) {
    throw new Error("Data gambar tidak valid.");
  }

  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("Format data gambar tidak valid.");
  }

  const result = ImagePayloadSchema.safeParse(parsed);

  if (!result.success) {
    throw new Error(
      result.error.issues[0]?.message ?? "Validasi gambar gagal.",
    );
  }

  return result.data;
}

/* =======================================================
   Project validation schema
   ======================================================= */

const BaseSchema = z.object({
  title: z.string().min(2, "Title minimal 2 karakter"),

  slug: z
    .string()
    .min(2, "Slug minimal 2 karakter")
    .regex(/^[a-z0-9-]+$/, "Gunakan lowercase-angka-minus"),

  description: z.string().min(2, "Description minimal 2 karakter"),

  content: z.string().optional(),

  tags: z.string().optional(),

  published: z.string().optional(),

  category: z
    .enum(["programming", "uiux", "graphic", "marketing"])
    .optional()
    .or(z.literal("")),

  metaTitle: z
    .string()
    .max(70, "Meta title maksimal 70 karakter")
    .optional()
    .or(z.literal("")),

  metaDescription: z
    .string()
    .max(160, "Meta description maksimal 160 karakter")
    .optional()
    .or(z.literal("")),

  metaKeywords: z.string().optional().or(z.literal("")),

  canonicalUrl: z
    .string()
    .optional()
    .refine(
      (value) =>
        !value ||
        value === "" ||
        /^https?:\/\/.+/i.test(value),
      {
        message: "Canonical harus URL valid.",
      },
    ),

  ogImage: z
    .string()
    .optional()
    .refine(
      (value) =>
        !value ||
        value === "" ||
        /^https?:\/\/.+/i.test(value),
      {
        message: "OG Image harus URL valid.",
      },
    ),
});

/* =======================================================
   Toggle publish
   ======================================================= */

export async function togglePublish(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  const published = formData.get("published") === "true";

  if (!id) {
    throw new Error("ID project tidak ditemukan.");
  }

  const project = await prisma.project.findUnique({
    where: { id },
  });

  if (!project) {
    throw new Error("Project tidak ditemukan.");
  }

  await prisma.project.update({
    where: { id },
    data: {
      published,
      publishedAt:
        published && !project.publishedAt
          ? new Date()
          : project.publishedAt,
    },
  });

  revalidatePath("/admin/projects");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${project.slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
}

/* =======================================================
   Delete project
   ======================================================= */

export async function deleteProject(formData: FormData) {
  const id = String(formData.get("id") ?? "");

  if (!id) {
    throw new Error("ID project tidak ditemukan.");
  }

  const project = await prisma.project.findUnique({
    where: { id },
    select: {
      slug: true,
    },
  });

  if (!project) {
    throw new Error("Project tidak ditemukan.");
  }

  await prisma.project.delete({
    where: { id },
  });

  revalidatePath("/admin/projects");
  revalidatePath("/portfolio");

  if (project.slug) {
    revalidatePath(`/portfolio/${project.slug}`);
  }

  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");

  // File Supabase Storage tidak dihapus otomatis.
  // Pastikan file tidak digunakan project lain sebelum menghapusnya.
}

/* =======================================================
   Create / Update project
   ======================================================= */

export async function upsertProject(formData: FormData) {
  const id = String(formData.get("id") ?? "").trim();

  const titleRaw = String(formData.get("title") ?? "").trim();
  const slugInput = String(formData.get("slug") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const content = String(formData.get("content") ?? "");
  const tagsInput = String(formData.get("tags") ?? "");

  const publishedOn = String(formData.get("published") ?? "");

  const categoryRaw = String(
    formData.get("category") ?? "",
  ).toLowerCase();

  /* -----------------------------------------------
     Image payload
     ----------------------------------------------- */

  const imagePayload = parseImagePayload(
    formData.get("images"),
  );

  /* -----------------------------------------------
     SEO fields
     ----------------------------------------------- */

  const metaTitleRaw = String(
    formData.get("metaTitle") ?? "",
  );

  const metaDescriptionRaw = String(
    formData.get("metaDescription") ?? "",
  );

  const metaKeywordsCSV = String(
    formData.get("metaKeywords") ?? "",
  );

  const canonicalUrlRaw = String(
    formData.get("canonicalUrl") ?? "",
  );

  const ogImageRaw = String(
    formData.get("ogImage") ?? "",
  );

  /* -----------------------------------------------
     Slug
     ----------------------------------------------- */

  const slug = slugify(slugInput || titleRaw);

  if (!titleRaw || !slug) {
    throw new Error("Title dan slug wajib diisi.");
  }

  /* -----------------------------------------------
     Validate project data
     ----------------------------------------------- */

  const parsed = BaseSchema.safeParse({
    title: titleRaw,
    slug,
    description,
    content,
    tags: tagsInput,
    published: publishedOn ? "on" : undefined,
    category: categoryRaw,
    metaTitle: metaTitleRaw,
    metaDescription: metaDescriptionRaw,
    metaKeywords: metaKeywordsCSV,
    canonicalUrl: fixUrl(canonicalUrlRaw),
    ogImage: fixUrl(ogImageRaw),
  });

  if (!parsed.success) {
    throw new Error(
      parsed.error.issues[0]?.message ?? "Data project tidak valid.",
    );
  }

  /* -----------------------------------------------
     Normalize fields
     ----------------------------------------------- */

  const tags = normalizeTags(tagsInput);

  const allowedCategories = new Set<CategoryValue>([
    "programming",
    "uiux",
    "graphic",
    "marketing",
  ]);

  const pickedCategory =
    categoryRaw && allowedCategories.has(categoryRaw as CategoryValue)
      ? (categoryRaw as CategoryValue)
      : undefined;

  const category =
    pickedCategory ??
    (deriveCategory({
      tags,
      title: titleRaw,
      description,
    }) as CategoryValue | undefined);

  const metaTitle = toNull(clampLen(metaTitleRaw, 70));

  const metaDescription = toNull(
    clampLen(metaDescriptionRaw, 160),
  );

  const metaKeywords = csvToArray(metaKeywordsCSV);

  const canonicalUrl = toNull(fixUrl(canonicalUrlRaw));
  const ogImage = toNull(fixUrl(ogImageRaw));

  const nowPublish = Boolean(publishedOn);

  /* =====================================================
     UPDATE
     ===================================================== */

  if (id) {
    const existing = await prisma.project.findUnique({
      where: { id },
    });

    if (!existing) {
      throw new Error("Project tidak ditemukan.");
    }

    const previousImages = Array.isArray(existing.images)
      ? (existing.images as string[])
      : [];

    /*
     * ProjectUpload mengirim daftar gambar lengkap.
     * Jika field images tidak dikirim oleh form lama,
     * pertahankan gambar yang sudah tersimpan.
     *
     * Jika field dikirim sebagai array kosong,
     * berarti pengguna memang menghapus semua gambar.
     */

    const updatedImages =
      imagePayload?.images ?? previousImages;

    const requestedThumbnail =
      imagePayload?.thumbnail ?? null;

    const thumbnailUrl =
      requestedThumbnail &&
      updatedImages.includes(requestedThumbnail)
        ? requestedThumbnail
        : updatedImages[0] ?? null;

    const publishedAt =
      nowPublish && !existing.publishedAt
        ? new Date()
        : existing.publishedAt;

    const updated = await prisma.project.update({
      where: { id },

      data: {
        title: titleRaw,
        slug,
        description,
        content,
        tags,

        images: updatedImages,
        thumbnailUrl,

        category: category ?? null,

        published: nowPublish,
        publishedAt,

        metaTitle,
        metaDescription,
        metaKeywords,
        canonicalUrl,
        ogImage,
      },
    });

    revalidatePath("/admin/projects");
    revalidatePath("/portfolio");
    revalidatePath(`/portfolio/${updated.slug}`);

    if (existing.slug !== updated.slug) {
      revalidatePath(`/portfolio/${existing.slug}`);
    }

    revalidatePath("/sitemap.xml");
    revalidatePath("/robots.txt");

    return;
  }

  /* =====================================================
     CREATE
     ===================================================== */

  const images = imagePayload?.images ?? [];

  const thumbnailUrl =
    imagePayload?.thumbnail &&
    images.includes(imagePayload.thumbnail)
      ? imagePayload.thumbnail
      : images[0] ?? null;

  const created = await prisma.project.create({
    data: {
      title: titleRaw,
      slug,
      description,
      content,
      tags,

      images,
      thumbnailUrl,

      category: category ?? null,

      published: nowPublish,
      publishedAt: nowPublish ? new Date() : null,

      metaTitle,
      metaDescription,
      metaKeywords,
      canonicalUrl,
      ogImage,
    },
  });

  revalidatePath("/admin/projects");
  revalidatePath("/portfolio");
  revalidatePath(`/portfolio/${created.slug}`);
  revalidatePath("/sitemap.xml");
  revalidatePath("/robots.txt");
}
