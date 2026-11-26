
import { prisma } from "@/lib/prisma"
import {
  createCategory,
  deleteCategory,
  deletePost,
  upsertPost,
  uploadImage,
} from "./actions"
import Editor from "./ui"
import { cookies } from "next/headers"
import type { Prisma } from "@prisma/client"
import type { ReactNode } from "react"
import Link from "next/link"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

import {
  FileText,
  Plus,
  Search,
  Trash2,
  Pencil,
  CalendarDays,
  Eye,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"

/* =====================================================
   CONFIGURATION
===================================================== */

const PAGE_SIZE = 10

/* =====================================================
   TYPES
===================================================== */

type PostWithRels = Prisma.PostGetPayload<{
  include: {
    categories: true
    author: true
  }
}>

type CategoryOption = {
  id: string
  name: string
}

type AdminPostsPageProps = {
  searchParams?: Promise<
    Record<string, string | string[] | undefined>
  >
}

/* =====================================================
   HELPERS
===================================================== */

function formatDate(value?: string | Date | null) {
  if (!value) return "-"

  const date = typeof value === "string" ? new Date(value) : value

  if (Number.isNaN(date.getTime())) return "-"

  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  })
}

function toISO(value?: string | Date | null) {
  if (!value) return undefined

  const date = typeof value === "string" ? new Date(value) : value

  if (Number.isNaN(date.getTime())) return undefined

  return date.toISOString()
}

function formatMetaKeywords(value: unknown): string {
  if (typeof value === "string") return value

  if (Array.isArray(value)) {
    return value.map(String).join(", ")
  }

  return ""
}

/* =====================================================
   PAGE
===================================================== */

