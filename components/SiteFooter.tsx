
import Link from "next/link";
import Script from "next/script";
import {
  ArrowUpRight,
  Instagram,
  Github,
  Mail,
  MessageCircle,
} from "lucide-react";

const NAV = [
  { href: "/", label: "Beranda" },
  { href: "/about", label: "Tentang Saya" },
  { href: "/portfolio", label: "Portofolio" },
  { href: "/blog", label: "Catatan" },
  { href: "/contact", label: "Kontak" },
];

const SOCIALS = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/fertechtive",
    icon: Instagram,
  },
  {
    label: "GitHub",
    href: "https://github.com/ferdy-s",
    icon: Github,
  },
  {
    label: "Email",
    href: "mailto:fertechtive@gmail.com",
    icon: Mail,
  },
];

export default function FooterMonochromeCompact() {
  const year = new Date().getFullYear();
  const siteName = "Fertechtive";
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL || "https://fertechtive.vercel.app"
  ).replace(/\/$/, "");

  const email = "fertechtive@gmail.com";
  const phoneIntl = "6282134027993";

  const orgJsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: siteName,
    url: siteUrl,
    email,
    telephone: `+${phoneIntl}`,
    sameAs: [
      "https://github.com/ferdy-s",
      "https://www.linkedin.com/in/ferdysalsabilla",
      "https://www.instagram.com/fertechtive",
      `https://wa.me/${phoneIntl}`,
    ],
    address: {
      "@type": "PostalAddress",
      addressLocality: "Tangerang Selatan",
      addressRegion: "Banten",
      addressCountry: "ID",
    },
  };

  return (
    <footer className="relative isolate overflow-hidden border-t border-white/10 bg-[#080808] text-white">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -top-40 left-1/2 h-80 w-[min(700px,100%)] -translate-x-1/2 rounded-full bg-white/[0.025] blur-[120px]" />
      </div>

      {/* WIDE CONTAINER */}
      <div className="mx-auto w-full max-w-[1800px] px-5 sm:px-8 lg:px-10 xl:px-14 2xl:px-16">

        {/* CTA */}
        <section className="py-10 sm:py-12 lg:py-14">
          <div className="flex flex-col gap-6 border-b border-white/10 pb-10 sm:pb-12 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <span className="text-[10px] font-medium uppercase tracking-[0.22em] text-white/40 sm:text-xs">
                Punya ide untuk diwujudkan?
              </span>

              <h2 className="mt-4 max-w-2xl text-3xl font-semibold leading-[1.12] tracking-[-0.045em] sm:text-4xl lg:text-5xl">
                Ide yang baik layak menjadi
                <span className="text-white/45"> sesuatu yang nyata.</span>
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-white/55 sm:text-[15px]">
                Mari bertukar pikiran, mengeksplorasi kemungkinan, dan
                menemukan pendekatan terbaik untuk sebuah ide digital.
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-3">
              <a
                href={`https://wa.me/${phoneIntl}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mulai percakapan melalui WhatsApp"
                className="group inline-flex h-11 items-center justify-center gap-2 rounded-full bg-white px-5 text-sm font-medium text-black transition hover:bg-white/85"
              >
                Mulai percakapan
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </a>

              <Link
                href="/portfolio"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/15 px-5 text-sm text-white/75 transition hover:border-white/35 hover:bg-white/[0.05] hover:text-white"
              >
                Lihat karya
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </section>

        {/* MAIN FOOTER */}
        <section className="grid grid-cols-1 gap-9 pb-10 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10 lg:pb-12">

          {/* BRAND */}
          <div className="sm:col-span-2 lg:col-span-5">
            <Link
              href="/"
              aria-label="Fertechtive - Beranda"
              className="group inline-flex items-center gap-3"
            >

              <span className="text-lg font-semibold tracking-tight">
                {siteName}
              </span>
            </Link>

            <p className="mt-5 max-w-md text-sm leading-7 text-white/50">
              Ruang personal untuk berbagi perjalanan, eksplorasi, dan
              karya dalam bidang teknologi, pengembangan perangkat lunak,
              serta desain digital.
            </p>
          </div>

          {/* NAVIGATION */}
          <nav
            aria-label="Navigasi footer"
            className="lg:col-span-3"
          >
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
              Eksplorasi
            </h3>

            <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-4">
              {NAV.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="group inline-flex items-center gap-1.5 text-sm text-white/65 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    {item.label}
                    <ArrowUpRight className="h-3 w-3 opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-70" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* SOCIAL */}
          <div className="lg:col-span-4">
            <h3 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/40">
              Temukan Saya
            </h3>

            <p className="mt-5 max-w-md text-sm leading-6 text-white/50">
              Terhubung melalui media sosial atau kirim pesan untuk
              berdiskusi dan bertukar ide.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              {SOCIALS.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target={
                      social.href.startsWith("mailto:")
                        ? undefined
                        : "_blank"
                    }
                    rel={
                      social.href.startsWith("mailto:")
                        ? undefined
                        : "noopener noreferrer"
                    }
                    aria-label={social.label}
                    className="group inline-flex h-10 items-center gap-2 rounded-full border border-white/10 bg-white/[0.025] px-3.5 text-xs font-medium text-white/65 transition-all hover:border-white/30 hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                  >
                    <Icon className="h-4 w-4" />
                    {social.label}
                    <ArrowUpRight className="h-3 w-3 opacity-40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                  </a>
                );
              })}
            </div>
          </div>
        </section>

        {/* COPYRIGHT */}
        <div className="flex flex-col gap-3 border-t border-white/10 py-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center sm:text-left">
            © {year} {siteName}. Hak cipta dilindungi.
          </p>

          <p className="text-center sm:text-right">
            Dibuat dengan perhatian terhadap detail.
            <span className="mx-2 text-white/20">/</span>
            <span className="font-medium text-white/65">
              Ferdy Salsabilla
            </span>
          </p>
        </div>
      </div>

      {/* STRUCTURED DATA */}
      <Script
        id="org-jsonld"
        type="application/ld+json"
        strategy="afterInteractive"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(orgJsonLd).replace(/</g, "\\u003c"),
        }}
      />
    </footer>
  );
}
