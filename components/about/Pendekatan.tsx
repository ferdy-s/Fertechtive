
"use client";

import {
  Users,
  LayoutGrid,
  Zap,
  RefreshCw,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

type ApproachItem = {
  title: string;
  icon: LucideIcon;
  points: string[];
};

const approaches: ApproachItem[] = [
  {
    title: "Pendekatan Berbasis Pengguna",
    icon: Users,
    points: [
      "Analisis kebutuhan pengguna, audiens, dan stakeholder sebelum proses perancangan dimulai.",
      "Perancangan user journey dan alur interaksi yang jelas untuk memastikan pengalaman pengguna yang intuitif.",
      "Validasi konsep melalui wireframe, prototype, serta evaluasi awal terhadap desain dan fungsi sistem.",
      "Pendekatan ini digunakan dalam pengembangan website, desain UI/UX, serta strategi komunikasi visual.",
    ],
  },
  {
    title: "Struktur Sistem dan Desain Terorganisir",
    icon: LayoutGrid,
    points: [
      "Perancangan arsitektur sistem yang modular agar mudah dikembangkan dan dipelihara.",
      "Pengembangan desain visual yang konsisten melalui sistem desain dan identitas brand.",
      "Integrasi antar komponen sistem untuk memastikan pengalaman pengguna yang konsisten.",
      "Pendekatan ini mendukung pengembangan website, aplikasi, desain grafis, serta platform digital lainnya.",
    ],
  },
  {
    title: "Efisiensi dan Optimasi Performa",
    icon: Zap,
    points: [
      "Optimasi performa website dan aplikasi agar cepat diakses di berbagai perangkat.",
      "Pengelolaan sumber daya digital secara efisien untuk menjaga stabilitas sistem.",
      "Penggunaan pendekatan desain yang ringan dan responsif untuk meningkatkan kenyamanan pengguna.",
      "Strategi ini juga diterapkan dalam optimasi konten digital dan performa pemasaran online.",
    ],
  },
  {
    title: "Evaluasi dan Pengembangan Berkelanjutan",
    icon: RefreshCw,
    points: [
      "Monitoring performa sistem dan pengalaman pengguna secara berkala.",
      "Analisis data interaksi pengguna untuk meningkatkan kualitas produk digital.",
      "Iterasi desain dan pengembangan berdasarkan hasil evaluasi penggunaan.",
      "Pendekatan ini memastikan produk digital terus berkembang sesuai kebutuhan pengguna dan pasar.",
    ],
  },
];

export default function Pendekatan() {
  return (
    <section
      id="pendekatan"
      aria-labelledby="pendekatan-heading"
      className="w-full min-w-0"
    >
      {/* Section Header */}
      <header className="max-w-3xl">
        <h2
          id="pendekatan-heading"
          className="text-3xl font-semibold tracking-tight md:text-4xl"
        >
          Pendekatan Pengembangan
        </h2>

        <p className="mt-4 text-[15px] leading-relaxed text-white/65">
          Pendekatan kerja saya menggabungkan UX, arsitektur software, dan
          software engineering modern untuk menghasilkan sistem yang stabil,
          efisien, dan scalable.
        </p>
      </header>

      {/* Approach Cards */}
      <div className="mt-8 grid w-full min-w-0 grid-cols-1 gap-5 sm:grid-cols-2">
        {approaches.map((approach) => {
          const Icon = approach.icon;

          return (
            <article
              key={approach.title}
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
              <div className="flex min-w-0 items-start gap-3">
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

                <h3 className="min-w-0 pt-1 text-base font-semibold leading-relaxed text-white sm:text-lg">
                  {approach.title}
                </h3>
              </div>

              {/* Card Content */}
              <ul className="mt-5 flex-1 space-y-3 border-t border-white/10 pt-5">
                {approach.points.map((point, index) => (
                  <li
                    key={`${approach.title}-${index}`}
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
