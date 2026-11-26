
"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ExternalLink } from "lucide-react"

import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import ThemeToggle from "@/components/admin/ThemeToggle"

const pageTitles: Record<string, string> = {
  "/admin": "Dashboard",
  "/admin/projects": "Projects",
  "/admin/posts": "Posts",
  "/admin/cv": "CV Requests",
  "/admin/settings": "Settings",
}

export function SiteHeader() {
  const pathname = usePathname()

  const title =
    pageTitles[pathname] ??
    (pathname.startsWith("/admin/posts/")
      ? "Post Editor"
      : "Admin")

  return (
    <header className="sticky top-0 z-40 flex h-14 shrink-0 items-center border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/80">
      <div className="flex w-full items-center justify-between gap-3 px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-2">
          <SidebarTrigger className="-ml-1" />

          <Separator
            orientation="vertical"
            className="mx-1 h-4"
          />

          <h1 className="truncate text-sm font-semibold md:text-base">
            {title}
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />

          <Link
            href="/"
            target="_blank"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <ExternalLink className="h-4 w-4" />
            <span className="hidden sm:inline">Main Site</span>
          </Link>
        </div>
      </div>
    </header>
  )
}
