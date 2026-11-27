
"use client";

import Image from "next/image";

import {
  Code2,
  PenTool,
  Palette,
  TrendingUp,
} from "lucide-react";

import type { LucideIcon } from "lucide-react";

type ToolItem = {
  name: string;
  icon: string;
  group?: string;
};

type ToolCategory = {
  category: string;
  icon: LucideIcon;
  description: string;
  tools: ToolItem[];
};

const toolCategories: ToolCategory[] = [
  {
    category: "Programming",
    icon: Code2,
    description:
      "Technical skills & teknologi untuk software, full-stack, mobile, workflow, serta AI & data development.",
    tools: [
      // FULL STACK DEVELOPMENT
      {
        name: "React.js",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
      },
      {
        name: "Next.js",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg",
      },
      {
        name: "TypeScript",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg",
      },
      {
        name: "JavaScript",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
      },
      {
        name: "Tailwind CSS",
        group: "Full Stack Development",
        icon: "https://skillicons.dev/icons?i=tailwind",
      },
      {
        name: "Laravel",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/laravel/laravel-original.svg",
      },
      {
        name: "PHP",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg",
      },
      {
        name: "Node.js",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nodejs/nodejs-original.svg",
      },
      {
        name: "Python",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg",
      },
      {
        name: "RESTful API",
        group: "Full Stack Development",
        icon: "https://cdn-icons-png.flaticon.com/512/2165/2165004.png",
      },
      {
        name: "Authentication",
        group: "Full Stack Development",
        icon: "https://cdn-icons-png.flaticon.com/512/3064/3064197.png",
      },
      {
        name: "PostgreSQL",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg",
      },
      {
        name: "MySQL",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/mysql/mysql-original.svg",
      },
      {
        name: "GraphQL",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/graphql/graphql-plain.svg",
      },
      {
        name: "Prisma ORM",
        group: "Full Stack Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/prisma/prisma-original.svg",
      },

      // MOBILE APPLICATION DEVELOPMENT
      {
        name: "Flutter",
        group: "Mobile Application Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg",
      },
      {
        name: "Dart",
        group: "Mobile Application Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dart/dart-original.svg",
      },
      {
        name: "Kotlin",
        group: "Mobile Application Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kotlin/kotlin-original.svg",
      },
      {
        name: "React Native",
        group: "Mobile Application Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
      },
      {
        name: "Firebase",
        group: "Mobile Application Development",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg",
      },

      // DEVELOPMENT TOOLS & WORKFLOW
      {
        name: "Git",
        group: "Development Tools & Workflow",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/git/git-original.svg",
      },
      {
        name: "GitHub",
        group: "Development Tools & Workflow",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/github/github-original.svg",
      },
      {
        name: "Visual Studio Code",
        group: "Development Tools & Workflow",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg",
      },
      {
        name: "Thunder Client",
        group: "Development Tools & Workflow",
        icon: "https://www.thunderclient.com/favicon.ico",
      },
      {
        name: "Android Studio",
        group: "Development Tools & Workflow",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/androidstudio/androidstudio-original.svg",
      },

      // AI & DATA DEVELOPMENT
      {
        name: "Collaborative Filtering",
        group: "AI & Data Development",
        icon: "https://cdn-icons-png.flaticon.com/512/2103/2103633.png",
      },
      {
        name: "Cosine Similarity",
        group: "AI & Data Development",
        icon: "https://cdn-icons-png.flaticon.com/512/2103/2103633.png",
      },
      {
        name: "Recommendation System",
        group: "AI & Data Development",
        icon: "https://cdn-icons-png.flaticon.com/512/2103/2103633.png",
      },
      {
        name: "Data Analysis",
        group: "AI & Data Development",
        icon: "https://cdn-icons-png.flaticon.com/512/2103/2103633.png",
      },
      {
        name: "Machine Learning",
        group: "AI & Data Development",
        icon: "https://cdn-icons-png.flaticon.com/512/2103/2103633.png",
      },
    ],
  },

  {
    category: "UI UX Design",
    icon: PenTool,
    description:
      "Tools & metode untuk merancang UI/UX yang intuitif, konsisten, dan mudah digunakan.",
    tools: [
      // UI/UX DESIGN TOOLS
      {
        name: "Figma",
        group: "UI/UX DESIGN TOOLS",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/figma/figma-original.svg",
      },
      {
        name: "Framer",
        group: "UI/UX DESIGN TOOLS",
        icon: "https://cdn.simpleicons.org/framer/0055FF",
      },
      {
        name: "Adobe XD",
        group: "UI/UX DESIGN TOOLS",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/xd/xd-original.svg",
      },
      {
        name: "Sketch",
        group: "UI/UX DESIGN TOOLS",
        icon: "https://cdn.simpleicons.org/sketch/F7B500",
      },
      {
        name: "FigJam",
        group: "UI/UX DESIGN TOOLS",
        icon: "https://cdn.simpleicons.org/figjam/F24E1E",
      },

      // DESIGN SYSTEM & INTERFACE
      {
        name: "Design System",
        group: "DESIGN SYSTEM & INTERFACE",
        icon: "https://img.icons8.com/fluency/48/design.png",
      },
      {
        name: "Wireframing",
        group: "DESIGN SYSTEM & INTERFACE",
        icon: "https://img.icons8.com/color/48/web-design.png",
      },
      {
        name: "Prototyping",
        group: "DESIGN SYSTEM & INTERFACE",
        icon: "https://img.icons8.com/fluency/48/prototype.png",
      },
      {
        name: "User Flow",
        group: "DESIGN SYSTEM & INTERFACE",
        icon: "https://img.icons8.com/fluency/48/flow-chart.png",
      },
      {
        name: "Information Architecture",
        group: "DESIGN SYSTEM & INTERFACE",
        icon: "https://img.icons8.com/fluency/48/organization.png",
      },

      // UX RESEARCH & STRATEGY
      {
        name: "User Research",
        group: "UX RESEARCH & STRATEGY",
        icon: "https://img.icons8.com/fluency/48/search.png",
      },
      {
        name: "User Persona",
        group: "UX RESEARCH & STRATEGY",
        icon: "https://img.icons8.com/fluency/48/user-male-circle.png",
      },
      {
        name: "User Journey",
        group: "UX RESEARCH & STRATEGY",
        icon: "https://img.icons8.com/fluency/48/journey.png",
      },
      {
        name: "Usability Testing",
        group: "UX RESEARCH & STRATEGY",
        icon: "https://img.icons8.com/fluency/48/test-passed.png",
      },
      {
        name: "Competitive Analysis",
        group: "UX RESEARCH & STRATEGY",
        icon: "https://img.icons8.com/fluency/48/combo-chart.png",
      },

      // VISUAL DESIGN
      {
        name: "Typography",
        group: "VISUAL DESIGN",
        icon: "https://api.iconify.design/mdi/format-letter-case.svg?color=%23FFFFFF",
      },
      {
        name: "Color Theory",
        group: "VISUAL DESIGN",
        icon: "https://api.iconify.design/mdi/palette.svg?color=%23FFD43B",
      },
      {
        name: "Responsive Design",
        group: "VISUAL DESIGN",
        icon: "https://api.iconify.design/mdi/responsive.svg?color=%2338BDF8",
      },
      {
        name: "Accessibility",
        group: "VISUAL DESIGN",
        icon: "https://api.iconify.design/mdi/accessibility.svg?color=%234ADE80",
      },
      {
        name: "Visual Hierarchy",
        group: "VISUAL DESIGN",
        icon: "https://api.iconify.design/mdi/layers.svg?color=%23C084FC",
      },
    ],
  },

  {
    category: "Graphic Design",
    icon: Palette,
    description:
      "Software desain visual yang digunakan untuk membuat identitas visual, materi promosi, serta berbagai kebutuhan desain digital.",
    tools: [
      {
        name: "Adobe Photoshop",
        icon: "https://skillicons.dev/icons?i=ps",
      },
      {
        name: "Adobe Illustrator",
        icon: "https://skillicons.dev/icons?i=ai",
      },
      {
        name: "CorelDRAW",
        icon: "https://cdn.simpleicons.org/coreldraw/46A247",
      },
      {
        name: "Canva",
        icon: "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/canva/canva-original.svg",
      },
    ],
  },

  {
    category: "Digital Marketing",
    icon: TrendingUp,
    description:
      "Tools untuk menganalisis performa website, meningkatkan SEO, dan mengelola distribusi konten digital.",
    tools: [
      {
        name: "Google Analytics",
        icon: "https://cdn.simpleicons.org/googleanalytics/E37400",
      },
      {
        name: "Google Search Console",
        icon: "https://cdn.simpleicons.org/googlesearchconsole/458CF5",
      },
      {
        name: "Meta Business Suite",
        icon: "https://cdn.simpleicons.org/meta",
      },
      {
        name: "Ahrefs SEO Analysis",
        icon: "/icon/ahrefs.svg",
      },
    ],
  },
];

