import { tr, type Locale } from "./i18n.ts";

const TAGS: Record<Locale, string> = { en: "en-US", ru: "ru-RU" };

function formatNumber(value: number, locale: Locale): string {
  return new Intl.NumberFormat(TAGS[locale]).format(value);
}

/** In-game currency: ectocoins. */
export function formatCoins(value: number, locale: Locale): string {
  return `${formatNumber(value, locale)} 👻`;
}

export function formatSigned(value: number, locale: Locale): string {
  return `${value > 0 ? "+" : ""}${formatNumber(value, locale)}`;
}

export function formatYear(year: number, locale: Locale): string {
  if (year >= 0) return `${year}`;
  return locale === "ru" ? `${-year} до н. э.` : `${-year} BC`;
}

export function formatDateTime(timestamp: number, locale: Locale): string {
  return new Date(timestamp).toLocaleString(TAGS[locale], {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function messageOf(error: unknown): string {
  if (typeof error === "object" && error !== null && "message" in error && typeof error.message === "string") {
    return error.message;
  }
  return tr("Something went wrong.", "Что-то пошло не так.");
}
