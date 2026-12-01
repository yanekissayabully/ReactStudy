/**
 * Two interface languages. Rendering reads the language through hooks/useLocale;
 * code outside React (business rules, services) uses `tr` at the moment a message is created.
 */
export const LOCALES = ["en", "ru"] as const;
export type Locale = (typeof LOCALES)[number];

/** A piece of text in every supported language. */
export type Text = Record<Locale, string>;

/** The language of server rendering and of visitors without a Russian browser. */
export const DEFAULT_LOCALE: Locale = "en";

export const text = (en: string, ru: string): Text => ({ en, ru });
/** Words typed by a user are the same in every language. */
export const sameText = (value: string): Text => text(value, value);

/** Plain strings are accepted for records saved before the app had two languages. */
export function translate(value: Text | string, locale: Locale): string {
  return typeof value === "string" ? value : value[locale];
}

export function preferredLocale(stored: string | null, browserLanguage: string): Locale {
  const saved = LOCALES.find((locale) => locale === stored);
  return saved ?? (browserLanguage.toLowerCase().startsWith("ru") ? "ru" : DEFAULT_LOCALE);
}

let current: Locale = DEFAULT_LOCALE;
/** False until the visitor's language is known. */
let resolved = false;
const listeners = new Set<() => void>();

export const getLocale = () => current;
export const isLocaleResolved = () => resolved;

export function setLocale(locale: Locale): void {
  current = locale;
  resolved = true;
  listeners.forEach((listener) => listener());
}

export function subscribeLocale(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export const tr = (en: string, ru: string): string => (current === "ru" ? ru : en);
