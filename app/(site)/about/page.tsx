
import type { Metadata } from "next";
import AboutClient from "./AboutClient";

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://fertechtive.vercel.app"
).replace(/\/$/, "");

const PAGE_URL = `${SITE_URL}/about`;
const OG_IMAGE = `${SITE_URL}/cover_tetang_fertechtive.webp`;

const title = "Tentang - Portofolio Digital Programer Terbaru";
const description =
  "Kenalin saya Ferdy Salsabilla, Full Stack Developer dengan pengalaman lebih dari 3 tahun dalam pengembangan website, aplikasi web dan mobile, REST API, database, UI/UX Design, dan solusi digital.";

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
    type: "profile",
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
      mainEntity: {
        "@id": `${SITE_URL}/#person`,
      },
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Ferdy Salsabilla",
      url: PAGE_URL,
      image: OG_IMAGE,
      jobTitle: "Full Stack Developer",
      description:
        "Full Stack Developer dengan pengalaman lebih dari 3 tahun dalam pengembangan produk digital, website, aplikasi, REST API, database, dan desain digital.",
      knowsAbout: [
        "Full Stack Development",
        "Web Development",
        "Mobile App Development",
        "Software Engineering",
        "REST API Development",
        "Database Management",
        "UI/UX Design",
        "Graphic Design",
        "Digital Marketing",
      ],
      sameAs: [
        "https://github.com/ferdy-s",
        "https://www.instagram.com/fertechtive",
      ],
    },
    {
      "@type": "ItemList",
      "@id": `${PAGE_URL}#certificates`,
      name: "Sertifikat dan Kualifikasi Ferdy Salsabilla",
      description:
        "Daftar sertifikat pelatihan, kompetensi, dan profisiensi Ferdy Salsabilla.",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          item: {
            "@type": "EducationalOccupationalCredential",
            name: "Selling Online",
            recognizedBy: {
              "@type": "Organization",
              name: "HP LIFE Foundation",
            },
            dateCreated: "2022-11-17",
          },
        },
        {
          "@type": "ListItem",
          position: 2,
          item: {
            "@type": "EducationalOccupationalCredential",
            name: "Uji Profisiensi ERP Odoo",
            credentialCategory: "Professional Proficiency",
            recognizedBy: {
              "@type": "Organization",
              name: "PT Jidoka System Indonesia",
            },
            dateCreated: "2026-07-11",
            description: "Distinguished / Excellent (Passed).",
          },
        },
        {
          "@type": "ListItem",
          position: 3,
          item: {
            "@type": "EducationalOccupationalCredential",
            name: "Praktik Kerja Industri",
            recognizedBy: {
              "@type": "Organization",
              name: "CV. OSB Corporation",
            },
          },
        },
        {
          "@type": "ListItem",
          position: 4,
          item: {
            "@type": "EducationalOccupationalCredential",
            name: "Design Grafis",
            recognizedBy: {
              "@type": "Organization",
              name: "LPK Bina Daya",
            },
            dateCreated: "2019-06-25",
          },
        },
        {
          "@type": "ListItem",
          position: 5,
          item: {
            "@type": "EducationalOccupationalCredential",
            name: "Program Analyst",
            credentialCategory: "Sertifikat Kompetensi BNSP",
            recognizedBy: {
              "@type": "Organization",
              name: "BNSP - LSP Universitas Bina Sarana Informatika",
            },
            dateCreated: "2025-09-15",
            description: "Sertifikat kompetensi bidang Analis Program.",
          },
        },
      ],
    },
  ],
};

export default function AboutPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(/</g, "\\u003c"),
        }}
      />

      <AboutClient />
    </>
  );
}
