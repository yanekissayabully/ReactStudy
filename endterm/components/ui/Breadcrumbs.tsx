"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/hooks/useLocale";
import type { Text } from "@/lib/i18n";
import { useAppSelector } from "@/lib/store/store";
import styles from "@/styles/Ui.module.css";

export function Breadcrumbs({ root, rootLabel }: { root: string; rootLabel: Text }) {
  const pathname = usePathname();
  const t = useT();
  const segment = pathname.slice(root.length + 1).split("/")[0];
  const ghostName = useAppSelector((state) => state.ghosts.byId[Number(segment)]?.name);
  const current =
    segment === "new" ? t("New place", "Новый объект") : ghostName ? t(ghostName) : t("File", "Досье");

  return (
    <nav className={styles.breadcrumbs} aria-label={t("Breadcrumbs", "Хлебные крошки")}>
      <ol>
        <li>
          <Link href="/">{t("Home", "Главная")}</Link>
        </li>
        <li>{segment ? <Link href={root}>{t(rootLabel)}</Link> : t(rootLabel)}</li>
        {segment && <li aria-current="page">{root === "/places" && segment !== "new" ? t("Editing", "Редактирование") : current}</li>}
      </ol>
    </nav>
  );
}
