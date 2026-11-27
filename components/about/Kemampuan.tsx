
"use client";

import {
  Code2,
  PenTool,
  Palette,
  TrendingUp,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

type SkillItem = {
  title: string;
  icon: LucideIcon;
  description: string;
  points: string[];
};

const skills: SkillItem[] = [
  {
    title: "Programming",
    icon: Code2,
    description:
      "Pengembangan software end-to-end meliputi full-stack, mobile, API, database, workflow, serta AI & data.",
    points: [
      "Pengembangan aplikasi web dan mobile yang responsif, efisien, dan scalable.",
      "Integrasi RESTful API, authentication, dan layanan backend untuk sistem dinamis.",
      "Pengelolaan database serta penerapan arsitektur software yang maintainable.",
      "Penerapan development tools dan workflow untuk mendukung proses pengembangan.",
      "Implementasi AI & data seperti collaborative filtering, cosine similarity, dan recommendation system.",
    ],
  },
  {
    title: "UI/UX Design",
    icon: PenTool,
    description:
      "Perancangan pengalaman pengguna yang intuitif dan mudah dipahami sehingga produk digital dapat digunakan secara efisien.",
    points: [
      "Perancangan user flow dan struktur navigasi aplikasi.",
      "Pembuatan wireframe dan prototype untuk validasi konsep desain.",
      "Penerapan design system agar konsistensi visual tetap terjaga.",
      "Pengujian usability untuk memastikan kemudahan penggunaan.",
      "Optimalisasi pengalaman pengguna pada desktop maupun mobile.",
    ],
  },
  {
    title: "Graphic Design",
    icon: Palette,
    description:
      "Pembuatan elemen visual dan identitas desain yang kuat untuk mendukung komunikasi brand secara konsisten.",
    points: [
      "Perancangan identitas visual seperti logo dan brand guideline.",
      "Pembuatan materi desain untuk kebutuhan digital maupun media sosial.",
      "Pengolahan visual menggunakan Adobe Photoshop dan Illustrator.",
      "Penerapan komposisi warna, tipografi, dan layout yang profesional.",
      "Pengembangan aset visual yang konsisten dengan identitas brand.",
    ],
  },
  {
    title: "Digital Marketing",
    icon: TrendingUp,
    description:
      "Perencanaan strategi pemasaran digital untuk meningkatkan visibilitas produk dan menjangkau audiens yang lebih luas.",
    points: [
      "Optimasi SEO untuk meningkatkan visibilitas website pada mesin pencari.",
      "Pengelolaan strategi konten digital untuk berbagai platform.",
      "Analisis performa menggunakan data dan tools analytics.",
      "Perencanaan distribusi konten melalui berbagai kanal digital.",
      "Evaluasi dan peningkatan strategi pemasaran berbasis data.",
    ],
  },
];

export default function Kemampuan() {
  return (
    <section
      id="kemampuan"
      aria-labelledby="kemampuan-heading"
      className="w-full min-w-0"
    >
      {/* Section Header */}
      <header className="max-w-3xl">
        <h2
          id="kemampuan-heading"
          className="text-3xl font-semibold tracking-tight md:text-4xl"
        >
          Kemampuan Teknis Profesional
        </h2>

        <p className="mt-4 text-[15px] leading-relaxed text-white/65">
          Kemampuan teknis saya mencakup pengembangan website, UI/UX,
          identitas visual, dan pemasaran digital untuk membangun produk
          digital yang fungsional, menarik, dan efektif.
        </p>
      </header>

      {/* Skill Cards */}
      <div className="mt-8 grid w-full min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
        {skills.map((skill) => {
          const Icon = skill.icon;

          return (
            <article
              key={skill.title}
              className="
                flex h-full min-w-0 flex-col
                rounded-2xl border border-white/10
                bg-white/[0.025] p-5
                transition-colors duration-300
                hover:border-white/20 hover:bg-white/[0.04]
                sm:p-6
              "
            >
              {/* Card Header */}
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
                  {skill.title}
                </h3>
              </div>

              {/* Description */}
              <p className="mt-4 text-[13px] leading-7 text-white/55 sm:text-sm">
                {skill.description}
              </p>

              {/* Competencies */}
              <ul className="mt-5 flex-1 space-y-3 border-t border-white/10 pt-5">
                {skill.points.map((point, index) => (
                  <li
                    key={`${skill.title}-${index}`}
                    className="flex items-start gap-3 text-[13px] leading-7 text-white/55 sm:text-sm"
                  >
                    <span
                      className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-white/35"
                      aria-hidden="true"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </section>
  );
}
