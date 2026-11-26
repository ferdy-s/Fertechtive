
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { deriveCategory } from "@/lib/categories";
import { deleteProject, togglePublish } from "./actions";
import ProjectFormDrawer from "./ProjectFormDrawer";

import {
  Search,
  FolderKanban,
  Image as ImageIcon,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from "lucide-react";

export const runtime = "nodejs";

const PAGE_SIZE = 10;

type SearchParams = {
  page?: string;
  q?: string;
  status?: string;
};

type DBProject = {
  id: string;
  slug: string | null;
  title: string | null;
  description: string | null;
  content?: string | null;
  createdAt?: Date | string | null;
  tags?: unknown;
  images?: unknown;
  thumbnailUrl?: string | null;
  published?: boolean | null;
  metaTitle?: string | null;
  metaDescription?: string | null;
  metaKeywords?: string | null;
  canonicalUrl?: string | null;
  ogImage?: string | null;
  category?: string | null;
};

type ProjectRow = DBProject & {
  categoryShown: string | null;
};

const asStringArray = (value: unknown): string[] =>
  Array.isArray(value) ? value.map(String) : [];

const firstImage = (value: unknown): string | null => {
  const images = asStringArray(value);
  return images.length ? images[0] : null;
};

function getPageUrl(page: number, q: string, status: string) {
  const params = new URLSearchParams();

  params.set("page", String(page));

  if (q) params.set("q", q);
  if (status !== "all") params.set("status", status);

  return `/admin/projects?${params.toString()}`;
}

export default async function AdminProjectsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;

  const q = (params.q ?? "").trim();
  const status = params.status ?? "all";

  const requestedPage = Math.max(
    1,
    Number.parseInt(params.page ?? "1", 10) || 1,
  );

  const where = {
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { slug: { contains: q, mode: "insensitive" as const } },
            {
              description: {
                contains: q,
                mode: "insensitive" as const,
              },
            },
          ],
        }
      : {}),
    ...(status === "published"
      ? { published: true }
      : status === "draft"
        ? { published: false }
        : {}),
  };

  let total = 0;
  let itemsRaw: DBProject[] = [];

  try {
    total = await prisma.project.count({ where });

    const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    const currentPage = Math.min(requestedPage, totalPages);

    const rows = await prisma.project.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (currentPage - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    });

    itemsRaw = rows as unknown as DBProject[];
  } catch (error) {
    console.error("[admin/projects] Query failed:", error);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const currentPage = Math.min(requestedPage, totalPages);

  const items: ProjectRow[] = itemsRaw.map((project) => {
    const tags = asStringArray(project.tags);

    const derived = deriveCategory({
      tags,
      title: project.title ?? "",
      description: project.description ?? "",
    });

    return {
      ...project,
      categoryShown: project.category ?? derived ?? null,
    };
  });

  const start =
    total === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;

  const end = Math.min(currentPage * PAGE_SIZE, total);

  return (
    <div className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6">
      {/* PAGE HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">
            Project Management
          </h1>

          <p className="text-sm text-muted-foreground">
            Kelola portfolio, publikasi, media, dan informasi SEO.
          </p>
        </div>

        <ProjectFormDrawer mode="create" />
      </section>

      {/* SUMMARY */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard
          label="Total Projects"
          value={total}
          description="Project sesuai filter saat ini"
        />

        <SummaryCard
          label="Current Page"
          value={`${currentPage} / ${totalPages}`}
          description={`${items.length} project ditampilkan`}
        />

        <SummaryCard
          label="Page Size"
          value={PAGE_SIZE}
          description="Jumlah data per halaman"
        />
      </section>

      {/* PROJECT LIST */}
      <section className="min-w-0 overflow-hidden rounded-xl border bg-card">
        {/* TOOLBAR */}
        <div className="space-y-4 border-b p-4">
          <div>
            <h2 className="font-semibold">All Projects</h2>
            <p className="text-sm text-muted-foreground">
              Cari, filter, dan kelola project portfolio.
            </p>
          </div>

          <form
            action="/admin/projects"
            method="GET"
            className="flex flex-col gap-2 sm:flex-row"
          >
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

              <input
                name="q"
                defaultValue={q}
                placeholder="Search title, slug, description..."
                className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm outline-none transition focus:ring-2 focus:ring-ring"
              />
            </div>

            <select
              name="status"
              defaultValue={status}
              className="h-10 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>

            <button
              type="submit"
              className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
            >
              Apply Filters
            </button>

            <Link
              href="/admin/projects"
              className="inline-flex h-10 items-center justify-center rounded-lg border px-4 text-sm hover:bg-muted"
            >
              Reset
            </Link>
          </form>
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Project</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Tags</th>
                <th className="px-4 py-3 text-right font-medium">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {items.map((project) => {
                const thumbnail =
                  project.thumbnailUrl ?? firstImage(project.images);

                return (
                  <tr
                    key={project.id}
                    className="transition hover:bg-muted/30"
                  >
                    <td className="max-w-[380px] px-4 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        {thumbnail ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={thumbnail}
                            alt=""
                            className="h-12 w-16 shrink-0 rounded-md border object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-md border bg-muted">
                            <ImageIcon className="h-5 w-5 text-muted-foreground" />
                          </div>
                        )}

                        <div className="min-w-0">
                          <p className="truncate font-medium">
                            {project.title ?? "Untitled"}
                          </p>

                          <p className="truncate text-xs text-muted-foreground">
                            /portfolio/{project.slug ?? ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-3">
                      <span className="rounded-md bg-muted px-2 py-1 text-xs">
                        {project.categoryShown ?? "Uncategorized"}
                      </span>
                    </td>

                    <td className="px-4 py-3">
                      <span
                        className={
                          project.published
                            ? "rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"
                            : "rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400"
                        }
                      >
                        {project.published ? "Published" : "Draft"}
                      </span>
                    </td>

                    <td className="max-w-[180px] px-4 py-3">
                      <p className="truncate text-xs text-muted-foreground">
                        {asStringArray(project.tags).join(", ") || "—"}
                      </p>
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {project.slug && (
                          <a
                            href={`/portfolio/${project.slug}`}
                            target="_blank"
                            rel="noreferrer"
                            title="View project"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border hover:bg-muted"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}

                        <ProjectFormDrawer
                          mode="edit"
                          project={project}
                        />

                        <form action={togglePublish}>
                          <input
                            type="hidden"
                            name="id"
                            value={project.id}
                          />
                          <input
                            type="hidden"
                            name="published"
                            value={String(!project.published)}
                          />

                          <button className="h-8 rounded-md border px-3 text-xs font-medium hover:bg-muted">
                            {project.published ? "Unpublish" : "Publish"}
                          </button>
                        </form>

                        <form action={deleteProject}>
                          <input
                            type="hidden"
                            name="id"
                            value={project.id}
                          />

                          <button className="h-8 rounded-md border border-destructive/30 px-3 text-xs font-medium text-destructive hover:bg-destructive/10">
                            Delete
                          </button>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-14 text-center">
                    <FolderKanban className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />
                    <p className="font-medium">No projects found</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Coba ubah pencarian atau filter.
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* MOBILE CARDS */}
        <div className="divide-y md:hidden">
          {items.map((project) => {
            const thumbnail =
              project.thumbnailUrl ?? firstImage(project.images);

            return (
              <article key={project.id} className="space-y-3 p-4">
                <div className="flex items-start gap-3">
                  {thumbnail ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumbnail}
                      alt=""
                      className="h-16 w-20 shrink-0 rounded-lg border object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border bg-muted">
                      <ImageIcon className="h-5 w-5 text-muted-foreground" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <h3 className="break-words font-semibold">
                      {project.title ?? "Untitled"}
                    </h3>

                    <p className="mt-1 break-all text-xs text-muted-foreground">
                      {project.slug}
                    </p>

                    <p className="mt-2 text-xs text-muted-foreground">
                      {project.categoryShown ?? "Uncategorized"}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">
                    {project.published ? "Published" : "Draft"}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <ProjectFormDrawer
                      mode="edit"
                      project={project}
                    />

                    <form action={togglePublish}>
                      <input
                        type="hidden"
                        name="id"
                        value={project.id}
                      />
                      <input
                        type="hidden"
                        name="published"
                        value={String(!project.published)}
                      />
                      <button className="h-8 rounded-md border px-3 text-xs">
                        {project.published ? "Unpublish" : "Publish"}
                      </button>
                    </form>

                    <form action={deleteProject}>
                      <input
                        type="hidden"
                        name="id"
                        value={project.id}
                      />
                      <button className="h-8 rounded-md border border-destructive/30 px-3 text-xs text-destructive">
                        Delete
                      </button>
                    </form>
                  </div>
                </div>
              </article>
            );
          })}

          {items.length === 0 && (
            <div className="p-10 text-center text-sm text-muted-foreground">
              No projects found.
            </div>
          )}
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Showing {start}–{end} of {total} projects
          </p>

          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <Link
              href={getPageUrl(
                Math.max(1, currentPage - 1),
                q,
                status,
              )}
              aria-disabled={currentPage <= 1}
              className={`inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm ${
                currentPage <= 1
                  ? "pointer-events-none opacity-40"
                  : "hover:bg-muted"
              }`}
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Link>

            <span className="text-sm tabular-nums">
              {currentPage} / {totalPages}
            </span>

            <Link
              href={getPageUrl(
                Math.min(totalPages, currentPage + 1),
                q,
                status,
              )}
              aria-disabled={currentPage >= totalPages}
              className={`inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm ${
                currentPage >= totalPages
                  ? "pointer-events-none opacity-40"
                  : "hover:bg-muted"
              }`}
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

function SummaryCard({
  label,
  value,
  description,
}: {
  label: string;
  value: string | number;
  description: string;
}) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight">{value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  );
}
