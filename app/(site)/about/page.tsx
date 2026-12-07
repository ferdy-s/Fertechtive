
import type { Metadata } from "next";
import AboutClient from "./AboutClient";

/* =====================================================
   SEO CONFIGURATION
===================================================== */

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://fertechtive.vercel.app"
).replace(/\/$/, "");

const PAGE_URL = `${SITE_URL}/about`;
const PERSON_ID = `${SITE_URL}/#person`;

const OG_IMAGE = `${SITE_URL}/cover_tetang_fertechtive.webp`;

/* =====================================================
   PAGE METADATA
===================================================== */

const title =
  "Tentang Ferdy Salsabilla | Full Stack Developer";

const description =
  "Kenali Ferdy Salsabilla, Full Stack Developer Indonesia dengan pengalaman 3+ tahun dalam pengembangan website, aplikasi, REST API, database, dan solusi digital.";

/* =====================================================
   METADATA
===================================================== */

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title,
  description,

  applicationName: "Fertechtive",

  authors: [
    {
      name: "Ferdy Salsabilla",
      url: PAGE_URL,
    },
  ],

  creator: "Ferdy Salsabilla",
  publisher: "Fertechtive",

  keywords: [
    "Ferdy Salsabilla",
    "Fertechtive",
    "Full Stack Developer",
    "Full Stack Developer Indonesia",
    "Web Developer Indonesia",
    "Software Engineer",
    "Next.js Developer",
    "React Developer",
    "UI UX Designer",
    "Graphic Designer",
    "Digital Marketing",
    "Portfolio Developer",
    "Programmer Tangerang",
    "Web Developer Tangerang",
  ],

  alternates: {
    canonical: PAGE_URL,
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
        alt: "Ferdy Salsabilla - Full Stack Developer Fertechtive",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title,
    description,

    images: [OG_IMAGE],
  },

  category: "technology",
};

/* =====================================================
   STRUCTURED DATA
   ProfilePage + ItemList

   Person is defined globally in app/layout.tsx.
   This page references the global Person entity.
===================================================== */

const structuredData = {
  "@context": "https://schema.org",

  "@graph": [
    {
      "@type": "ProfilePage",

      "@id": `${PAGE_URL}#profile`,

      url: PAGE_URL,

      name: title,

      description,

      inLanguage: "id-ID",

      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },

      mainEntity: {
        "@id": PERSON_ID,
      },
    },

    {
      "@type": "ItemList",

      "@id": `${PAGE_URL}#certificates`,

      url: `${PAGE_URL}#sertifikat`,

      name: "Sertifikat dan Kualifikasi Ferdy Salsabilla",

      description:
        "Daftar sertifikat pelatihan, kompetensi, dan profisiensi Ferdy Salsabilla.",

      numberOfItems: 5,

      itemListOrder:
        "https://schema.org/ItemListOrderDescending",

      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,

          item: {
            "@type": "EducationalOccupationalCredential",

            name: "Uji Profisiensi ERP Odoo",

            description:
              "Sertifikat hasil uji profisiensi ERP Odoo yang diselenggarakan oleh PT Jidoka System Indonesia dengan hasil Distinguished / Excellent.",

            credentialCategory: "Uji Profisiensi ERP Odoo",

            recognizedBy: {
              "@type": "Organization",
              name: "PT Jidoka System Indonesia",
            },
          },
        },

        {
          "@type": "ListItem",
          position: 2,

          item: {
            "@type": "EducationalOccupationalCredential",

            name: "Program Analyst",

            description:
              "Sertifikat kompetensi profesi dari Badan Nasional Sertifikasi Profesi (BNSP) pada bidang Pengembang Perangkat Lunak dengan kualifikasi kompetensi Analis Program.",

            credentialCategory:
              "Sertifikat Kompetensi BNSP",

            recognizedBy: {
              "@type": "Organization",
              name: "BNSP - LSP Universitas Bina Sarana Informatika",
            },
          },
        },

        {
          "@type": "ListItem",
          position: 3,

          item: {
            "@type": "EducationalOccupationalCredential",

            name: "Selling Online",

            description:
              "Sertifikat penyelesaian kursus online HP LIFE yang membahas strategi penjualan dan pemasaran secara online.",

            credentialCategory: "Online Course Completion",

            recognizedBy: {
              "@type": "Organization",
              name: "HP LIFE Foundation",
            },
          },
        },

        {
          "@type": "ListItem",
          position: 4,

          item: {
            "@type": "EducationalOccupationalCredential",

            name: "Praktik Kerja Industri",

            description:
              "Sertifikat penyelesaian program kerja industri sebagai bagian dari pengalaman praktik kerja di lingkungan perusahaan.",

            credentialCategory: "Program Kerja Industri",

            recognizedBy: {
              "@type": "Organization",
              name: "CV. OSB Corporation",
            },
          },
        },

        {
          "@type": "ListItem",
          position: 5,

          item: {
            "@type": "EducationalOccupationalCredential",

            name: "Design Grafis",

            description:
              "Sertifikat pendidikan komputer pada bidang desain grafis yang diterbitkan oleh LPK Bina Daya.",

            credentialCategory:
              "Pendidikan Komputer - Design Grafis",

            recognizedBy: {
              "@type": "Organization",
              name: "LPK Bina Daya",
            },
          },
        },
      ],
    },
  ],
};

/* =====================================================
   JSON-LD SERIALIZER
===================================================== */

function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/* =====================================================
   PAGE
===================================================== */

export default function AboutPage() {
  return (
    <>
      <script
        id="about-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(structuredData),
        }}
      />

      <AboutClient />
    </>
  );
}
