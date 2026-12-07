import { prisma } from "@/lib/prisma";

import { notFound } from "next/navigation";

import Image from "next/image";

import Link from "next/link";

import Script from "next/script";
import ArticleContentRenderer from "@/components/blog/article-content-renderer";
import type { Metadata } from "next";



/* =================== Constants =================== */



const SITE_URL =

  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||

  "https://fertechtive.vercel.app";



/* =================== Utils =================== */



function fmtDate(d?: string | Date | null) {

  if (!d) return "-";



  const date = typeof d === "string" ? new Date(d) : d;



  return date.toLocaleDateString("id-ID", {

    day: "2-digit",

    month: "long",

    year: "numeric",

  });

}



function toISO(d?: string | Date | null) {

  if (!d) return undefined;



  const date = typeof d === "string" ? new Date(d) : d;



  return date.toISOString();

}



function stripHtml(html: string) {

  return html.replace(/<[^>]*>/g, " ");

}



function readingTime(html: string) {

  const text = stripHtml(html);

  const words = text.trim().split(/\s+/).filter(Boolean).length;



  return Math.max(1, Math.ceil(words / 200));

}



function wordCount(html: string) {

  const text = stripHtml(html);



  return text.trim().split(/\s+/).filter(Boolean).length;

}
type FAQItem = {
  question: string;
  answerHtml: string;
  answerText: string;
};

