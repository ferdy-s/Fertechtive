
"use client";

import Link from "next/link";

import {
  Code2,
  PenTool,
  Palette,
  TrendingUp,
  ArrowUpRight,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

type ProfessionalField = {
  title: string;
  icon: LucideIcon;
  description: string;
  href: string;
};

const professionalFields: ProfessionalField[] = [
  {
    title: "Programming",
    icon: Code2,
    description:
      "Pengembangan software end-to-end mencakup full-stack, mobile, API, database, workflow, serta AI & data.",
    href: "/portfolio/category/programming",
  },
  {
    title: "UI/UX Design",
    icon: PenTool,
    description:
      "Perancangan pengalaman pengguna yang intuitif melalui wireframe, prototype, serta sistem desain yang konsisten.",
    href: "/portfolio/category/uiux",
  },
  {
    title: "Graphic Design",
    icon: Palette,
    description:
      "Pembuatan identitas visual, desain grafis, serta berbagai kebutuhan desain digital untuk brand dan produk.",
    href: "/portfolio/category/graphic",
  },
  {
    title: "Digital Marketing",
    icon: TrendingUp,
    description:
      "Strategi distribusi konten digital, optimasi SEO, serta analisis performa untuk meningkatkan visibilitas produk.",
    href: "/portfolio/category/marketing",
  },
];

export default function Bidang() {
  return (
    <section
      id="bidang"
      aria-labelledby="bidang-heading"
      className="w-full min-w-0"
    >
      {/* Section Header */}
      <header className="max-w-3xl">
        <h2
          id="bidang-heading"
          className="text-3xl font-semibold tracking-tight md:text-4xl"
        >
          Bidang Profesional
        </h2>

        <p className="mt-4 text-[15px] leading-relaxed text-white/65">
          Bidang utama yang menjadi fokus kontribusi saya dalam
          pengembangan produk digital modern. Setiap bidang berikut
          mengarahkan langsung ke portfolio terkait untuk melihat hasil
          karya yang telah saya kerjakan.
        </p>
      </header>

      {/* Professional Fields */}
      <div className="mt-8 grid w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
        {professionalFields.map((field) => {
          const Icon = field.icon;

          return (
            <article
              key={field.title}
              className="
                group flex h-full min-w-0 flex-col
                rounded-2xl border border-white/10
                bg-white/[0.025] p-5
                transition-colors duration-300
                hover:border-white/20 hover:bg-white/[0.04]
                sm:p-6
              "
            >
              {/* Card Content */}
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <div
                    className="
                      flex h-10 w-10 shrink-0 items-center justify-center
                      rounded-xl border border-white/10
                      bg-white/[0.05]
                    "
                  >
                    <Icon
                      className="h-5 w-5 text-white/70"
                      aria-hidden="true"
                    />
                  </div>

                  <h3 className="text-base font-semibold text-white sm:text-lg">
                    {field.title}
                  </h3>
                </div>

                <p className="mt-4 text-[13px] leading-7 text-white/55 sm:text-sm">
                  {field.description}
                </p>
              </div>

              {/* Portfolio Link */}
              <div className="mt-6 border-t border-white/10 pt-4">
                <Link
                  href={field.href}
                  aria-label={`Lihat portfolio ${field.title}`}
                  className="
                    inline-flex min-h-10 items-center gap-2
                    text-sm font-medium text-white/75
                    transition-colors duration-200
                    hover:text-white
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-white/50
                    focus-visible:ring-offset-4
                    focus-visible:ring-offset-[#090909]
                  "
                >
                  Lihat Portfolio

                  <ArrowUpRight
                    className="
                      h-4 w-4
                      transition-transform duration-200
                      group-hover:translate-x-0.5
                      group-hover:-translate-y-0.5
                    "
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
