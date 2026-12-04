import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { Bar, BarChart, Line, LineChart, XAxis, YAxis } from "recharts";
import { AXIS_DIGIT_WIDTH, AXIS_TICK_INSET, PAIRED_BAR_GAP, valueAxis } from "@/lib/chart-layout";

// 90 days of two side-by-side bars, the shape of "Installations and deletions"
const days = Array.from({ length: 90 }, (_, i) => ({ date: `d${i}`, installs: 20, deletes: 5 }));

function barWidths(width: number, barGap?: string): number[] {
  const markup = renderToStaticMarkup(
    <BarChart width={width} height={200} data={days} margin={{ top: 0, right: 0, bottom: 0, left: 0 }} barGap={barGap}>
      <XAxis dataKey="date" hide />
      <Bar dataKey="installs" isAnimationActive={false} />
      <Bar dataKey="deletes" isAnimationActive={false} />
    </BarChart>,
  );
  // Each bar is a path "M x,y h <width> v ..."
  return [...markup.matchAll(/class="recharts-rectangle"[^>]*d="M [\d.]+,[\d.]+ h ([\d.]+)/g)].map((m) => Number(m[1]));
}

describe("PAIRED_BAR_GAP", () => {
  it("reproduces the bug: Recharts' fixed 4 px gap leaves sub-pixel bars at some widths", () => {
    // 490 px for 90 days: each day is ~5.4 px, the 4 px gap leaves ~0.2 px per bar
    const widths = barWidths(490);
    expect(widths.length).toBe(180);
    expect(Math.max(...widths)).toBeLessThan(0.5);
  });

  it("keeps bars at least a pixel wide at every card width", () => {
    for (let width = 300; width <= 1000; width += 10) {
      const widths = barWidths(width, PAIRED_BAR_GAP);
      expect(widths.length, `at ${width} px`).toBe(180);
      expect(Math.min(...widths), `at ${width} px`).toBeGreaterThanOrEqual(1);
    }
  });
});

// Battery – iOS from #98: on-screen drain in %/day, peaking at 0.01
const battery = [0, 0.002, 0.01, 0.004, 0];

/** The Y tick labels Recharts draws for an axis laid out by valueAxis. */
function drawnYLabels(values: number[]): string[] {
  const axis = valueAxis(values);
  const markup = renderToStaticMarkup(
    <LineChart width={600} height={280} data={values.map((value, i) => ({ version: `v${i}`, value }))}>
      <XAxis dataKey="version" hide />
      <YAxis width={axis.width} ticks={axis.ticks} domain={axis.domain} />
      <Line dataKey="value" isAnimationActive={false} />
    </LineChart>,
  );
  const yAxis = markup.slice(markup.indexOf("recharts-yAxis"));
  return [...yAxis.matchAll(/<tspan[^>]*>([^<]*)<\/tspan>/g)].map((m) => m[1]);
}

describe("valueAxis", () => {
  it("reproduces the bug: the performance charts' fixed 45 px axis can't fit Battery's 0.0075", () => {
    const needed = "0.0075".length * AXIS_DIGIT_WIDTH + AXIS_TICK_INSET;
    expect(needed).toBeGreaterThan(45);
  });

  it("uses the ticks Recharts would pick for the data", () => {
    expect(valueAxis(battery).ticks).toEqual([0, 0.0025, 0.005, 0.0075, 0.01]);
    expect(valueAxis([768.7, 2014.3]).ticks).toEqual([0, 550, 1100, 1650, 2200]);
  });

  it("starts the domain at zero and ends it at the top tick", () => {
    expect(valueAxis(battery).domain).toEqual([0, 0.01]);
    expect(valueAxis([3.7]).domain).toEqual([0, 3.8]);
  });

  it("is wide enough for the longest label plus the tick inset", () => {
    expect(valueAxis(battery).width).toBe(6 * AXIS_DIGIT_WIDTH + AXIS_TICK_INSET);
    expect(valueAxis([768.7, 2014.3]).width).toBe(4 * AXIS_DIGIT_WIDTH + AXIS_TICK_INSET);
  });

  it("lays out an axis for data that is all zero", () => {
    expect(valueAxis([0, 0]).ticks).toEqual([0, 1, 2, 3, 4]);
    expect(valueAxis([]).ticks).toEqual([0, 1, 2, 3, 4]);
  });

  it("is the layout Recharts draws: every label it renders is one the width was sized for", () => {
    for (const values of [battery, [768.7, 2014.3], [3.7], [0, 0]]) {
      const axis = valueAxis(values);
      const labels = drawnYLabels(values);
      expect(labels).toEqual(axis.ticks.map(String));
      for (const label of labels) {
        expect(label.length * AXIS_DIGIT_WIDTH + AXIS_TICK_INSET).toBeLessThanOrEqual(axis.width);
      }
    }
  });
});
