import { describe, it, expect } from "vitest";
import { buildPerfChart, groupPerfMetrics } from "@/lib/perf-chart";
import { valueAxis } from "@/lib/chart-layout";
import type { PerfMetricSeries } from "@/lib/asc/analytics-types";

function series(
  metric: string,
  overrides: Partial<PerfMetricSeries> = {},
  datasets: { device?: string; percentile: string; values: [string, number][] }[] = [
    { percentile: "percentile.fifty", values: [["1.0", 1], ["1.1", 2]] },
    { percentile: "percentile.ninety", values: [["1.0", 3], ["1.1", 4]] },
  ],
): PerfMetricSeries {
  return {
    category: "TERMINATION",
    metric,
    unit: "count/day",
    platform: "iOS",
    datasets: datasets.map((d) => ({
      device: d.device ?? "all_iphones",
      percentile: d.percentile,
      points: d.values.map(([version, value]) => ({ version, value })),
    })),
    ...overrides,
  };
}

describe("groupPerfMetrics", () => {
  it("puts a category's metrics on one platform into one chart", () => {
    const groups = groupPerfMetrics([series("onScreen"), series("background")]);
    expect(groups).toHaveLength(1);
    expect(groups[0].label).toBe("TERMINATION – iOS");
    expect(groups[0].unit).toBe("count/day");
    expect(groups[0].series.map((s) => s.metric)).toEqual(["onScreen", "background"]);
  });

  it("keeps platforms apart", () => {
    const groups = groupPerfMetrics([series("onScreen"), series("onScreen", { platform: "macOS" })]);
    expect(groups.map((g) => g.label)).toEqual(["TERMINATION – iOS", "TERMINATION – macOS"]);
  });

  it("keeps metrics with different units off a shared axis", () => {
    const groups = groupPerfMetrics([series("onScreen"), series("background", { unit: "%" })]);
    expect(groups.map((g) => g.unit)).toEqual(["count/day", "%"]);
  });
});

describe("buildPerfChart", () => {
  it("reproduces the bug: two metrics in one category each keep their own lines", () => {
    const [group] = groupPerfMetrics([
      series("onScreen"),
      series("background", {}, [
        { percentile: "percentile.fifty", values: [["1.0", 10], ["1.1", 20]] },
        { percentile: "percentile.ninety", values: [["1.0", 30], ["1.1", 40]] },
      ]),
    ]);
    const { data, lines } = buildPerfChart(group);
    expect(lines).toHaveLength(4);
    expect(data).toEqual([
      { version: "1.0", [lines[0].key]: 1, [lines[1].key]: 3, [lines[2].key]: 10, [lines[3].key]: 30 },
      { version: "1.1", [lines[0].key]: 2, [lines[1].key]: 4, [lines[2].key]: 20, [lines[3].key]: 40 },
    ]);
  });

  it("labels a lone metric's lines by percentile only", () => {
    const { lines } = buildPerfChart(groupPerfMetrics([series("hangRate")])[0]);
    expect(lines.map((l) => l.label)).toEqual(["p50", "p90"]);
  });

  it("names the metric when a chart has several", () => {
    const { lines } = buildPerfChart(groupPerfMetrics([series("onScreen"), series("background")])[0]);
    expect(lines.map((l) => l.label)).toEqual([
      "onScreen – p50",
      "onScreen – p90",
      "background – p50",
      "background – p90",
    ]);
  });

  it("names the device when a chart has several", () => {
    const { lines } = buildPerfChart(
      groupPerfMetrics([
        series("hangRate", {}, [
          { device: "all_iphones", percentile: "percentile.fifty", values: [["1.0", 1]] },
          { device: "all_ipads", percentile: "percentile.fifty", values: [["1.0", 2]] },
        ]),
      ])[0],
    );
    expect(lines.map((l) => l.label)).toEqual(["all_iphones – p50", "all_ipads – p50"]);
    expect(lines.map((l) => l.colorIndex)).toEqual([0, 1]);
  });

  it("gives a metric one colour and dashes its 90th percentile", () => {
    const { lines } = buildPerfChart(groupPerfMetrics([series("onScreen"), series("background")])[0]);
    expect(lines.map((l) => l.colorIndex)).toEqual([0, 0, 1, 1]);
    expect(lines.map((l) => l.dashed)).toEqual([false, true, false, true]);
  });

  it("shows a percentile it doesn't know as Apple names it", () => {
    const { lines } = buildPerfChart(
      groupPerfMetrics([series("hangRate", {}, [{ percentile: "percentile.ninetyfive", values: [["1.0", 1]] }])])[0],
    );
    expect(lines[0].label).toBe("percentile.ninetyfive");
    expect(lines[0].dashed).toBe(false);
  });

  it("orders versions across metrics and leaves gaps where a line has no value", () => {
    const [group] = groupPerfMetrics([
      series("onScreen", {}, [{ percentile: "percentile.fifty", values: [["2.9.0", 1], ["2.10.1", 3]] }]),
      series("background", {}, [{ percentile: "percentile.fifty", values: [["2.9.1", 2], ["2.10.1", 4]] }]),
    ]);
    const { data, lines } = buildPerfChart(group);
    expect(data).toEqual([
      { version: "2.9.0", [lines[0].key]: 1 },
      { version: "2.9.1", [lines[1].key]: 2 },
      { version: "2.10.1", [lines[0].key]: 3, [lines[1].key]: 4 },
    ]);
  });

  it("sizes the value axis for every line's values", () => {
    const { axis } = buildPerfChart(
      groupPerfMetrics([
        series("onScreen", {}, [{ percentile: "percentile.fifty", values: [["1.0", 0.002]] }]),
        series("background", {}, [{ percentile: "percentile.ninety", values: [["1.0", 0.01]] }]),
      ])[0],
    );
    expect(axis).toEqual(valueAxis([0.002, 0.01]));
    expect(axis.ticks).toEqual([0, 0.0025, 0.005, 0.0075, 0.01]);
  });
});
