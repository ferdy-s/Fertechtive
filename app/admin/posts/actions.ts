
"use server";

import { prisma } from "@/lib/prisma";
import { supabase } from "@/lib/supabase";
import { revalidatePath } from "next/cache";
import { randomUUID } from "crypto";
import path from "path";

// ========= Upload Image =========
export async function uploadImage(formData: FormData) {
  const file = formData.get("file");

  if (!(file instanceof File)) {
    throw new Error("File tidak ditemukan.");
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  const ext = path.extname(file.name) || ".jpg";
  const filename = `${Date.now()}-${randomUUID()}${ext}`;
  const filePath = `posts/${filename}`;

  const { error } = await supabase.storage
    .from("projects")
    .upload(filePath, buffer, {
      contentType: file.type,
      upsert: true,
    });

  if (error) {
    throw new Error("Upload gagal: " + error.message);
  }

  const { data } = supabase.storage
    .from("projects")
    .getPublicUrl(filePath);

  return { url: data.publicUrl };
}

// ========= Helpers =========
function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

function parseKeywords(
  input: string | null | undefined,
): string[] {
  if (!input) return [];

  return input
    .split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
}

/**
 * Memeriksa apakah error merupakan P2002
 * yang disebabkan oleh unique constraint pada slug.
 */
function isSlugUniqueConstraintError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }

  if (!("code" in error) || error.code !== "P2002") {
    return false;
  }

  if (!("meta" in error) || typeof error.meta !== "object" || error.meta === null) {
    return false;
  }

  if (!("target" in error.meta)) {
    return false;
  }

  const target = error.meta.target;

  if (Array.isArray(target)) {
    return target.some(
      (field) => typeof field === "string" && field.includes("slug"),
    );
  }

  return typeof target === "string" && target.includes("slug");
}

/**
 * Cari authorId cadangan bila tidak dikirim.
 */
async function resolveAuthorId(
  explicitAuthorId?: string,
): Promise<string> {
  if (explicitAuthorId) {
    return explicitAuthorId;
  }

  const anyUser = await prisma.user.findFirst({
    select: { id: true },
  });

  if (!anyUser) {
    throw new Error(
      "Author wajib diisi. Tidak ditemukan user mana pun di database. Buat minimal 1 user dulu atau kirimkan authorId saat upsertPost.",
    );
  }

  return anyUser.id;
}

/**
 * Pastikan slug unik.
 *
 * Jika slug sudah digunakan oleh post lain,
 * tambahkan suffix angka: -2, -3, dan seterusnya.
 */
async function ensureUniqueSlug(
  base: string,
  excludeId?: string,
): Promise<string> {
  const rawBase = slugify(base);

  const existing = await prisma.post.findMany({
    where: {
      slug: {
        startsWith: rawBase,
      },
      ...(excludeId
        ? {
            NOT: {
              id: excludeId,
            },
          }
        : {}),
    },
    select: {
      slug: true,
    },
  });

  if (existing.length === 0) {
    return rawBase;
  }

  let maxN = 1;

  for (const { slug } of existing) {
    if (slug === rawBase) {
      maxN = Math.max(maxN, 1);
    } else {
      const match = slug.match(
        new RegExp(`^${rawBase}-(\\d+)$`),
      );

      if (match) {
        const number = parseInt(match[1], 10);

        if (!Number.isNaN(number)) {
          maxN = Math.max(maxN, number);
        }
      }
    }
  }

  return `${rawBase}-${maxN + 1}`;
}

// ========= Category Actions =========
export async function createCategory(data: { name: string }) {
  const name = data.name?.trim();

  if (!name) {
    throw new Error("Nama kategori wajib diisi.");
  }

  const slug = await ensureUniqueSlug(name);

  const category = await prisma.category.create({
    data: {
      name,
      slug,
    },
  });

  revalidatePath("/admin/posts");

  return category;
}

export async function deleteCategory(id: string) {
  await prisma.category.delete({
    where: { id },
  });

  revalidatePath("/admin/posts");

  return { ok: true };
}

// ========= Post Actions =========
type UpsertPostInput = {
  id?: string;
  title: string;
  excerpt?: string;
  contentHtml: string;
  coverUrl?: string | null;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  categoryIds?: string[];
  published?: boolean;
  publishedAt?: Date | null;
  slug?: string;
  authorId?: string;
};

export async function upsertPost(input: UpsertPostInput) {
  const {
    id,
    title,
    excerpt,
    contentHtml,
    coverUrl,
    metaTitle,
    metaDescription,
    metaKeywords,
    categoryIds = [],
    published = false,
    publishedAt,
    slug,
    authorId,
  } = input;

  if (!title?.trim()) {
    throw new Error("Judul wajib diisi.");
  }

  // Hitung slug final yang unik.
  const requested = (
    slug?.trim() || slugify(title)
  ).toLowerCase();

  const finalSlug = await ensureUniqueSlug(requested, id);

  const baseData = {
    title: title.trim(),
    excerpt: excerpt?.trim() ?? "",
    content: contentHtml,
    coverUrl: coverUrl ?? null,
    slug: finalSlug,
    metaTitle: (metaTitle ?? "").trim() || title.trim(),
    metaDescription: (metaDescription ?? "").trim(),
    metaKeywords: parseKeywords(metaKeywords),
    publishedAt: published
      ? (publishedAt ?? new Date())
      : null,
  };

  let post;

  if (id) {
    // UPDATE
    post = await prisma.post.update({
      where: { id },
      data: {
        ...baseData,
        categories: {
          set: [],
          connect: categoryIds.map((categoryId) => ({
            id: categoryId,
          })),
        },
      },
      include: {
        categories: true,
      },
    });
  } else {
    // CREATE
    const finalAuthorId = await resolveAuthorId(authorId);

    try {
      post = await prisma.post.create({
        data: {
          ...baseData,
          authorId: finalAuthorId,
          categories: {
            connect: categoryIds.map((categoryId) => ({
              id: categoryId,
            })),
          },
        },
        include: {
          categories: true,
        },
      });
    } catch (err: unknown) {
      // Retry hanya jika terjadi konflik unique constraint pada slug.
      if (isSlugUniqueConstraintError(err)) {
        const retrySlug = await ensureUniqueSlug(finalSlug);

        post = await prisma.post.create({
          data: {
            ...baseData,
            slug: retrySlug,
            authorId: finalAuthorId,
            categories: {
              connect: categoryIds.map((categoryId) => ({
                id: categoryId,
              })),
            },
          },
          include: {
            categories: true,
          },
        });
      } else {
        throw err;
      }
    }
  }

  revalidatePath("/admin/posts");
  revalidatePath(`/blog/${post.slug}`);

  return post;
}

// ========= Delete Post =========
export async function deletePost(id: string) {
  await prisma.post.delete({
    where: { id },
  });

  revalidatePath("/admin/posts");

  return { ok: true };
}