function htmlToPlainText(html: string) {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function extractFAQs(html: string): FAQItem[] {
  const faqRegex =
    /<h3\b[^>]*>([\s\S]*?)<\/h3>([\s\S]*?)(?=<h[1-3]\b|$)/gi;

  const faqs: FAQItem[] = [];

  for (const match of html.matchAll(faqRegex)) {
    const question = htmlToPlainText(match[1] || "");
    const answerHtml = (match[2] || "").trim();
    const answerText = htmlToPlainText(answerHtml);

    if (!question || !answerText) continue;

    faqs.push({
      question,
      answerHtml,
      answerText,
    });
  }

  return faqs;
}


/* =================== SEO =================== */



export async function generateMetadata({

  params,

}: {

  params: Promise<{ slug: string }>;

}): Promise<Metadata> {

  const { slug } = await params;

  const post = await prisma.post.findUnique({

    where: { slug },

    include: {

      author: true,

      categories: true,

    },

  });



 
if (!post || !post.publishedAt) {
  return {
    title: {
      absolute: "Artikel tidak ditemukan | Fertechtive",
    },
    description: "Artikel yang Anda cari tidak tersedia.",
    robots: {
      index: false,
      follow: false,
    },
  };
}




  const title =

    post.metaTitle?.trim() ||

    post.title.trim();



  const description =

    post.metaDescription?.trim() ||

    post.excerpt?.trim() ||

    `Baca artikel ${post.title} di Fertechtive.`;



  const canonical = `${SITE_URL}/blog/${post.slug}`;



  const image = post.coverUrl

    ? post.coverUrl.startsWith("http")

      ? post.coverUrl

      : `${SITE_URL}${post.coverUrl}`

    : `${SITE_URL}/default-blog.jpg`;



  return {
 metadataBase: new URL(SITE_URL),

  title: {
    absolute: title,
  },

  description,

  alternates: {
    canonical,
  },



    robots: {

      index: true,

      follow: true,

    },



    openGraph: {

      type: "article",

      url: canonical,

      title,

      description,

      siteName: "Fertechtive",

      locale: "id_ID",

      images: [

        {

          url: image,

          width: 1200,

          height: 630,

          alt: title,

        },

      ],

    },



    twitter: {

      card: "summary_large_image",

      title,

      description,

      images: [image],

    },

  };

}



/* =========== Hi-Tech Code & Typography Theme =========== */



const PRISM_INLINE_CSS = `



/* ================= MONOCHROME THEME ================= */



:root {

  --code-bg: #0a0a0a;

  --code-brd: rgba(255,255,255,.10);

  --code-glow: 0 12px 40px rgba(0,0,0,.45);

  --code-radius: 16px;

  --code-txt: #e5e5e5;

  --code-muted: #737373;

  --code-kw: #a3a3a3;

  --code-fn: #d4d4d4;

  --code-str: #a3a3a3;

  --code-num: #d4d4d4;

}



/* Prism syntax colors */

.token.comment,

.token.prolog,

.token.doctype,

.token.cdata,

.token.punctuation,

.token.property,

.token.tag,

.token.constant,

.token.symbol,

.token.deleted,

.token.boolean,

.token.number,

.token.selector,

.token.attr-name,

.token.string,

.token.char,

.token.builtin,

.token.inserted,

.token.operator,

.token.entity,

.token.url,

.token.atrule,

.token.keyword,

.token.function,

.token.class-name {

  color: #a3a3a3 !important;

}



.token.comment,

.token.prolog,

.token.doctype,

.token.cdata {

  color: #737373 !important;

}



.token.keyword,

.token.function,

.token.class-name {

  color: #d4d4d4 !important;

}



/* Code toolbar */

.pre-chip {

  color: #d4d4d4 !important;

  background: #171717 !important;

  border-color: rgba(255,255,255,.12) !important;

}



.pre-btn:hover {

  background: #262626 !important;

}



/* Code background */

pre[class*="language-"],

:not(pre) > code[class*="language-"] {

  background: #0a0a0a !important;

  border-color: rgba(255,255,255,.10) !important;

}



/* Scrollbar */

pre::-webkit-scrollbar-thumb {

  background: #404040 !important;

}



/* ================= CMS RICH CONTENT TYPOGRAPHY ================= */

.rich {
  color: #d4d4d4;
  font-size: 16px;
  line-height: 1.85;
  overflow-wrap: anywhere;
}

.rich > *:first-child {
  margin-top: 0;
}

.rich h1,
.rich h2,
.rich h3,
.rich h4,
.rich h5,
.rich h6 {
  display: block;
  color: #ffffff !important;
  font-weight: 700 !important;
  line-height: 1.3 !important;
  letter-spacing: -0.025em;
  scroll-margin-top: 110px;
}

.rich h1 {
  margin: 2.25rem 0 1rem !important;
  font-size: clamp(1.8rem, 4vw, 2.5rem) !important;
}

.rich h2 {
  margin: 2rem 0 0.85rem !important;
  padding-bottom: 0.55rem;
  border-bottom: 1px solid rgba(255,255,255,.12);
  font-size: clamp(1.45rem, 3vw, 1.9rem) !important;
}

.rich h3 {
  margin: 1.65rem 0 0.7rem !important;
  font-size: clamp(1.2rem, 2.5vw, 1.45rem) !important;
}

.rich h4 {
  margin: 1.4rem 0 0.6rem !important;
  font-size: 1.1rem !important;
}

.rich h5,
.rich h6 {
  margin: 1.2rem 0 0.5rem !important;
  font-size: 1rem !important;
}

.rich p {
  margin: 0 0 1rem !important;
  color: #d4d4d4;
}

.rich strong,
.rich b {
  color: #ffffff;
  font-weight: 650;
}

.rich a {
  color: #ffffff !important;
  text-decoration: underline;
  text-decoration-color: #737373;
  text-underline-offset: 3px;
  transition: color .2s ease;
}

.rich a:hover {
  color: #a3a3a3 !important;
}

.rich ul,
.rich ol {
  display: block;
  margin: 1rem 0 1.25rem !important;
  padding-left: 1.5rem !important;
}

.rich ul {
  list-style: disc outside !important;
}

.rich ol {
  list-style: decimal outside !important;
}

.rich li {
  display: list-item !important;
  margin: .35rem 0;
  padding-left: .2rem;
  color: #d4d4d4;
}

.rich li::marker {
  color: #737373;
}

.rich blockquote {
  margin: 1.5rem 0 !important;
  padding: .75rem 1rem !important;
  border-left: 3px solid #737373 !important;
  background: #111111;
  color: #a3a3a3 !important;
}

.rich hr {
  margin: 2rem 0 !important;
  border: 0;
  border-top: 1px solid rgba(255,255,255,.14);
}

.rich img,
.rich video {
  max-width: 100%;
  height: auto;
  border-radius: 1rem;
}

.rich figure {
  margin: 1.5rem 0;
}

.rich figcaption {
  margin-top: .5rem;
  color: #737373;
  font-size: .875rem;
  text-align: center;
}

.rich table {
  display: block;
  width: 100%;
  overflow-x: auto;
  border-collapse: collapse;
  margin: 1.5rem 0;
}

.rich th,
.rich td {
  padding: .75rem 1rem;
  border: 1px solid rgba(255,255,255,.14);
  text-align: left;
}

.rich th {
  background: #171717;
  color: #ffffff;
  font-weight: 650;
}

.rich td {
  color: #d4d4d4;
}

.rich pre {
  max-width: 100%;
  overflow-x: auto;
}

.rich code {
  color: #e5e5e5;
}

@media (max-width: 640px) {
  .rich {
    font-size: 15px;
    line-height: 1.8;
  }

  .rich h2 {
    margin-top: 1.75rem !important;
  }
}

` as const;



/* =========== Code Enhancement =========== */



const CODE_ENHANCE_SCRIPT = String.raw`
(function () {
  function detectLangClass(element) {
    const classes = (element.className || "").split(/\s+/);

    for (const className of classes) {
      if (className.startsWith("language-")) {
        return className.replace("language-", "");
      }
    }

    return "";
  }

  function guessLanguage(text) {
    if (/<\/?[a-z][\s\S]*>/i.test(text)) return "markup";
    if (/\b(fn\s+[a-zA-Z_]+\s*\(|println!|::)\b/.test(text)) return "rust";
    if (/\b(function|const|let|=>|console\.log)\b/.test(text)) return "javascript";
    if (/\b(def|import|self|print)\b/.test(text)) return "python";
    if (/\b(public|class|new)\b/.test(text)) return "java";
    if (/\b(#include|std::|printf)\b/.test(text)) return "cpp";
    if (/\bSELECT\b|\bFROM\b|\bWHERE\b/i.test(text)) return "sql";
    if (/\$\w+\s*=/.test(text)) return "bash";
    return "text";
  }

  function alreadyTokenized(html) {
    return /<span\s+class="(kw|st|cm|fn|tg|at)"/.test(html);
  }

  function enhanceCodeBlock(code) {
    const pre = code.parentElement;
    if (!pre || pre.dataset.enhanced === "1") return;

    pre.dataset.enhanced = "1";
    pre.setAttribute("data-wrap", "on");

    const language =
      detectLangClass(code) || guessLanguage(code.textContent || "") || "text";

    code.classList.add("language-" + language);

    const toolbar = document.createElement("div");
    toolbar.className = "pre-toolbar";

    const badge = document.createElement("span");
    badge.className = "pre-chip";
    badge.textContent = language.toUpperCase();

    const wrapButton = document.createElement("button");
    wrapButton.type = "button";
    wrapButton.className = "pre-chip pre-btn";
    wrapButton.textContent = "WRAP";
    wrapButton.addEventListener("click", function () {
      const isWrapped = pre.getAttribute("data-wrap") === "on";
      pre.setAttribute("data-wrap", isWrapped ? "off" : "on");
      wrapButton.textContent = isWrapped ? "NOWRAP" : "WRAP";
    });

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "pre-chip pre-btn";
    copyButton.textContent = "COPY";
    copyButton.addEventListener("click", async function () {
      try {
        await navigator.clipboard.writeText(code.textContent || "");
        copyButton.textContent = "COPIED";
      } catch {
        copyButton.textContent = "FAILED";
      }

      window.setTimeout(function () {
        copyButton.textContent = "COPY";
      }, 1200);
    });

    toolbar.append(badge, wrapButton, copyButton);
    pre.insertBefore(toolbar, code);

    if (window.Prism && !alreadyTokenized(code.innerHTML)) {
      try {
        window.Prism.highlightElement(code);
      } catch {
        // Keep the code block readable if highlighting fails.
      }
    }
  }

  function enhanceAllCodeBlocks() {
    document.querySelectorAll("pre > code").forEach(enhanceCodeBlock);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", enhanceAllCodeBlocks, {
      once: true
    });
  } else {
    enhanceAllCodeBlocks();
  }

  const observer = new MutationObserver(enhanceAllCodeBlocks);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();
`;



/* =================== PAGE =================== */



export default async function BlogDetailPage({

  params,

}: {

  params: Promise<{ slug: string }>;

}) {

  const { slug } = await params;

  const post = await prisma.post.findUnique({

    where: { slug },

    include: {

      author: true,

      categories: true,

    },

  });



  if (!post || !post.publishedAt) {

    return notFound();

  }



  const title =

    post.metaTitle?.trim() ||

    post.title.trim();



  const description =

    post.metaDescription?.trim() ||

    post.excerpt?.trim() ||

    `Baca artikel ${post.title} di Fertechtive.`;



  const readTime = readingTime(post.content);
  const faqs = extractFAQs(post.content);
  const isoDate = toISO(post.publishedAt);

  const year = new Date().getFullYear();

  const firstCategory = post.categories?.[0];



  const canonical = `${SITE_URL}/blog/${post.slug}`;



  const articleImage = post.coverUrl

    ? post.coverUrl.startsWith("http")

      ? post.coverUrl

      : `${SITE_URL}${post.coverUrl}`

    : `${SITE_URL}/default-blog.jpg`;



  const jsonLdArticle = {

  "@context": "https://schema.org",

  "@type": "Article",

  headline: title,

  description,

  datePublished: isoDate,



  author: post.author?.name

    ? {

        "@type": "Person",

        name: post.author.name,

        url: `${SITE_URL}/about`,

      }

    : undefined,



  mainEntityOfPage: canonical,

  image: [articleImage],

  articleSection: firstCategory?.name,

  inLanguage: "id-ID",

  wordCount: wordCount(post.content),

};



  const jsonLdBreadcrumb = {

    "@context": "https://schema.org",

    "@type": "BreadcrumbList",



    itemListElement: [

      {

        "@type": "ListItem",

        position: 1,

        name: "Blog",

        item: `${SITE_URL}/blog`,

      },



      ...(firstCategory

        ? [

            {

              "@type": "ListItem",

              position: 2,

              name: firstCategory.name,

              item: `${SITE_URL}/blog?cat=${encodeURIComponent(

                firstCategory.slug

              )}`,

            },

          ]

        : []),



      {

        "@type": "ListItem",

        position: firstCategory ? 3 : 2,

        name: post.title,

        item: canonical,

      },

    ],

  };
  const jsonLdFAQ = faqs.length
  ? {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((faq) => ({
        "@type": "Question",
        name: faq.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: faq.answerText,
        },
      })),
    }
  : null;


  return (

    <main className="relative isolate min-h-screen bg-black text-white overflow-hidden">



      {/* Background */}

      <div

        aria-hidden

        className="pointer-events-none absolute inset-0 -z-10"

      >

       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.045),transparent_65%)]" />

        <div

          className="absolute inset-0 opacity-[0.05]"

          style={{

            backgroundImage:

              "linear-gradient(to right, rgba(255,255,255,.26) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.26) 1px, transparent 1px)",

            backgroundSize: "56px 56px",

          }}

        />

      </div>



      {/* Content Container */}

      <article

        itemScope

        itemType="https://schema.org/Article"

        className="relative mx-auto max-w-[1200px] px-5 sm:px-8 lg:px-14 pt-36 sm:pt-44 md:pt-52 pb-28 sm:pb-36 md:pb-48"

      >



        {/* Breadcrumb */}

        <nav

          className="mb-8 sm:mb-10 text-[13px] sm:text-sm text-white/60 flex flex-wrap gap-1 items-center"

          aria-label="Breadcrumb"

        >

          <Link

            href="/blog"

           className="hover:text-white transition-colors"

          >

            Blog

          </Link>



          <span aria-hidden>/</span>



          {firstCategory ? (

            <>

              <Link

                href={`/blog?cat=${encodeURIComponent(

                  firstCategory.slug

                )}`}

                className="hover:text-white transition-colors"

              >

                {firstCategory.name}

              </Link>



              <span aria-hidden>/</span>

            </>

          ) : null}



          <span

            className="text-white/80 line-clamp-1"

            itemProp="headline"

          >

            {post.title}

          </span>

        </nav>



        {/* Hero Image */}

        {post.coverUrl ? (

          <div className="relative aspect-[16/9] w-full mb-8 sm:mb-12 rounded-[28px] sm:rounded-[32px] md:rounded-[36px] overflow-hidden border border-white/10 bg-[#0B0F15]">



            <Image

              src={post.coverUrl}

              alt={post.title}

              fill

              priority

              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 90vw, 1200px"

              className="object-cover object-center will-change-transform"

            />



            <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />

          </div>

        ) : null}



        {/* Header */}

        <header className="mb-8 sm:mb-10 md:mb-12">



          <h1 className="text-[32px] sm:text-[44px] md:text-[56px] lg:text-[64px] font-bold leading-[1.08] mb-3 sm:mb-4 text-white">

            {post.title}

          </h1>



          {post.excerpt ? (

            <p

              className="text-white/75 text-base sm:text-lg md:text-xl mb-4 sm:mb-5 max-w-3xl"

              itemProp="description"

            >

              {post.excerpt}

            </p>

          ) : null}



          <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs sm:text-sm text-white/60">



            {post.author?.name ? (

              <span>

                Oleh{" "}

                <span

                  className="text-white/80"

                  itemProp="author"

                >

                  {post.author.name}

                </span>

              </span>

            ) : null}



            <span aria-hidden>•</span>



            <time

              dateTime={isoDate}

              itemProp="datePublished"

            >

              {fmtDate(post.publishedAt)}

            </time>



            <span aria-hidden>•</span>



            <span>{readTime} menit baca</span>

          </div>

        </header>



        {/* Content */}

      {/* Article Content + FAQ Accordion */}

