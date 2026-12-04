"use client";

import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { Warning } from "@phosphor-icons/react";
import { useAnalytics } from "@/lib/analytics-context";
import { AnalyticsStateGuard } from "@/components/analytics-state-guard";
import { EmptyState } from "@/components/empty-state";
import { useTranslations } from "@/lib/i18n/locale-context";
import { buildPerfChart, groupPerfMetrics, type PerfChartGroup } from "@/lib/perf-chart";

// Chart colour palette, one colour per metric and device
const LINE_COLORS = [
  "var(--color-chart-1)",
  "var(--color-chart-2)",
  "var(--color-chart-3)",
  "var(--color-chart-4)",
  "var(--color-chart-5)",
];

// ---------- Page ----------

export default function PerformancePage() {
  const t = useTranslations();
  const { data } = useAnalytics();

  const perfMetrics = data?.perfMetrics ?? [];
  const perfRegressions = data?.perfRegressions ?? [];

  const groups = useMemo(() => groupPerfMetrics(perfMetrics), [perfMetrics]);

  if (perfMetrics.length === 0 && perfRegressions.length === 0) {
    return (
      <AnalyticsStateGuard>
      <EmptyState
        title={t("analytics.noPerformanceTitle")}
        description={t("analytics.noPerformanceDescription")}
      />
      </AnalyticsStateGuard>
    );
  }

  return (
    <AnalyticsStateGuard>
    <div className="space-y-6">
      {/* Regression callout cards */}
      {perfRegressions.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {perfRegressions.map((r, i) => (
            <Card key={i} className="border-amber-500/50">
              <CardHeader className="flex-row items-start gap-3">
                <Warning size={20} className="mt-0.5 shrink-0 text-amber-500" />
                <div className="space-y-1">
                  <CardTitle className="text-sm font-medium">
                    {r.metric}
                  </CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {r.latestVersion} – {r.metricCategory}
                  </p>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground">{r.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Metric charts – one card per category + platform group */}
      {groups.map((group) => (
        <MetricGroupChart key={group.key} group={group} />
      ))}
    </div>
    </AnalyticsStateGuard>
  );
}

// ---------- Metric group chart ----------

function MetricGroupChart({ group }: { group: PerfChartGroup }) {
  const { data, lines, axis } = useMemo(() => buildPerfChart(group), [group]);
  const config = useMemo(
    () =>
      Object.fromEntries(
        lines.map((line) => [
          line.key,
          { label: line.label, color: LINE_COLORS[line.colorIndex % LINE_COLORS.length] },
        ]),
      ) satisfies ChartConfig,
    [lines],
  );

  if (data.length === 0) return null;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm font-medium">
          {group.label}
        </CardTitle>
        {group.unit && <CardDescription>{group.unit}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="h-[280px] w-full">
          <LineChart data={data} accessibilityLayer>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="version"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval="preserveStartEnd"
            />
            {/* The unit is in the header – on every tick it made the labels too long to fit */}
            <YAxis
              tickLine={false}
              axisLine={false}
              width={axis.width}
              ticks={axis.ticks}
              domain={axis.domain}
            />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) => (
                    <span className="font-mono font-medium tabular-nums">
                      {value}{group.unit}
                    </span>
                  )}
                />
              }
            />
            <ChartLegend content={<ChartLegendContent />} />
            {lines.map(({ key, dashed }) => (
              <Line
                key={key}
                type="monotone"
                dataKey={key}
                stroke={`var(--color-${key})`}
                strokeWidth={2}
                strokeDasharray={dashed ? "5 5" : undefined}
                dot={false}
              />
            ))}
          </LineChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
