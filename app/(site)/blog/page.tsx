
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import type { Category } from "@prisma/client";
import Image from "next/image";
import Link from "next/link";
import BlogListClient from "./BlogListClient";
import type { Metadata } from "next";

/* ================= Types & Utils ================= */

type Published = Date | string | null;

type Post = {
  id: string;
  slug: string;
  title: string | null;
  excerpt: string | null;
  coverUrl?: string | null;
  thumbnailUrl?: string | null;
  publishedAt: Published;
  author?: { name?: string | null } | null;
  categories?: Category[];
};

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://fertechtive.vercel.app";

const SITE_NAME = "Fertechtive";
const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const BLOG_URL = `${SITE_URL}/blog`;
const OG_IMAGE = `${SITE_URL}/catatan_ferdy_salsabilla.webp`;

const BLOG_TITLE = "Blog Ferdy Salsabilla | Full Stack Developer";

const BLOG_DESCRIPTION =
  "Baca catatan Ferdy Salsabilla seputar Full Stack Development, software engineering, UI/UX Design, dan pengembangan produk digital.";

const BLOG_OG_TITLE = "Catatan Digital dan Software Engineering";

const BLOG_OG_DESCRIPTION =
  "Insight, pengalaman, dan pembahasan seputar Full Stack Development, UI/UX, serta pengembangan produk digital.";

const POSTS_PER_PAGE = 5;

const coverOf = (post: Post) =>
  post.coverUrl || post.thumbnailUrl || "";

const toDate = (date?: Published) =>
  date
    ? typeof date === "string"
      ? new Date(date)
      : date
    : undefined;

const toISO = (date?: Published) => {
  const parsedDate = toDate(date);

  return parsedDate && !Number.isNaN(parsedDate.getTime())
    ? parsedDate.toISOString()
    : undefined;
};

const fmtDate = (date?: Published) => {
  const parsedDate = toDate(date);

  return parsedDate && !Number.isNaN(parsedDate.getTime())
    ? parsedDate.toLocaleDateString("id-ID", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "-";
};

const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

const getAuthorSchema = (authorName?: string | null) => {
  const name = authorName?.trim() || "Ferdy Salsabilla";

  if (name.toLowerCase() === "ferdy salsabilla") {
    return {
      "@id": PERSON_ID,
    };
  }

  return {
    "@type": "Person",
    name,
  };
};

/* ================= Caching ================= */

export const revalidate = 3600;

/* ================= SEO Metadata ================= */

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    cat?: string;
    page?: string;
  }>;
}): Promise<Metadata> {
  const params = await searchParams;

  const q = params.q?.trim() ?? "";
const cat = params.cat?.trim().toLowerCase() ?? "all";
const page = params.page?.trim() ?? "1";

// Hanya pencarian internal yang menggunakan noindex.
const hasSearchQuery = Boolean(q);

// Susun canonical berdasarkan kategori dan pagination.
const canonicalParams = new URLSearchParams();

if (cat !== "all") {
  canonicalParams.set("cat", cat);
}

if (page !== "1") {
  canonicalParams.set("page", page);
}

if (q) {
  canonicalParams.set("q", q);
}

const canonicalUrl = canonicalParams.size
  ? `${BLOG_URL}?${canonicalParams.toString()}`
  : BLOG_URL;

  return {
    metadataBase: new URL(SITE_URL),

    title: {
      absolute: BLOG_TITLE,
    },

    description: BLOG_DESCRIPTION,

    keywords: [
      "Blog Ferdy Salsabilla",
      "Full Stack Developer",
      "Software Engineering",
      "Web Development",
      "Frontend Development",
      "Backend Development",
      "UI UX Design",
      "Digital Product Development",
    ],

   alternates: {
  canonical: canonicalUrl,
},

    authors: [
      {
        name: "Ferdy Salsabilla",
        url: `${SITE_URL}/about`,
      },
    ],

    creator: "Ferdy Salsabilla",
    publisher: SITE_NAME,

    openGraph: {
      type: "website",
      locale: "id_ID",
      url: BLOG_URL,
      siteName: SITE_NAME,
      title: BLOG_OG_TITLE,
      description: BLOG_OG_DESCRIPTION,
      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: "Catatan digital Ferdy Salsabilla - Fertechtive",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title: BLOG_OG_TITLE,
      description: BLOG_OG_DESCRIPTION,
      images: [OG_IMAGE],
    },

    robots: {
  index: !hasSearchQuery,
  follow: true,

  googleBot: {
    index: !hasSearchQuery,
    follow: true,
    "max-image-preview": "large",
    "max-video-preview": -1,
    "max-snippet": -1,
  },
},
  };
}

