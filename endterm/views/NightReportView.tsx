"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { NightStage } from "@/components/night/NightStage";
import { EmptyState } from "@/components/ui/State";
import { useGhostsByIds } from "@/hooks/useGhosts";
import { useFormat, useT } from "@/hooks/useLocale";
import { useWorkspace } from "@/hooks/useWorkspace";
import { OUTCOME_LABELS } from "@/lib/labels";
import type { Night } from "@/lib/types";
import styles from "@/styles/Night.module.css";

function Report({ night, live }: { night: Night; live: boolean }) {
  // Portraits are decoration: the report works even if they cannot be loaded.
  const { ghosts } = useGhostsByIds(night.ghostIds);
  const t = useT();
  const format = useFormat();

  return (
    <div className="stack">
      <header>
        <h1>{night.placeName}</h1>
        <p className="muted">
          {format.dateTime(night.createdAt)} · {t("shift", "смена")}: {night.ghostNames.map((name) => t(name)).join(", ")}
        </p>
      </header>
      <NightStage night={night} ghosts={ghosts} autoplay={live}>
        <section className={`panel stack ${styles.verdict}`}>
          <p className={`outcome-${night.outcome}`}>
            <strong>{t(OUTCOME_LABELS[night.outcome])}</strong>
          </p>
          <p>
            {t("Fee", "Гонорар")} {format.coins(night.reward)} · {t("salaries", "зарплаты")} {format.coins(night.salaries)}
            {night.penalty > 0 && ` · ${t("fine", "штраф")} ${format.coins(night.penalty)}`}
          </p>
          <p>
            {t("Total", "Итог")}: <b>{format.signed(night.net)} 👻</b> · {t("reputation", "репутация")}{" "}
            <b>{format.signed(night.reputationDelta)}</b>
          </p>
          <div className="row" style={{ justifyContent: "center" }}>
            <Link className="btn btnPrimary" href={`/night?place=${night.placeId}`}>
              {t("One more night", "Ещё одна ночь")}
            </Link>
            <Link className="btn" href="/dashboard">
              {t("To the dashboard", "К дашборду")}
            </Link>
          </div>
        </section>
      </NightStage>
    </div>
  );
}

export default function NightReportView({ id }: { id: string }) {
  const { nights } = useWorkspace();
  const live = useSearchParams().get("live") === "1";
  const t = useT();
  const night = nights.find((candidate) => candidate.id === id);

  if (!night) {
    return (
      <EmptyState icon="📜" title={t("Report not found", "Отчёт не найден")}>
        <p className="muted">{t("There is no such night in your agency's history.", "Такой ночи нет в истории вашего агентства.")}</p>
        <Link className="btn btnPrimary" href="/dashboard">
          {t("To the dashboard", "К дашборду")}
        </Link>
      </EmptyState>
    );
  }

  return <Report key={night.id} night={night} live={live} />;
}
