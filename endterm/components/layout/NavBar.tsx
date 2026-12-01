"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useT } from "@/hooks/useLocale";
import { useInstallPrompt } from "@/hooks/useInstallPrompt";
import { useOnline } from "@/hooks/useOnline";
import { text } from "@/lib/i18n";
import styles from "@/styles/NavBar.module.css";
import { LanguageSwitch } from "./LanguageSwitch";

const LINKS = [
  { href: "/ghosts", label: text("Ghosts", "Призраки") },
  { href: "/places", label: text("Places", "Объекты") },
  { href: "/night", label: text("Night", "Ночь") },
  { href: "/dashboard", label: text("Dashboard", "Дашборд") },
  { href: "/about", label: text("About", "О нас") },
];

export function NavBar() {
  const pathname = usePathname();
  const t = useT();
  const { user, loading } = useAuth();
  const online = useOnline();
  const { canInstall, install } = useInstallPrompt();
  // The menu is open only for the page it was opened on.
  const [openedOn, setOpenedOn] = useState<string | null>(null);
  const open = openedOn === pathname;

  const link = (href: string, label: string) => (
    <Link
      key={href}
      href={href}
      className={styles.link}
      aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
      onClick={() => setOpenedOn(null)}
    >
      {label}
    </Link>
  );

  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <Link href="/" className={styles.logo}>
          👻 <span>{t("BOO!", "БУ!")}</span>
        </Link>
        <span className={`${styles.status} ${online ? styles.online : styles.offline}`} role="status">
          {online ? t("online", "онлайн") : t("offline", "офлайн")}
        </span>
        <LanguageSwitch />
        <button
          type="button"
          className={`btn btnSmall ${styles.burger}`}
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpenedOn(open ? null : pathname)}
        >
          {open ? "✕" : "☰"} {t("Menu", "Меню")}
        </button>
        <nav id="main-nav" className={`${styles.nav} ${open ? styles.open : ""}`} aria-label={t("Main menu", "Основное меню")}>
          {LINKS.map((item) => link(item.href, t(item.label)))}
          <span className={styles.spacer} />
          {canInstall && (
            <button type="button" className="btn btnSmall" onClick={() => void install()}>
              {t("Install", "Установить")}
            </button>
          )}
          {loading ? null : user ? (
            link("/profile", user.email?.split("@")[0] ?? t("Profile", "Профиль"))
          ) : (
            <>
              {link("/login", t("Log in", "Войти"))}
              {link("/signup", t("Sign up", "Регистрация"))}
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
