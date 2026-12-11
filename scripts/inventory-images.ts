
import "dotenv/config";
import sharp from "sharp";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { prisma } from "../lib/prisma";
import { supabase } from "../lib/supabase";

const BUCKET_NAME = "projects";
const CONCURRENCY = 4;
const TARGET_WIDTHS = [480, 768, 1280, 1920];
const WEBP_QUALITY = 82;
const WEBP_EFFORT = 4;

type ImageReference = {
  url: string;
  source: string;
  recordId: string;
  title: string;
};

type InventoryResult = {
  url: string;
  storagePath: string | null;
  status: string;
  format: string | null;
  width: number | null;
  height: number | null;
  megapixels: number | null;
  originalBytes: number | null;
  originalKB: number | null;
  estimatedWebpBytes: number | null;
  estimatedWebpKB: number | null;
  estimatedSavingsBytes: number | null;
  estimatedSavingsPercent: number | null;
  variants: {
    width: number;
    height: number;
    bytes: number;
  }[];
  references: ImageReference[];
  error: string | null;
};

const imageReferences = new Map<string, ImageReference[]>();

function addReference(ref: ImageReference) {
  const normalizedUrl = ref.url.trim();

  if (!normalizedUrl) return;

  const existing = imageReferences.get(normalizedUrl) ?? [];

  existing.push({
    ...ref,
    url: normalizedUrl,
  });

  imageReferences.set(normalizedUrl, existing);
}

