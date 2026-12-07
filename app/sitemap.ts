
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
          publishedAt: {
            not: null,
          },
        },

        select: {
          slug: true,
          title: true,
          description: true,
          category: true,
          tags: true,
          updatedAt: true,
          publishedAt: true,
        },

        orderBy: [
          {
            updatedAt: "desc",
          },
          {
            slug: "asc",
          },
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
          {
            publishedAt: "desc",
          },
          {
            slug: "asc",
          },
        ],
      }),
    ]);

    /* ================================================
       PROJECT DETAIL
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
      .filter(
        (category) => category.value !== "all",
      )
      .map(
        (category) => category.value as CategoryValue,
      );

    const categoryEntries: MetadataRoute.Sitemap =
      categoryValues.flatMap((category) => {
        const categoryProjects = categorizedProjects.filter(
          (project) => project.categoryDerived === category,
        );

        // Jangan masukkan kategori yang belum memiliki proyek.
        if (categoryProjects.length === 0) {
          return [];
        }

        const latestUpdatedAt = categoryProjects.reduce(
          (latest, project) => {
            if (
              !latest ||
              project.updatedAt > latest
            ) {
              return project.updatedAt;
            }

            return latest;
          },
          undefined as Date | undefined,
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
       BLOG DETAIL
    ================================================ */

    const blogEntries: MetadataRoute.Sitemap = posts.map(
      (post) => ({
        url: `${SITE_URL}/blog/${post.slug}`,
        lastModified: post.publishedAt ?? post.createdAt,
        changeFrequency: "daily",
        priority: 0.8,
      }),
    );

    /* ================================================
       LISTING LAST MODIFIED
    ================================================ */

    const latestProjectUpdatedAt =
      projects[0]?.updatedAt ?? undefined;

    const latestPostPublishedAt =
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
        lastModified: latestPostPublishedAt,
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
