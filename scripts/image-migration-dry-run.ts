
import "dotenv/config";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { prisma } from "../lib/prisma";
import { supabase } from "../lib/supabase";

const BUCKET_NAME = "projects";
const CONCURRENCY = 2;
const TARGET_WIDTHS = [480, 768, 1280, 1920];
const WEBP_QUALITY = 82;
const WEBP_EFFORT = 4;
const MAX_INPUT_PIXELS = 40_000_000;

// DRY-RUN ONLY.
// Tidak melakukan upload, database write, delete, atau overwrite file asli.

type ImageReference = {
  url: string;
  source: string;
  recordId: string;
  title: string;
};

type VariantResult = {
  width: number;
  height: number;
  bytes: number;
  storagePath: string;
};

type ManifestVariant = {
  width: number;
  height: number;
  bytes: number;
  path: string;
  url: string;
};

type ManifestPreview = {
  sourceUrl: string;
  fallbackUrl: string;
  format: "webp";
  quality: number;
  effort: number;
  originalBytes: number;
  variants: ManifestVariant[];
  skippedVariants: {
    width: number;
    bytes: number;
    reason: string;
  }[];
};

type DryRunResult = {
  url: string;
  status:
    | "dry_run_ready"
    | "skip_no_savings"
    | "unsupported_url"
    | "unsupported_format"
    | "error";
  sourceStoragePath: string | null;
  proposedFolder: string | null;
  proposedManifestPath: string | null;
  proposedManifestUrl: string | null;
  format: string | null;
  originalWidth: number | null;
  originalHeight: number | null;
  originalBytes: number | null;
  largestVariantBytes: number | null;
  totalVariantBytes: number;
  projectedStorageBytes: number | null;
  variants: VariantResult[];
  manifestPreview: ManifestPreview | null;
  references: ImageReference[];
  error: string | null;
};

const referencesByUrl = new Map<string, ImageReference[]>();