function extractHtmlImages(html: string): string[] {
  const urls = new Set<string>();

  // Ambil atribut src.
  const srcRegex = /\bsrc\s*=\s*["']([^"']+)["']/gi;

  for (const match of html.matchAll(srcRegex)) {
    if (match[1]) urls.add(match[1].trim());
  }

  // Ambil URL dari srcset.
  const srcsetRegex = /\bsrcset\s*=\s*["']([^"']+)["']/gi;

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

function formatKB(bytes: number): number {
  return Number((bytes / 1024).toFixed(2));
}

function formatPercent(value: number): number {
  return Number(value.toFixed(2));
}

async function analyzeImage(
  url: string,
  references: ImageReference[],
): Promise<InventoryResult> {
  const storagePath = getStoragePath(url);

  const baseResult: InventoryResult = {
    url,
    storagePath,
    status: "pending",
    format: null,
    width: null,
    height: null,
    megapixels: null,
    originalBytes: null,
    originalKB: null,
    estimatedWebpBytes: null,
    estimatedWebpKB: null,
    estimatedSavingsBytes: null,
    estimatedSavingsPercent: null,
    variants: [],
    references,
    error: null,
  };

  if (!storagePath) {
    return {
      ...baseResult,
      status: "unsupported_url",
      error: "URL bukan public URL dari Supabase Storage bucket projects.",
    };
  }

  try {
    const { data, error } = await supabase.storage
      .from(BUCKET_NAME)
      .download(storagePath);

    if (error || !data) {
      throw new Error(error?.message ?? "Gagal mengunduh file.");
    }

    const buffer = Buffer.from(await data.arrayBuffer());
    const originalBytes = buffer.length;

    const image = sharp(buffer, {
      limitInputPixels: 40_000_000,
      failOn: "error",
    });

    const metadata = await image.metadata();

    if (!metadata.width || !metadata.height || !metadata.format) {
      throw new Error("Metadata gambar tidak lengkap.");
    }

    if (!["jpeg", "png", "webp"].includes(metadata.format)) {
      return {
        ...baseResult,
        status: "unsupported_format",
        originalBytes,
        originalKB: formatKB(originalBytes),
        format: metadata.format,
        error: `Format ${metadata.format} tidak didukung.`,
      };
    }

    // Mengikuti penyesuaian orientasi EXIF pada image-optimizer.ts.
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

    const variants: InventoryResult["variants"] = [];

    for (const width of uniqueWidths) {
      const result = await sharp(buffer, {
        limitInputPixels: 40_000_000,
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

      variants.push({
        width: result.info.width,
        height: result.info.height,
        bytes: result.data.length,
      });
    }

    // Total ukuran semua varian, bukan hanya varian terbesar.
    const estimatedWebpBytes = variants.reduce(
      (total, variant) => total + variant.bytes,
      0,
    );

    const estimatedSavingsBytes =
      originalBytes - estimatedWebpBytes;

    const estimatedSavingsPercent =
      originalBytes > 0
        ? (estimatedSavingsBytes / originalBytes) * 100
        : 0;

    return {
      ...baseResult,
      status: "analyzed",
      format: metadata.format,
      width: originalWidth,
      height: originalHeight,
      megapixels: Number(
        ((originalWidth * originalHeight) / 1_000_000).toFixed(2),
      ),
      originalBytes,
      originalKB: formatKB(originalBytes),
      estimatedWebpBytes,
      estimatedWebpKB: formatKB(estimatedWebpBytes),
      estimatedSavingsBytes,
      estimatedSavingsPercent: formatPercent(
        estimatedSavingsPercent,
      ),
      variants,
    };
  } catch (error) {
    return {
      ...baseResult,
      status: "error",
      error:
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan tidak diketahui.",
    };
  }
}

function csvEscape(value: unknown): string {
  const text = Array.isArray(value)
    ? JSON.stringify(value)
    : String(value ?? "");

  return `"${text.replace(/"/g, '""')}"`;
}

async function saveReports(results: InventoryResult[]) {
  const reportDir = path.join(process.cwd(), "reports");

  await mkdir(reportDir, { recursive: true });

  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

  const summary = {
    generatedAt: new Date().toISOString(),
    configuration: {
      bucket: BUCKET_NAME,
      concurrency: CONCURRENCY,
      targetWidths: TARGET_WIDTHS,
      webpQuality: WEBP_QUALITY,
      webpEffort: WEBP_EFFORT,
    },
    totals: {
      uniqueImages: results.length,
      analyzed: results.filter((r) => r.status === "analyzed").length,
      unsupportedUrl: results.filter(
        (r) => r.status === "unsupported_url",
      ).length,
      unsupportedFormat: results.filter(
        (r) => r.status === "unsupported_format",
      ).length,
      errors: results.filter((r) => r.status === "error").length,
      originalBytes: results.reduce(
        (sum, r) => sum + (r.originalBytes ?? 0),
        0,
      ),
      estimatedWebpBytes: results.reduce(
        (sum, r) => sum + (r.estimatedWebpBytes ?? 0),
        0,
      ),
    },
    results,
  };

  const csvHeaders = [
    "status",
    "format",
    "width",
    "height",
    "megapixels",
    "originalBytes",
    "originalKB",
    "estimatedWebpBytes",
    "estimatedWebpKB",
    "estimatedSavingsBytes",
    "estimatedSavingsPercent",
    "storagePath",
    "url",
    "variants",
    "references",
    "error",
  ];

  const csvRows = results.map((r) =>
    [
      r.status,
      r.format,
      r.width,
      r.height,
      r.megapixels,
      r.originalBytes,
      r.originalKB,
      r.estimatedWebpBytes,
      r.estimatedWebpKB,
      r.estimatedSavingsBytes,
      r.estimatedSavingsPercent,
      r.storagePath,
      r.url,
      r.variants,
      r.references,
      r.error,
    ]
      .map(csvEscape)
      .join(","),
  );

  const jsonPath = path.join(
    reportDir,
    `image-inventory-${timestamp}.json`,
  );

  const csvPath = path.join(
    reportDir,
    `image-inventory-${timestamp}.csv`,
  );

  await writeFile(
    jsonPath,
    JSON.stringify(summary, null, 2),
    "utf8",
  );

  await writeFile(
    csvPath,
    [csvHeaders.join(","), ...csvRows].join("\n"),
    "utf8",
  );

  console.log("\n=== INVENTORY SUMMARY ===");
  console.log(`Unique images : ${summary.totals.uniqueImages}`);
  console.log(`Analyzed      : ${summary.totals.analyzed}`);
  console.log(`Unsupported   : ${summary.totals.unsupportedUrl}`);
  console.log(`Errors        : ${summary.totals.errors}`);
  console.log(
    `Original      : ${formatKB(summary.totals.originalBytes)} KB`,
  );
  console.log(
    `Estimated WebP: ${formatKB(summary.totals.estimatedWebpBytes)} KB`,
  );
  console.log(`JSON          : ${jsonPath}`);
  console.log(`CSV           : ${csvPath}`);
}

async function main() {
  console.log("Mengambil referensi gambar dari database...");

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

    for (const url of extractHtmlImages(post.content)) {
      addReference({
        url,
        source: "Post.content",
        recordId: post.id,
        title: post.title,
      });
    }
  }

  const entries = [...imageReferences.entries()];

  console.log(`Total URL unik: ${entries.length}`);
  console.log(`Memproses dengan concurrency ${CONCURRENCY}...`);

  const results: InventoryResult[] = new Array(entries.length);
  let nextIndex = 0;
  let completed = 0;

  async function worker() {
    while (true) {
      const index = nextIndex++;

      if (index >= entries.length) return;

      const [url, references] = entries[index];

      results[index] = await analyzeImage(url, references);

      completed++;

      console.log(
        `[${completed}/${entries.length}] ${results[index].status}: ${url}`,
      );
    }
  }

  await Promise.all(
    Array.from({ length: CONCURRENCY }, () => worker()),
  );

  await saveReports(results);
}

main()
  .catch((error) => {
    console.error("Inventory gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
