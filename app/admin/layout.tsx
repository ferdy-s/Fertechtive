
import "../globals.css";

import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Script from "next/script";

import PageTransition from "@/components/page-transition/PageTransition";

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

const PERSON_IMAGE = `${SITE_URL}/cover_tetang_fertechtive.webp`;

/* =====================================================
   FONT
===================================================== */

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

/* =====================================================
   GLOBAL METADATA
===================================================== */

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),

  title: {
    default: "Fertechtive - Ferdy Salsabilla",
    template: "%s | Fertechtive",
  },

  description:
    "Fertechtive adalah portofolio digital dan ruang berbagi catatan Ferdy Salsabilla, Full Stack Developer yang membahas software engineering, web development, teknologi, dan solusi digital.",

  applicationName: SITE_NAME,

  authors: [
    {
      name: "Ferdy Salsabilla",
      url: `${SITE_URL}/about`,
    },
  ],

  creator: "Ferdy Salsabilla",
  publisher: SITE_NAME,

  category: "technology",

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
    url: SITE_URL,
    siteName: SITE_NAME,

    title: "Fertechtive - Ferdy Salsabilla",

    description:
      "Portofolio, hasil karya, dan catatan digital Ferdy Salsabilla seputar software engineering dan teknologi.",

    images: [
      {
        url: PERSON_IMAGE,
        width: 1200,
        height: 630,
        alt: "Fertechtive - Ferdy Salsabilla",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",

    title: "Fertechtive - Ferdy Salsabilla",

    description:
      "Portofolio digital, hasil karya, dan catatan teknologi Ferdy Salsabilla.",

    images: [PERSON_IMAGE],
  },
};

/* =====================================================
   GLOBAL STRUCTURED DATA
   Person + WebSite
===================================================== */

const structuredData = {
  "@context": "https://schema.org",

  "@graph": [
    {
      "@type": "Person",
      "@id": PERSON_ID,

      name: "Ferdy Salsabilla",

      url: `${SITE_URL}/about`,

      image: {
        "@type": "ImageObject",
        url: PERSON_IMAGE,
      },

      jobTitle: "Full Stack Developer",

      description:
        "Ferdy Salsabilla adalah Full Stack Developer yang berfokus pada pengembangan website, aplikasi, software engineering, REST API, database, UI/UX Design, dan solusi digital.",

      knowsAbout: [
        "Full Stack Development",
        "Web Development",
        "Frontend Development",
        "Backend Development",
        "Software Engineering",
        "Next.js",
        "React.js",
        "Node.js",
        "Laravel",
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

      mainEntityOfPage: {
        "@id": `${SITE_URL}/about#profile`,
      },
    },

    {
      "@type": "WebSite",
      "@id": WEBSITE_ID,

      name: SITE_NAME,

      alternateName: "Fertechtive - Ferdy Salsabilla",

      url: SITE_URL,

      description:
        "Portofolio digital dan ruang berbagi catatan Ferdy Salsabilla tentang software engineering, web development, teknologi, dan solusi digital.",

      inLanguage: "id-ID",

      author: {
        "@id": PERSON_ID,
      },

      publisher: {
        "@id": PERSON_ID,
      },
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
   ROOT LAYOUT
===================================================== */

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <body
        className={`${inter.className} min-h-screen bg-background text-foreground antialiased`}
      >
        <PageTransition />

        {children}

        {/* GLOBAL STRUCTURED DATA */}
        <script
          id="global-structured-data"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: serializeJsonLd(structuredData),
          }}
        />

        {/* MICROSOFT CLARITY */}
        <Script
          id="microsoft-clarity"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              (function(c,l,a,r,i,t,y){
                c[a]=c[a]||function(){
                  (c[a].q=c[a].q||[]).push(arguments)
                };
                t=l.createElement(r);
                t.async=1;
                t.src="https://www.clarity.ms/tag/"+i;
                y=l.getElementsByTagName(r)[0];
                y.parentNode.insertBefore(t,y);
              })(window, document, "clarity", "script", "ybzlhzw9u2");
            `,
          }}
        />
      </body>
    </html>
  );
}
