
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Boxes,
  Newspaper,
  Mail,
  Settings,
  X,
  ShieldCheck,
} from "lucide-react";

type NavItem = {
  href: string;
  label: string;
  Icon: LucideIcon;
};

const NAV: NavItem[] = [
  { href: "/admin", label: "Overview", Icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", Icon: Boxes },
  { href: "/admin/posts", label: "Posts", Icon: Newspaper },
  { href: "/admin/cv", label: "CV Requests", Icon: Mail },
  { href: "/admin/settings", label: "Settings", Icon: Settings },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const openHandler = () => setOpen(true);

    document.addEventListener("open-admin-sidebar", openHandler);

    return () => {
      document.removeEventListener("open-admin-sidebar", openHandler);
    };
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <aside
        id="admin-sidebar"
        aria-label="Admin sidebar"
        className={`
          fixed inset-y-0 left-0 z-50 flex w-72 flex-col
          border-r border-zinc-200 bg-white
          text-zinc-900 shadow-xl
          transition-transform duration-300
          dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100
          lg:translate-x-0
          ${open ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Brand */}
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-200 px-6 dark:border-zinc-800">
          <Link href="/admin" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white">
              <span className="text-sm font-bold">F</span>
            </div>

            <div>
              <p className="text-sm font-bold tracking-tight">
                Fertechtive
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Administration
              </p>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
            Main Menu
          </p>

          <ul className="space-y-1.5">
            {NAV.map(({ href, label, Icon }) => {
              const active =
                pathname === href || pathname.startsWith(`${href}/`);

              return (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={active ? "page" : undefined}
                    className={`
                      group flex items-center gap-3 rounded-xl px-3 py-2.5
                      text-sm font-medium transition-colors
                      ${
                        active
                          ? "bg-blue-50 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400"
                          : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-white"
                      }
                    `}
                  >
                    <Icon
                      size={19}
                      strokeWidth={active ? 2.3 : 1.8}
                      className={
                        active
                          ? "text-blue-600 dark:text-blue-400"
                          : "text-zinc-400 group-hover:text-zinc-700 dark:group-hover:text-zinc-200"
                      }
                    />

                    <span className="flex-1">{label}</span>

                    {active && (
                      <span className="h-1.5 w-1.5 rounded-full bg-blue-600 dark:bg-blue-400" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="shrink-0 border-t border-zinc-200 p-4 dark:border-zinc-800">
          <div className="flex items-center gap-3 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-900">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
              <ShieldCheck size={18} />
            </div>

            <div>
              <p className="text-xs font-semibold">
                Admin Workspace
              </p>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                Secure administration
              </p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
