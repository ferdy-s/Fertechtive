
import "dotenv/config";
import sharp from "sharp";
import { createHash } from "node:crypto";

import { prisma } from "../lib/prisma";
import { supabase } from "../lib/supabase";

const BUCKET = "projects";
const CONCURRENCY = 2;
const TARGET_WIDTHS = [480, 768, 1280, 1920];
const WEBP_QUALITY = 82;
const WEBP_EFFORT = 4;
const MAX_INPUT_PIXELS = 40_000_000;

const APPLY = process.argv.includes("--apply");
const DRY_RUN = !APPLY;

type ImageReference = {
  url: string;
  source: string;
  recordId: string;
};

type Variant = {
  width: number;
  height: number;
  bytes: number;
  path: string;
  url: string;
  buffer?: Buffer;
};

type Manifest = {
  sourceUrl: string;
  fallbackUrl: string;
  format: "webp";
  quality: number;
  effort: number;
  originalBytes: number;
  variants: Omit<Variant, "buffer">[];
  skippedVariants: {
    width: number;
    bytes: number;
    reason: string;
  }[];
};

type PreparedImage = {
  sourceUrl: string;
  sourcePath: string;
  originalBytes: number;
  folder: string;
  manifestPath: string;
  manifest: Manifest;
  primaryUrl: string;
  variants: Variant[];
  status: "ready" | "skip_no_savings";
};

const references = new Map<string, ImageReference[]>();
const replacements = new Map<string, string>();
const failures: { url: string; error: string }[] = [];

function stableId(url: string): string {
  return createHash("sha256")
    .update(url)
    .digest("hex")
    .slice(0, 20);
}

function getStoragePath(value: string): string | null {
  try {
    const url = new URL(value);
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!supabaseUrl) {
      throw new Error("NEXT_PUBLIC_SUPABASE_URL tidak ditemukan.");
    }

    const expectedOrigin = new URL(supabaseUrl).origin;

    if (url.origin !== expectedOrigin) {
      return null;
    }

    const marker = `/storage/v1/object/public/${BUCKET}/`;
    const index = url.pathname.indexOf(marker);

    if (index < 0) return null;

    return url.pathname
      .slice(index + marker.length)
      .split("/")
      .map((segment) => decodeURIComponent(segment))
      .join("/");
  } catch (error) {
    if (error instanceof Error && error.message.includes("NEXT_PUBLIC_SUPABASE_URL")) {
      throw error;
    }

    return null;
  }
}

function publicUrl(path: string): string {
  return supabase.storage
    .from(BUCKET)
    .getPublicUrl(path).data.publicUrl;
}

function addReference(
  url: string | null | undefined,
  source: string,
  recordId: string,
) {
  const value = url?.trim();
  if (!value) return;

  const list = references.get(value) ?? [];
  list.push({ url: value, source, recordId });
  references.set(value, list);
}

function extractHtmlImages(html: string): string[] {
  const urls = new Set<string>();

  const srcRegex = /\bsrc\s*=\s*["']([^"']+)["']/gi;
  const srcsetRegex = /\bsrcset\s*=\s*["']([^"']+)["']/gi;

  for (const match of html.matchAll(srcRegex)) {
    if (match[1]) urls.add(match[1].trim());
  }

  for (const match of html.matchAll(srcsetRegex)) {
    if (!match[1]) continue;

    for (const item of match[1].split(",")) {
      const url = item.trim().split(/\s+/)[0];
      if (url) urls.add(url);
    }
  }

  return [...urls];
}

function rewriteHtml(html: string): string {
  let result = html;

  for (const [oldUrl, newUrl] of replacements) {
    result = result.split(oldUrl).join(newUrl);
  }

  return result;
}

async function download(path: string): Promise<Buffer> {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .download(path);

  if (error || !data) {
    throw new Error(error?.message ?? `Download gagal: ${path}`);
  }

  return Buffer.from(await data.arrayBuffer());
}

async function uploadWithoutOverwrite(
  path: string,
  buffer: Buffer,
  contentType: string,
) {
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, buffer, {
      contentType,
      cacheControl: "31536000",
      upsert: false,
    });

  if (!error) return;

  // Izinkan resume jika file yang identik sudah ter-upload.
  const existing = await download(path);

  if (!existing.equals(buffer)) {
    throw new Error(
      `Storage collision: ${path}. File existing berbeda.`,
    );
  }
}