export default async function AdminPostsPage({
  searchParams,
}: AdminPostsPageProps) {
  await cookies()

  const params = (await searchParams) ?? {}
  const getParam = (value: string | string[] | undefined) =>
    Array.isArray(value) ? value[0] ?? "" : value ?? ""

  const q = getParam(params.q).trim()
  const status = getParam(params.status) || "all"
  const categoryId = getParam(params.category)
  const parsedPage = Number(getParam(params.page) || "1")
  const requestedPage = Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const where: Prisma.PostWhereInput = {
    ...(q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            { excerpt: { contains: q, mode: "insensitive" } },
            { metaDescription: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(status === "published"
      ? { publishedAt: { not: null } }
      : status === "draft"
        ? { publishedAt: null }
        : {}),
    ...(categoryId ? { categories: { some: { id: categoryId } } } : {}),
  }

  const [categories, totalCount, filteredCount] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.post.count(),
    prisma.post.count({ where }),
  ])
  const totalPages = Math.max(1, Math.ceil(filteredCount / PAGE_SIZE))
  const currentPage = Math.min(requestedPage, totalPages)

  const paginatedPosts = await prisma.post.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: { categories: true, author: true },
  })

  const categoryOptions: CategoryOption[] = categories.map((category) => ({
    id: category.id,
    name: category.name,
  }))

  const startItem = filteredCount === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1
  const endItem = Math.min(currentPage * PAGE_SIZE, filteredCount)

  return (
    <main className="mx-auto w-full min-w-0 max-w-[1600px] space-y-6">
      {/* PAGE HEADER */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight">Blog & Articles</h1>
          <p className="text-sm text-muted-foreground">
            Kelola artikel, kategori, publikasi, dan optimasi SEO website.
          </p>
        </div>
        <NewPostPanel categories={categoryOptions} />
      </section>

      {/* SUMMARY */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <SummaryCard label="Total Artikel" value={totalCount} description="Seluruh artikel tersimpan" />
        <SummaryCard label="Current Page" value={`${currentPage} / ${totalPages}`} description={`${paginatedPosts.length} artikel ditampilkan`} />
        <SummaryCard label="Page Size" value={PAGE_SIZE} description="Jumlah data per halaman" />
      </section>

      {/* POSTS */}
      <section className="min-w-0 overflow-hidden rounded-xl border bg-card">
        <div className="space-y-4 border-b p-4">
          <div>
            <h2 className="font-semibold">All Articles</h2>
            <p className="text-sm text-muted-foreground">
              Cari, filter, dan kelola artikel website.
            </p>
          </div>

          <form action="/admin/posts" method="GET" className="flex flex-col gap-2 lg:flex-row">
            <div className="relative min-w-0 flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                name="q"
                defaultValue={q}
                placeholder="Search title, excerpt, SEO description..."
                className="h-10 w-full rounded-lg border bg-background pl-9 pr-3 text-sm outline-none transition focus:ring-2 focus:ring-ring"
              />
            </div>
            <select name="category" defaultValue={categoryId} className="h-10 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring">
              <option value="">All Categories</option>
              {categoryOptions.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <select name="status" defaultValue={status} className="h-10 rounded-lg border bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring">
              <option value="all">All Status</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
            <Button type="submit" className="h-10">Apply Filters</Button>
            <Button asChild type="button" variant="outline" className="h-10">
              <Link href="/admin/posts">Reset</Link>
            </Button>
          </form>

          <div className="flex flex-col gap-2 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium">Manage Categories</p>
              <p className="text-xs text-muted-foreground">Tambah kategori artikel baru.</p>
            </div>
            <div className="w-full sm:max-w-md"><NewCategoryForm /></div>
          </div>
          {categories.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <form key={category.id} action={async () => { "use server"; await deleteCategory(category.id) }}>
                  <div className="flex items-center gap-1 rounded-md border bg-muted/30 py-1 pl-2.5 pr-1">
                    <span className="text-xs font-medium">{category.name}</span>
                    <button type="submit" title={`Hapus kategori ${category.name}`} aria-label={`Hapus kategori ${category.name}`} className="rounded p-1 text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </form>
              ))}
            </div>
          )}
        </div>

        {/* DESKTOP TABLE */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-left text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Article</th>
                <th className="px-4 py-3 font-medium">Category</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Author / Date</th>
                <th className="px-4 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {paginatedPosts.map((post) => {
                const isPublished = Boolean(post.publishedAt)
                return (
                  <tr key={post.id} className="transition hover:bg-muted/30">
                    <td className="max-w-[420px] px-4 py-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium">{post.title}</p>
                        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">{post.excerpt || post.metaDescription || "Belum ada ringkasan artikel."}</p>
                        <p className="mt-1 truncate text-xs text-muted-foreground">/blog/{post.slug}</p>
                      </div>
                    </td>
                    <td className="max-w-[190px] px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {post.categories.length ? post.categories.slice(0, 2).map((category) => <Badge key={category.id} variant="secondary" className="font-normal">{category.name}</Badge>) : <span className="text-xs text-muted-foreground">Uncategorized</span>}
                        {post.categories.length > 2 && <Badge variant="outline">+{post.categories.length - 2}</Badge>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={isPublished ? "rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-400" : "rounded-full bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-700 dark:text-amber-400"}>{isPublished ? "Published" : "Draft"}</span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm">{post.author?.name ?? "Admin"}</p>
                      <p className="text-xs text-muted-foreground">{formatDate(post.publishedAt ?? post.createdAt)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-2">
                        {post.slug && <a href={`/blog/${post.slug}`} target="_blank" rel="noreferrer" title="View article" className="inline-flex h-8 w-8 items-center justify-center rounded-md border hover:bg-muted"><Eye className="h-4 w-4" /></a>}
                        <EditPostDialog post={post} categories={categoryOptions} />
                        <form action={async () => { "use server"; await deletePost(post.id) }}>
                          <Button type="submit" variant="outline" size="sm" className="h-8 border-destructive/30 px-3 text-xs text-destructive hover:bg-destructive/10"><Trash2 className="mr-1.5 h-3.5 w-3.5" />Delete</Button>
                        </form>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {paginatedPosts.length === 0 && <tr><td colSpan={5} className="px-4 py-14 text-center"><FileText className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><p className="font-medium">No articles found</p><p className="mt-1 text-sm text-muted-foreground">Coba ubah pencarian atau filter.</p></td></tr>}
            </tbody>
          </table>
        </div>

        {/* MOBILE */}
        <div className="divide-y md:hidden">
          {paginatedPosts.map((post) => <PostRow key={post.id} post={post} categories={categoryOptions} />)}
          {paginatedPosts.length === 0 && <div className="p-10 text-center text-sm text-muted-foreground">No articles found.</div>}
        </div>

        {/* PAGINATION */}
        <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">Showing {startItem}–{endItem} of {filteredCount} articles</p>
          <div className="flex items-center justify-between gap-2 sm:justify-end">
            <Link href={getPostsPageUrl(Math.max(1, currentPage - 1), q, status, categoryId)} aria-disabled={currentPage <= 1} className={`inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm ${currentPage <= 1 ? "pointer-events-none opacity-40" : "hover:bg-muted"}`}><ChevronLeft className="h-4 w-4" />Previous</Link>
            <span className="text-sm tabular-nums">{currentPage} / {totalPages}</span>
            <Link href={getPostsPageUrl(Math.min(totalPages, currentPage + 1), q, status, categoryId)} aria-disabled={currentPage >= totalPages} className={`inline-flex h-9 items-center gap-1 rounded-md border px-3 text-sm ${currentPage >= totalPages ? "pointer-events-none opacity-40" : "hover:bg-muted"}`}>Next<ChevronRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </section>
    </main>
  )
}

function getPostsPageUrl(page: number, q: string, status: string, category: string) {
  const params = new URLSearchParams()
  params.set("page", String(page))
  if (q) params.set("q", q)
  if (status !== "all") params.set("status", status)
  if (category) params.set("category", category)
  return `/admin/posts?${params.toString()}`
}

function SummaryCard({ label, value, description }: { label: string; value: string | number; description: string }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-2 text-2xl font-bold tracking-tight tabular-nums">{typeof value === "number" ? value.toLocaleString("id-ID") : value}</p>
      <p className="mt-1 text-xs text-muted-foreground">{description}</p>
    </div>
  )
}

/* =====================================================
   NEW CATEGORY FORM
===================================================== */

function NewCategoryForm() {
  return (
    <form
      action={async (formData: FormData) => {
        "use server"

        const name = String(formData.get("name") || "").trim()

        if (!name) return

        await createCategory({ name })
      }}
      className="flex min-w-0 flex-col gap-2 sm:flex-row"
    >
      <Input
        name="name"
        placeholder="Contoh: Ruang Karya"
        aria-label="Nama kategori"
        required
        maxLength={80}
        className="min-w-0"
      />

      <Button type="submit" className="w-full shrink-0 sm:w-auto">
        <Plus className="mr-2 h-4 w-4" />
        Tambah
      </Button>
    </form>
  )
}

/* =====================================================
   NEW POST DRAWER
===================================================== */

function NewPostPanel({
  categories,
}: {
  categories: CategoryOption[]
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button type="button" className="w-full shrink-0 sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Buat Artikel
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex h-full w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <SheetHeader className="border-b px-5 py-5 text-left sm:px-6">
          <SheetTitle>Buat Artikel Baru</SheetTitle>

          <SheetDescription>
            Isi informasi, konten, kategori, dan metadata SEO artikel.
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          <PostForm categories={categories} />
        </div>
      </SheetContent>
    </Sheet>
  )
}

/* =====================================================
   POST ROW
===================================================== */

function PostRow({
  post,
  categories,
}: {
  post: PostWithRels
  categories: CategoryOption[]
}) {
  const isPublished = Boolean(post.publishedAt)
  const publishedISO = toISO(post.publishedAt)

  return (
    <article className="flex flex-col gap-4 p-4 transition-colors hover:bg-muted/30 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant={isPublished ? "default" : "secondary"}>
            {isPublished ? "Published" : "Draft"}
          </Badge>

          {post.categories.map((category) => (
            <Badge key={category.id} variant="outline">
              {category.name}
            </Badge>
          ))}
        </div>

        <h3 className="break-words text-base font-semibold leading-snug">
          {post.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span>
            {post.author?.name ?? "Admin"}
          </span>

          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3 w-3" />

            {isPublished && publishedISO ? (
              <time dateTime={publishedISO}>
                {formatDate(post.publishedAt)}
              </time>
            ) : (
              "Belum dipublikasikan"
            )}
          </span>
        </div>

        <p className="line-clamp-2 max-w-3xl break-words text-sm text-muted-foreground">
          {post.excerpt ||
            post.metaDescription ||
            "Belum ada ringkasan artikel."}
        </p>
      </div>

      <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
        <EditPostDialog
          post={post}
          categories={categories}
        />

        <form
          action={async () => {
            "use server"
            await deletePost(post.id)
          }}
          className="w-full sm:w-auto"
        >
          <Button
            type="submit"
            variant="outline"
            size="sm"
            className="w-full text-destructive hover:bg-destructive/10 hover:text-destructive sm:w-auto"
            title={`Hapus ${post.title}`}
            aria-label={`Hapus ${post.title}`}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            Hapus
          </Button>
        </form>
      </div>
    </article>
  )
}

/* =====================================================
   EDIT POST DRAWER
===================================================== */

function EditPostDialog({
  post,
  categories,
}: {
  post: PostWithRels
  categories: CategoryOption[]
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="w-full sm:w-auto"
        >
          <Pencil className="mr-2 h-4 w-4" />
          Edit
        </Button>
      </SheetTrigger>

      <SheetContent
        side="right"
        className="flex h-full w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-2xl"
      >
        <SheetHeader className="border-b px-5 py-5 text-left sm:px-6">
          <SheetTitle>Edit Artikel</SheetTitle>

          <SheetDescription className="line-clamp-2">
            Perbarui konten, kategori, dan metadata artikel.
            {" "}
            {post.title}
          </SheetDescription>
        </SheetHeader>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-6 sm:px-6">
          <PostForm
            key={post.id}
            post={post}
            categories={categories}
          />
        </div>
      </SheetContent>
    </Sheet>
  )
}

/* =====================================================
   POST FORM
===================================================== */

function PostForm({
  post,
  categories,
}: {
  post?: PostWithRels
  categories: CategoryOption[]
}) {
  async function action(formData: FormData) {
    "use server"

    const get = (key: string) => String(formData.get(key) || "")

    const categoryIds = formData.getAll("categoryIds").map(String)

    const published = get("published") === "on"

    let coverUrl = get("coverUrl")

    const rawFile = formData.get("file")

    if (rawFile instanceof File && rawFile.size > 0) {
      const fd = new FormData()
      fd.set("file", rawFile)

      const result = await uploadImage(fd)
      coverUrl = result.url
    }

    await upsertPost({
      id: get("id") || undefined,
      title: get("title"),
      excerpt: get("excerpt"),
      contentHtml: get("contentHtml"),
      coverUrl: coverUrl || undefined,
      metaTitle: get("metaTitle"),
      metaDescription: get("metaDescription"),
      metaKeywords: get("metaKeywords"),
      categoryIds,
      published,
      slug: get("slug"),
    })
  }

  return (
    <form action={action} className="space-y-6">
      <input
        type="hidden"
        name="id"
        value={post?.id ?? ""}
        readOnly
      />

      {/* BASIC INFORMATION */}

      <section className="space-y-4">
        <div>
          <h4 className="font-medium">
            Informasi Artikel
          </h4>

          <p className="text-sm text-muted-foreground">
            Informasi utama yang ditampilkan pada website.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <FormField label="Judul Artikel" required>
            <Input
              name="title"
              defaultValue={post?.title ?? ""}
              placeholder="Masukkan judul artikel"
              required
            />
          </FormField>

          <FormField label="Slug">
            <Input
              name="slug"
              defaultValue={post?.slug ?? ""}
              placeholder="otomatis dari judul"
            />
          </FormField>
        </div>

        <FormField label="Ringkasan Artikel">
          <Textarea
            name="excerpt"
            defaultValue={post?.excerpt ?? ""}
            placeholder="Tulis ringkasan artikel..."
            rows={3}
          />
        </FormField>
      </section>

      <Separator />

      {/* SEO */}

      <section className="space-y-4">
        <div>
          <h4 className="font-medium">
            Search Engine Optimization
          </h4>

          <p className="text-sm text-muted-foreground">
            Atur metadata untuk membantu artikel ditemukan melalui mesin pencari.
          </p>
        </div>

        <FormField label="Meta Title">
          <Input
            name="metaTitle"
            defaultValue={post?.metaTitle ?? post?.title ?? ""}
            placeholder="Judul SEO artikel"
          />
        </FormField>

        <FormField label="Meta Keywords">
          <Input
            name="metaKeywords"
            defaultValue={formatMetaKeywords(post?.metaKeywords)}
            placeholder="nextjs, web development, teknologi"
          />
        </FormField>

        <FormField label="Meta Description">
          <Textarea
            name="metaDescription"
            defaultValue={post?.metaDescription ?? ""}
            placeholder="Deskripsi untuk hasil pencarian Google..."
            rows={3}
          />
        </FormField>
      </section>

      <Separator />

      {/* MEDIA */}

      <section className="space-y-4">
        <div>
          <h4 className="font-medium">
            Media Artikel
          </h4>

          <p className="text-sm text-muted-foreground">
            Masukkan URL cover atau unggah gambar baru.
          </p>
        </div>

        <FormField label="Cover Image URL">
          <Input
            name="coverUrl"
            defaultValue={post?.coverUrl ?? ""}
            placeholder="https://example.com/image.jpg"
          />
        </FormField>

        <FormField label="Upload Cover">
          <Input
            type="file"
            name="file"
            accept="image/jpeg,image/png,image/webp"
            className="cursor-pointer file:mr-3 file:rounded-md file:border-0 file:bg-muted file:px-3 file:py-1 file:text-sm file:font-medium"
          />

          <p className="text-xs text-muted-foreground">
            Format gambar JPG, PNG, atau WebP. Validasi ukuran dilakukan oleh server.
          </p>
        </FormField>
      </section>

      <Separator />

      {/* CATEGORIES */}

      <section className="space-y-3">
        <div>
          <h4 className="font-medium">
            Kategori
          </h4>

          <p className="text-sm text-muted-foreground">
            Pilih satu atau lebih kategori untuk artikel ini.
          </p>
        </div>

        {categories.length > 0 ? (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const checked = post?.categories.some(
                (item) => item.id === category.id
              )

              return (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
                >
                  <input
                    type="checkbox"
                    name="categoryIds"
                    value={category.id}
                    defaultChecked={!!checked}
                    className="h-4 w-4 accent-primary"
                  />

                  <span className="break-words text-sm font-medium">
                    {category.name}
                  </span>
                </label>
              )
            })}
          </div>
        ) : (
          <p className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            Belum ada kategori. Tambahkan kategori sebelum mengelompokkan artikel.
          </p>
        )}
      </section>

      <Separator />

      {/* CONTENT */}

      <section className="space-y-3">
        <div>
          <h4 className="font-medium">
            Konten Artikel
          </h4>

          <p className="text-sm text-muted-foreground">
            Tulis dan format isi artikel menggunakan editor.
          </p>
        </div>

        <Editor
          name="contentHtml"
          defaultValue={post?.content ?? ""}
          uploadAction={uploadImage}
        />
      </section>

      <Separator />

      {/* PUBLISH */}

      <section className="flex flex-col gap-4 rounded-lg border border-border bg-muted/30 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium">
            Status Publikasi
          </p>

          <p className="text-xs text-muted-foreground">
            Aktifkan untuk menampilkan artikel di website.
          </p>
        </div>

        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            name="published"
            defaultChecked={!!post?.publishedAt}
            className="h-4 w-4 accent-primary"
          />

          <span className="text-sm font-medium">
            Publish artikel
          </span>
        </label>
      </section>

      {/* SUBMIT */}

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-5 sm:flex-row sm:justify-end">
        <Button
          type="submit"
          className="w-full sm:w-auto"
        >
          {post ? "Simpan Perubahan" : "Buat Artikel"}
        </Button>
      </div>
    </form>
  )
}

/* =====================================================
   FORM FIELD
===================================================== */

function FormField({
  label,
  required,
  children,
}: {
  label: string
  required?: boolean
  children: ReactNode
}) {
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium">
        {label}

        {required && (
          <span className="ml-1 text-destructive">
            *
          </span>
        )}
      </p>

      {children}
    </div>
  )
}
