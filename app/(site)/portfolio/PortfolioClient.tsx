
"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  LayoutGrid,
  LoaderCircle,
  Search,
  X,
} from "lucide-react";

import {
  CATEGORY_LIST,
  type CategoryValue,
  type CategoryOrAll,
  labelForCategory,
  iconForCategory,
} from "@/lib/categories";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type ProjectLike = {
  id: string;
  slug: string;
  title?: string | null;
  description?: string | null;
  createdAt?: Date | string | null;
  tags?: string[] | null;
  category?: string | null;
  thumbnailUrl?: string | null;
  published?: boolean | null;
  categoryDerived?: CategoryValue;
};

type Totals = Record<"all" | CategoryValue, number>;

function timeAgo(input?: Date | string | null) {
  if (!input) return "";

  const date = new Date(input);

  if (Number.isNaN(date.getTime())) return "";

  const seconds = Math.max(
    0,
    Math.floor((Date.now() - date.getTime()) / 1000)
  );

  if (seconds < 60) return "Baru saja";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} menit lalu`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;

  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months} bulan lalu`;

  return `${Math.floor(months / 12)} tahun lalu`;
}

function buildUrl({
  category,
  page,
}: {
  category?: CategoryOrAll;
  page?: number;
}) {
  if (!category || category === "all") {
    return page && page > 1
      ? `/portfolio/page/${page}`
      : "/portfolio";
  }

  return page && page > 1
    ? `/portfolio/category/${category}/page/${page}`
    : `/portfolio/category/${category}`;
}

function CategoryIcon({ value }: { value: CategoryOrAll }) {
  if (value === "all") {
    return <LayoutGrid className="h-4 w-4" />;
  }

  return (
    <span className="[&_svg]:h-4 [&_svg]:w-4">
      {iconForCategory(value)}
    </span>
  );
}