function ToolIcon({
  tool,
}: {
  tool: ToolItem;
}) {
  return (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center">
      <Image
        src={tool.icon}
        alt={`${tool.name} icon`}
        width={32}
        height={32}
        unoptimized
        loading="lazy"
        className="
          h-8 w-8 object-contain
          grayscale opacity-80
          transition duration-200
          group-hover:scale-[1.04]
        "
      />
    </div>
  );
}

function ToolGrid({
  tools,
  compact = false,
}: {
  tools: ToolItem[];
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4"
          : "grid grid-cols-3 gap-x-3 gap-y-5 sm:grid-cols-4"
      }
    >
      {tools.map((tool) => (
        <div
          key={tool.name}
          className="group flex min-w-0 flex-col items-center justify-start gap-2 text-center"
        >
          <ToolIcon tool={tool} />

          <span
            title={tool.name}
            className="line-clamp-2 text-[10px] leading-[1.35] text-white/65 sm:text-xs"
          >
            {tool.name}
          </span>
        </div>
      ))}
    </div>
  );
}

function GroupedTools({
  tools,
}: {
  tools: ToolItem[];
}) {
  const groups = tools.reduce<Record<string, ToolItem[]>>(
    (result, tool) => {
      if (!tool.group) return result;

      if (!result[tool.group]) {
        result[tool.group] = [];
      }

      result[tool.group].push(tool);
      return result;
    },
    {},
  );

  return (
    <div
      className="
        mt-6 max-h-[430px] overflow-y-auto
        overscroll-contain scroll-smooth pr-1
        [-ms-overflow-style:none]
        [scrollbar-width:none]
        [&::-webkit-scrollbar]:hidden
      "
    >
      {Object.entries(groups).map(([groupName, groupTools]) => (
        <section
          key={groupName}
          className="mb-6 last:mb-0"
          aria-label={groupName}
        >
          <div className="mb-4 flex items-center gap-3">
            <div
              className="h-px flex-1 bg-white/10"
              aria-hidden="true"
            />

            <h4 className="max-w-[65%] text-center text-[9px] font-semibold uppercase tracking-[0.12em] text-white/40 sm:text-[10px]">
              {groupName}
            </h4>

            <div
              className="h-px flex-1 bg-white/10"
              aria-hidden="true"
            />
          </div>

          <ToolGrid tools={groupTools} />
        </section>
      ))}
    </div>
  );
}

