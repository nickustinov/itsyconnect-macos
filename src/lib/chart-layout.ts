import { getNiceTickValues } from "recharts-scale";

/**
 * Gap between bars that sit side by side in one day, as a share of the day's
 * width. Recharts' default is a fixed 4 px, which leaves sub-pixel – invisible –
 * bars once a range has more days than the chart has room for, e.g. 90 days in
 * a half-width card.
 */
export const PAIRED_BAR_GAP = "10%";

/**
 * Room for one character of a number on the Y axis: Geist's widest digit,
 * "0", is 7.96 px in the charts' 12 px axis text. Separators and the minus
 * sign are narrower.
 */
export const AXIS_DIGIT_WIDTH = 8;

/** Recharts ends Y tick text this far from the axis edge: tick size 6 + tick margin 2. */
export const AXIS_TICK_INSET = 8;

export interface ValueAxis {
  ticks: number[];
  domain: [number, number];
  width: number;
}

/**
 * A Y axis sized to its labels. Recharts 2 only takes a fixed width and
 * clips longer labels on the left, so the ticks are worked out here – with
 * Recharts' own algorithm, from zero to the data's top – and the width
 * fits the longest one.
 */
export function valueAxis(values: number[]): ValueAxis {
  const ticks = getNiceTickValues([0, Math.max(0, ...values)], 5, true);
  const longest = Math.max(...ticks.map((tick) => String(tick).length));
  return {
    ticks,
    domain: [ticks[0], ticks[ticks.length - 1]],
    width: longest * AXIS_DIGIT_WIDTH + AXIS_TICK_INSET,
  };
}
