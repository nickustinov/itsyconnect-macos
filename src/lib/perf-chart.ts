import type { PerfMetricSeries } from "@/lib/asc/analytics-types";
import { valueAxis, type ValueAxis } from "@/lib/chart-layout";

/** One chart: a metric category on one platform, in one unit. */
export interface PerfChartGroup {
  key: string;
  label: string;
  unit: string;
  series: PerfMetricSeries[];
}

export function groupPerfMetrics(metrics: PerfMetricSeries[]): PerfChartGroup[] {
  const groups = new Map<string, PerfChartGroup>();
  for (const s of metrics) {
    const key = `${s.category}||${s.platform}||${s.unit}`;
    let group = groups.get(key);
    if (!group) {
      group = { key, label: `${s.category} – ${s.platform}`, unit: s.unit, series: [] };
      groups.set(key, group);
    }
    group.series.push(s);
  }
  return [...groups.values()];
}

export interface PerfChartLine {
  /** CSS-safe key in the chart config and data ("ds0", "ds1", …) */
  key: string;
  label: string;
  /** One colour per metric and device… */
  colorIndex: number;
  /** …with the 90th percentile dashed */
  dashed: boolean;
}

export interface PerfChartDatum {
  version: string;
  [lineKey: string]: string | number;
}

export interface PerfChart {
  data: PerfChartDatum[];
  lines: PerfChartLine[];
  axis: ValueAxis;
}

const PERCENTILE_LABELS: Record<string, string> = {
  "percentile.fifty": "p50",
  "percentile.ninety": "p90",
};

export function buildPerfChart(group: PerfChartGroup): PerfChart {
  const datasets = group.series.flatMap((s) => s.datasets.map((ds) => ({ metric: s.metric, ...ds })));
  const severalMetrics = new Set(datasets.map((ds) => ds.metric)).size > 1;
  const severalDevices = new Set(datasets.map((ds) => ds.device)).size > 1;

  const colors = new Map<string, number>();
  const lines = datasets.map((ds, i): PerfChartLine => {
    const source = `${ds.metric}||${ds.device}`;
    if (!colors.has(source)) colors.set(source, colors.size);
    return {
      key: `ds${i}`,
      label: [
        severalMetrics && ds.metric,
        severalDevices && ds.device,
        PERCENTILE_LABELS[ds.percentile] ?? ds.percentile,
      ].filter(Boolean).join(" – "),
      colorIndex: colors.get(source)!,
      dashed: ds.percentile === "percentile.ninety",
    };
  });

  const rows = new Map<string, PerfChartDatum>();
  datasets.forEach((ds, i) => {
    for (const point of ds.points) {
      const row = rows.get(point.version) ?? { version: point.version };
      row[lines[i].key] = point.value;
      rows.set(point.version, row);
    }
  });
  const data = [...rows.values()].sort((a, b) =>
    a.version.localeCompare(b.version, undefined, { numeric: true }),
  );

  return {
    data,
    lines,
    axis: valueAxis(datasets.flatMap((ds) => ds.points.map((p) => p.value))),
  };
}
