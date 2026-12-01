"use client";

import Link from "next/link";
import { EmptyState } from "@/components/ui/State";
import { useT } from "@/hooks/useLocale";
import { useOnline } from "@/hooks/useOnline";

export default function OfflineView() {
  const online = useOnline();
  const t = useT();

  return (
    <EmptyState icon="📡" title={
        online
          ? t("Connection restored!", "Связь восстановлена!")
          : t("Lost contact with the otherworld", "Связь с потусторонним миром потеряна")
      }>
      <p className="muted">
        {online
          ? t("The medium is back online. You can continue.", "Медиум снова в сети. Можно продолжать.")
          : t(
              "This page is not saved yet. The home page and sections you have opened work without internet.",
              "Эта страница ещё не сохранена. Главная и уже открытые разделы доступны без интернета.",
            )}
      </p>
      <div className="row">
        <button type="button" className="btn btnPrimary" onClick={() => window.location.reload()}>
          {t("Try again", "Попробовать снова")}
        </button>
        <Link className="btn" href="/">
          {t("Home", "На главную")}
        </Link>
        <Link className="btn" href="/ghosts">
          {t("Catalog", "Картотека")}
        </Link>
      </div>
    </EmptyState>
  );
}
