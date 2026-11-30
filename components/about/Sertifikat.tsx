
"use client";

import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import {
  Award,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileBadge,
  Maximize2,
  X,
} from "lucide-react";

type CertificateDetail = {
  label: string;
  value: string;
};

type Certificate = {
  id: number;
  title: string;
  issuer: string;
  category: string;
  date: string;
  sortDate: string;
  image: string;
  credential?: string;
  validity?: string;
  number?: string;
  qualification?: string;
  description: string;
  details: CertificateDetail[];
};


const certificates: Certificate[] = [
  {
    id: 2,
    title: "Uji Profisiensi ERP Odoo",
    issuer: "PT Jidoka System Indonesia",
    category: "ERP & Enterprise System",
    date: "10-11 Juli 2026",
    sortDate: "2026-07-10",
    image: "/certificates/odoo-erp-proficiency.jpg",
    credential: "Distinguished / Excellent",
    qualification: "Uji Profisiensi ERP Odoo",
    number: "2026071088",
    description:
      "Sertifikat hasil uji profisiensi ERP Odoo yang diselenggarakan oleh PT Jidoka System Indonesia dengan hasil Distinguished / Excellent.",
    details: [
      {
        label: "Program pengujian",
        value: "Uji Profisiensi ERP Odoo",
      },
      {
        label: "Penyelenggara",
        value: "PT Jidoka System Indonesia",
      },
      {
        label: "Tanggal pelaksanaan",
        value: "10-11 Juli 2026",
      },
      {
        label: "Hasil",
        value: "Distinguished / Excellent (Passed)",
      },
      {
        label: "Nomor sertifikat",
        value: "2026071088",
      },
    ],
  },
  {
    id: 5,
    title: "Program Analyst",
    issuer: "BNSP - LSP Universitas Bina Sarana Informatika",
    category: "Professional Certification",
    date: "15 September 2025",
    sortDate: "2025-09-15",
    image: "/certificates/bnsp-program-analyst.jpg",
    credential: "Sertifikat Kompetensi BNSP",
    validity: "Berlaku selama 3 tahun",
    qualification: "Pengembang Perangkat Lunak - Analis Program",
    number: "62010 2514 0005354 2025",
    description:
      "Sertifikat kompetensi profesi dari Badan Nasional Sertifikasi Profesi (BNSP) pada bidang Pengembang Perangkat Lunak dengan kualifikasi kompetensi Analis Program.",
    details: [
      {
        label: "Skema kompetensi",
        value: "Pengembang Perangkat Lunak",
      },
      {
        label: "Kualifikasi",
        value: "Analis Program (Program Analyst)",
      },
      {
        label: "Lembaga sertifikasi",
        value: "LSP Universitas Bina Sarana Informatika",
      },
      {
        label: "Penerbit",
        value: "Badan Nasional Sertifikasi Profesi (BNSP)",
      },
      {
        label: "Nomor sertifikat",
        value: "62010 2514 0005354 2025",
      },
      {
        label: "Nomor registrasi",
        value: "TIK.1241.04109 2025",
      },
      {
        label: "Tanggal penerbitan",
        value: "15 September 2025",
      },
      {
        label: "Masa berlaku",
        value: "3 tahun",
      },
    ],
  },
  {
    id: 1,
    title: "Selling Online",
    issuer: "HP LIFE Foundation",
    category: "Digital Marketing",
    date: "17 November 2022",
    sortDate: "2022-11-17",
    image: "/certificates/hp-life-selling-online.jpg",
    qualification: "Online Course Completion",
    description:
      "Sertifikat penyelesaian kursus online HP LIFE yang membahas strategi penjualan dan pemasaran secara online.",
    details: [
      {
        label: "Program",
        value: "Selling Online",
      },
      {
        label: "Penyelenggara",
        value: "HP LIFE Foundation",
      },
      {
        label: "Tanggal penyelesaian",
        value: "17 November 2022",
      },
      {
        label: "Materi pembelajaran",
        value:
          "Optimasi penjualan online, strategi pemasaran, pembuatan product listing yang efektif, dan pelayanan pelanggan.",
      },
    ],
  },
  {
    id: 3,
    title: "Praktik Kerja Industri",
    issuer: "CV. OSB Corporation",
    category: "Professional Experience",
    date: "24 Februari - 24 April 2021",
    sortDate: "2021-02-24",
    image: "/certificates/osb-industrial-practice.jpg",
    qualification: "Program Kerja Industri",
    description:
      "Sertifikat penyelesaian program kerja industri sebagai bagian dari pengalaman praktik kerja di lingkungan perusahaan.",
    details: [
      {
        label: "Program",
        value: "Praktik Kerja Industri (Prakerin)",
      },
      {
        label: "Instansi",
        value: "CV. OSB Corporation",
      },
      {
        label: "Periode",
        value: "24 Februari - 24 April 2021",
      },
      {
        label: "Bidang pendidikan",
        value: "Rekayasa Perangkat Lunak (XI RPL 1)",
      },
    ],
  },
  {
    id: 4,
    title: "Design Grafis",
    issuer: "LPK Bina Daya",
    category: "Graphic Design",
    date: "25 Juni 2019",
    sortDate: "2019-06-25",
    image: "/certificates/design-grafis-bina-daya.jpg",
    qualification: "Pendidikan Komputer - Design Grafis",
    description:
      "Sertifikat pendidikan komputer pada bidang desain grafis yang diterbitkan oleh LPK Bina Daya.",
    details: [
      {
        label: "Program",
        value: "Design Grafis",
      },
      {
        label: "Penyelenggara",
        value: "LPK Bina Daya",
      },
      {
        label: "Tanggal",
        value: "25 Juni 2019",
      },
      {
        label: "Nomor sertifikat",
        value: "3323 / BD - KOM / VI / 2019",
      },
    ],
  },
];

