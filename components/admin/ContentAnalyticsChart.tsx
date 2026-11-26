
"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

type MonthPoint = {
  month: string;
  projects: number;
  posts: number;
};

type ContentAnalyticsChartProps = {
  data: MonthPoint[];
};

const chartConfig = {
  projects: {
    label: "Projects",
    color: "var(--chart-1)",
  },
  posts: {
    label: "Posts",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

export default function ContentAnalyticsChart({
  data,
}: ContentAnalyticsChartProps) {
  const totalProjects = data.reduce(
    (total, item) => total + item.projects,
    0,
  );

  const totalPosts = data.reduce(
    (total, item) => total + item.posts,
    0,
  );

  const totalContent = totalProjects + totalPosts;

  const currentMonth = data[data.length - 1];
  const previousMonth = data[data.length - 2];

  const currentTotal =
    (currentMonth?.projects ?? 0) +
    (currentMonth?.posts ?? 0);

  const previousTotal =
    (previousMonth?.projects ?? 0) +
    (previousMonth?.posts ?? 0);

  const difference = currentTotal - previousTotal;

  const trendText =
    difference > 0
      ? `Naik ${difference} konten dibanding bulan sebelumnya`
      : difference < 0
        ? `Turun ${Math.abs(difference)} konten dibanding bulan sebelumnya`
        : "Jumlah konten sama dengan bulan sebelumnya";

  return (
    <Card className="flex h-full min-w-0 flex-col overflow-hidden">
      {/* Header */}
      <CardHeader className="flex shrink-0 flex-col gap-3 space-y-0 border-b px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="grid flex-1 gap-1">
          <CardTitle className="text-base font-semibold tracking-tight">
            Content Analytics
          </CardTitle>

          <CardDescription className="text-sm">
            Jumlah project dan post yang dibuat selama 12 bulan terakhir.
          </CardDescription>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--chart-1)]" />
            <span className="text-muted-foreground">Projects</span>
            <span className="font-semibold tabular-nums">
              {totalProjects.toLocaleString("id-ID")}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <span className="h-2.5 w-2.5 rounded-full bg-[var(--chart-2)]" />
            <span className="text-muted-foreground">Posts</span>
            <span className="font-semibold tabular-nums">
              {totalPosts.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </CardHeader>

      {/* Chart */}
      <CardContent className="min-h-0 flex-1 px-2 pb-2 pt-5 sm:px-5">
        <ChartContainer
          config={chartConfig}
          className="h-[300px] w-full"
        >
          <AreaChart
            accessibilityLayer
            data={data}
            margin={{
              top: 10,
              right: 12,
              left: 0,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient
                id="fillProjects"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="var(--color-projects)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-projects)"
                  stopOpacity={0.02}
                />
              </linearGradient>

              <linearGradient
                id="fillPosts"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop
                  offset="5%"
                  stopColor="var(--color-posts)"
                  stopOpacity={0.3}
                />
                <stop
                  offset="95%"
                  stopColor="var(--color-posts)"
                  stopOpacity={0.02}
                />
              </linearGradient>
            </defs>

            <CartesianGrid
              vertical={false}
              stroke="var(--border)"
              strokeDasharray="3 3"
            />

            <XAxis
              dataKey="month"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tick={{ fontSize: 11 }}
              tickFormatter={(value: string) =>
                value.slice(0, 3)
              }
            />

            <YAxis
              domain={[0, "auto"]}
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              width={32}
              tick={{ fontSize: 11 }}
            />

            <ChartTooltip
              cursor={{
                stroke: "var(--border)",
                strokeDasharray: "3 3",
              }}
              content={
                <ChartTooltipContent
                  indicator="dot"
                />
              }
            />

            <Area
              dataKey="projects"
              name="Projects"
              type="monotone"
              stroke="var(--color-projects)"
              strokeWidth={2}
              fill="url(#fillProjects)"
              fillOpacity={1}
              activeDot={{
                r: 5,
                strokeWidth: 2,
                stroke: "var(--background)",
              }}
            />

            <Area
              dataKey="posts"
              name="Posts"
              type="monotone"
              stroke="var(--color-posts)"
              strokeWidth={2}
              fill="url(#fillPosts)"
              fillOpacity={1}
              activeDot={{
                r: 5,
                strokeWidth: 2,
                stroke: "var(--background)",
              }}
            />
          </AreaChart>
        </ChartContainer>
      </CardContent>

      {/* Footer */}
      <CardFooter className="shrink-0 flex-col items-start gap-1 border-t px-5 py-4 sm:px-6">
        <p className="text-sm font-medium leading-none">
          {trendText}
        </p>

        <p className="text-xs text-muted-foreground">
          Total {totalContent.toLocaleString("id-ID")} konten
          dibuat dalam periode ini.
        </p>
      </CardFooter>
    </Card>
  );
}
