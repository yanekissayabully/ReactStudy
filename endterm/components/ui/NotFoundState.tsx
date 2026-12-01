"use client";

import Link from "next/link";
import { useT } from "@/hooks/useLocale";
import { EmptyState } from "./State";

export function NotFoundState() {
  const t = useT();
  return (
    <EmptyState icon="👻" title={t("404: nothing but emptiness here", "404: здесь только пустота")}>
      <p className="muted">
        {t("The page dissolved into thin air. Or it never existed.", "Страница растворилась в эфире. Или её никогда не было.")}
      </p>
      <Link className="btn btnPrimary" href="/">
        {t("Back to the home page", "Вернуться на главную")}
      </Link>
    </EmptyState>
  );
}
