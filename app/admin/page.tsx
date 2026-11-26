
import * as os from "node:os";
import { prisma } from "@/lib/prisma";

import {
  Activity,
  Database,
  FileText,
  FolderKanban,
  Server,
  Cpu,
  Clock3,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import ContentAnalyticsChart from "@/components/admin/ContentAnalyticsChart";

type MonthPoint = {
  month: string;
  projects: number;
  posts: number;
};

async function getDashboardData() {
  const now = new Date();

  // Rentang 12 bulan kalender, termasuk bulan berjalan.
  const startDate = new Date(
    now.getFullYear(),
    now.getMonth() - 11,
    1,
  );

  // Batas eksklusif: awal bulan berikutnya.
  const endDate = new Date(
    now.getFullYear(),
    now.getMonth() + 1,
    1,
  );

  const [
    projectCount,
    postCount,
    cvCount,
    projects,
    posts,
    recentProjects,
    recentPosts,
  ] = await Promise.all([
    prisma.project.count(),

    prisma.post.count(),

    prisma.cvRequest.count(),

    prisma.project.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      select: {
        createdAt: true,
      },
    }),

    prisma.post.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lt: endDate,
        },
      },
      select: {
        createdAt: true,
      },
    }),

    prisma.project.findMany({
      select: {
        id: true,
        title: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 8,
    }),

    prisma.post.findMany({
      select: {
        id: true,
        title: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 8,
    }),
  ]);

  // Siapkan bucket 12 bulan dengan nilai awal 0.
  const monthlyData = new Map<string, MonthPoint>();

  for (let i = 11; i >= 0; i--) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - i,
      1,
    );

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}`;

    monthlyData.set(key, {
      month: date.toLocaleDateString("id-ID", {
        month: "short",
      }),
      projects: 0,
      posts: 0,
    });
  }

  // Hitung jumlah project per bulan.
  for (const project of projects) {
    const date = project.createdAt;

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}`;

    const bucket = monthlyData.get(key);

    if (bucket) {
      bucket.projects += 1;
    }
  }

  // Hitung jumlah post per bulan.
  for (const post of posts) {
    const date = post.createdAt;

    const key = `${date.getFullYear()}-${String(
      date.getMonth() + 1,
    ).padStart(2, "0")}`;

    const bucket = monthlyData.get(key);

    if (bucket) {
      bucket.posts += 1;
    }
  }

  const months = Array.from(monthlyData.values());

  // Gabungkan aktivitas project dan post.
  const activities = [
    ...recentProjects.map((item) => ({
      id: `project-${item.id}`,
      title: item.title ?? "Untitled project",
      type: "Project" as const,
      createdAt: item.createdAt,
    })),

    ...recentPosts.map((item) => ({
      id: `post-${item.id}`,
      title: item.title ?? "Untitled post",
      type: "Post" as const,
      createdAt: item.createdAt,
    })),
  ]
    .sort(
      (a, b) =>
        b.createdAt.getTime() - a.createdAt.getTime(),
    )
    .slice(0, 10);

  return {
    projectCount,
    postCount,
    cvCount,
    months,
    activities,
  };
}

async function getSystemHealth() {
  let databaseOK = false;
  let latency = 0;
  let databaseError: string | null = null;

  try {
    const start = Date.now();

    await prisma.$queryRaw`SELECT 1`;

    latency = Date.now() - start;
    databaseOK = true;
  } catch (error) {
    databaseError =
      error instanceof Error
        ? error.message
        : "Database error";
  }

  const requiredEnv = [
    "DATABASE_URL",
    "NEXTAUTH_URL",
    "NEXTAUTH_SECRET",
  ];

  const missingEnv = requiredEnv.filter(
    (key) => !process.env[key],
  );

  const memory = process.memoryUsage();

  return {
    databaseOK,
    latency,
    databaseError,
    environmentOK: missingEnv.length === 0,
    missingEnv,
    node: process.version,
    uptime: Math.floor(os.uptime() / 60),
    cpu:
      os.platform() === "win32"
        ? null
        : Number(os.loadavg()[0].toFixed(2)),
    rss: Math.round(memory.rss / 1024 / 1024),
    heap: Math.round(memory.heapUsed / 1024 / 1024),
  };
}

