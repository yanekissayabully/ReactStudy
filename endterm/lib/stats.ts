import { OUTCOMES, PLACE_KINDS, type Night, type Outcome, type PlaceKind } from "./types.ts";

export interface NightFilters {
  outcome: Outcome | "all";
  kind: PlaceKind | "all";
}

export interface NightStats {
  total: number;
  successRate: number;
  netEarnings: number;
  averagePanic: number;
  bestReward: number;
  byOutcome: { key: Outcome; count: number }[];
  byKind: { key: PlaceKind; count: number; net: number }[];
}

export const isSuccess = (outcome: Outcome) => outcome === "evicted" || outcome === "scared";

export function filterNights(nights: Night[], filters: NightFilters): Night[] {
  return nights.filter(
    (night) =>
      (filters.outcome === "all" || night.outcome === filters.outcome) &&
      (filters.kind === "all" || night.placeKind === filters.kind),
  );
}

export function nightStats(nights: Night[]): NightStats {
  const total = nights.length;
  const sum = (pickValue: (n: Night) => number) => nights.reduce((acc, n) => acc + pickValue(n), 0);
  return {
    total,
    successRate: total ? Math.round((nights.filter((n) => isSuccess(n.outcome)).length / total) * 100) : 0,
    netEarnings: sum((n) => n.net),
    averagePanic: total ? Math.round(sum((n) => n.panic) / total) : 0,
    bestReward: nights.reduce((best, n) => Math.max(best, n.reward), 0),
    byOutcome: OUTCOMES.map((key) => ({ key, count: nights.filter((n) => n.outcome === key).length })),
    byKind: PLACE_KINDS.map((key) => {
      const group = nights.filter((n) => n.placeKind === key);
      return { key, count: group.length, net: group.reduce((acc, n) => acc + n.net, 0) };
    }),
  };
}
