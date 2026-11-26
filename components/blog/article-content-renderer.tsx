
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
  content: string;
};

function getHeadingText(node: React.ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(getHeadingText).join("");
  }

  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return getHeadingText(node.props.children);
  }

  return "";
}

function isHeading(
  node: React.ReactNode,
  tag: "h2" | "h3"
): node is React.ReactElement<{
  children?: React.ReactNode;
}> {
  return React.isValidElement(node) && node.type === tag;
}

function buildContentBlocks(content: string): RenderBlock[] {
  if (!content.trim()) return [];

  const parsed = parse(content);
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

  nodes.forEach((node) => {
    if (isHeading(node, "h2")) {
      currentAccordion = null;
      addContent(node);
      currentContent = null;
      return;
    }

    if (isHeading(node, "h3")) {
      currentContent = null;

      if (!currentAccordion) {
        currentAccordion = {
          type: "accordion",
          items: [],
        };

        blocks.push(currentAccordion);
      }

      currentAccordion.items.push({
        title: getHeadingText(node.props.children).trim(),
        nodes: [],
      });

      return;
    }

    const currentItem =
      currentAccordion?.items[
        currentAccordion.items.length - 1
      ];

    if (currentItem) {
      currentItem.nodes.push(node);
    } else {
      addContent(node);
    }
  });

  return blocks;
}

const proseClasses = `
  article-prose
  prose prose-invert max-w-none
  prose-headings:font-semibold
  prose-headings:tracking-tight
  prose-headings:text-white
  prose-p:text-white/75
  prose-p:leading-7
  prose-p:my-3
  prose-strong:text-white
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
                prose-h2:text-2xl
                sm:prose-h2:text-3xl
                prose-h3:text-xl
              `}
            >
              {block.nodes}
            </div>
          );
        }

        return (
          <Accordion
            key={`accordion-${blockIndex}`}
            type="multiple"
            className="w-full space-y-2.5"
          >
            {block.items.map((item, itemIndex) => (
              <AccordionItem
                key={`${blockIndex}-${itemIndex}`}
                value={`${blockIndex}-${itemIndex}`}
                className="
                  overflow-hidden
                  rounded-xl
                  border border-white/[0.08]
                  bg-white/[0.025]
                  px-3.5
                  shadow-none
                  transition-colors duration-200
                  hover:bg-white/[0.045]
                  sm:px-5
                "
              >
                <AccordionTrigger
                  className="
                    flex w-full items-center justify-between
                    gap-3 py-3
                    text-left text-sm
                    font-semibold leading-6
                    text-white/90
                    no-underline
                    hover:text-white hover:no-underline
                    focus-visible:outline-none
                    focus-visible:ring-0
                    focus-visible:ring-offset-0
                    [&[data-state=open]]:text-white
                    [&>svg]:h-4 [&>svg]:w-4
                    [&>svg]:shrink-0
                    [&>svg]:text-white/40
                    sm:py-3.5 sm:text-base
                  "
                >
                  <span className="min-w-0 flex-1">
                    {item.title}
                  </span>
                </AccordionTrigger>

                <AccordionContent
                  className="
                    overflow-hidden
                    border-t border-white/[0.06]
                    pb-3 pt-3
                    text-sm leading-7
                    text-white/75
                    sm:pb-4 sm:pt-3.5 sm:text-base
                  "
                >
                  <div className={`
                    ${proseClasses}
                    prose-p:my-2
                    prose-ul:my-2
                    prose-ol:my-2
                    prose-li:my-0
                    prose-h2:my-3
                    prose-h3:my-3
                  `}>
                    {item.nodes}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        );
      })}
    </div>
  );
}
