
"use client";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import {
  UserRound,
  Code2,
  BriefcaseBusiness,
  Workflow,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

type FAQItem = {
  question: string;
  answer: string;
};

type FAQCategory = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  questions: FAQItem[];
};

const faqCategories: FAQCategory[] = [
  {
    id: "profile",
    title: "Profil & Latar Belakang",
    description: "Mengenal latar belakang dan perjalanan profesional.",
    icon: UserRound,
    questions: [
      {
        question: "Siapa Itu Ferdy Salsabilla?",
        answer:
          "Saya adalah seorang Full Stack Developer yang memiliki ketertarikan pada teknologi, desain, dan pengembangan produk digital. Saya berfokus pada bagaimana sebuah ide dapat diterjemahkan menjadi solusi digital yang fungsional, terstruktur, dan mudah digunakan.",
      },
      {
        question: "Apa latar belakang pendidikan Ferdy Salsabilla?",
        answer:
          "Saya memiliki latar belakang pendidikan Rekayasa Perangkat Lunak (RPL) di tingkat SMK dan Sistem Informasi di Universitas Bina Sarana Informatika. Latar belakang tersebut menjadi dasar dalam memahami pengembangan perangkat lunak, proses bisnis, dan teknologi informasi.",
      },
      {
        question: "Bagaimana perjalanan Ferdy Salsabilla di dunia teknologi?",
        answer:
          "Perjalanan saya dimulai dari ketertarikan pada pemrograman dan desain digital. Seiring waktu, saya mengembangkan kemampuan melalui pendidikan, pengalaman profesional, proyek mandiri, serta eksplorasi berbagai teknologi dan pendekatan pengembangan produk digital.",
      },
      {
        question: "Berapa lama pengalaman Ferdy Salsabilla di keseluruhan bidang ini?",
        answer:
          "Saya memiliki lebih dari 3 tahun pengalaman profesional yang mencakup pengembangan perangkat lunak dan pekerjaan digital. Pengalaman tersebut melibatkan proses analisis kebutuhan, perancangan, implementasi, hingga pemeliharaan aplikasi.",
      },
      {
        question: "Apa yang menjadi ketertarikan Ferdy Salsabilla di luar pekerjaan?",
        answer:
          "Saya tertarik mengeksplorasi perkembangan teknologi, desain visual, kecerdasan buatan, dan berbagai tools produktivitas. Saya juga menikmati proses mempelajari hal baru serta mengembangkan ide menjadi eksperimen atau proyek yang dapat digunakan.",
      },
    ],
  },
  {
    id: "expertise",
    title: "Keahlian & Teknologi",
    description: "Bidang yang dipelajari dan teknologi yang digunakan.",
    icon: Code2,
    questions: [
      {
        question: "Apa bidang yang menjadi fokus utama Ferdy Salsabilla?",
        answer:
          "Fokus utama saya adalah Full Stack Development, khususnya pengembangan aplikasi web, backend, integrasi API, dan pengelolaan database. Saya juga memiliki pengalaman dalam UI/UX Design serta Graphic Design sebagai bagian dari proses pengembangan produk digital.",
      },
      {
        question: "Teknologi apa saja yang biasa Ferdy Salsabilla gunakan?",
        answer:
          "Dalam pengembangan web, saya menggunakan JavaScript, TypeScript, React.js, Next.js, Node.js, Laravel, PHP, dan Python. Untuk database dan pengelolaan data, saya familiar dengan PostgreSQL, MySQL, MariaDB, SQLite, serta Prisma ORM.",
      },
      {
        question: "Apakah Ferdy Salsabilla juga memiliki pengalaman dalam pengembangan aplikasi mobile?",
        answer:
          "Ya. Saya memiliki pengalaman menggunakan Flutter dan Dart untuk pengembangan aplikasi mobile, serta memahami proses integrasi aplikasi dengan API dan layanan backend.",
      },
      {
        question: "Bagaimana hubungan antara kemampuan desain dan programming?",
        answer:
          "Saya melihat desain dan programming sebagai dua bagian yang saling melengkapi. Desain membantu membangun pengalaman dan struktur visual, sedangkan programming menerjemahkan rancangan tersebut menjadi produk yang dapat digunakan secara nyata.",
      },
      {
        question: "Apakah Ferdy Salsabilla terus mempelajari teknologi baru?",
        answer:
          "Ya. Saya mengikuti perkembangan teknologi melalui dokumentasi, eksperimen, dan implementasi langsung dalam proyek. Saya juga mengevaluasi teknologi berdasarkan kebutuhan, stabilitas, kemudahan pemeliharaan, dan kesesuaiannya dengan tujuan produk.",
      },
    ],
  },
  {
    id: "experience",
    title: "Pengalaman & Portofolio",
    description: "Gambaran pengalaman dan hasil pekerjaan yang pernah dibuat.",
    icon: BriefcaseBusiness,
    questions: [
      {
        question: "Proyek seperti apa yang pernah Ferdy Salsabilla kerjakan?",
        answer:
          "Saya pernah terlibat dalam pengembangan website, aplikasi berbasis web, sistem manajemen bisnis, dashboard, integrasi layanan, serta berbagai kebutuhan desain digital. Beberapa proyek juga mencakup pengembangan solusi yang menghubungkan proses bisnis dengan teknologi.",
      },
      {
        question: "Di mana saya dapat melihat proyek yang pernah dikerjakan?",
        answer:
          "Kumpulan proyek dan dokumentasi pekerjaan dapat dilihat melalui halaman Portfolio di website ini. Setiap proyek memberikan gambaran mengenai konteks, pendekatan, teknologi, dan hasil pekerjaan yang pernah saya kembangkan.",
      },
      {
        question: "Apakah seluruh proyek dalam portofolio merupakan proyek profesional?",
        answer:
          "Portofolio dapat mencakup berbagai jenis pekerjaan, mulai dari proyek profesional, kolaborasi, hingga proyek eksplorasi dan pengembangan mandiri. Informasi setiap proyek dapat digunakan untuk memahami konteks serta kontribusi saya di dalamnya.",
      },
      {
        question: "Apakah Ferdy Salsabilla pernah mengerjakan proyek dari berbagai industri?",
        answer:
          "Ya. Pengalaman proyek saya mencakup beberapa kebutuhan dan konteks industri yang berbeda, mulai dari sistem bisnis, layanan digital, platform informasi, hingga aplikasi dengan kebutuhan operasional tertentu.",
      },
      {
        question: "Bagaimana cara mengetahui peran Ferdy Salsabilla dalam sebuah proyek?",
        answer:
          "Informasi mengenai peran, tanggung jawab, teknologi, dan ruang lingkup pekerjaan dapat dilihat pada dokumentasi masing-masing proyek di halaman Portfolio. Jika suatu informasi belum dicantumkan, Anda dapat menghubungi saya untuk mendapatkan penjelasan lebih lanjut.",
      },
    ],
  },
  {
    id: "working",
    title: "Cara Kerja & Kolaborasi",
    description: "Memahami pendekatan kerja dan komunikasi dalam proyek.",
    icon: Workflow,
    questions: [
      {
        question: "Bagaimana pendekatan Ferdy Salsabilla dalam mengerjakan sesuatu?",
        answer:
          "Saya memulai pekerjaan dengan memahami konteks, tujuan, dan kebutuhan yang ingin dicapai. Setelah itu, saya menyusun pendekatan yang sesuai, mempertimbangkan aspek teknis dan pengguna, lalu mengerjakan setiap tahapan secara terstruktur.",
      },
      {
        question: "Apakah Ferdy Salsabilla terbiasa bekerja secara individu maupun tim?",
        answer:
          "Ya. Saya dapat bekerja secara mandiri maupun berkolaborasi dengan developer, designer, project manager, dan stakeholder lainnya. Saya menyesuaikan pola komunikasi dan pembagian pekerjaan dengan kebutuhan tim.",
      },
      {
        question: "Apakah Ferdy Salsabilla terbuka untuk kolaborasi jarak jauh?",
        answer:
          "Ya. Saya terbuka terhadap kolaborasi remote, baik dengan individu, tim, maupun perusahaan. Komunikasi dan koordinasi dapat dilakukan melalui platform digital sesuai kesepakatan bersama.",
      },
      {
        question: "Bagaimana Ferdy Salsabilla menjaga kualitas pekerjaan?",
        answer:
          "Saya memperhatikan struktur kode, konsistensi implementasi, responsivitas tampilan, fungsionalitas, dan kemudahan pemeliharaan. Pengujian dilakukan untuk memastikan bagian-bagian penting berjalan sesuai kebutuhan sebelum pekerjaan diserahkan.",
      },
      {
        question: "Bagaimana cara menghubungi Ferdy Salsabilla untuk berdiskusi?",
        answer:
          "Anda dapat menghubungi saya melalui informasi kontak yang tersedia di website ini atau melalui profil profesional yang terhubung. Saya terbuka untuk berdiskusi mengenai teknologi, pengembangan produk digital, pengalaman profesional, maupun peluang kolaborasi.",
      },
    ],
  },
];

