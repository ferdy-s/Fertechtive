
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { Metadata } from "next";

import LightboxGallery from "@/components/LightboxGallery";
import ProjectContentRenderer from "@/components/portfolio/ProjectContentRenderer";

/* =================== Constants =================== */

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://fertechtive.vercel.app";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PORTFOLIO_COLLECTION_ID = `${SITE_URL}/portfolio#collection`;

/* =================== Helpers =================== */

const safeDesc = (value?: string | null) =>
  value?.trim() ? value.trim().slice(0, 160) : "";

const safeTitle = (value?: string | null) =>
  value?.trim() ? value.trim().slice(0, 70) : "";

const toAbsoluteUrl = (value?: string | null) => {
  if (!value) {
    return `${SITE_URL}/default-cover.jpg`;
  }

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  return value.startsWith("/")
    ? `${SITE_URL}${value}`
    : `${SITE_URL}/${value}`;
};

const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

/* =================== Metadata =================== */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const project = await prisma.project.findUnique({
    where: { slug },
    select: {
      slug: true,
      title: true,
      description: true,
      metaTitle: true,
      metaDescription: true,
      ogImage: true,
      thumbnailUrl: true,
      published: true,
      publishedAt: true,
    },
  });

  if (
    !project ||
    !project.published ||
    !project.publishedAt
  ) {
    return {
      title: {
        absolute: "Project Tidak Ditemukan | Fertechtive",
      },
      description: "Project yang Anda cari tidak tersedia.",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonical = `${SITE_URL}/portfolio/${project.slug}`;

  const title =
    safeTitle(project.metaTitle || project.title) ||
    "Portfolio | Fertechtive";

  const description =
    safeDesc(project.metaDescription || project.description) ||
    "Project portfolio Ferdy Salsabilla di Fertechtive.";

  const image = toAbsoluteUrl(
    project.ogImage ||
      project.thumbnailUrl ||
      "/default-cover.jpg"
  );

  return {
    metadataBase: new URL(SITE_URL),

    title: {
      absolute: title,
    },

    description,

    alternates: {
      canonical,
    },

    robots: {
      index: true,
      follow: true,

      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      type: "website",
      url: canonical,
      title,
      description,
      siteName: "Fertechtive",
      locale: "id_ID",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

/* =================== PAGE =================== */

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const project = await prisma.project.findUnique({
    where: { slug },
  });

  if (
    !project ||
    !project.published ||
    !project.publishedAt
  ) {
    return notFound();
  }

  /* =================== Project Data =================== */

  const title =
    typeof project.title === "string"
      ? project.title
      : "";

  const category =
    typeof project.category === "string"
      ? project.category
      : "";

  const description =
    typeof project.description === "string"
      ? project.description
      : "";

  const tags = Array.isArray(project.tags)
    ? project.tags.map(String)
    : [];

  const html =
    typeof project.content === "string"
      ? project.content
      : "";

  const images = Array.isArray(project.images)
    ? project.images
    : [];

  const cover =
    project.thumbnailUrl ||
    images[0] ||
    "/default-cover.jpg";

  const coverUrl = toAbsoluteUrl(cover);

  const gallery = images;

  const canonical = `${SITE_URL}/portfolio/${project.slug}`;

  /* =================== Structured Data =================== */

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${canonical}#project`,

    name: title,
    description,
    url: canonical,
    image: [coverUrl],
    inLanguage: "id-ID",

    isPartOf: {
      "@id": PORTFOLIO_COLLECTION_ID,
    },

    author: {
      "@id": PERSON_ID,
    },

    creator: {
      "@id": PERSON_ID,
    },

    ...(project.createdAt
      ? {
          dateCreated: project.createdAt.toISOString(),
        }
      : {}),

    datePublished: project.publishedAt.toISOString(),

    ...(category
      ? {
          genre: category,
        }
      : {}),

    keywords:
      tags.length > 0
        ? tags.join(", ")
        : undefined,
  };

  /* =================== Breadcrumb =================== */

  const breadcrumbData = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",

    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Portfolio",
        item: `${SITE_URL}/portfolio`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: title,
        item: canonical,
      },
    ],
  };

  /* =================== PAGE =================== */

  return (
    <section className="relative min-h-screen overflow-hidden bg-black text-white antialiased">

      {/* Background */}

      <div className="absolute inset-0 -z-20 bg-gradient-to-b from-black via-[#080808] to-black" />

      <div
        aria-hidden
        className="
          absolute inset-0 -z-10 opacity-[0.035]
          [background-image:linear-gradient(to_right,rgba(255,255,255,.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,.35)_1px,transparent_1px)]
          [background-size:32px_32px]
        "
      />

      {/* =================== HERO =================== */}

      <header className="mx-auto max-w-[1400px] px-5 pb-8 pt-24 sm:px-8 sm:pt-28 md:px-10 md:pb-10 md:pt-40">

        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-10">

          {/* TEXT */}

          <div className="lg:col-span-5">

            {category ? (
              <span
                className="
                  inline-flex rounded-full
                  border border-white/10
                  bg-white/[0.04]
                  px-3 py-1
                  text-xs font-medium uppercase tracking-wide
                  text-white/60
                "
              >
                {category}
              </span>
            ) : null}

            <h1
              className="
                mt-4
                text-[32px] font-semibold leading-[1.08]
                tracking-tight text-white
                sm:text-[40px]
                lg:text-[54px]
              "
            >
              {title}
            </h1>

            {description ? (
              <p
                className="
                  mt-4 max-w-[520px]
                  text-[15px] leading-relaxed
                  text-white/65
                  sm:text-base
                "
              >
                {description}
              </p>
            ) : null}

            {/* TAGS */}

            {tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {tags.map((tag, index) => (
                  <span
                    key={`${tag}-${index}`}
                    className="
                      rounded-full
                      border border-white/[0.08]
                      bg-[#151515]
                      px-3.5 py-1.5
                      text-[11px] font-medium
                      text-white/65
                      transition-colors
                      hover:bg-[#202020]
                      hover:text-white
                    "
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* COVER IMAGE */}

          <div className="mt-2 lg:col-span-7 lg:mt-0">

            <figure
              className="
                relative aspect-[14/9]
                overflow-hidden rounded-2xl
                border border-white/10
                bg-[#111111]
                shadow-[0_30px_80px_-45px_rgba(255,255,255,0.08)]
                sm:rounded-3xl
              "
            >
              <Image
                src={cover}
                alt={title}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 800px"
                className="object-cover transition-transform duration-700 hover:scale-[1.02]"
              />
            </figure>

          </div>

          {/* GALLERY */}

          {gallery.length > 0 && (
            <div className="mt-2 lg:col-span-12 lg:mt-4">
              <div className="mx-auto max-w-[1400px]">
                <LightboxGallery
                  gallery={gallery}
                  title={title}
                />
              </div>
            </div>
          )}

        </div>
      </header>

      {/* =================== PROJECT CONTENT =================== */}

      <main
        className="
          mx-auto max-w-[1250px]
          px-5 pb-16
          sm:px-8 sm:pb-20
          lg:px-14
        "
      >
        {html ? (
          <ProjectContentRenderer content={html} />
        ) : (
          <p className="mt-9 text-center text-sm text-white/40">
            Konten proyek ini belum diisi.
          </p>
        )}
      </main>

      {/* =================== STRUCTURED DATA =================== */}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(structuredData),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(breadcrumbData),
        }}
      />

    </section>
  );
}