<section
  className="rich"
  itemProp="articleBody"
>
  <ArticleContentRenderer content={post.content ?? ""} />
</section>
        {/* Footer */}

        <footer className="mt-16 sm:mt-20 md:mt-24 pt-8 sm:pt-10 border-t border-white/10 text-white/60 text-xs sm:text-sm">



          {post.categories?.length ? (

            <div className="mb-4 flex flex-wrap gap-2">



              {post.categories.map((cat) => (

                <Link

                  key={cat.id}

                  href={`/blog?cat=${encodeURIComponent(cat.slug)}`}

                  className="px-3 py-1 rounded-full border border-white/15 bg-white/[0.04] hover:bg-white/[0.08] text-xs sm:text-sm text-white/80 transition"

                >

                  #{cat.name}

                </Link>

              ))}



            </div>

          ) : null}



          <p className="flex flex-wrap gap-2">



            <span>Bagian dari seri</span>



            <Link

              href="/blog"

              className="text-white hover:text-neutral-400 transition-colors"

            >

              Catatan

            </Link>



            <span>• © {year}.</span>

          </p>

        </footer>

      </article>



      {/* Inline CSS untuk Prism & Typography */}

      <style

        dangerouslySetInnerHTML={{

          __html: PRISM_INLINE_CSS,

        }}

      />



      {/* Prism Core */}

      <Script

        src="https://cdn.jsdelivr.net/npm/prismjs@1/components/prism-core.min.js"

        strategy="afterInteractive"

      />



      {/* Prism Autoloader */}

      <Script

        src="https://cdn.jsdelivr.net/npm/prismjs@1/plugins/autoloader/prism-autoloader.min.js"

        strategy="afterInteractive"

      />



      <Script

        id="prism-autoloader-path"

        strategy="afterInteractive"

      >

        {`

          if(

            window.Prism &&

            Prism.plugins &&

            Prism.plugins.autoloader

          ){

            Prism.plugins.autoloader.languages_path =

              'https://cdn.jsdelivr.net/npm/prismjs@1/components/';

          }

        `}

      </Script>



      {/* Code Enhancement Tools */}

      <Script

        id="code-enhance-tools"

        strategy="afterInteractive"

      >

        {CODE_ENHANCE_SCRIPT}

      </Script>
      {/* Article Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLdArticle),
        }}
      />
      {/* Breadcrumb Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLdBreadcrumb),
        }}
      />
      {/* FAQ Structured Data */}
{jsonLdFAQ && (
  <script
    type="application/ld+json"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify(jsonLdFAQ).replace(/</g, "\\u003c"),
    }}
  />
)}
    </main>

  );

}