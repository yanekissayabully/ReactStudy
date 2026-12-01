"use client";

import { useLocale } from "@/hooks/useLocale";
import { setLocale, type Locale } from "@/lib/i18n";
import { setStoredLocale } from "@/services/guestStorage";
import styles from "@/styles/NavBar.module.css";

const NAMES: Record<Locale, string> = { en: "English", ru: "Русский" };

export function LanguageSwitch() {
  const locale = useLocale();

  function choose(next: Locale) {
    setStoredLocale(next);
    setLocale(next);
  }

  return (
    <div className={styles.languages} role="group" aria-label="Language / Язык">
      {(Object.keys(NAMES) as Locale[]).map((code) => (
        <button
          key={code}
          type="button"
          className={styles.language}
          lang={code}
          title={NAMES[code]}
          aria-pressed={locale === code}
          onClick={() => choose(code)}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
