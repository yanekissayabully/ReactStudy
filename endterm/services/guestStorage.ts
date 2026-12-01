/**
 * The only module that touches localStorage. It keeps temporary guest data:
 * favorite ghosts (moved to the account on login), the preferred page size and language.
 */
const FAVORITES_KEY = "boo:guest-favorites";
const PAGE_SIZE_KEY = "boo:page-size";
const LOCALE_KEY = "boo:locale";

const listeners = new Set<() => void>();
const EMPTY: number[] = [];
let cache: number[] | null = null;

function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Private mode or a full quota: the preference is simply not kept.
  }
  cache = null;
  listeners.forEach((listener) => listener());
}

export function subscribeGuest(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = () => {
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Returns the same array until the stored value changes (useSyncExternalStore). */
export function getGuestFavorites(): number[] {
  if (cache) return cache;
  try {
    const value: unknown = JSON.parse(read(FAVORITES_KEY) ?? "[]");
    cache = Array.isArray(value) ? value.filter((id): id is number => Number.isInteger(id)) : [];
  } catch {
    cache = [];
  }
  return cache;
}

export const getServerFavorites = () => EMPTY;

export function setGuestFavorites(ids: number[]): void {
  write(FAVORITES_KEY, JSON.stringify(ids));
}

export function getPreferredPageSize(): string | null {
  return read(PAGE_SIZE_KEY);
}

export function setPreferredPageSize(size: number): void {
  write(PAGE_SIZE_KEY, String(size));
}

export function getStoredLocale(): string | null {
  return read(LOCALE_KEY);
}

export function setStoredLocale(locale: string): void {
  write(LOCALE_KEY, locale);
}
