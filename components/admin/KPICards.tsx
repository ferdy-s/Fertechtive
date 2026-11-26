
import { prisma } from "@/lib/prisma"
import {
  Boxes,
  FileText,
  Inbox,
  Eye,
  ArrowUpRight,
  Activity,
} from "lucide-react"
import type { LucideIcon } from "lucide-react"

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

import { Badge } from "@/components/ui/badge"

export const runtime = "nodejs"

type KPIItem = {
  label: string
  value: number
  description: string
  Icon: LucideIcon
  badge?: string
}

const numberFormatter = new Intl.NumberFormat("id-ID")

async function getViews7d(): Promise<number> {
  try {
    const since = new Date(
      Date.now() - 7 * 24 * 60 * 60 * 1000
    )

    const result = await prisma.$queryRaw<
      Array<{ total: bigint }>
    >`
      SELECT COUNT(*) AS total
      FROM "ViewEvent"
      WHERE "createdAt" >= ${since}
    `

    return Number(result[0]?.total ?? 0n)
  } catch {
    // Tetap aman apabila tabel ViewEvent belum tersedia.
    return 0
  }
}

export default async function KPICards() {
  const [projects, posts, cv, views7d] = await Promise.all([
    prisma.project.count(),
    prisma.post.count(),
    prisma.cvRequest.count(),
    getViews7d(),
  ])

  const cards: KPIItem[] = [
    {
      label: "Projects",
      value: projects,
      description: "Total portfolio projects",
      Icon: Boxes,
    },
    {
      label: "Posts",
      value: posts,
      description: "Total artikel tersimpan",
      Icon: FileText,
    },
    {
      label: "CV Requests",
      value: cv,
      description: "Total permintaan CV masuk",
      Icon: Inbox,
    },
    {
      label: "Views (7d)",
      value: views7d,
      description: "Kunjungan selama 7 hari terakhir",
      Icon: Eye,
      badge: "7 hari",
    },
  ]

  return (
    <section
      aria-label="Dashboard statistics"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {cards.map(({ label, value, description, Icon, badge }) => (
        <Card
          key={label}
          className="
            group relative isolate overflow-hidden
            rounded-xl border border-border/70
            bg-card shadow-sm
            transition-all duration-200
            hover:-translate-y-0.5
            hover:border-blue-500/30
            hover:shadow-md
          "
        >
          {/* Subtle decorative accent */}
          <div
            aria-hidden="true"
            className="
              pointer-events-none absolute -right-10 -top-10
              -z-10 h-32 w-32 rounded-full
              bg-blue-500/[0.04] blur-3xl
              transition-colors duration-300
              group-hover:bg-blue-500/[0.10]
            "
          />

          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {label}
            </CardTitle>

            <div
              className="
                flex h-10 w-10 items-center justify-center
                rounded-xl border border-blue-500/15
                bg-blue-500/10 text-blue-600
                transition-colors duration-200
                group-hover:bg-blue-500/15
                dark:text-blue-400
              "
            >
              <Icon
                className="h-[18px] w-[18px]"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </div>
          </CardHeader>

          <CardContent>
            <div className="flex items-baseline gap-2">
              <p className="text-3xl font-bold tracking-tight text-card-foreground tabular-nums">
                {numberFormatter.format(value)}
              </p>

              <ArrowUpRight
                className="
                  h-4 w-4 text-blue-600
                  opacity-0 transition-all duration-200
                  group-hover:translate-x-0.5
                  group-hover:-translate-y-0.5
                  group-hover:opacity-100
                  dark:text-blue-400
                "
                aria-hidden="true"
              />
            </div>

            <div className="mt-2 flex min-h-6 flex-wrap items-center justify-between gap-2">
              <p className="text-xs leading-relaxed text-muted-foreground">
                {description}
              </p>

              {badge && (
                <Badge
                  variant="secondary"
                  className="
                    h-5 rounded-md border-0
                    bg-blue-500/10 px-2
                    text-[10px] font-medium
                    text-blue-700
                    dark:text-blue-400
                  "
                >
                  <Activity className="mr-1 h-3 w-3" />
                  {badge}
                </Badge>
              )}
            </div>

            <div className="mt-4 h-1 overflow-hidden rounded-full bg-muted">
              <div
                className="
                  h-full w-1/3 rounded-full
                  bg-blue-600/70
                  transition-all duration-300
                  group-hover:w-1/2
                  dark:bg-blue-500
                "
              />
            </div>
          </CardContent>
        </Card>
      ))}
    </section>
  )
}
