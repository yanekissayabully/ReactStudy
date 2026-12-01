/**
 * One definition of the ghost query parameters, shared by the page URL
 * (useSearchParams), the API client and the API route.
 */
import {
  ERAS,
  GHOST_SORT_KEYS,
  GHOST_TYPES,
  PAGE_SIZES,
  RARITIES,
  SPECIALTIES,
  TEMPERAMENTS,
  WEAKNESSES,
  type GhostQuery,
} from "./types.ts";
import type { Locale } from "./i18n.ts";

export const DEFAULT_QUERY: GhostQuery = {
  search: "",
  type: "all",
  rarity: "all",
  era: "all",
  temperament: "all",
  specialty: "all",
  weakness: "all",
  minSpook: 0,
  maxFee: 0,
  sort: "name",
  order: "asc",
  page: 1,
  pageSize: PAGE_SIZES[0],
};

interface Params {
  get(name: string): string | null;
}

function oneOf<T extends string, F>(value: string | null, allowed: readonly T[], fallback: F): T | F {
  return allowed.find((candidate) => candidate === value) ?? fallback;
}

function whole(value: string | null, min: number, max: number, fallback: number): number {
  if (value === null || value.trim() === "") return fallback;
  const number = Number(value);
  return Number.isInteger(number) && number >= min && number <= max ? number : fallback;
}

/** Invalid or missing values fall back to the defaults. */
export function parseGhostQuery(params: Params, defaultPageSize: number = DEFAULT_QUERY.pageSize): GhostQuery {
  const pageSize = Number(params.get("pageSize"));
  return {
    search: (params.get("search") ?? "").slice(0, 80),
    type: oneOf(params.get("type"), GHOST_TYPES, "all"),
    rarity: oneOf(params.get("rarity"), RARITIES, "all"),
    era: oneOf(params.get("era"), ERAS, "all"),
    temperament: oneOf(params.get("temperament"), TEMPERAMENTS, "all"),
    specialty: oneOf(params.get("specialty"), SPECIALTIES, "all"),
    weakness: oneOf(params.get("weakness"), WEAKNESSES, "all"),
    minSpook: whole(params.get("minSpook"), 0, 100, 0),
    maxFee: whole(params.get("maxFee"), 0, 100000, 0),
    sort: oneOf(params.get("sort"), GHOST_SORT_KEYS, DEFAULT_QUERY.sort),
    order: params.get("order") === "desc" ? "desc" : "asc",
    page: whole(params.get("page"), 1, 10000, 1),
    pageSize: PAGE_SIZES.find((size) => size === pageSize) ?? defaultPageSize,
  };
}

/** Only non-default values are written, so equal queries give equal strings. */
export function ghostQueryString(query: GhostQuery, defaultPageSize: number = DEFAULT_QUERY.pageSize): string {
  const params = new URLSearchParams();
  for (const key of Object.keys(DEFAULT_QUERY) as (keyof GhostQuery)[]) {
    const fallback = key === "pageSize" ? defaultPageSize : DEFAULT_QUERY[key];
    const value = key === "search" ? query.search.trim() : query[key];
    if (value !== fallback) params.set(key, String(value));
  }
  return params.toString();
}

/**
 * Query string of the API request, also the cache key of a list. The language
 * matters only when ghosts are sorted by name.
 */
export function apiQueryString(query: GhostQuery, locale: Locale): string {
  const params = new URLSearchParams(ghostQueryString(query));
  if (locale !== "en" && query.sort === "name") params.set("lang", locale);
  return params.toString();
}
