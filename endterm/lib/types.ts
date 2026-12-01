/**
 * Data models of the application.
 *
 * Three related resources:
 *   Ghost  - primary entity, global read-only catalog served by /api/ghosts
 *   Place  - secondary entity, owned by a user, full CRUD (Firestore)
 *   Night  - business resource connecting ghosts and places (Firestore)
 *
 * Imports use the `.ts` extension so that `node --test` can load the pure modules.
 */
import type { Text } from "./i18n.ts";

export const GHOST_TYPES = [
  "poltergeist",
  "spirit",
  "phantom",
  "banshee",
  "domovoi",
  "glitch",
] as const;
export type GhostType = (typeof GHOST_TYPES)[number];

export const RARITIES = ["common", "rare", "epic", "legendary"] as const;
export type Rarity = (typeof RARITIES)[number];

export const ERAS = ["ancient", "medieval", "imperial", "soviet", "nineties", "digital"] as const;
export type Era = (typeof ERAS)[number];

export const TEMPERAMENTS = ["shy", "mischievous", "dramatic", "grumpy", "polite"] as const;
export type Temperament = (typeof TEMPERAMENTS)[number];

export const SPECIALTIES = ["sounds", "cold", "objects", "tech", "visions", "whispers"] as const;
export type Specialty = (typeof SPECIALTIES)[number];

export const WEAKNESSES = ["salt", "light", "cat", "icon", "vacuum", "mirror"] as const;
export type Weakness = (typeof WEAKNESSES)[number];

/** Primary entity. */
export interface Ghost {
  id: number;
  name: Text;
  type: GhostType;
  rarity: Rarity;
  era: Era;
  temperament: Temperament;
  specialty: Specialty;
  /** The protection that halves this ghost's power. */
  weakness: Weakness;
  /** 1-100. How much fear the ghost produces. */
  spookiness: number;
  /** 1-100. How little suspicion the ghost raises. */
  stealth: number;
  /** One-time price of signing a contract. */
  hireFee: number;
  /** Paid for every night the ghost works. */
  salary: number;
  yearOfDeath: number;
  causeOfDeath: Text;
  catchphrase: Text;
  bio: Text;
}

export const GHOST_SORT_KEYS = ["name", "spookiness", "stealth", "hireFee", "yearOfDeath"] as const;
export type GhostSortKey = (typeof GHOST_SORT_KEYS)[number];
export type SortOrder = "asc" | "desc";

export const PAGE_SIZES = [12, 24, 48] as const;

/** Query parameters of GET /api/ghosts. */
export interface GhostQuery {
  search: string;
  type: GhostType | "all";
  rarity: Rarity | "all";
  era: Era | "all";
  temperament: Temperament | "all";
  specialty: Specialty | "all";
  weakness: Weakness | "all";
  minSpook: number;
  /** 0 means "no limit". */
  maxFee: number;
  sort: GhostSortKey;
  order: SortOrder;
  page: number;
  pageSize: number;
}

export interface GhostPage {
  items: Ghost[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CatalogStats {
  total: number;
  byType: Record<GhostType, number>;
  byRarity: Record<Rarity, number>;
}

export const PLACE_KINDS = [
  "apartment",
  "dorm",
  "office",
  "deanery",
  "fastfood",
  "mansion",
  "school",
  "museum",
] as const;
export type PlaceKind = (typeof PLACE_KINDS)[number];

/** Fields the user edits in the place form. */
export interface PlaceInput {
  name: string;
  kind: PlaceKind;
  description: string;
  /** 1-12 */
  residents: number;
  /** 1-100 */
  bravery: number;
  /** 1-100 */
  skepticism: number;
  protections: Weakness[];
}

/** Secondary entity: users/{uid}/places/{id} */
export interface Place extends PlaceInput {
  id: string;
  createdAt: number;
  updatedAt: number;
  hauntCount: number;
  lastOutcome: Outcome | null;
}

export const OUTCOMES = ["evicted", "scared", "doubt", "failed", "exorcised"] as const;
export type Outcome = (typeof OUTCOMES)[number];

export type LogTone = "info" | "scare" | "fail" | "event" | "synergy" | "danger";

export interface NightEvent {
  time: string;
  text: Text;
  tone: LogTone;
  /** Meter values after this event, 0-100. */
  panic: number;
  suspicion: number;
}

/** Business resource: users/{uid}/nights/{id} */
export interface Night {
  id: string;
  createdAt: number;
  placeId: string;
  placeName: string;
  placeKind: PlaceKind;
  ghostIds: number[];
  ghostNames: Text[];
  outcome: Outcome;
  panic: number;
  suspicion: number;
  reward: number;
  salaries: number;
  penalty: number;
  /** Change of the user's balance. */
  net: number;
  reputationDelta: number;
  log: NightEvent[];
}

/** State of a hired ghost, owned by the user. */
export interface Contract {
  ghostId: number;
  hiredAt: number;
  nickname: string;
  xp: number;
  /** 0-100 */
  fatigue: number;
  nightsWorked: number;
}

/** users/{uid} */
export interface Agency {
  money: number;
  reputation: number;
  favorites: number[];
  staff: Record<string, Contract>;
}
