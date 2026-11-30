
"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  UserRound,
  Briefcase,
  Newspaper,
  Phone,
  Menu,
  X,
  MessageCircle,
  type LucideIcon,
  MessagesSquare,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
};

const NAV: NavItem[] = [
  { href: "/", label: "Beranda", icon: Home },
  { href: "/about", label: "Tentang", icon: UserRound },
  { href: "/portfolio", label: "Portfolio", icon: Briefcase },
  { href: "/blog", label: "Catatan", icon: Newspaper },
  { href: "/contact", label: "Kontak", icon: Phone },
];

export default function ExtremeNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // Scroll style
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // ESC close drawer
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Container */}
      <div
        className={`mx-auto max-w-screen-2xl transition-all duration-300
        ${scrolled ? "mt-2 px-4" : "mt-5 px-3"}`}
      >
        <div
          className={`flex items-center justify-between rounded-3xl border
          transition-colors duration-300 px-5 py-4 md:px-8 md:py-5
          ${
            scrolled
              ? "border-white/10 bg-black/60 backdrop-blur-xl"
              : "border-white/0 bg-transparent"
          }`}
        >
          {/* Brand Desktop */}
          <Link
            href="/"
            className="hidden md:inline-flex shrink-0 items-center"
            aria-label="Fertechtive home"
          >
            <Image
              src="/logo-website.png"
              alt="Fertechtive"
              width={85}
              height={30}
              priority
              sizes="(min-width: 1280px) 85px, (min-width: 768px) 72px"
              className="h-auto w-[72px] lg:w-[85px] object-contain"
            />
          </Link>

          {/* Navigation Desktop */}
          <div className="hidden md:flex w-full justify-center">
            <nav
              aria-label="Primary"
              className="inline-flex items-center gap-6 rounded-full border border-white/10
              bg-white/5 backdrop-blur-md px-4 py-2.5"
            >
              {NAV.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);

                return (
                  <Link
                    key={href}
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[14px] font-normal transition
                    ${
                      active
                        ? "bg-white text-black"
                        : "text-white/70 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon
                      className={`h-[18px] w-[18px] ${
                        active ? "text-black" : "text-white/70"
                      }`}
                      aria-hidden="true"
                    />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>

          {/* CTA Desktop */}
          <a
            href="https://wa.me/6282134027993"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat via WhatsApp"
            className="
              group
              hidden md:inline-flex
              items-center gap-2.5
              rounded-full
              border border-white/20
              bg-gradient-to-r
              from-zinc-200/90 via-zinc-100 to-zinc-300
              px-5 py-2.5
              text-[14px]
              font-semibold
              text-black
              backdrop-blur
              shadow-[0_8px_25px_rgba(255,255,255,0.12)]
              transition-all
              duration-300
              hover:scale-[1.03]
              hover:shadow-[0_10px_35px_rgba(255,255,255,0.2)]
              active:scale-[0.97]
            "
          >
           <MessagesSquare
  className="h-[18px] w-[18px] transition-transform duration-300 group-hover:-translate-y-0.5"
  strokeWidth={1.8}
/>
            Chat
          </a>

          {/* Brand Mobile + Hamburger */}
          <div className="flex w-full items-center justify-between md:hidden">
            <Link
              href="/"
              className="inline-flex shrink-0 items-center"
              aria-label="Fertechtive home"
            >
              <Image
                src="/logo-website.png"
                alt="Fertechtive"
                width={65}
                height={24}
                priority
                sizes="65px"
                className="h-auto w-[65px] object-contain"
              />
            </Link>

           


<button
  type="button"
  onClick={() => setOpen(true)}
  aria-label="Buka menu"
  aria-expanded={open}
  className="
    flex
    h-11
    w-11
    shrink-0
    items-center
    justify-center
    border-0
    bg-transparent
    p-0
    text-white/90
    shadow-none
    transition-colors
    duration-200
    hover:text-white
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-white/40
  "
>
  <Menu
    strokeWidth={1.7}
    aria-hidden="true"
    style={{
      width: 23,
      height: 23,
    }}
  />
</button>



          </div>
        </div>
      </div>

      {/* Mobile Overlay */}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] md:hidden"
          onClick={() => setOpen(false)}
          aria-hidden="true"
        />
      )}
{/* Mobile Drawer */}
<div
  className={`fixed right-0 top-0 z-50 h-screen w-[84%] max-w-sm
    bg-deep-900/95 border-l border-white/10 backdrop-blur-xl
    transition-transform duration-500 md:hidden
    ${open ? "translate-x-0" : "translate-x-full"}`}
  role="dialog"
  aria-modal={open ? true : undefined}
  aria-labelledby="mobile-menu-title"
  aria-hidden={!open}
  inert={!open}
>

        {/* Drawer Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3">
          <h2 id="mobile-menu-title" className="sr-only">
            Menu navigasi mobile
          </h2>

          <Link
            href="/"
            className="inline-flex shrink-0 items-center"
            onClick={() => setOpen(false)}
            aria-label="Fertechtive home"
          >
            <Image
              src="/logo-website.png"
              alt="Fertechtive"
              width={65}
              height={24}
              sizes="65px"
              className="h-auto w-[65px] object-contain"
            />
          </Link>

          

<button
  type="button"
  onClick={() => setOpen(false)}
  aria-label="Tutup menu"
  className="
    flex
    h-11
    w-11
    shrink-0
    items-center
    justify-center
    border-0
    bg-transparent
    p-0
    text-white/90
    shadow-none
    transition-colors
    duration-200
    hover:text-white
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-white/40
  "
>
  <X
    strokeWidth={1.7}
    aria-hidden="true"
    style={{
      width: 23,
      height: 23,
    }}
  />
</button>


        </div>

        {/* Drawer Navigation */}
        <nav
          className="mt-2 flex flex-col gap-2 px-5"
          aria-label="Mobile Primary"
        >
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);

            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-[15px] font-semibold transition
                ${
                  active
                    ? "bg-white text-black"
                    : "text-white/90 hover:bg-white/10"
                }`}
              >
                <Icon
                  className="h-[18px] w-[18px]"
                  aria-hidden="true"
                />
                {label}
              </Link>
            );
          })}

          {/* WhatsApp Mobile */}
          <a
            href="https://wa.me/6282134027993"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat via WhatsApp"
            onClick={() => setOpen(false)}
            className="
              group
              mt-5
              inline-flex
              w-full
              items-center
              justify-center
              gap-2.5
              rounded-full
              border border-white/20
              bg-gradient-to-r
              from-zinc-200
              via-zinc-100
              to-zinc-300
              px-5
              py-3.5
              text-[15px]
              font-semibold
              text-black
              backdrop-blur
              shadow-[0_10px_28px_rgba(255,255,255,0.15)]
              transition-all
              duration-200
              active:scale-[0.96]
              active:shadow-[0_4px_12px_rgba(255,255,255,0.1)]
              focus:outline-none
              focus-visible:ring-2
              focus-visible:ring-white/40
            "
          >
            <MessageCircle
              className="
                h-[18px]
                w-[18px]
                transition-transform
                duration-200
                group-active:scale-110
              "
              aria-hidden="true"
            />

            <span>Chat via WhatsApp</span>
          </a>
        </nav>
      </div>
    </header>
  );
}