export default function FAQ() {
  const totalQuestions = faqCategories.reduce(
    (total, category) => total + category.questions.length,
    0
  );

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="w-full min-w-0 scroll-mt-28"
    >
      {/* SECTION HEADER */}
      <header className="max-w-3xl">
        <h2
          id="faq-heading"
          className="text-3xl font-semibold tracking-tight md:text-4xl"
        >
          Pertanyaan Umum
        </h2>

        <p className="mt-4 text-[15px] leading-relaxed text-white/65">
          Beberapa hal yang mungkin ingin Anda ketahui mengenai latar
          belakang, pengalaman, bidang yang saya tekuni, serta pendekatan
          saya dalam dunia teknologi dan pengembangan digital.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/45">
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
            {faqCategories.length} Kategori
          </span>

          <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
            {totalQuestions} Pertanyaan
          </span>
        </div>
      </header>

      {/* FAQ CATEGORY GRID */}
      <div className="mt-10 grid w-full min-w-0 grid-cols-1 items-stretch gap-5 lg:grid-cols-2">
        {faqCategories.map((category) => {
          const Icon = category.icon;

          return (
            <article
              key={category.id}
              className="
                flex h-full min-w-0 flex-col
                overflow-hidden rounded-2xl
                border border-white/10
                bg-white/[0.025] p-5
                transition-colors duration-300
                hover:border-white/20
                hover:bg-white/[0.04]
                sm:p-6
              "
            >
              {/* CATEGORY HEADER */}
              <div className="mb-5 flex items-start gap-3">
                <div
                  className="
                    flex h-10 w-10 shrink-0
                    items-center justify-center
                    rounded-xl border border-white/10
                    bg-white/[0.05]
                  "
                >
                  <Icon className="h-5 w-5 text-white/70" />
                </div>

                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-white">
                    {category.title}
                  </h3>

                  <p className="mt-1 text-xs leading-relaxed text-white/45">
                    {category.description}
                  </p>
                </div>
              </div>

              {/* CATEGORY QUESTIONS */}
              <div className="flex-1 border-t border-white/10">
                <Accordion
                  type="single"
                  collapsible
                  className="w-full"
                >
                  {category.questions.map((item, index) => (
                    <AccordionItem
                      key={`${category.id}-${index}`}
                      value={`${category.id}-${index}`}
                      className={
                        index === category.questions.length - 1
                          ? "border-b-0"
                          : "border-b border-white/10"
                      }
                    >
                      <AccordionTrigger
                        className="
                          gap-3 py-4 text-left
                          text-sm font-medium leading-relaxed
                          text-white/85 no-underline
                          hover:text-white hover:no-underline
                          [&>svg]:shrink-0
                          [&>svg]:text-white/45
                        "
                      >
                        <span className="flex min-w-0 items-start gap-3">
                          <span
                            className="
                              mt-0.5 shrink-0
                              text-[10px] font-medium
                              tabular-nums text-white/30
                            "
                          >
                            {String(index + 1).padStart(2, "0")}
                          </span>

                          <span className="min-w-0">
                            {item.question}
                          </span>
                        </span>
                      </AccordionTrigger>

                      <AccordionContent
                        className="
                          pb-4 pl-7
                          text-[13px] leading-7
                          text-white/55
                        "
                      >
                        {item.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>

              {/* CATEGORY FOOTER */}
              <div className="mt-4 border-t border-white/10 pt-3">
                <span
                  className="
                    text-[10px] font-medium
                    uppercase tracking-wider
                    text-white/35
                  "
                >
                  {category.questions.length} Pertanyaan
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
