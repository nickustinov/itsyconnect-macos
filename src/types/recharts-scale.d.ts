// recharts-scale ships no types. Only the function Itsyconnect uses is declared.
declare module "recharts-scale" {
  /**
   * The "nice" ticks Recharts draws on a number axis whose domain ends in
   * "auto" – a YAxis with its defaults (tickCount 5, allowDecimals true).
   */
  export function getNiceTickValues(
    domain: [number, number],
    tickCount?: number,
    allowDecimals?: boolean,
  ): number[];
}
