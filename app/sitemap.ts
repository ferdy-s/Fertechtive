
import { prisma } from "@/lib/prisma";
import type { MetadataRoute } from "next";

import {
  CATEGORY_LIST,
  deriveCategory,
  type CategoryValue,
} from "@/lib/categories";

/* =====================================================
   GLOBAL CONFIGURATION
===================================================== */

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://fertechtive.vercel.app"
).replace(/\/$/, "");

const PAGE_SIZE = 6;

export const revalidate = 3600;

/* =====================================================
   SITEMAP GENERATOR
===================================================== */

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  try {
    /* ================================================
       FETCH PUBLISHED CONTENT
    ================================================ */

    const [projects, posts] = await Promise.all([
      prisma.project.findMany({
        where: {
          published: true,
        },
        select: {
          id: true,
          slug: true,
          title: true,
          description: true,
          category: true,
          tags: true,
          updatedAt: true,
          createdAt: true,
        },
        orderBy: [
          { createdAt: "desc" },
          { id: "desc" },
        ],
      }),

      prisma.post.findMany({
  where: {
    publishedAt: {
      not: null,
    },
  },
  select: {
    slug: true,
    createdAt: true,
    publishedAt: true,
  },
  orderBy: [
    { publishedAt: "desc" },
    { slug: "asc" },
  ],
}),
    ]);

    /* ================================================
       CATEGORY DERIVATION
    ================================================ */

    const categorizedProjects = projects.map((project) => ({
      ...project,
      categoryDerived: deriveCategory({
        category: project.category,
        tags: project.tags,
        title: project.title,
        description: project.description,
      }),
    }));

    /* ================================================
       PORTFOLIO CATEGORY PAGES
    ================================================ */

    const categoryValues = CATEGORY_LIST
      .filter((category) => category.value !== "all")
      .map((category) => category.value as CategoryValue);

    const categoryEntries: MetadataRoute.Sitemap =
      categoryValues.flatMap((category) => {
        const categoryProjects = categorizedProjects.filter(
          (project) => project.categoryDerived === category,
        );

        if (categoryProjects.length === 0) {
          return [];
        }

        const latestUpdatedAt = categoryProjects.reduce(
          (latest, project) =>
            project.updatedAt > latest
              ? project.updatedAt
              : latest,
          categoryProjects[0].updatedAt,
        );

        return [
          {
            url: `${SITE_URL}/portfolio/category/${category}`,
            lastModified: latestUpdatedAt,
            changeFrequency: "weekly" as const,
            priority: 0.7,
          },
        ];
      });

    /* ================================================
       PORTFOLIO DETAIL
    ================================================ */

    const projectEntries: MetadataRoute.Sitemap = projects.map(
      (project) => ({
        url: `${SITE_URL}/portfolio/${project.slug}`,
        lastModified: project.updatedAt,
        changeFrequency: "weekly",
        priority: 0.8,
      }),
    );

    /* ================================================
       PORTFOLIO PAGINATION
       Only main portfolio pagination is indexable.
    ================================================ */

    const totalPortfolioPages = Math.ceil(
      projects.length / PAGE_SIZE,
    );

    const portfolioPaginationEntries: MetadataRoute.Sitemap =
      Array.from(
        { length: Math.max(0, totalPortfolioPages - 1) },
        (_, index) => {
          const pageNumber = index + 2;

          return {
            url: `${SITE_URL}/portfolio/page/${pageNumber}`,
            lastModified: projects[0]?.updatedAt,
            changeFrequency: "weekly" as const,
            priority: 0.7,
          };
        },
      );

    /* ================================================
       BLOG DETAIL
    ================================================ */

   const blogEntries: MetadataRoute.Sitemap = posts.map(
  (post) => ({
    url: `${SITE_URL}/blog/${post.slug}`,
    lastModified: post.publishedAt ?? post.createdAt,
    changeFrequency: "weekly",
    priority: 0.8,
  }),
);

    /* ================================================
       LISTING LAST MODIFIED
    ================================================ */

    const latestProjectUpdatedAt =
      projects[0]?.updatedAt;

    const latestPostUpdatedAt =
  posts[0]?.publishedAt ?? undefined;

    /* ================================================
       STATIC PAGES
    ================================================ */

    const staticEntries: MetadataRoute.Sitemap = [
      {
        url: SITE_URL,
        changeFrequency: "weekly",
        priority: 1.0,
      },
      {
        url: `${SITE_URL}/about`,
        changeFrequency: "monthly",
        priority: 0.8,
      },
      {
        url: `${SITE_URL}/portfolio`,
        lastModified: latestProjectUpdatedAt,
        changeFrequency: "weekly",
        priority: 0.9,
      },
      {
        url: `${SITE_URL}/blog`,
        lastModified: latestPostUpdatedAt,
        changeFrequency: "daily",
        priority: 0.9,
      },
      {
        url: `${SITE_URL}/contact`,
        changeFrequency: "yearly",
        priority: 0.8,
      },
    ];

    /* ================================================
       FINAL SITEMAP
    ================================================ */

    return [
      ...staticEntries,
      ...categoryEntries,
      ...portfolioPaginationEntries,
      ...projectEntries,
      ...blogEntries,
    ];
  } catch (error) {
    console.error("Sitemap generation failed:", error);

    return [
      {
        url: SITE_URL,
        changeFrequency: "weekly",
        priority: 1.0,
      },
      {
        url: `${SITE_URL}/blog`,
        changeFrequency: "daily",
        priority: 0.9,
      },
    ];
  }
}