const sortedCertificates = [...certificates].sort(
  (a, b) =>
    new Date(b.sortDate).getTime() -
    new Date(a.sortDate).getTime()
);



export default function Sertifikat() {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);

  const selectedCertificate =
    selectedIndex !== null ? certificates[selectedIndex] : null;

  useEffect(() => {
    setMounted(true);
  }, []);

  const closePreview = useCallback(() => {
    setSelectedIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null) return null;
      return (current - 1 + certificates.length) % certificates.length;
    });
  }, []);

  const showNext = useCallback(() => {
    setSelectedIndex((current) => {
      if (current === null) return null;
      return (current + 1) % certificates.length;
    });
  }, []);

  // Lock body scroll dan keyboard navigation.
  useEffect(() => {
    if (selectedIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") closePreview();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, closePreview, showPrevious, showNext]);

  return (
    <>
      <section
        id="sertifikat"
        aria-labelledby="sertifikat-heading"
        className="w-full min-w-0 scroll-mt-28"
      >
        {/* SECTION HEADER */}
        <header className="max-w-3xl">
          <h2
            id="sertifikat-heading"
            className="text-3xl font-semibold tracking-tight md:text-4xl"
          >
            Sertifikat & Kredensial
          </h2>

          <p className="mt-4 text-[15px] leading-relaxed text-white/65">
            Dokumentasi sertifikasi, pelatihan, dan pencapaian
            yang mendukung kompetensi serta pengalaman saya
            dalam bidang teknologi, pengembangan software,
            dan desain digital.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-white/45">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
              <Award className="h-3.5 w-3.5" />
              {certificates.length} Sertifikat
            </span>

            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-2">
              <CalendarDays className="h-3.5 w-3.5" />
              2019 - 2026
            </span>
          </div>
        </header>

        {/* CERTIFICATE GRID */}
        <div className="mt-8 grid w-full min-w-0 grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {certificates.map((certificate, index) => (
            <article
              key={certificate.id}
              className="
                group flex h-full min-w-0 flex-col
                overflow-hidden rounded-2xl
                border border-white/10
                bg-[#0d0d0d]
                transition-all duration-300
                hover:border-white/25
                hover:bg-white/[0.025]
              "
            >
              {/* CERTIFICATE IMAGE */}
              <button
                type="button"
                onClick={() => setSelectedIndex(index)}
                aria-label={`Lihat detail sertifikat ${certificate.title}`}
                className="
                  relative block w-full shrink-0 overflow-hidden
                  bg-transparent p-3 text-left
                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-inset
                  focus-visible:ring-white
                  sm:p-4
                "
              >
                <div className="relative h-56 w-full overflow-hidden rounded-lg sm:h-60 lg:h-64">
                  <Image
                    src={certificate.image}
                    alt={`Sertifikat ${certificate.title} dari ${certificate.issuer}`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="
                      object-contain
                      transition-transform duration-500
                      group-hover:scale-[1.025]
                    "
                  />
                </div>

                <div className="
                  absolute inset-3 flex items-center justify-center
                  rounded-lg bg-black/0
                  transition-colors duration-300
                  group-hover:bg-black/35 sm:inset-4
                ">
                  <span className="
                    flex h-11 w-11 scale-90 items-center justify-center
                    rounded-full border border-white/20
                    bg-black/70 text-white opacity-0
                    backdrop-blur-md transition-all duration-300
                    group-hover:scale-100 group-hover:opacity-100
                  ">
                    <Maximize2 className="h-4 w-4" />
                  </span>
                </div>
              </button>

              {/* CERTIFICATE INFORMATION */}
              <div className="flex flex-1 flex-col p-5 pt-2">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="
                    max-w-[85%] truncate rounded-full
                    border border-white/10 bg-white/[0.05]
                    px-2.5 py-1 text-[10px]
                    font-medium text-white/60
                  ">
                    {certificate.category}
                  </span>

                  <span className="shrink-0 text-[10px] text-white/35">
                    #{String(certificate.id).padStart(2, "0")}
                  </span>
                </div>

                <h3 className="text-base font-semibold leading-snug text-white">
                  {certificate.title}
                </h3>

                <p className="mt-1.5 text-xs leading-relaxed text-white/50">
                  {certificate.issuer}
                </p>

                {certificate.credential && (
                  <p className="mt-3 text-xs font-medium text-white/75">
                    {certificate.credential}
                  </p>
                )}

                {certificate.validity && (
                  <p className="mt-1 text-[11px] text-white/40">
                    {certificate.validity}
                  </p>
                )}

                <div className="
                  mt-auto flex items-center justify-between gap-3
                  border-t border-white/10 pt-4
                ">
                  <div className="flex min-w-0 items-center gap-2 text-xs text-white/45">
                    <CalendarDays className="h-3.5 w-3.5 shrink-0" />
                    <span>{certificate.date}</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSelectedIndex(index)}
                    className="
                      inline-flex shrink-0 items-center gap-1
                      text-xs font-medium text-white/65
                      transition hover:text-white
                    "
                  >
                    Detail
                    <ExternalLink className="h-3 w-3" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-xs leading-relaxed text-white/35">
          Seluruh sertifikat ditampilkan sebagai dokumentasi
          pencapaian dan kompetensi profesional.
        </p>
      </section>

      {/* PORTAL MODAL: OUTSIDE PAGE STACKING CONTEXT */}
      {mounted &&
        selectedCertificate &&
        createPortal(
          <div
            className="
              fixed inset-0 z-[9999]
              flex items-center justify-center
              overflow-hidden
              bg-black/65 p-3
              backdrop-blur-xl
              sm:p-5
            "
            role="presentation"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) closePreview();
            }}
          >
            {/* MODAL PANEL */}
            <div
  className="
    relative grid
    h-[min(88dvh,820px)]
    max-h-[820px]
    min-h-0
    w-full max-w-5xl
    grid-rows-[minmax(150px,38%)_minmax(0,1fr)]
    overflow-hidden
    rounded-2xl
    border border-white/15
    bg-[#111111]
    shadow-2xl
    lg:h-[min(86dvh,780px)]
    lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]
    lg:grid-rows-1
  "
  role="dialog"
  aria-modal="true"
  aria-labelledby="certificate-modal-title"
>
              {/* IMAGE AREA - FIXED */}
             <div
  className="
    relative min-h-0 min-w-0
    overflow-hidden
    border-b border-white/10
    bg-[#080808]
    lg:border-b-0 lg:border-r
  "
>
  <div className="absolute inset-3 flex min-h-0 min-w-0 items-center justify-center sm:inset-5">
    <Image
      key={selectedCertificate.image}
      src={selectedCertificate.image}
      alt={`Dokumen sertifikat ${selectedCertificate.title}`}
      fill
      sizes="(max-width: 1024px) 100vw, 60vw"
      priority
      className="select-none object-contain object-center"
    />
  </div>

  <button
    type="button"
    onClick={showPrevious}
    aria-label="Sertifikat sebelumnya"
    className="
      absolute left-3 top-1/2 z-20
      flex h-10 w-10 -translate-y-1/2
      items-center justify-center
      rounded-full border border-white/15
      bg-black/75 text-white backdrop-blur-md
      transition hover:bg-white/20
    "
  >
    <ChevronLeft className="h-5 w-5" />
  </button>

  <button
    type="button"
    onClick={showNext}
    aria-label="Sertifikat berikutnya"
    className="
      absolute right-3 top-1/2 z-20
      flex h-10 w-10 -translate-y-1/2
      items-center justify-center
      rounded-full border border-white/15
      bg-black/75 text-white backdrop-blur-md
      transition hover:bg-white/20
    "
  >
    <ChevronRight className="h-5 w-5" />
  </button>

  <span className="
    absolute bottom-3 left-1/2 z-20
    -translate-x-1/2 rounded-full
    border border-white/10 bg-black/75
    px-3 py-1 text-[10px] text-white/65
    backdrop-blur-md
  ">
    {selectedIndex! + 1} / {certificates.length}
  </span>
</div>

              {/* DETAIL PANEL */}
              <div className="
                flex min-h-0 min-w-0 flex-1
                flex-col overflow-hidden
              ">
                {/* MODAL HEADER */}
                <div className="
                  flex shrink-0 items-start justify-between
                  gap-3 border-b border-white/10
                  px-5 py-4 sm:px-6
                ">
                  <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2">
                      <FileBadge className="h-4 w-4 text-white/55" />

                      <span className="
                        text-[10px] font-semibold uppercase
                        tracking-[0.15em] text-white/40
                      ">
                        Certificate Details
                      </span>
                    </div>

                    <h3
                      id="certificate-modal-title"
                      className="text-lg font-semibold leading-snug text-white sm:text-xl"
                    >
                      {selectedCertificate.title}
                    </h3>

                    <p className="mt-1 text-xs leading-relaxed text-white/45">
                      {selectedCertificate.issuer}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closePreview}
                    aria-label="Tutup modal"
                    className="
                      flex h-9 w-9 shrink-0
                      items-center justify-center
                      rounded-full border border-white/10
                      bg-white/[0.04] text-white/70
                      transition hover:bg-white/10 hover:text-white
                    "
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {/* SCROLLABLE DETAIL CONTENT */}
                <div className="
                  min-h-0 flex-1 overflow-y-auto
                  overscroll-contain
                  px-5 py-5 sm:px-6
                ">
                  <span className="
                    inline-flex rounded-full
                    border border-white/10
                    bg-white/[0.05]
                    px-3 py-1.5
                    text-[10px] font-medium text-white/60
                  ">
                    {selectedCertificate.category}
                  </span>

                  <div className="mt-5">
                    <h4 className="text-sm font-semibold text-white">
                      Tentang Sertifikat
                    </h4>

                    <p className="mt-2 text-xs leading-6 text-white/60">
                      {selectedCertificate.description}
                    </p>
                  </div>

                  {selectedCertificate.qualification && (
                    <div className="
                      mt-5 rounded-xl border border-white/10
                      bg-white/[0.035] p-4
                    ">
                      <p className="
                        text-[10px] font-medium uppercase
                        tracking-wider text-white/40
                      ">
                        Kualifikasi / Program
                      </p>

                      <p className="mt-2 text-sm font-medium leading-relaxed text-white/85">
                        {selectedCertificate.qualification}
                      </p>
                    </div>
                  )}

                  {selectedCertificate.credential && (
                    <div className="mt-4">
                      <p className="
                        text-[10px] font-medium uppercase
                        tracking-wider text-white/40
                      ">
                        Hasil / Kredensial
                      </p>

                      <p className="mt-2 text-sm font-semibold text-white/85">
                        {selectedCertificate.credential}
                      </p>
                    </div>
                  )}

                  <div className="mt-6">
                    <h4 className="mb-3 text-sm font-semibold text-white">
                      Informasi Sertifikat
                    </h4>

                    <div className="divide-y divide-white/10 border-y border-white/10">
                      <div className="
                        grid grid-cols-[110px_minmax(0,1fr)]
                        gap-3 py-3 text-xs
                      ">
                        <span className="text-white/40">Tanggal</span>
                        <span className="break-words text-white/75">
                          {selectedCertificate.date}
                        </span>
                      </div>

                      {selectedCertificate.details.map((detail, index) => (
                        <div
                          key={`${detail.label}-${index}`}
                          className="
                            grid grid-cols-[110px_minmax(0,1fr)]
                            gap-3 py-3 text-xs
                          "
                        >
                          <span className="text-white/40">
                            {detail.label}
                          </span>

                          <span className="break-words leading-relaxed text-white/75">
                            {detail.value}
                          </span>
                        </div>
                      ))}

                      {selectedCertificate.number && (
                        <div className="
                          grid grid-cols-[110px_minmax(0,1fr)]
                          gap-3 py-3 text-xs
                        ">
                          <span className="text-white/40">Nomor</span>
                          <span className="break-all text-white/75">
                            {selectedCertificate.number}
                          </span>
                        </div>
                      )}

                      {selectedCertificate.validity && (
                        <div className="
                          grid grid-cols-[110px_minmax(0,1fr)]
                          gap-3 py-3 text-xs
                        ">
                          <span className="text-white/40">
                            Masa berlaku
                          </span>

                          <span className="text-white/75">
                            {selectedCertificate.validity}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <p className="mt-5 text-[10px] leading-relaxed text-white/30">
                    Informasi ditampilkan berdasarkan data yang
                    tercantum pada dokumen sertifikat.
                  </p>
                </div>

                {/* MODAL FOOTER */}
                <div className="
                  flex shrink-0 items-center justify-between
                  gap-3 border-t border-white/10
                  px-5 py-3 sm:px-6
                ">
                  <span className="text-[10px] text-white/35">
                    Sertifikat #
                    {String(selectedCertificate.id).padStart(2, "0")}
                  </span>

                  <button
                    type="button"
                    onClick={closePreview}
                    className="
                      rounded-full border border-white/15
                      px-4 py-2 text-xs font-medium
                      text-white/75 transition
                      hover:bg-white/10 hover:text-white
                    "
                  >
                    Tutup detail
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