export default async function AdminHome() {
  const [data, health] = await Promise.all([
    getDashboardData(),
    getSystemHealth(),
  ]);

  const totalContent =
    data.projectCount + data.postCount;

  const systemOK =
    health.databaseOK && health.environmentOK;

  return (
    <div className="mx-auto w-full max-w-screen-2xl space-y-6">
      {/* Welcome */}
      <section>
        <h2 className="text-2xl font-bold tracking-tight">
          Dashboard Overview
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Ringkasan aktivitas dan kondisi sistem Fertechtive.
        </p>
      </section>

      {/* KPI */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Projects"
          value={data.projectCount}
          description="Total project tersimpan"
          icon={<FolderKanban className="h-4 w-4" />}
        />

        <StatCard
          title="Posts"
          value={data.postCount}
          description="Total artikel tersimpan"
          icon={<FileText className="h-4 w-4" />}
        />

        <StatCard
          title="CV Requests"
          value={data.cvCount}
          description="Permintaan CV masuk"
          icon={<Activity className="h-4 w-4" />}
        />

        <StatCard
          title="Total Content"
          value={totalContent}
          description="Projects dan Posts"
          icon={<Database className="h-4 w-4" />}
        />
      </section>

      {/* Content Analytics + System Status */}
      <section className="grid min-w-0 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <ContentAnalyticsChart data={data.months} />
        </div>

        <SystemStatusCard health={health} systemOK={systemOK} />
      </section>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>

          <CardDescription>
            10 project dan post terbaru berdasarkan waktu pembuatan.
          </CardDescription>
        </CardHeader>

        <CardContent>
          {data.activities.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted-foreground">
              Belum ada aktivitas.
            </div>
          ) : (
            <div className="divide-y divide-border">
              {data.activities.map((item) => (
                <div
                  key={item.id}
                  className="flex min-w-0 items-center gap-3 py-3"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    {item.type === "Project" ? (
                      <FolderKanban className="h-4 w-4" />
                    ) : (
                      <FileText className="h-4 w-4" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">
                      {item.title}
                    </p>

                    <p className="text-xs text-muted-foreground">
                      {item.type} ·{" "}
                      {item.createdAt.toLocaleString("id-ID", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}
                    </p>
                  </div>

                  <span className="hidden rounded-md bg-secondary px-2 py-1 text-xs text-secondary-foreground sm:inline-flex">
                    {item.type}
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function StatCard({
  title,
  value,
  description,
  icon,
}: {
  title: string;
  value: number;
  description: string;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">
          {title}
        </CardTitle>

        <span className="text-primary">{icon}</span>
      </CardHeader>

      <CardContent>
        <div className="text-3xl font-bold tabular-nums">
          {value.toLocaleString("id-ID")}
        </div>

        <p className="mt-1 text-xs text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}


function SystemStatusCard({
  health,
  systemOK,
}: {
  health: Awaited<ReturnType<typeof getSystemHealth>>;
  systemOK: boolean;
}) {
  const runtimeItems = [
    { label: "Server uptime", value: `${health.uptime} minutes`, icon: Clock3 },
    {
      label: "CPU load",
      value: health.cpu === null ? "Not available" : String(health.cpu),
      icon: Cpu,
    },
    { label: "Node.js", value: health.node, icon: Server },
  ];

  return (
    <Card className="flex h-full min-w-0 flex-col overflow-hidden">
      <CardHeader className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <CardTitle className="text-base font-semibold tracking-tight">
              System Status
            </CardTitle>
            <CardDescription className="text-sm">
              Kondisi runtime dan koneksi aplikasi.
            </CardDescription>
          </div>
          <div
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
              systemOK
                ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }`}
          >
            {systemOK ? (
              <CheckCircle2 className="h-5 w-5" />
            ) : (
              <AlertTriangle className="h-5 w-5" />
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-lg border bg-muted/30 px-3 py-2.5">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span
                className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-50 ${
                  systemOK ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  systemOK ? "bg-emerald-500" : "bg-amber-500"
                }`}
              />
            </span>
            <span className="text-sm font-medium">Application health</span>
          </div>
          <Badge
            variant="outline"
            className={
              systemOK
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400"
            }
          >
            {systemOK ? "Operational" : "Attention required"}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="flex-1 space-y-5">
        <section className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Connectivity
          </p>

          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Database className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium">Database</p>
                <p className="text-xs text-muted-foreground">
                  PostgreSQL connection
                </p>
              </div>
            </div>
            <div className="shrink-0 text-right">
              <Badge
                variant="outline"
                className={
                  health.databaseOK
                    ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                    : "border-destructive/30 text-destructive"
                }
              >
                {health.databaseOK ? "Connected" : "Disconnected"}
              </Badge>
              {health.databaseOK && (
                <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                  {health.latency} ms
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-muted">
                <Server className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium">Environment</p>
                <p className="text-xs text-muted-foreground">
                  Required environment variables
                </p>
              </div>
            </div>
            <Badge
              variant="outline"
              className={
                health.environmentOK
                  ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                  : "border-amber-500/30 text-amber-600 dark:text-amber-400"
              }
            >
              {health.environmentOK
                ? "Complete"
                : `${health.missingEnv.length} missing`}
            </Badge>
          </div>
        </section>

        <Separator />

        <section className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Runtime
          </p>
          <div className="grid grid-cols-2 gap-3">
            {runtimeItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.label}
                  className="min-w-0 rounded-lg border bg-card p-3"
                >
                  <div className="mb-2 flex items-center gap-2 text-muted-foreground">
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span className="truncate text-xs">{item.label}</span>
                  </div>
                  <p className="truncate text-sm font-semibold tabular-nums">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {!health.databaseOK && health.databaseError && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-3">
            <p className="text-xs font-semibold text-destructive">
              Database connection error
            </p>
            <p className="mt-1 break-words text-xs text-muted-foreground">
              {health.databaseError}
            </p>
          </div>
        )}

        {health.missingEnv.length > 0 && (
          <div className="rounded-lg border border-amber-500/20 bg-amber-500/5 p-3">
            <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">
              Missing environment variables
            </p>
            <p className="mt-1 break-words text-xs text-muted-foreground">
              {health.missingEnv.join(", ")}
            </p>
          </div>
        )}
      </CardContent>

      <div className="border-t bg-muted/20 px-6 py-3">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>Runtime monitoring</span>
          <span className="font-medium">Node.js {health.node}</span>
        </div>
      </div>
    </Card>
  );
}
