
import type { Metadata } from "next";
import ContactClient from "./ContactClient";

/* ================= SEO CONSTANTS ================= */

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://fertechtive.vercel.app";

const SITE_NAME = "Fertechtive";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const PAGE_URL = `${SITE_URL}/contact`;
const OG_IMAGE = `${SITE_URL}/kontak_ferdy_salsabilla.webp`;

const title = "Kontak Ferdy Salsabilla | Full Stack Developer";

const description =
  "Hubungi Ferdy Salsabilla, Full Stack Developer Indonesia untuk kolaborasi, pengembangan website, aplikasi, dan solusi digital sesuai kebutuhan bisnis.";

/* ================= JSON-LD UTILS ================= */

const serializeJsonLd = (data: unknown) =>
  JSON.stringify(data).replace(/</g, "\\u003c");

/* ================= METADATA ================= */

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    absolute: title,
  },

  description,

  keywords: [
    "Kontak Ferdy Salsabilla",
    "Full Stack Developer Indonesia",
    "Hire Full Stack Developer",
    "Kolaborasi Pengembangan Website",
    "Jasa Pengembangan Aplikasi",
    "Software Developer Indonesia",
    "Digital Product Development",
  ],

  authors: [
    {
      name: "Ferdy Salsabilla",
      url: `${SITE_URL}/about`,
    },
  ],

  creator: "Ferdy Salsabilla",
  publisher: SITE_NAME,

  alternates: {
    canonical: PAGE_URL,
  },

  openGraph: {
    type: "website",
    locale: "id_ID",
    url: PAGE_URL,
    siteName: SITE_NAME,
    title,
    description,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "Kontak Ferdy Salsabilla - Full Stack Developer",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [OG_IMAGE],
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

  category: "technology",
};

/* ================= CONTACT PAGE ================= */

export default function Page() {
  const structuredData = {
    "@context": "https://schema.org",

    "@graph": [
      {
        "@type": "ContactPage",
        "@id": `${PAGE_URL}#contact`,

        url: PAGE_URL,
        name: title,
        description,
        inLanguage: "id-ID",

        isPartOf: {
          "@id": WEBSITE_ID,
        },

        about: {
          "@id": PERSON_ID,
        },

        mainEntity: {
          "@id": PERSON_ID,
        },

        primaryImageOfPage: {
          "@type": "ImageObject",
          "@id": `${PAGE_URL}#primaryimage`,
          url: OG_IMAGE,
          contentUrl: OG_IMAGE,
          width: 1200,
          height: 630,
          caption: "Kontak Ferdy Salsabilla",
        },
      },

      /*
       * Melengkapi entitas Person global dari layout.tsx.
       * Properti identitas Person tidak diduplikasi.
       * Node ini menggunakan @id yang sama sehingga
       * informasi ContactPoint terhubung ke Person global.
       */

      {
        "@type": "Person",
        "@id": PERSON_ID,

        contactPoint: {
          "@type": "ContactPoint",
          "@id": `${PAGE_URL}#contactpoint`,
          contactType: "Professional Inquiries",
          email: "fertechtive@gmail.com",
          availableLanguage: ["Indonesian", "English"],
          url: PAGE_URL,
        },
      },
    ],
  };

  return (
    <>
      <ContactClient />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(structuredData),
        }}
      />
    </>
  );
}