function addReference(reference: ImageReference) {
  const url = reference.url.trim();
  if (!url) return;

  const refs = referencesByUrl.get(url) ?? [];
  refs.push({ ...reference, url });
  referencesByUrl.set(url, refs);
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

function getStoragePath(urlString: string): string | null {
  try {
    const url = new URL(urlString);
    const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
    const index = url.pathname.indexOf(marker);

    if (index === -1) return null;

    const encodedPath = url.pathname.slice(index + marker.length);
    if (!encodedPath) return null;

    return encodedPath
      .split("/")
      .map((segment) => decodeURIComponent(segment))
      .join("/");
  } catch {
    return null;
  }
}

function stableId(url: string): string {
  return createHash("sha256")
    .update(url)
    .digest("hex")
    .slice(0, 20);
}

function publicUrl(storagePath: string): string {
  const { data } = supabase.storage
    .from(BUCKET_NAME)
    .getPublicUrl(storagePath);

  return data.publicUrl;
}

async function simulateImage(
  url: string,
  references: ImageReference[],
): Promise<DryRunResult> {
  const sourceStoragePath = getStoragePath(url);

  const base: DryRunResult = {
    url,
    status: "error",
    sourceStoragePath,
    proposedFolder: null,
    proposedManifestPath: null,
    proposedManifestUrl: null,
    format: null,
    originalWidth: null,
    originalHeight: null,
    originalBytes: null,
    largestVariantBytes: null,
    totalVariantBytes: 0,
    projectedStorageBytes: null,
    variants: [],
    manifestPreview: null,
    references,
    error: null,
  };

  if (!sourceStoragePath) {
    return {
      ...base,
      status: "unsupported_url",
      error: "Bukan public URL Supabase Storage bucket projects.",
    };
  }

  try {
    // Read-only download dari Supabase Storage.
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .download(sourceStoragePath);

    if (error || !data) {
      throw new Error(error?.message ?? "Gagal mengunduh file sumber.");
    }

    const input = Buffer.from(await data.arrayBuffer());
    const originalBytes = input.length;

    const metadata = await sharp(input, {
      limitInputPixels: MAX_INPUT_PIXELS,
      failOn: "error",
    }).metadata();

    if (!metadata.width || !metadata.height || !metadata.format) {
      throw new Error("Metadata gambar tidak lengkap.");
    }

    if (!["jpeg", "png", "webp"].includes(metadata.format)) {
      return {
        ...base,
        status: "unsupported_format",
        originalBytes,
        format: metadata.format,
        error: `Format ${metadata.format} tidak didukung.`,
      };
    }

    const swapsDimensions = [5, 6, 7, 8].includes(
      metadata.orientation ?? 0,
    );

    const originalWidth = swapsDimensions
      ? metadata.height
      : metadata.width;

    const originalHeight = swapsDimensions
      ? metadata.width
      : metadata.height;

    const widths = TARGET_WIDTHS.filter(
      (width) => width < originalWidth,
    );

    widths.push(
      originalWidth <= TARGET_WIDTHS[0]
        ? originalWidth
        : Math.min(
            originalWidth,
            TARGET_WIDTHS[TARGET_WIDTHS.length - 1],
          ),
    );

    const uniqueWidths = [...new Set(widths)].sort(
      (a, b) => a - b,
    );

    const folder = `optimized/${stableId(url)}`;
    const generatedVariants: VariantResult[] = [];

    // Generate seluruh variant di memory.
    // Tidak ada upload ke Supabase.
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

      generatedVariants.push({
        width: result.info.width,
        height: result.info.height,
        bytes: result.data.length,
        storagePath: `${folder}/${result.info.width}.webp`,
      });
    }

    // Pertahankan hanya variant yang lebih kecil dari original.
    const variants = generatedVariants
      .filter((variant) => variant.bytes < originalBytes)
      .sort((a, b) => a.width - b.width);

    const skippedVariants = generatedVariants
      .filter((variant) => variant.bytes >= originalBytes);

    const totalVariantBytes = variants.reduce(
      (sum, variant) => sum + variant.bytes,
      0,
    );

    // Ambil ukuran file terbesar berdasarkan bytes,
    // bukan berdasarkan resolusi width.
    const largestVariant = variants.length
      ? variants.reduce((largest, current) =>
          current.bytes > largest.bytes ? current : largest,
        )
      : null;

    // Tidak ada variant yang memberikan penghematan.
    // Original tetap digunakan dan tidak dibuatkan manifest.
    if (variants.length === 0) {
      return {
        ...base,
        status: "skip_no_savings",
        format: metadata.format,
        originalWidth,
        originalHeight,
        originalBytes,
        largestVariantBytes: null,
        totalVariantBytes: 0,
        projectedStorageBytes: originalBytes,
        variants: [],
        manifestPreview: null,
        error: null,
      };
    }

    const manifestPath = `${folder}/manifest.json`;

    // Preview manifest untuk validasi sebelum migration apply.
    // Objek ini hanya disimpan ke laporan lokal, belum di-upload.
    const manifestPreview: ManifestPreview = {
      sourceUrl: url,
      fallbackUrl: url,
      format: "webp",
      quality: WEBP_QUALITY,
      effort: WEBP_EFFORT,
      originalBytes,
      variants: variants.map(
        ({ width, height, bytes, storagePath }) => ({
          width,
          height,
          bytes,
          path: storagePath,
          url: publicUrl(storagePath),
        }),
      ),
      skippedVariants: skippedVariants.map(
        ({ width, bytes }) => ({
          width,
          bytes,
          reason: "variant_not_smaller_than_original",
        }),
      ),
    };

    return {
      ...base,
      status: "dry_run_ready",
      proposedFolder: folder,
      proposedManifestPath: manifestPath,
      proposedManifestUrl: publicUrl(manifestPath),
      format: metadata.format,
      originalWidth,
      originalHeight,
      originalBytes,
      largestVariantBytes: largestVariant?.bytes ?? null,
      totalVariantBytes,
      projectedStorageBytes: originalBytes + totalVariantBytes,
      variants,
      manifestPreview,
      error: null,
    };
  } catch (error) {
    return {
      ...base,
      status: "error",
      error:
        error instanceof Error
          ? error.message
          : "Unknown error.",
    };
  }
}