export default function Tools() {
  return (
    <section
      id="tools"
      aria-labelledby="tools-heading"
      className="w-full min-w-0"
    >
      {/* Section Header */}
      <header className="max-w-3xl">
        <h2
          id="tools-heading"
          className="text-3xl font-semibold tracking-tight md:text-4xl"
        >
          Tools dan Teknologi yang Digunakan
        </h2>

        <p className="mt-4 text-[15px] leading-relaxed text-white/65">
          Berbagai tools dan teknologi digunakan untuk mendukung
          pengembangan sistem, desain visual, dan distribusi digital
          yang efektif.
        </p>
      </header>

      {/* Tool Categories */}
      <div className="mt-8 grid w-full min-w-0 grid-cols-1 gap-5 md:grid-cols-2">
        {toolCategories.map((item) => {
          const Icon = item.icon;
          const hasGroups = item.tools.some((tool) => Boolean(tool.group));

          return (
            <article
              key={item.category}
              className="
                group flex min-w-0 flex-col overflow-hidden
                rounded-2xl border border-white/10
                bg-white/[0.025] p-5
                transition-colors duration-300
                hover:border-white/20 hover:bg-white/[0.04]
                sm:p-6
              "
            >
              {/* Card Header */}
              <div className="flex items-center gap-3">
                <div
                  className="
                    flex h-10 w-10 shrink-0 items-center justify-center
                    rounded-xl border border-white/10
                    bg-white/[0.05]
                  "
                >
                  <Icon
                    className="h-5 w-5 text-white/70"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="text-base font-semibold text-white sm:text-lg">
                  {item.category}
                </h3>
              </div>

              {/* Description */}
              <p className="mt-4 text-[13px] leading-7 text-white/55 sm:text-sm">
                {item.description}
              </p>

              {/* Tools */}
              {hasGroups ? (
                <GroupedTools tools={item.tools} />
              ) : (
                <div className="mt-6">
                  <ToolGrid tools={item.tools} compact />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