/* ================= Page ================= */

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    cat?: string;
    page?: string;
  }>;
}) {
  /* ================= SEARCH PARAMS ================= */

  const {
    q: rawQ,
    cat: rawCat,
    page: rawPage,
  } = await searchParams;

  const q = (rawQ ?? "").trim();
  const cat = (rawCat ?? "all").toLowerCase();

  const parsedPage = Number.parseInt(rawPage ?? "1", 10);

  const currentPage =
    Number.isInteger(parsedPage) && parsedPage >= 1
      ? parsedPage
      : 1;

  /* ================= PAGINATION ================= */

  const skip = (currentPage - 1) * POSTS_PER_PAGE;

  const buildUrl = (page: number) => {
    const params = new URLSearchParams();

    if (q) {
      params.set("q", q);
    }

    if (cat !== "all") {
      params.set("cat", cat);
    }

    if (page > 1) {
      params.set("page", page.toString());
    }

    const queryString = params.toString();

    return `/blog${queryString ? `?${queryString}` : ""}`;
  };

  /* ================= WHERE FILTER ================= */

  const where: Prisma.PostWhereInput = {
    publishedAt: {
      not: null,
    },
  };

  if (q) {
    where.OR = [
      {
        title: {
          contains: q,
          mode: Prisma.QueryMode.insensitive,
        },
      },
      {
        excerpt: {
          contains: q,
          mode: Prisma.QueryMode.insensitive,
        },
      },
    ];
  }

  if (cat !== "all") {
    where.categories = {
      some: {
        slug: cat,
      },
    };
  }

  /* ================= DATABASE QUERY ================= */

  const [posts, totalCount, categories] = await Promise.all([
    prisma.post.findMany({
      where,
      include: {
        author: true,
        categories: true,
      },
      orderBy: [
        {
          publishedAt: "desc",
        },
        {
          id: "desc",
        },
      ],
      skip,
      take: POSTS_PER_PAGE,
    }),

    prisma.post.count({
      where,
    }),

    prisma.category.findMany({
      select: {
        id: true,
        name: true,
        slug: true,
      },
      orderBy: {
        name: "asc",
      },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / POSTS_PER_PAGE);

  /* ================= DATA PREP ================= */

  const typedPosts = posts as unknown as Post[];

  const [featured, ...rest] = typedPosts;

  /* ================= BLOG JSON-LD ================= */

  const blogStructuredData = {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${BLOG_URL}#blog`,

    name: BLOG_TITLE,
    description: BLOG_DESCRIPTION,
    url: BLOG_URL,
    inLanguage: "id-ID",

    isPartOf: {
      "@id": WEBSITE_ID,
    },

    author: {
      "@id": PERSON_ID,
    },

    publisher: {
      "@id": PERSON_ID,
    },

    blogPost: typedPosts.map((post) => {
      const postUrl = `${BLOG_URL}/${post.slug}`;
      const publishedDate = toISO(post.publishedAt);
      const cover = coverOf(post);

      return {
        "@type": "BlogPosting",
        "@id": `${postUrl}#article`,

        headline: post.title ?? undefined,
        description: post.excerpt ?? undefined,

        url: postUrl,

        mainEntityOfPage: {
          "@type": "WebPage",
          "@id": postUrl,
        },

        author: getAuthorSchema(post.author?.name),

        publisher: {
          "@id": PERSON_ID,
        },

        datePublished: publishedDate,
        dateModified: publishedDate,

        image: cover || undefined,
        inLanguage: "id-ID",

        keywords: post.categories?.map(
          (category) => category.name
        ),
      };
    }),
  };

  return (
    <main
      className="relative isolate min-h-screen overflow-hidden bg-black text-white"
      aria-label="Halaman Blog"
    >
      {/* ================= BACKGROUND ================= */}

      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute inset-0 bg-[radial-gradient(900px_500px_at_50%_0%,rgba(255,255,255,0.025),transparent_65%)]" />

        <div
          className="absolute inset-0 opacity-[0.018]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.25) 1px, transparent 1px)",
            backgroundSize: "52px 52px",
            maskImage:
              "radial-gradient(70% 45% at 50% 0%, black 10%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(70% 45% at 50% 0%, black 10%, transparent 75%)",
          }}
        />
      </div>

      <section className="mx-auto max-w-[1520px] px-5 pt-36 pb-10 sm:px-6 md:px-10 md:pt-30 lg:px-16">

        {/* ================= FEATURED ARTICLE ================= */}

        {featured && (
          <article
            className="group mb-6 grid grid-cols-1 overflow-hidden rounded-[32px] border border-white/10 bg-[#0A0A0A] transition-all hover:border-white/20 lg:grid-cols-[1.08fr_1fr]"
            aria-labelledby={`post-${featured.id}-title`}
          >
            <Link
              href={`/blog/${featured.slug}`}
              className="contents"
              aria-label={`Baca artikel unggulan: ${
                featured.title ?? "Tanpa judul"
              }`}
            >
              {/* THUMBNAIL */}

              <div className="relative overflow-hidden">
                {coverOf(featured) ? (
                  <Image
                    src={coverOf(featured)}
                    alt={`Sampul artikel: ${
                      featured.title ?? "Tanpa judul"
                    }`}
                    width={1600}
                    height={900}
                    priority
                    fetchPriority="high"
                    sizes="(max-width:1024px) 100vw, 55vw"
                  />
                ) : (
                  <div className="aspect-video w-full bg-neutral-900" />
                )}

                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/55 via-black/10 to-transparent"
                />

                <span className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/50 px-3.5 py-1.5 text-[11px] backdrop-blur">
                  {featured.categories?.[0]?.name ?? "Umum"}
                </span>
              </div>

              {/* TEXT */}

              <div className="flex flex-col justify-center px-6 py-5 sm:px-8 sm:py-6 md:px-10 md:py-8 xl:px-12 xl:py-8">
                <h2
                  id={`post-${featured.id}-title`}
                  className="text-[24px] font-semibold leading-[1.12] sm:text-[28px] md:text-[34px] xl:text-[40px]"
                >
                  {featured.title}
                </h2>

                <p className="mt-3 line-clamp-5 text-sm leading-relaxed text-white/70 sm:mt-4 sm:text-base md:text-lg">
                  {featured.excerpt}
                </p>

                <div className="mt-5 flex items-center gap-2 text-[12px] text-white/60 sm:text-sm">
                  <span>{featured.author?.name ?? "Ferdy Salsabilla"}</span>

                  <span aria-hidden>•</span>

                  <time dateTime={toISO(featured.publishedAt)}>
                    {fmtDate(featured.publishedAt)}
                  </time>
                </div>
              </div>
            </Link>
          </article>
        )}

        {/* ================= SEARCH + CATEGORY ================= */}

        <BlogListClient
          categories={
            categories as Pick<
              Category,
              "id" | "name" | "slug"
            >[]
          }
          total={totalCount}
        />

        {/* ================= ARTICLE LIST ================= */}

        <section id="blog-list" aria-label="Daftar artikel">
          {rest.length > 0 ? (
            <ul
              className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              role="list"
            >
              {rest.map((post) => (
                <li key={post.id} className="list-none">
                  <article
                    className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0A0A] transition-all hover:border-white/20 hover:bg-[#141414]"
                    aria-labelledby={`post-${post.id}-title`}
                  >
                    <Link
                      href={`/blog/${post.slug}`}
                      className="block rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-400/60"
                      aria-label={`Baca artikel: ${
                        post.title ?? "Tanpa judul"
                      }`}
                    >
                      {/* THUMBNAIL */}

                      <div className="relative aspect-video overflow-hidden bg-[#0B1119]">
                        {coverOf(post) ? (
                          <Image
                            src={coverOf(post)}
                            alt={`Sampul artikel: ${
                              post.title ?? "Tanpa judul"
                            }`}
                            fill
                            loading="lazy"
                            sizes="(max-width:768px) 100vw, 25vw"
                            className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                          />
                        ) : (
                          <div
                            aria-hidden
                            className="absolute inset-0 bg-gradient-to-br from-cyan-700/20 to-violet-800/20"
                          />
                        )}

                        {/* CATEGORY */}

                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[11px] text-white/90 backdrop-blur">
                          {post.categories?.[0]?.name ?? "Umum"}
                        </span>
                      </div>

                      {/* CONTENT */}

                      <div className="p-4">
                        <h3
                          id={`post-${post.id}-title`}
                          className="line-clamp-2 text-[16px] font-semibold leading-snug sm:text-[18px]"
                        >
                          {post.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 text-[13px] text-white/70 sm:text-[14px]">
                          {post.excerpt}
                        </p>

                        <div className="mt-3 flex items-center gap-2 text-[12px] text-white/55">
                          <span>{post.author?.name ?? "Ferdy Salsabilla"}</span>

                          <span aria-hidden>•</span>

                          <time dateTime={toISO(post.publishedAt)}>
                            {fmtDate(post.publishedAt)}
                          </time>
                        </div>
                      </div>
                    </Link>
                  </article>
                </li>
              ))}
            </ul>
          ) : (
            <p
              className="py-20 text-center text-white/60"
              role="status"
              aria-live="polite"
            >
              Tidak ada artikel ditemukan.
            </p>
          )}
        </section>

        {/* ================= PAGINATION ================= */}

        {totalPages > 1 && (
          <nav
            className="mt-12 flex justify-center"
            aria-label="Pagination"
          >
            <div className="flex items-center gap-6 rounded-full border border-white/10 bg-white/5 px-6 py-3 backdrop-blur-xl">

              {/* PREVIOUS */}

              {currentPage > 1 ? (
                <Link
                  href={buildUrl(currentPage - 1)}
                  rel="prev"
                  className="text-sm font-medium text-white/70 transition-all duration-200 hover:text-white"
                >
                  ← Previous
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="text-sm font-medium opacity-30"
                >
                  ← Previous
                </span>
              )}

              <div
                className="h-5 w-px bg-white/10"
                aria-hidden="true"
              />

              {/* PAGE INFO */}

              <div className="text-sm text-white/60">
                Page{" "}
                <span className="font-semibold text-white">
                  {currentPage}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-white">
                  {totalPages}
                </span>
              </div>

              <div
                className="h-5 w-px bg-white/10"
                aria-hidden="true"
              />

              {/* NEXT */}

              {currentPage < totalPages ? (
                <Link
                  href={buildUrl(currentPage + 1)}
                  rel="next"
                  className="text-sm font-medium text-white/70 transition-all duration-200 hover:text-white"
                >
                  Next →
                </Link>
              ) : (
                <span
                  aria-disabled="true"
                  className="text-sm font-medium opacity-30"
                >
                  Next →
                </span>
              )}
            </div>
          </nav>
        )}

        {/* ================= BLOG JSON-LD ================= */}

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(blogStructuredData),
          }}
        />
      </section>
    </main>
  );
}