function csvEscape(value: unknown): string {
  const text = Array.isArray(value) || typeof value === "object"
    ? JSON.stringify(value)
    : String(value ?? "");

  return `"${text.replace(/"/g, '""')}"`;
}

async function saveReport(results: DryRunResult[]) {
  const reportDir = path.join(process.cwd(), "reports");
  await mkdir(reportDir, { recursive: true });

  const ready = results.filter(
    (item) => item.status === "dry_run_ready",
  );

  const skippedNoSavings = results.filter(
    (item) => item.status === "skip_no_savings",
  );

  const processed = results.filter(
    (item) =>
      item.status === "dry_run_ready" ||
      item.status === "skip_no_savings",
  );

  const totalOriginalBytes = processed.reduce(
    (sum, item) => sum + (item.originalBytes ?? 0),
    0,
  );

  const totalLargestVariantBytes = ready.reduce(
    (sum, item) => sum + (item.largestVariantBytes ?? 0),
    0,
  );

  const totalVariantBytes = ready.reduce(
    (sum, item) => sum + item.totalVariantBytes,
    0,
  );

  // Mengikutsertakan gambar skip_no_savings:
  // gambar tersebut tetap menggunakan original.
  const totalProjectedStorageBytes = processed.reduce(
    (sum, item) => sum + (item.projectedStorageBytes ?? 0),
    0,
  );

  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

  const summary = {
    generatedAt: new Date().toISOString(),
    mode: "DRY_RUN_READ_ONLY",

    safety: {
      storageUploads: 0,
      databaseWrites: 0,
      storageDeletes: 0,
      originalFilesOverwritten: 0,
    },

    configuration: {
      bucket: BUCKET_NAME,
      concurrency: CONCURRENCY,
      targetWidths: TARGET_WIDTHS,
      webpQuality: WEBP_QUALITY,
      webpEffort: WEBP_EFFORT,
      maxInputPixels: MAX_INPUT_PIXELS,
      proposedFolderPattern: "optimized/{sha256-url-prefix}/",
    },

    totals: {
      uniqueImages: results.length,
      ready: ready.length,
      unsupportedUrl: results.filter(
        (item) => item.status === "unsupported_url",
      ).length,
      unsupportedFormat: results.filter(
        (item) => item.status === "unsupported_format",
      ).length,
      errors: results.filter(
        (item) => item.status === "error",
      ).length,
      originalBytes: totalOriginalBytes,
      largestVariantBytes: totalLargestVariantBytes,
      allResponsiveVariantsBytes: totalVariantBytes,
      projectedStorageBytesWithOriginalsRetained:
        totalProjectedStorageBytes,
      additionalStorageBytes: totalVariantBytes,
      skipNoSavings: skippedNoSavings.length,
    },

    // manifestPreview sekarang ikut masuk ke JSON report.
    results,
  };

  const jsonPath = path.join(
    reportDir,
    `image-migration-dry-run-${timestamp}.json`,
  );

  const csvPath = path.join(
    reportDir,
    `image-migration-dry-run-${timestamp}.csv`,
  );

  await writeFile(
    jsonPath,
    JSON.stringify(summary, null, 2),
    "utf8",
  );

  const headers = [
    "status",
    "sourceStoragePath",
    "proposedFolder",
    "proposedManifestPath",
    "proposedManifestUrl",
    "format",
    "originalWidth",
    "originalHeight",
    "originalBytes",
    "largestVariantBytes",
    "totalVariantBytes",
    "projectedStorageBytes",
    "variants",
    "manifestPreview",
    "references",
    "url",
    "error",
  ];

  const rows = results.map((item) =>
    [
      item.status,
      item.sourceStoragePath,
      item.proposedFolder,
      item.proposedManifestPath,
      item.proposedManifestUrl,
      item.format,
      item.originalWidth,
      item.originalHeight,
      item.originalBytes,
      item.largestVariantBytes,
      item.totalVariantBytes,
      item.projectedStorageBytes,
      item.variants,
      item.manifestPreview,
      item.references,
      item.url,
      item.error,
    ]
      .map(csvEscape)
      .join(","),
  );

  await writeFile(
    csvPath,
    [headers.join(","), ...rows].join("\n"),
    "utf8",
  );

  console.log("\n=== IMAGE MIGRATION DRY-RUN ===");
  console.log("Mode                 : READ-ONLY");
  console.log(`Unique images        : ${summary.totals.uniqueImages}`);
  console.log(`Ready                : ${summary.totals.ready}`);
  console.log(`Unsupported URL      : ${summary.totals.unsupportedUrl}`);
  console.log(`Unsupported format   : ${summary.totals.unsupportedFormat}`);
  console.log(`Errors               : ${summary.totals.errors}`);
  console.log(`Original bytes       : ${totalOriginalBytes}`);
  console.log(`Largest variants     : ${totalLargestVariantBytes}`);
  console.log(`All variant bytes    : ${totalVariantBytes}`);
  console.log(`Projected total      : ${totalProjectedStorageBytes}`);
  console.log("Uploads / DB writes  : 0 / 0");
  console.log(`JSON                 : ${jsonPath}`);
  console.log(`CSV                  : ${csvPath}`);
  console.log(`Skip no savings      : ${skippedNoSavings.length}`);
}