async function prepareImage(url: string): Promise<PreparedImage> {
  const sourcePath = getStoragePath(url);

  if (!sourcePath) {
    throw new Error("URL bukan public URL bucket projects.");
  }

  const input = await download(sourcePath);
  const originalBytes = input.length;

  const metadata = await sharp(input, {
    limitInputPixels: MAX_INPUT_PIXELS,
    failOn: "error",
  }).metadata();

  if (!metadata.width || !metadata.height || !metadata.format) {
    throw new Error("Metadata gambar tidak lengkap.");
  }

  if (!["jpeg", "png", "webp"].includes(metadata.format)) {
    throw new Error(`Format tidak didukung: ${metadata.format}`);
  }

  const swapsDimensions = [5, 6, 7, 8].includes(
    metadata.orientation ?? 0,
  );

  const originalWidth = swapsDimensions
    ? metadata.height
    : metadata.width;

  const widths = TARGET_WIDTHS.filter(
    (width) => width < originalWidth,
  );

  widths.push(
    originalWidth <= TARGET_WIDTHS[0]
      ? originalWidth
      : Math.min(originalWidth, TARGET_WIDTHS[3]),
  );

  const uniqueWidths = [...new Set(widths)].sort((a, b) => a - b);

  const folder = `optimized/${stableId(url)}`;
  const generated: Variant[] = [];

  for (const width of uniqueWidths) {
    const result = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    })
      .rotate()
      .resize({
        width,
        withoutEnlargement: true,
        fit: "inside",
      })
      .webp({
        quality: WEBP_QUALITY,
        effort: WEBP_EFFORT,
      })
      .toBuffer({ resolveWithObject: true });

    generated.push({
      width: result.info.width,
      height: result.info.height,
      bytes: result.data.length,
      path: `${folder}/${result.info.width}.webp`,
      url: publicUrl(`${folder}/${result.info.width}.webp`),
      buffer: result.data,
    });
  }

  const variants = generated
    .filter((variant) => variant.bytes < originalBytes)
    .sort((a, b) => a.width - b.width);

  const skippedVariants = generated
    .filter((variant) => variant.bytes >= originalBytes)
    .map((variant) => ({
      width: variant.width,
      bytes: variant.bytes,
      reason: "variant_not_smaller_than_original",
    }));

  if (!variants.length) {
    return {
      sourceUrl: url,
      sourcePath,
      originalBytes,
      folder,
      manifestPath: `${folder}/manifest.json`,
      manifest: {
        sourceUrl: url,
        fallbackUrl: url,
        format: "webp",
        quality: WEBP_QUALITY,
        effort: WEBP_EFFORT,
        originalBytes,
        variants: [],
        skippedVariants,
      },
      primaryUrl: url,
      variants: [],
      status: "skip_no_savings",
    };
  }

  const primary = variants[variants.length - 1];

  const manifest: Manifest = {
    sourceUrl: url,
    fallbackUrl: url,
    format: "webp",
    quality: WEBP_QUALITY,
    effort: WEBP_EFFORT,
    originalBytes,
    variants: variants.map(({ buffer, ...variant }) => variant),
    skippedVariants,
  };

  return {
    sourceUrl: url,
    sourcePath,
    originalBytes,
    folder,
    manifestPath: `${folder}/manifest.json`,
    manifest,
    primaryUrl: primary.url,
    variants,
    status: "ready",
  };
}


