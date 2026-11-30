"use client";

import * as React from "react";
import parse from "html-react-parser";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

type ContentBlock = {
  type: "content";
  nodes: React.ReactNode[];
};

type AccordionSection = {
  title: string;
  nodes: React.ReactNode[];
};

type AccordionBlock = {
  type: "accordion";
  items: AccordionSection[];
};

type RenderBlock = ContentBlock | AccordionBlock;

type ArticleContentRendererProps = {
  content?: string | null;
};

type HeadingElement = React.ReactElement<{
  children?: React.ReactNode;
}>;

function isReactElement(node: React.ReactNode): node is HeadingElement {
  return React.isValidElement(node);
}

function getHeadingText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getHeadingText).join("");
  }

  if (isReactElement(node)) {
    return getHeadingText(node.props.children);
  }

  return "";
}

function isHeading(
  node: React.ReactNode,
  tag: "h2" | "h3"
): node is HeadingElement {
  return isReactElement(node) && node.type === tag;
}

/**
 * H3 hanya menjadi pertanyaan Accordion jika teksnya berbentuk pertanyaan.
 * H3 biasa tetap menjadi subheading artikel.
 */
function isFAQQuestion(node: React.ReactNode): boolean {
  if (!isHeading(node, "h3")) return false;

  const text = getHeadingText(node)
    .replace(/\\s+/g, " ")
    .trim();

  return text.endsWith("?");
}

function buildContentBlocks(content?: string | null): RenderBlock[] {
  const safeContent = typeof content === "string" ? content : "";

  if (!safeContent.trim()) return [];

  const parsed = parse(safeContent);
  const nodes = React.Children.toArray(parsed);

  const blocks: RenderBlock[] = [];

  let currentContent: ContentBlock | null = null;
  let currentAccordion: AccordionBlock | null = null;

  const addContent = (node: React.ReactNode) => {
    if (!currentContent) {
      currentContent = {
        type: "content",
        nodes: [],
      };
      blocks.push(currentContent);
    }

    currentContent.nodes.push(node);
  };

  const addAnswerNode = (node: React.ReactNode) => {
    const currentItem =
      currentAccordion?.items[currentAccordion.items.length - 1];

    if (!currentItem) {
      addContent(node);
      return;
    }

    // H3 yang bukan pertanyaan di dalam jawaban tetap menjadi subheading jawaban.
    currentItem.nodes.push(node);
  };

  nodes.forEach((node) => {
    // H2 selalu menjadi heading artikel biasa dan memutus kelompok FAQ.
    if (isHeading(node, "h2")) {
      currentAccordion = null;
      currentContent = null;
      addContent(node);
      currentContent = null;
      return;
    }

    // H3 berbentuk pertanyaan menjadi item Accordion.
    if (isFAQQuestion(node)) {
      currentContent = null;

      if (!currentAccordion) {
        currentAccordion = {
          type: "accordion",
          items: [],
        };
        blocks.push(currentAccordion);
      }

      currentAccordion.items.push({
        title: getHeadingText(node).trim(),
        nodes: [],
      });
      return;
    }

    // H3 yang bukan pertanyaan tidak boleh menjadi trigger Accordion.
    // Jika sudah berada di dalam jawaban FAQ, pertahankan sebagai subheading jawaban.
    if (currentAccordion?.items.length) {
      addAnswerNode(node);
      return;
    }

    // Semua konten di luar FAQ tetap menjadi konten artikel.
    addContent(node);
  });

  return blocks;
}

const proseClasses = `
  article-prose
  prose prose-invert max-w-none
  !text-base
  !leading-7
  prose-headings:font-semibold
  prose-headings:tracking-tight
  prose-headings:text-white
  prose-p:!text-base
  prose-p:!leading-7
  prose-p:text-white/75
  prose-p:my-3
  prose-strong:text-white
  prose-li:!text-base
  prose-li:!leading-7
  prose-li:text-white/75
  prose-li:my-1
  prose-ul:my-3
  prose-ol:my-3
  prose-a:text-white/80
  prose-a:underline-offset-4
  hover:prose-a:text-white
  prose-img:rounded-xl
  prose-img:border
  prose-img:border-white/10
  prose-blockquote:border-l-white/30
  prose-blockquote:text-white/70
`;