export default function PortfolioClient({
  items,
  totals,
  selected,
  currentPage,
  totalPages,
}: {
  items: ProjectLike[];
  totals: Totals;
  selected: CategoryOrAll;
  currentPage: number;
  totalPages: number;
}) {
  const router = useRouter();

  const [search, setSearch] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  // Hentikan loading setelah data kategori/halaman baru diterima.
  React.useEffect(() => {
    setIsLoading(false);
  }, [selected, currentPage, items]);

  const filteredItems = React.useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return items;

    return items.filter((project) => {
      const searchableText = [
        project.title,
        project.description,
        project.category,
        project.categoryDerived
          ? labelForCategory(project.categoryDerived)
          : "",
        ...(project.tags ?? []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return searchableText.includes(keyword);
    });
  }, [items, search]);

  const handleCategoryChange = (value: string) => {
    if (value === selected) return;

    setIsLoading(true);
    setSearch("");

    router.push(
      buildUrl({
        category: value as CategoryOrAll,
      }),
      { scroll: false }
    );
  };

  const handlePageChange = (url: string) => {
    setIsLoading(true);

    router.push(url, { scroll: false });
  };

  const hasSearch = search.trim().length > 0;

  return (
    <section className="relative isolate overflow-x-clip bg-[#090909] text-white">
      {/* HERO */}
      <div className="mx-auto w-full max-w-[1440px] px-5 pb-8 pt-28 sm:px-8 sm:pt-32 lg:px-12 lg:pb-12 lg:pt-36">
        <div className="grid items-center gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 xl:gap-16">
          <div className="order-1 min-w-0">
            <p className="mb-4 text-xs font-medium uppercase tracking-[0.22em] text-white/40 sm:text-sm">
              Kumpulan Karya · Fertechtive
            </p>

            <h1 className="max-w-2xl text-[clamp(2.15rem,6vw,4.25rem)] font-bold leading-[1.04] tracking-[-0.045em]">
              Jelajahi{" "}
              <span className="text-white/65">Portfolio</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
              Kumpulan karya profesional dalam Programming, UI/UX Design,
              Graphic Design, dan Digital Marketing. Setiap proyek dirancang
              untuk menjawab kebutuhan nyata melalui solusi digital yang
              fungsional, terukur, dan berdampak.
            </p>

            {/* DESKTOP CTA */}
            <div className="mt-7 hidden items-center gap-3 sm:flex">
              <Button
                asChild
                size="lg"
                className="h-11 rounded-full bg-white px-6 text-sm font-semibold text-black shadow-none hover:bg-white/90"
              >
                <Link href="/blog">
                  Lihat Catatan
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>

              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-11 rounded-full border-white/20 bg-transparent px-6 text-sm font-semibold text-white shadow-none hover:border-white/40 hover:bg-white/[0.06] hover:text-white"
              >
                <Link href="/contact">Diskusikan Proyek</Link>
              </Button>
            </div>
          </div>

          <div className="order-2 min-w-0">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-[#151515] sm:aspect-[16/9] lg:aspect-[16/10]">
              <Image
                src="/portfolio_fertechtive_ferdy_salsabilla.webp"
                alt="Fertechtive portfolio showcase"
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover object-center"
              />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/5" />
            </div>
          </div>
        </div>
      </div>

      {/* PROJECT DISCOVERY */}
      <div
        id="projects"
        className="mx-auto w-full max-w-[1440px] scroll-mt-24 px-5 pb-16 sm:px-8 lg:px-12 lg:pb-24"
      >
        {/* SECTION HEADER + FILTER */}
        <div className="mb-8 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/40 sm:text-xs">
              Explore Portfolio
            </p>

            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Karya dan proyek pilihan
            </h2>

            <p className="mt-2 max-w-xl text-xs leading-relaxed text-white/50 sm:text-sm">
              Pilih kategori atau cari proyek untuk menemukan karya yang relevan.
            </p>
          </div>

          <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-[minmax(220px,1fr)_190px] lg:w-auto lg:min-w-[520px]">
            {/* SEARCH */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-white/35" />

              <Input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Cari proyek..."
                aria-label="Cari proyek portfolio"
                className="h-12 rounded-xl border-white/[0.09] bg-[#111111] pl-10 pr-10 text-sm text-white shadow-none placeholder:text-white/30 transition-colors hover:border-white/20 focus-visible:border-white/30 focus-visible:ring-0"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* CATEGORY DROPDOWN */}
            <Select
              value={selected}
              onValueChange={handleCategoryChange}
              disabled={isLoading}
            >
              <SelectTrigger
                aria-label="Pilih kategori portfolio"
                className="h-12 w-full rounded-xl border-white/[0.09] bg-[#111111] px-3.5 text-sm text-white shadow-none transition-colors hover:border-white/20 focus:ring-0 focus:ring-offset-0 [&>svg]:text-white/40"
              >
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>

              <SelectContent
                align="end"
                position="popper"
                sideOffset={8}
                className="min-w-[220px] rounded-xl border-white/10 bg-[#171717] p-1.5 text-white"
              >
                {CATEGORY_LIST.map(({ value, label }) => {
                  const count =
                    value === "all" ? totals.all : totals[value];

                  return (
                    <SelectItem
                      key={value}
                      value={value}
                      className="cursor-pointer rounded-lg py-2.5 pl-9 pr-3 text-sm text-white/75 transition-colors focus:bg-white/[0.08] focus:text-white data-[state=checked]:bg-white/[0.08] data-[state=checked]:text-white"
                    >
                      <span className="flex w-full items-center justify-between gap-6">
                        <span className="flex items-center gap-2.5">
                          <CategoryIcon value={value} />
                          <span>{label}</span>
                        </span>

                        <span className="text-xs tabular-nums text-white/35">
                          {count}
                        </span>
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* PROJECT GRID */}
        <div
          className="relative min-h-[300px]"
          aria-busy={isLoading}
        >
          {/* LOADING OVERLAY */}
          {isLoading && (
            <div
              role="status"
              aria-live="polite"
              className="absolute inset-0 z-20 flex min-h-[300px] items-start justify-center rounded-2xl bg-[#090909]/85 pt-24 backdrop-blur-[3px]"
            >
              <div className="flex flex-col items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/10 bg-[#171717]">
                  <LoaderCircle className="h-5 w-5 animate-spin text-white/80" />
                </div>

                <div className="text-center">
                  <p className="text-sm font-medium text-white">
                    Memuat portfolio
                  </p>
                  <p className="mt-1 text-xs text-white/45">
                    Sedang menyiapkan proyek pilihan...
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* LOADING SKELETON */}
          {isLoading ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
              {Array.from({ length: 6 }).map((_, index) => (
                <div
                  key={index}
                  className="overflow-hidden rounded-2xl bg-[#111111]"
                >
                  <div className="aspect-[16/10] animate-pulse bg-white/[0.06]" />

                  <div className="space-y-4 p-5 sm:p-6">
                    <div className="h-6 w-28 animate-pulse rounded-full bg-white/[0.07]" />
                    <div className="h-6 w-3/4 animate-pulse rounded-md bg-white/[0.07]" />
                    <div className="h-4 w-full animate-pulse rounded-md bg-white/[0.05]" />
                    <div className="h-4 w-2/3 animate-pulse rounded-md bg-white/[0.05]" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <>
              {filteredItems.length === 0 ? (
                <EmptyState
                  searching={hasSearch}
                  onClear={() => setSearch("")}
                />
              ) : (
                <div className="grid grid-cols-1 items-stretch gap-5 sm:grid-cols-2 xl:grid-cols-3 xl:gap-6">
                  {filteredItems.map((project) => {
                    const createdAt = project.createdAt ?? null;
                    const category =
                      project.categoryDerived ?? "programming";

                    return (
                      <Card
                        key={project.id}
                        className="group h-full overflow-hidden rounded-2xl border border-white/[0.10] bg-[#111111] p-0 text-white shadow-none transition-colors duration-200 hover:border-white/20 hover:bg-[#151515]"
                      >
                        <Link
                          href={`/portfolio/${project.slug}`}
                          aria-label={`Lihat detail project ${project.title ?? "portfolio"}`}
                          className="flex h-full flex-col rounded-[inherit] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 focus-visible:ring-inset"
                        >
                          <div className="relative aspect-[16/10] w-full shrink-0 overflow-hidden bg-[#1a1a1a]">
                            {project.thumbnailUrl ? (
                              <Image
                                src={project.thumbnailUrl}
                                alt={project.title ?? "Thumbnail project"}
                                fill
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.025]"
                              />
                            ) : (
                              <div className="absolute inset-0 grid place-items-center text-sm text-white/40">
                                Preview belum tersedia
                              </div>
                            )}
                          </div>

                          <CardContent className="flex flex-1 flex-col p-5 sm:p-6">
                            <div className="flex min-w-0 items-center gap-3">
                              <span className="inline-flex min-w-0 items-center gap-2 rounded-full bg-white/[0.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-white/75">
                                <CategoryIcon value={category} />
                                <span className="truncate">
                                  {labelForCategory(category)}
                                </span>
                              </span>

                              {createdAt && (
                                <time
                                  className="ml-auto shrink-0 text-xs text-white/40"
                                  dateTime={new Date(createdAt).toISOString()}
                                >
                                  {timeAgo(createdAt)}
                                </time>
                              )}
                            </div>

                            <h3 className="mt-4 line-clamp-2 text-lg font-semibold leading-snug tracking-tight text-white sm:text-xl">
                              {project.title}
                            </h3>

                            <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/60">
                              {project.description}
                            </p>

                            <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-medium text-white/85 transition-colors group-hover:text-white">
                              Lihat detail
                              <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                            </span>
                          </CardContent>
                        </Link>
                      </Card>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        {/* PAGINATION */}
        {!hasSearch && totalPages > 1 && (
          <PaginationBar
            currentPage={currentPage}
            totalPages={totalPages}
            selected={selected}
            isLoading={isLoading}
            onNavigate={handlePageChange}
          />
        )}
      </div>

      {/* MOBILE FIXED CTA */}
      <div className="fixed inset-x-0 bottom-0 z-[60] grid grid-cols-2 border-t border-white/10 sm:hidden">
        <Button
          asChild
          className="h-14 rounded-none border-0 bg-white text-sm font-semibold text-black shadow-none hover:bg-white/90 active:bg-white/80"
        >
          <Link href="/blog">
            Lihat Catatan
            <ArrowRight className="ml-2 h-4 w-4" />
          </Link>
        </Button>

        <Button
          asChild
          variant="outline"
          className="h-14 rounded-none border-0 border-l border-white/15 bg-[#151515] text-sm font-semibold text-white shadow-none hover:bg-[#222222] hover:text-white active:bg-[#292929]"
        >
          <Link href="/contact">
            Diskusikan Proyek
          </Link>
        </Button>
      </div>
    </section>
  );
}

function PaginationBar({
  currentPage,
  totalPages,
  selected,
  isLoading,
  onNavigate,
}: {
  currentPage: number;
  totalPages: number;
  selected: CategoryOrAll;
  isLoading: boolean;
  onNavigate: (url: string) => void;
}) {
  const previousUrl =
    currentPage > 1
      ? buildUrl({
          category: selected,
          page: currentPage - 1,
        })
      : null;

  const nextUrl =
    currentPage < totalPages
      ? buildUrl({
          category: selected,
          page: currentPage + 1,
        })
      : null;

  const getPageNumbers = () => {
    const pages = new Set<number>();

    pages.add(1);
    pages.add(totalPages);
    pages.add(currentPage);

    if (currentPage > 1) pages.add(currentPage - 1);
    if (currentPage < totalPages) pages.add(currentPage + 1);

    return Array.from(pages).sort((a, b) => a - b);
  };

  const pages = getPageNumbers();

  return (
    <nav
      aria-label="Navigasi halaman portfolio"
      className="mt-12 border-t border-white/[0.08] pt-7 sm:mt-16 sm:pt-8"
    >
      <div className="flex flex-col items-center justify-between gap-5 sm:flex-row">
        {/* PAGE INFORMATION */}
        <div className="text-xs text-white/40 sm:text-sm">
          Halaman{" "}
          <span className="font-semibold text-white">
            {currentPage}
          </span>{" "}
          dari{" "}
          <span className="font-semibold text-white">
            {totalPages}
          </span>
        </div>

        {/* PAGINATION CONTROLS */}
        <div className="flex w-full items-center justify-center gap-1.5 sm:w-auto sm:gap-2">
          {/* PREVIOUS */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!previousUrl || isLoading}
            onClick={() => previousUrl && onNavigate(previousUrl)}
            aria-label="Halaman sebelumnya"
            className="h-9 w-9 shrink-0 rounded-lg border-white/10 bg-white/[0.04] text-white shadow-none hover:bg-white/10 hover:text-white disabled:opacity-30 sm:h-10 sm:w-10"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          {/* PAGE NUMBERS */}
          <div className="flex items-center gap-1">
            {pages.map((page, index) => {
              const previousPage = pages[index - 1];
              const hasGap =
                previousPage !== undefined &&
                page - previousPage > 1;

              return (
                <React.Fragment key={page}>
                  {hasGap && (
                    <span className="flex h-9 w-6 items-center justify-center text-xs text-white/35 sm:h-10">
                      ...
                    </span>
                  )}

                  <Button
                    type="button"
                    variant="outline"
                    disabled={isLoading}
                    onClick={() => {
                      if (page === currentPage) return;

                      onNavigate(
                        buildUrl({
                          category: selected,
                          page,
                        })
                      );
                    }}
                    aria-label={`Halaman ${page}`}
                    aria-current={
                      page === currentPage ? "page" : undefined
                    }
                    className={
                      page === currentPage
                        ? "h-9 min-w-9 rounded-lg border-white bg-white px-3 text-sm font-semibold text-black shadow-none hover:bg-white/90 hover:text-black sm:h-10 sm:min-w-10"
                        : "h-9 min-w-9 rounded-lg border-transparent bg-transparent px-3 text-sm text-white/55 shadow-none hover:border-white/10 hover:bg-white/[0.06] hover:text-white sm:h-10 sm:min-w-10"
                    }
                  >
                    {page}
                  </Button>
                </React.Fragment>
              );
            })}
          </div>

          {/* NEXT */}
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!nextUrl || isLoading}
            onClick={() => nextUrl && onNavigate(nextUrl)}
            aria-label="Halaman berikutnya"
            className="h-9 w-9 shrink-0 rounded-lg border-white/10 bg-white/[0.04] text-white shadow-none hover:bg-white/10 hover:text-white disabled:opacity-30 sm:h-10 sm:w-10"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </nav>
  );
}

function EmptyState({
  searching,
  onClear,
}: {
  searching: boolean;
  onClear: () => void;
}) {
  return (
    <Card className="rounded-2xl border-white/10 bg-[#111111] text-center text-white shadow-none">
      <CardContent className="flex flex-col items-center px-6 py-14">
        <div className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-white/[0.07] text-white/65">
          {searching ? (
            <Search className="h-5 w-5" />
          ) : (
            <FolderOpen className="h-5 w-5" />
          )}
        </div>

        <p className="text-sm font-medium">
          {searching
            ? "Proyek tidak ditemukan."
            : "Belum ada proyek pada kategori ini."}
        </p>

        <p className="mt-1 max-w-sm text-xs leading-6 text-white/45">
          {searching
            ? "Coba kata kunci lain atau hapus pencarian."
            : "Coba pilih kategori lainnya untuk melihat proyek."}
        </p>

        {searching && (
          <Button
            type="button"
            variant="outline"
            onClick={onClear}
            className="mt-5 h-9 rounded-full border-white/15 bg-transparent text-xs text-white shadow-none hover:bg-white/[0.07] hover:text-white"
          >
            <X className="mr-2 h-3.5 w-3.5" />
            Hapus pencarian
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