async function verifyExistingManifest(
  image: PreparedImage,
): Promise<boolean> {
  const folder = image.folder;

  const { data: files, error: listError } = await supabase.storage
    .from(BUCKET)
    .list(folder, {
      search: "manifest.json",
      limit: 10,
    });

  if (listError) {
    throw new Error(
      `Gagal memeriksa manifest ${folder}: ${listError.message}`,
    );
  }

  const manifestExists = files?.some(
    (file) => file.name === "manifest.json",
  );

  if (!manifestExists) return false;

  const buffer = await download(image.manifestPath);
  const manifest = JSON.parse(buffer.toString("utf8")) as Manifest;

  if (
    manifest.sourceUrl !== image.sourceUrl ||
    manifest.fallbackUrl !== image.sourceUrl ||
    manifest.format !== "webp" ||
    manifest.quality !== WEBP_QUALITY ||
    manifest.effort !== WEBP_EFFORT ||
    manifest.originalBytes !== image.originalBytes ||
    !Array.isArray(manifest.variants) ||
    manifest.variants.length !== image.variants.length
  ) {
    throw new Error(`Manifest tidak cocok: ${image.manifestPath}`);
  }

  for (const expected of image.variants) {
    const actual = manifest.variants.find(
      (variant) => variant.path === expected.path,
    );

    if (
      !actual ||
      actual.width !== expected.width ||
      actual.height !== expected.height ||
      actual.bytes !== expected.bytes ||
      actual.url !== expected.url
    ) {
      throw new Error(`Metadata manifest tidak cocok: ${expected.path}`);
    }

    const existing = await download(expected.path);

    if (
      existing.length !== expected.bytes ||
      !existing.equals(expected.buffer!)
    ) {
      throw new Error(`Konten variant tidak cocok: ${expected.path}`);
    }
  }

  return true;
}


async function uploadImage(image: PreparedImage): Promise<void> {
  if (image.status !== "ready") return;

  if (await verifyExistingManifest(image)) {
    console.log("[EXISTS]", image.folder);
    return;
  }

  // 1. Upload seluruh varian WebP.
  for (const variant of image.variants) {
    await uploadWithoutOverwrite(
      variant.path,
      variant.buffer!,
      "image/webp",
    );
  }

  // 2. Siapkan manifest.
  const manifestBuffer = Buffer.from(
    JSON.stringify(image.manifest, null, 2),
    "utf8",
  );

  // 3. Upload manifest tanpa overwrite.
  await uploadWithoutOverwrite(
    image.manifestPath,
    manifestBuffer,
    "application/json",
  );

  // 4. Verifikasi seluruh isi manifest.
const savedManifest = await download(image.manifestPath);

if (!savedManifest.equals(manifestBuffer)) {
  throw new Error(
    `Validasi manifest gagal: ${image.manifestPath}`,
  );
}

  // 5. Verifikasi seluruh file varian WebP.
  for (const variant of image.variants) {
    const saved = await download(variant.path);

    if (
      saved.length !== variant.bytes ||
      !saved.equals(variant.buffer!)
    ) {
      throw new Error(
        `Validasi upload gagal: ${variant.path}`,
      );
    }
  }
  console.log("[UPLOADED]", image.folder);
}
async function runConcurrent<T>(
  items: T[],
  task: (item: T) => Promise<void>,
) {
  let index = 0;
  let completed = 0;

  async function worker() {
    while (true) {
      const current = index++;
      if (current >= items.length) return;

      try {
        await task(items[current]);
      } catch (error) {
        failures.push({
          url: String(items[current]),
          error:
            error instanceof Error ? error.message : "Unknown error",
        });
      }

      completed++;
      console.log(`[${completed}/${items.length}]`);
    }
  }

  await Promise.all(
    Array.from({ length: CONCURRENCY }, () => worker()),
  );
}

