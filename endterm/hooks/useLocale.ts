"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import { formatCoins, formatDateTime, formatSigned, formatYear } from "@/lib/format";
import {
  DEFAULT_LOCALE,
  getLocale,
  isLocaleResolved,
  subscribeLocale,
  translate,
  type Locale,
  type Text,
} from "@/lib/i18n";

// The server snapshot is used during hydration, so server and client markup always match.
export function useLocale(): Locale {
  return useSyncExternalStore(subscribeLocale, getLocale, () => DEFAULT_LOCALE);
}

export function useLocaleReady(): boolean {
  return useSyncExternalStore(subscribeLocale, isLocaleResolved, () => false);
}

export interface Translate {
  (en: string, ru: string): string;
  (value: Text | string): string;
}

/** `t("Hire", "Нанять")` for interface text, `t(ghost.name)` for stored text. */
export function useT(): Translate {
  const locale = useLocale();
  return useCallback(
    (value: Text | string, ru?: string) =>
      ru === undefined ? translate(value, locale) : locale === "ru" ? ru : (value as string),
    [locale],
  );
}

/** Numbers and dates in the current language. */
export function useFormat() {
  const locale = useLocale();
  return useMemo(
    () => ({
      coins: (value: number) => formatCoins(value, locale),
      signed: (value: number) => formatSigned(value, locale),
      year: (value: number) => formatYear(value, locale),
      dateTime: (value: number) => formatDateTime(value, locale),
    }),
    [locale],
  );
}
