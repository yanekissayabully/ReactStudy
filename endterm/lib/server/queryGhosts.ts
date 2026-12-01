import { DEFAULT_LOCALE, type Locale } from "../i18n.ts";
import type { CatalogStats, Ghost, GhostPage, GhostQuery } from "../types.ts";
import { GHOST_TYPES, RARITIES } from "../types.ts";

function matches(ghost: Ghost, query: GhostQuery, needle: string): boolean {
  return (
    (query.type === "all" || ghost.type === query.type) &&
    (query.rarity === "all" || ghost.rarity === query.rarity) &&
    (query.era === "all" || ghost.era === query.era) &&
    (query.temperament === "all" || ghost.temperament === query.temperament) &&
    (query.specialty === "all" || ghost.specialty === query.specialty) &&
    (query.weakness === "all" || ghost.weakness === query.weakness) &&
    ghost.spookiness >= query.minSpook &&
    (query.maxFee === 0 || ghost.hireFee <= query.maxFee) &&
    (!needle ||
      // The search works in both languages, whichever is on screen.
      [ghost.name, ghost.bio, ghost.catchphrase, ghost.causeOfDeath]
        .flatMap((value) => [value.en, value.ru])
        .join(" ")
        .toLocaleLowerCase("ru")
        .includes(needle))
  );
}

export function queryGhosts(
  ghosts: readonly Ghost[],
  query: GhostQuery,
  locale: Locale = DEFAULT_LOCALE,
): GhostPage {
  const needle = query.search.trim().toLocaleLowerCase("ru");
  const direction = query.order === "asc" ? 1 : -1;
  const key = query.sort;

  const found = ghosts
    .filter((ghost) => matches(ghost, query, needle))
    .sort((a, b) => {
      const result = key === "name" ? a.name[locale].localeCompare(b.name[locale], locale) : a[key] - b[key];
      return result * direction || a.id - b.id;
    });

  const totalPages = Math.max(1, Math.ceil(found.length / query.pageSize));
  const page = Math.min(query.page, totalPages);
  const start = (page - 1) * query.pageSize;

  return {
    items: found.slice(start, start + query.pageSize),
    total: found.length,
    page,
    pageSize: query.pageSize,
    totalPages,
  };
}

function countBy<K extends string>(keys: readonly K[], ghosts: readonly Ghost[], keyOf: (g: Ghost) => K) {
  const result = Object.fromEntries(keys.map((key) => [key, 0])) as Record<K, number>;
  for (const ghost of ghosts) result[keyOf(ghost)] += 1;
  return result;
}

export function catalogStats(ghosts: readonly Ghost[]): CatalogStats {
  return {
    total: ghosts.length,
    byType: countBy(GHOST_TYPES, ghosts, (g) => g.type),
    byRarity: countBy(RARITIES, ghosts, (g) => g.rarity),
  };
}