async function main() {
  console.log(
    DRY_RUN ? "MODE: READ-ONLY" : "MODE: LIVE MIGRATION",
  );

  const projects = await prisma.project.findMany();
  const posts = await prisma.post.findMany();

  for (const project of projects) {
    addReference(
      project.thumbnailUrl,
      "Project.thumbnailUrl",
      project.id,
    );

    addReference(project.ogImage, "Project.ogImage", project.id);

    for (const url of project.images) {
      addReference(url, "Project.images", project.id);
    }

    for (const url of extractHtmlImages(project.content ?? "")) {
      addReference(url, "Project.content", project.id);
    }
  }

  for (const post of posts) {
    addReference(post.coverUrl, "Post.coverUrl", post.id);

    for (const url of extractHtmlImages(post.content ?? "")) {
      addReference(url, "Post.content", post.id);
    }
  }

const allUrls = [...references.keys()];

const unsupportedUrls = allUrls.filter(
  (url) => getStoragePath(url) === null,
);

if (unsupportedUrls.length > 0) {
  console.error("\nUNSUPPORTED IMAGE REFERENCES:");
  console.table(
    unsupportedUrls.map((url) => ({ url })),
  );

  throw new Error(
    `${unsupportedUrls.length} referensi tidak dikenali. Migrasi dihentikan.`,
  );
}

const urls = allUrls;

  console.log(`Unique image URLs: ${urls.length}`);
  console.log(`Concurrency: ${CONCURRENCY}`);

  const prepared = new Map<string, PreparedImage>();

  await runConcurrent(urls, async (url) => {
    const image = await prepareImage(url);
    prepared.set(url, image);
    console.log(`[PREPARED] ${image.status}: ${url}`);
  });

  if (failures.length) {
    console.error("\nPREPARATION FAILED");
    console.table(failures);
    throw new Error("Tidak semua gambar berhasil diproses.");
  }

  const ready = [...prepared.values()].filter(
    (image) => image.status === "ready",
  );

  const skipped = [...prepared.values()].filter(
    (image) => image.status === "skip_no_savings",
  );

  const additionalBytes = ready.reduce(
    (sum, image) =>
      sum + image.variants.reduce(
        (total, variant) => total + variant.bytes,
        0,
      ),
    0,
  );

  console.log("\n=== MIGRATION SUMMARY ===");
  console.log("Unique URLs:", urls.length);
  console.log("Ready:", ready.length);
  console.log("Skip no savings:", skipped.length);
  console.log("Additional bytes:", additionalBytes);
  console.log("Original files: RETAINED");
  console.log("Database writes:", 0);

  for (const [url, image] of prepared) {
    replacements.set(url, image.primaryUrl);
  }

  if (DRY_RUN) {
    console.log("\nREAD-ONLY completed. No uploads or DB writes.");
    return;
  }

  const expectedConfirmation =
    `APPLY-IMAGE-MIGRATION-${urls.length}`;

  if (!process.argv.includes(`--confirm=${expectedConfirmation}`)) {
    throw new Error(
      `Konfirmasi tidak cocok. Tambahkan --confirm=${expectedConfirmation}`,
    );
  }

  console.log("\nUploading optimized images...");

  await runConcurrent(ready, uploadImage);

  if (failures.length) {
    console.error("\nUPLOAD FAILED. DATABASE NOT UPDATED.");
    console.table(failures);
    throw new Error(
      "Upload belum lengkap. Perbaiki kegagalan sebelum menjalankan ulang.",
    );
  }

  console.log("\nAll uploads verified. Preparing database updates...");

  const operations = [];

  for (const project of projects) {
    const images = project.images.map(
      (url) => replacements.get(url) ?? url,
    );

    const thumbnailUrl = project.thumbnailUrl
      ? replacements.get(project.thumbnailUrl) ?? project.thumbnailUrl
      : null;

    const ogImage = project.ogImage
      ? replacements.get(project.ogImage) ?? project.ogImage
      : null;

    const content = rewriteHtml(project.content ?? "");

    const changed =
      JSON.stringify(images) !== JSON.stringify(project.images) ||
      thumbnailUrl !== project.thumbnailUrl ||
      ogImage !== project.ogImage ||
      content !== (project.content ?? "");

    if (changed) {
      operations.push(
        prisma.project.update({
          where: { id: project.id },
          data: { images, thumbnailUrl, ogImage, content },
        }),
      );
    }
  }

  for (const post of posts) {
    const coverUrl = post.coverUrl
      ? replacements.get(post.coverUrl) ?? post.coverUrl
      : null;

    const content = rewriteHtml(post.content ?? "");

    if (
      coverUrl !== post.coverUrl ||
      content !== (post.content ?? "")
    ) {
      operations.push(
        prisma.post.update({
          where: { id: post.id },
          data: { coverUrl, content },
        }),
      );
    }
  }

  if (operations.length) {
    await prisma.$transaction(operations);
  }

  console.log("\n=== MIGRATION SUCCESS ===");
  console.log("Uploaded images:", ready.length);
  console.log("Skipped:", skipped.length);
  console.log("Database records updated:", operations.length);
  console.log("Original files retained.");
}

main()
  .catch((error) => {
    console.error("\nMIGRATION STOPPED:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