async function main() {
  console.log(
    "Mengambil referensi gambar dari database (read-only)...",
  );

  const projects = await prisma.project.findMany({
    select: {
      id: true,
      title: true,
      thumbnailUrl: true,
      images: true,
    },
  });

  const posts = await prisma.post.findMany({
    select: {
      id: true,
      title: true,
      coverUrl: true,
      content: true,
    },
  });

  for (const project of projects) {
    if (project.thumbnailUrl) {
      addReference({
        url: project.thumbnailUrl,
        source: "Project.thumbnailUrl",
        recordId: project.id,
        title: project.title,
      });
    }

    for (const url of project.images) {
      addReference({
        url,
        source: "Project.images",
        recordId: project.id,
        title: project.title,
      });
    }
  }

  for (const post of posts) {
    if (post.coverUrl) {
      addReference({
        url: post.coverUrl,
        source: "Post.coverUrl",
        recordId: post.id,
        title: post.title,
      });
    }

    for (const url of extractHtmlImages(post.content ?? "")) {
      addReference({
        url,
        source: "Post.content",
        recordId: post.id,
        title: post.title,
      });
    }
  }

  const entries = [...referencesByUrl.entries()];
  const results: DryRunResult[] = new Array(entries.length);

  let nextIndex = 0;
  let completed = 0;

  console.log(`Total URL unik: ${entries.length}`);
  console.log(`Concurrency: ${CONCURRENCY}`);

  async function worker() {
    while (true) {
      const index = nextIndex++;

      if (index >= entries.length) return;

      const [url, refs] = entries[index];

      results[index] = await simulateImage(url, refs);
      completed++;

      console.log(
        `[${completed}/${entries.length}] ${results[index].status}: ${url}`,
      );
    }
  }

  await Promise.all(
    Array.from(
      { length: CONCURRENCY },
      () => worker(),
    ),
  );

  await saveReport(results);

  console.log("\nDry-run selesai.");
  console.log("Tidak ada upload atau perubahan database.");
}

main()
  .catch((error) => {
    console.error("Migration dry-run gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
