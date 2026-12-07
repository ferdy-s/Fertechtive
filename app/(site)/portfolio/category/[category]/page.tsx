
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/prisma";
import PortfolioClient from "../../PortfolioClient";

import {
  CATEGORY_LIST,
  deriveCategory,
  labelForCategory,
  type CategoryValue,
  type CategoryOrAll,
} from "@/lib/categories";

/* ================= CONSTANTS ================= */

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://fertechtive.vercel.app";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const PORTFOLIO_COLLECTION_ID = `${SITE_URL}/portfolio#collection`;

const PAGE_SIZE = 6;

/* ================= TYPES ================= */

type ProjectLike = {
  id: string;
  slug: string;
  title?: string | null;
  description?: string | null;
  createdAt?: Date | string | null;
  tags?: string[] | null;
  category?: string | null;
  thumbnailUrl?: string | null;
  published?: boolean | null;
  categoryDerived?: CategoryValue;
};

type Totals = Record<"all" | CategoryValue, number>;

/* ================= HELPERS ================= */

function getCategory(value: string): CategoryValue | null {
  const normalized = value.trim().toLowerCase();

  const category = CATEGORY_LIST.find(
    (item) => item.value === normalized,
  );

  if (!category || category.value === "all") {
    return null;
  }

  return category.value;
}

function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function getCategoryDescription(category: CategoryValue): string {
  const label = labelForCategory(category);

  return `Kumpulan proyek ${label} karya Ferdy Salsabilla, mencakup project, eksperimen, dan karya digital yang terdokumentasi di Fertechtive.`;
}

/* ================= SEO ================= */

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;

  const selected = getCategory(category);

  if (!selected) {
    return {
      title: {
        absolute: "Kategori Portfolio Tidak Ditemukan | Fertechtive",
      },
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const label = labelForCategory(selected);

  const canonical =
    `${SITE_URL}/portfolio/category/${selected}`;

  const title =
    `${label} - Portfolio Ferdy Salsabilla`;

  const description =
    getCategoryDescription(selected);

  return {
    metadataBase: new URL(SITE_URL),

    title: {
      absolute: title,
    },

    description,

    alternates: {
      canonical,
    },

    openGraph: {
      type: "website",
      locale: "id_ID",
      url: canonical,
      siteName: "Fertechtive",
      title,
      description,
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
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
  };
}

/* ================= PAGE ================= */

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  const selected = getCategory(category);

  if (!selected) {
    return notFound();
  }

  const label = labelForCategory(selected);

  const canonical =
    `${SITE_URL}/portfolio/category/${selected}`;

  const description =
    getCategoryDescription(selected);

  /* ================= DATABASE ================= */

  const projectsRaw = await prisma.project.findMany({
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

  const projects =
    projectsRaw as unknown as ProjectLike[];

  /* ================= CATEGORY PROCESSING ================= */

  const enriched: ProjectLike[] = projects.map((project) => ({
    ...project,
    categoryDerived: deriveCategory(project),
  }));

  /* ================= FILTER ================= */

  const filtered = enriched.filter(
    (project) => project.categoryDerived === selected,
  );

  /* ================= TOTALS ================= */

  const totals: Totals = {
    all: enriched.length,
    programming: 0,
    uiux: 0,
    graphic: 0,
    marketing: 0,
  };

  for (const project of enriched) {
    if (project.categoryDerived) {
      totals[project.categoryDerived] += 1;
    }
  }

  /* ================= PAGINATION ================= */

  const totalItems = filtered.length;

  const totalPages = Math.max(
    1,
    Math.ceil(totalItems / PAGE_SIZE),
  );

  const currentPage = 1;

  const items = filtered.slice(0, PAGE_SIZE);

  /* ================= STRUCTURED DATA ================= */

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",

    "@id": `${canonical}#collection`,

    name: `${label} - Portfolio Ferdy Salsabilla`,

    description,

    url: canonical,

    inLanguage: "id-ID",

    isPartOf: {
      "@id": PORTFOLIO_COLLECTION_ID,
    },

    author: {
      "@id": PERSON_ID,
    },

    publisher: {
      "@id": PERSON_ID,
    },

    mainEntity: {
      "@id": `${canonical}#project-list`,
    },

    about: {
      "@id": PERSON_ID,
    },
  };

  /* ================= PROJECT LIST STRUCTURED DATA ================= */

  const projectListStructuredData = {
    "@context": "https://schema.org",
    "@type": "ItemList",

    "@id": `${canonical}#project-list`,

    name: `Daftar Proyek ${label}`,

    numberOfItems: totalItems,

    itemListOrder: "https://schema.org/ItemListOrderDescending",

    itemListElement: items.map((project, index) => ({
      "@type": "ListItem",
      position: index + 1,

      url: `${SITE_URL}/portfolio/${project.slug}`,

      name: project.title || "Portfolio Project",
    })),
  };

  /* ================= RENDER ================= */

  return (
    <>
      <PortfolioClient
        items={items}
        totals={totals}
        selected={selected as CategoryOrAll}
        currentPage={currentPage}
        totalPages={totalPages}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(structuredData),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(projectListStructuredData),
        }}
      />
    </>
  );
}
