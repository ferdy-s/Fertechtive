
import "dotenv/config";

import fs from "node:fs/promises";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";
import { prisma } from "../lib/prisma";

const BUCKET = "projects";
const REPORT_DIR = path.join(process.cwd(), "reports");

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey) {
  throw new Error("Supabase environment variables tidak lengkap.");
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

type ImageReference = {
  url: string;
  source: string;
  recordId: string;
  recordTitle: string;
};

type AuditResult = {
  url: string;
  source: string[];
  recordIds: string[];
  titles: string[];
  storagePath: string | null;
  format: string;
  status: string;
  manifestPath: string | null;
  error?: string;
};

const references: ImageReference[] = [];

function addReference(
  url: string | null | undefined,
  source: string,
  recordId: string,
  recordTitle: string,
) {
  if (!url?.trim()) return;

  references.push({
    url: url.trim(),
    source,
    recordId,
    recordTitle,
  });
}

function extractHtmlImages(
  html: string | null | undefined,
  source: string,
  recordId: string,
  title: string,
) {
  if (!html) return;

  // Extract src attributes.
  const srcRegex = /\bsrc\s*=\s*["']([^"']+)["']/gi;

  for (const match of html.matchAll(srcRegex)) {
    addReference(match[1], source, recordId, title);
  }

  // Extract srcset attributes.
  const srcsetRegex = /\bsrcset\s*=\s*["']([^"']+)["']/gi;

  for (const match of html.matchAll(srcsetRegex)) {
    const candidates = match[1].split(",");

    for (const candidate of candidates) {
      const url = candidate.trim().split(/\s+/)[0];
      addReference(url, `${source}:srcset`, recordId, title);
    }
  }
}

function getStoragePath(url: string): string | null {
  try {
    const parsed = new URL(url);

    const marker = `/storage/v1/object/public/${BUCKET}/`;

    const index = parsed.pathname.indexOf(marker);

    if (index === -1) return null;

    const encodedPath = parsed.pathname.slice(
      index + marker.length,
    );

    return encodedPath
      .split("/")
      .map((segment) => decodeURIComponent(segment))
      .join("/");
  } catch {
    return null;
  }
}

function getFormat(url: string): string {
  try {
    const pathname = new URL(url).pathname;
    const extension = path.extname(pathname);

    return extension.replace(".", "").toLowerCase() || "unknown";
  } catch {
    return "unknown";
  }
}

async function checkObject(storagePath: string) {
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .download(storagePath);

  return {
    exists: Boolean(data && !error),
    error: error?.message,
  };
}

async function audit() {
  console.log("==================================");
  console.log("FERTECHTIVE IMAGE AUDIT");
  console.log("MODE: READ ONLY");
  console.log("==================================");

  const projects = await prisma.project.findMany({
    select: {
      id: true,
      title: true,
      thumbnailUrl: true,
      images: true,
      ogImage: true,
      content: true,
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

  console.log(`Projects: ${projects.length}`);
  console.log(`Posts: ${posts.length}`);

  for (const project of projects) {
    addReference(
      project.thumbnailUrl,
      "Project.thumbnailUrl",
      project.id,
      project.title,
    );

    project.images.forEach((url) => {
      addReference(
        url,
        "Project.images",
        project.id,
        project.title,
      );
    });

    addReference(
      project.ogImage,
      "Project.ogImage",
      project.id,
      project.title,
    );

    extractHtmlImages(
      project.content,
      "Project.content",
      project.id,
      project.title,
    );
  }

  for (const post of posts) {
    addReference(
      post.coverUrl,
      "Post.coverUrl",
      post.id,
      post.title,
    );

    extractHtmlImages(
      post.content,
      "Post.content",
      post.id,
      post.title,
    );
  }

  // Group duplicate URLs without losing their source records.
  const grouped = new Map<string, ImageReference[]>();

  for (const reference of references) {
    const existing = grouped.get(reference.url) ?? [];
    existing.push(reference);
    grouped.set(reference.url, existing);
  }

  console.log(`Total references: ${references.length}`);
  console.log(`Unique image URLs: ${grouped.size}`);
  console.log("Checking Supabase Storage...");

  const results: AuditResult[] = [];
  const manifestCache = new Map<string, boolean>();

  for (const [url, refs] of grouped) {
    const storagePath = getStoragePath(url);
    const format = getFormat(url);

    const result: AuditResult = {
      url,
      source: [...new Set(refs.map((ref) => ref.source))],
      recordIds: [...new Set(refs.map((ref) => ref.recordId))],
      titles: [...new Set(refs.map((ref) => ref.recordTitle))],
      storagePath,
      format,
      status: "unknown",
      manifestPath: null,
    };

    if (!storagePath) {
      result.status = "external_or_unsupported_url";
      results.push(result);
      continue;
    }

    const object = await checkObject(storagePath);

    if (!object.exists) {
      result.status = "missing_object";
      result.error = object.error ?? "Object tidak ditemukan.";

      results.push(result);
      continue;
    }

    const folder = path.posix.dirname(storagePath);
    const manifestPath = `${folder}/manifest.json`;

    result.manifestPath = manifestPath;

    let manifestExists = manifestCache.get(manifestPath);

    if (manifestExists === undefined) {
      const manifest = await checkObject(manifestPath);
      manifestExists = manifest.exists;
      manifestCache.set(manifestPath, manifestExists);
    }

    if (format === "webp" && manifestExists) {
      result.status = "optimized_with_manifest";
    } else if (format === "webp") {
      result.status = "webp_without_manifest";
    } else {
      result.status = "accessible_needs_optimization";
    }

    results.push(result);
  }

  const summary = {
    generatedAt: new Date().toISOString(),
    mode: "READ_ONLY",
    database: {
      projects: projects.length,
      posts: posts.length,
    },
    images: {
      totalReferences: references.length,
      uniqueUrls: grouped.size,
    },
    statuses: {} as Record<string, number>,
    results,
  };

  for (const result of results) {
    summary.statuses[result.status] =
      (summary.statuses[result.status] ?? 0) + 1;
  }

  await fs.mkdir(REPORT_DIR, { recursive: true });

  const timestamp = new Date()
    .toISOString()
    .replace(/[:.]/g, "-");

  const jsonPath = path.join(
    REPORT_DIR,
    `image-audit-${timestamp}.json`,
  );

  const csvPath = path.join(
    REPORT_DIR,
    `image-audit-${timestamp}.csv`,
  );

  await fs.writeFile(
    jsonPath,
    JSON.stringify(summary, null, 2),
    "utf8",
  );

  const csvEscape = (value: unknown) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const headers = [
    "status",
    "format",
    "url",
    "storagePath",
    "manifestPath",
    "source",
    "recordIds",
    "titles",
    "error",
  ];

  const csvRows = results.map((item) =>
    [
      item.status,
      item.format,
      item.url,
      item.storagePath,
      item.manifestPath,
      item.source.join("; "),
      item.recordIds.join("; "),
      item.titles.join("; "),
      item.error ?? "",
    ]
      .map(csvEscape)
      .join(","),
  );

  await fs.writeFile(
    csvPath,
    [headers.join(","), ...csvRows].join("\n"),
    "utf8",
  );

  console.log("\n========== AUDIT SUMMARY ==========");

  console.table(
    Object.entries(summary.statuses).map(([status, total]) => ({
      status,
      total,
    })),
  );

  console.log(`\nJSON: ${jsonPath}`);
  console.log(`CSV : ${csvPath}`);
  console.log("\nAudit selesai. Tidak ada data yang diubah.");
}

audit()
  .catch((error) => {
    console.error("Audit gagal:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