export default function ArticleContentRenderer({
  content,
}: ArticleContentRendererProps) {
  const blocks = React.useMemo(
    () => buildContentBlocks(content),
    [content]
  );

  if (!blocks.length) {
    return (
      <p className="py-10 text-center text-sm text-white/45">
        Konten artikel belum tersedia.
      </p>
    );
  }

  return (
    <div className="space-y-7 sm:space-y-9">
      {blocks.map((block, blockIndex) => {
        if (block.type === "content") {
          return (
            <div
              key={`content-${blockIndex}`}
              className={`
                ${proseClasses}
                prose-h2:mb-3
                prose-h2:mt-8
                prose-h2:!text-2xl
                sm:prose-h2:!text-3xl
                prose-h3:!text-xl
                [&_p]:!text-base
                [&_p]:!leading-7
                [&_li]:!text-base
                [&_li]:!leading-7
              `}
            >
              {block.nodes}
            </div>
          );
        }

        return (
          <section
            key={`faq-${blockIndex}`}
            className="w-full"
            aria-label="Pertanyaan dan jawaban"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <span className="inline-flex items-center rounded-md border border-white/15 bg-white/[0.055] px-2 py-1 text-[10px] font-semibold tracking-[0.12em] text-white/75">
                FAQ
              </span>

              <span className="text-[10px] font-medium tracking-[0.15em] text-white/35">
                PERTANYAAN &amp; JAWABAN
              </span>

              <span className="h-px flex-1 bg-white/[0.08]" />
            </div>

            <Accordion type="multiple" className="w-full space-y-3">
              {block.items.map((item, itemIndex) => (
                <AccordionItem
                  key={`${blockIndex}-${itemIndex}`}
                  value={`${blockIndex}-${itemIndex}`}
                  className="
                    group overflow-hidden rounded-xl
                    border border-white/[0.09]
                    bg-white/[0.025] px-4 shadow-none
                    transition-colors duration-300
                    hover:border-white/[0.16]
                    hover:bg-white/[0.04]
                    data-[state=open]:border-white/[0.18]
                    data-[state=open]:bg-white/[0.045]
                    sm:px-5
                  "
                >
                  <AccordionTrigger
                    className="
                      flex w-full items-center justify-between gap-4
                      py-4 text-left font-medium text-white/85
                      no-underline hover:text-white hover:no-underline
                      focus-visible:outline-none
                      focus-visible:ring-2 focus-visible:ring-inset
                      focus-visible:ring-white/30
                      [&[data-state=open]]:text-white
                      [&>svg]:h-4 [&>svg]:w-4
                      [&>svg]:shrink-0 [&>svg]:text-white/40
                      sm:py-5
                    "
                  >
                    <span className="flex min-w-0 flex-1 items-start gap-3.5">
                      <span
                        className="
                          mt-0.5 shrink-0 font-mono
                          text-[10px] tracking-wider text-white/30
                          transition-colors group-hover:text-white/55
                          group-data-[state=open]:text-white/60
                          sm:text-xs
                        "
                      >
                        {String(itemIndex + 1).padStart(2, "0")}
                      </span>

                      <span
                        className="
                          min-w-0 text-[13px] font-semibold
                          leading-6 tracking-[-0.01em]
                          sm:text-sm md:text-base
                        "
                      >
                        {item.title}
                      </span>
                    </span>
                  </AccordionTrigger>

                  <AccordionContent
                    className="
                      overflow-hidden border-t border-white/[0.07]
                      pb-4 pt-3 text-sm leading-7 text-white/65
                      sm:pb-5 sm:pt-4
                    "
                  >
                    <div
                      className={`
                        ${proseClasses}
                        !text-sm
                        [&_p]:!my-2
                        [&_p]:!text-sm
                        [&_p]:!leading-7
                        [&_ul]:!my-3
                        [&_ol]:!my-3
                        [&_li]:!my-1
                        [&_li]:!text-sm
                        [&_h4]:!text-base
                        [&_h5]:!text-sm
                        [&_h6]:!text-sm
                        [&_a]:text-white
                      `}
                    >
                      {item.nodes}
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        );
      })}
    </div>
  );
}
