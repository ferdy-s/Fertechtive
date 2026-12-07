
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";

import {
  CATEGORY_LIST,
  type CategoryValue,
  type CategoryOrAll,
  deriveCategory,
} from "@/lib/categories";

import PortfolioClient from "./PortfolioClient";

/* =====================================================
   GLOBAL CONFIGURATION
===================================================== */

export const dynamic = "force-dynamic";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://fertechtive.vercel.app"
).replace(/\/$/, "");

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const PAGE_URL = `${SITE_URL}/portfolio`;

const OG_IMAGE =
  `${SITE_URL}/portfolio_fertechtive_ferdy_salsabilla.webp`;

const PAGE_SIZE = 6;

/* =====================================================
   SEO CONFIGURATION
===================================================== */

const title =
  "Portfolio Ferdy Salsabilla | Full Stack Developer";

const description =
  "Jelajahi portfolio Ferdy Salsabilla, Full Stack Developer Indonesia dengan karya pengembangan website, aplikasi, UI/UX Design, dan solusi digital yang berfokus pada performa, skalabilitas, dan pengalaman pengguna.";

/* =====================================================
   HELPERS
===================================================== */

function getFirstParam(
  value: string | string[] | undefined
): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/* =====================================================
   SEO METADATA
===================================================== */

export async function generateMetadata({
  searchParams,
}: {
  searchParams?: Promise<
    Record<string, string | string[] | undefined>
  >;
}): Promise<Metadata> {
  const params = await searchParams;

  const rawCategory = getFirstParam(params?.category);
  const rawPage = getFirstParam(params?.page);

  const hasCategory =
    typeof rawCategory === "string" &&
    rawCategory.trim() !== "" &&
    rawCategory.toLowerCase() !== "all";

  const hasPage =
    typeof rawPage === "string" &&
    rawPage.trim() !== "" &&
    rawPage !== "1";

  const isFilteredOrPaginated =
    hasCategory || hasPage;

  return {
    metadataBase: new URL(SITE_URL),

    // Absolute mencegah template title global
    // menambahkan suffix Fertechtive sekali lagi.
    title: {
      absolute: title,
    },

    description,

    alternates: {
      canonical: PAGE_URL,
    },

    robots: {
      index: !isFilteredOrPaginated,
      follow: true,

      googleBot: {
        index: !isFilteredOrPaginated,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      type: "website",
      locale: "id_ID",
      url: PAGE_URL,
      siteName: "Fertechtive",

      title,
      description,

      images: [
        {
          url: OG_IMAGE,
          width: 1200,
          height: 630,
          alt: "Portfolio Ferdy Salsabilla - Full Stack Developer",
        },
      ],
    },

    twitter: {
      card: "summary_large_image",

      title,
      description,

      images: [OG_IMAGE],
    },
  };
}

/* =====================================================
   TYPES
===================================================== */

type ProjectLike = {
  id: string;
  slug: string;
  title?: string | null;
  description?: string | null;
  createdAt?: Date | string | null;
  thumbnailUrl?: string | null;
  categoryDerived?: CategoryValue;
};

type Totals = Record<"all" | CategoryValue, number>;

/* =====================================================
   PAGE
===================================================== */

export default async function Page({
  searchParams,
}: {
  searchParams?: Promise<
    Record<string, string | string[] | undefined>
  >;
}) {
  /* ============================================
     PERFORMANCE MONITORING
  ============================================ */

  const pageStart = performance.now();

  /* ============================================
     SEARCH PARAMS
  ============================================ */

  const params = await searchParams;

  /* ============================================
     CATEGORY
  ============================================ */

  const rawCategory = getFirstParam(params?.category);

  const active = rawCategory?.toLowerCase() as
    | CategoryOrAll
    | undefined;

  const selected: CategoryOrAll =
    CATEGORY_LIST.find(
      (category) =>
        category.value === (active ?? "all")
    )?.value ?? "all";

  /* ============================================
     PAGINATION
  ============================================ */

  const rawPage = getFirstParam(params?.page);

  const pageFromQuery = Number.parseInt(
    rawPage || "1",
    10
  );

  const pageSafe =
    Number.isFinite(pageFromQuery) &&
    pageFromQuery > 0
      ? pageFromQuery
      : 1;

  /* ============================================
     DATABASE QUERY
  ============================================ */

  const dbStart = performance.now();

  const allRaw = await prisma.project.findMany({
    where: {
      published: true,
    },

    orderBy: [
      {
        createdAt: "desc",
      },
      {
        id: "desc",
      },
    ],
  });

  const dbDuration = performance.now() - dbStart;

  console.log(
    `[Portfolio Performance] DB query: ${dbDuration.toFixed(2)}ms`
  );

  /* ============================================
     DATA PROCESSING
  ============================================ */

  const processingStart = performance.now();

  const enriched: ProjectLike[] = allRaw.map(
    (project) => ({
      ...project,
      categoryDerived: deriveCategory(project),
    })
  );

  const filtered =
    selected === "all"
      ? enriched
      : enriched.filter(
          (project) =>
            project.categoryDerived === selected
        );

  /* ============================================
     CATEGORY TOTALS
  ============================================ */

  const totals: Totals = {
    all: enriched.length,
    programming: 0,
    uiux: 0,
    graphic: 0,
    marketing: 0,
  };

  enriched.forEach((project) => {
    if (project.categoryDerived) {
      totals[project.categoryDerived]++;
    }
  });

  /* ============================================
     PAGINATION
  ============================================ */

  const totalItems = filtered.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / PAGE_SIZE)
  );

  const currentPage = Math.min(
    Math.max(1, pageSafe),
    totalPages
  );

  const start =
    (currentPage - 1) * PAGE_SIZE;

  const items = filtered.slice(
    start,
    start + PAGE_SIZE
  );

  const processingDuration =
    performance.now() - processingStart;

  console.log(
    `[Portfolio Performance] Processing: ${processingDuration.toFixed(2)}ms`
  );

  /* ============================================
     STRUCTURED DATA
     CollectionPage -> WebSite + Person
  ============================================ */

  const structuredData = {
    "@context": "https://schema.org",

    "@type": "CollectionPage",

    "@id": `${PAGE_URL}#collection`,

    name: "Portfolio Ferdy Salsabilla",

    description,

    url: PAGE_URL,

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
  };

  /* ============================================
     PERFORMANCE RESULT
  ============================================ */

  const totalDuration =
    performance.now() - pageStart;

  console.log(
    `[Portfolio Performance] Total: ${totalDuration.toFixed(2)}ms`
  );

  /* ============================================
     RESPONSE
  ============================================ */

  return (
    <>
      <PortfolioClient
        items={items}
        totals={totals}
        selected={selected}
        currentPage={currentPage}
        totalPages={totalPages}
      />

      {/* PORTFOLIO STRUCTURED DATA */}
      <script
        id="portfolio-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(structuredData),
        }}
      />
    </>
  );
}
