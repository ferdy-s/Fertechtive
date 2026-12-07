
import type { Metadata } from "next";
import HomeClient from "./HomeClient";

/* =====================================================
   GLOBAL CONFIGURATION
===================================================== */

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://fertechtive.vercel.app"
).replace(/\/$/, "");

const SITE_NAME = "Fertechtive";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;
const WEBPAGE_ID = `${SITE_URL}/#webpage`;

const COVER_IMAGE = `${SITE_URL}/cover_tetang_fertechtive.webp`;

/* =====================================================
   PAGE METADATA
===================================================== */

const title = "Fertechtive - Portfolio Digital Ferdy Salsabilla";

const description =
  "Fertechtive adalah portfolio digital Ferdy Salsabilla, Full Stack Developer Indonesia yang menampilkan proyek, eksperimen, dan karya dalam software development, web, serta teknologi digital.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    absolute: title,
  },

  description,

  authors: [
    {
      name: "Ferdy Salsabilla",
      url: `${SITE_URL}/about`,
    },
  ],

  creator: "Ferdy Salsabilla",
  publisher: SITE_NAME,

  alternates: {
    canonical: SITE_URL,
  },

  openGraph: {
    type: "website",
    url: SITE_URL,
    title,
    description,
    siteName: SITE_NAME,
    locale: "id_ID",
    images: [
      {
        url: COVER_IMAGE,
        width: 1200,
        height: 630,
        alt: "Fertechtive - Portfolio Digital Ferdy Salsabilla",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [COVER_IMAGE],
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
};

/* =====================================================
   HOMEPAGE STRUCTURED DATA
   WebPage → WebSite + Person
===================================================== */

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  "@id": WEBPAGE_ID,

  name: title,
  url: SITE_URL,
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

  publisher: {
    "@id": PERSON_ID,
  },

  primaryImageOfPage: {
    "@type": "ImageObject",
    "@id": `${SITE_URL}/#primaryimage`,
    url: COVER_IMAGE,
    contentUrl: COVER_IMAGE,
    width: 1200,
    height: 630,
    caption: "Fertechtive - Portfolio Digital Ferdy Salsabilla",
  },
};

/* =====================================================
   JSON-LD SERIALIZER
===================================================== */

function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/* =====================================================
   HOMEPAGE
===================================================== */

export default function Page() {
  return (
    <>
      <script
        id="homepage-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: serializeJsonLd(jsonLd),
        }}
      />

      <HomeClient />
    </>
  );
}
