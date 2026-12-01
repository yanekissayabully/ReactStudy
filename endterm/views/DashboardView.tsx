"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SelectField } from "@/components/ui/Field";
import { Meter } from "@/components/ui/Meter";
import { EmptyState, ErrorState, Loading } from "@/components/ui/State";
import { useCatalogStats } from "@/hooks/useGhosts";
import { useFormat, useT } from "@/hooks/useLocale";
import { useWorkspace } from "@/hooks/useWorkspace";
import { rankOf } from "@/lib/agencyRules";
import { KIND_LABELS, OUTCOME_LABELS, TYPE_LABELS } from "@/lib/labels";
import { filterNights, nightStats, type NightFilters } from "@/lib/stats";
import { GHOST_TYPES, OUTCOMES, PLACE_KINDS } from "@/lib/types";
import styles from "@/styles/Dashboard.module.css";

export default function DashboardView() {
  const { agency, nights, places } = useWorkspace();
  const catalog = useCatalogStats();
  const t = useT();
  const format = useFormat();
  const [filters, setFilters] = useState<NightFilters>({ outcome: "all", kind: "all" });

  const filtered = useMemo(() => filterNights(nights, filters), [nights, filters]);
  const stats = useMemo(() => nightStats(filtered), [filtered]);
  const isFiltered = filters.outcome !== "all" || filters.kind !== "all";

  const cards: [string, string][] = [
    [t("Balance", "Баланс"), format.coins(agency?.money ?? 0)],
    [t("Reputation", "Репутация"), String(agency?.reputation ?? 0)],
    [t("Nights", "Ночей"), String(stats.total)],
    [t("Success rate", "Успешных"), `${stats.successRate}%`],
    [t("Net income", "Чистый доход"), `${format.signed(stats.netEarnings)} 👻`],
    [t("Average panic", "Средняя паника"), `${stats.averagePanic}%`],
    [t("Best fee", "Лучший гонорар"), format.coins(stats.bestReward)],
    [t("Staff / places", "Штат / объекты"), `${Object.keys(agency?.staff ?? {}).length} / ${places.length}`],
  ];

  return (
    <div className="stack">
      <header>
        <h1>{t("Agency dashboard", "Дашборд агентства")}</h1>
        <p className="muted">
          {t("Rank", "Ранг")}: {t(rankOf(agency?.reputation ?? 0))}
        </p>
      </header>

      <section className={`panel ${styles.filters}`} aria-label={t("Statistics filters", "Фильтры статистики")}>
        <SelectField label={t("Outcome", "Исход")} all={t("All outcomes", "Все исходы")} value={filters.outcome} options={OUTCOMES} labels={OUTCOME_LABELS} onChange={(outcome) => setFilters({ ...filters, outcome })} />
        <SelectField label={t("Kind of place", "Тип объекта")} all={t("All kinds", "Все типы")} value={filters.kind} options={PLACE_KINDS} labels={KIND_LABELS} onChange={(kind) => setFilters({ ...filters, kind })} />
        <button type="button" className="btn" disabled={!isFiltered} onClick={() => setFilters({ outcome: "all", kind: "all" })}>
          {t("Reset", "Сбросить")}
        </button>
      </section>

      <dl className={styles.cards}>
        {cards.map(([label, value]) => (
          <div key={label} className="panel">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <div className={styles.columns}>
        <section className="panel stack">
          <h2>{t("Shift outcomes", "Исходы смен")}</h2>
          <p className="small muted">{t("Click a row to filter.", "Нажмите на строку, чтобы отфильтровать.")}</p>
          {stats.byOutcome.map(({ key, count }) => (
            <button
              key={key}
              type="button"
              className={styles.bar}
              aria-pressed={filters.outcome === key}
              onClick={() => setFilters({ ...filters, outcome: filters.outcome === key ? "all" : key })}
            >
              <Meter label={t(OUTCOME_LABELS[key])} value={count} max={stats.total} tone="ecto" />
            </button>
          ))}
        </section>

        <section className="panel stack">
          <h2>{t("By kind of place", "По типам объектов")}</h2>
          <p className="small muted">{t("Number of shifts and net income.", "Число смен и чистый доход.")}</p>
          {stats.byKind.map(({ key, count, net }) => (
            <button
              key={key}
              type="button"
              className={styles.bar}
              aria-pressed={filters.kind === key}
              onClick={() => setFilters({ ...filters, kind: filters.kind === key ? "all" : key })}
            >
              <Meter label={t(KIND_LABELS[key])} value={count} max={stats.total} text={`${count} · ${format.signed(net)}`} />
            </button>
          ))}
        </section>

        <section className="panel stack">
          <h2>{t("Catalog by type", "Картотека по типам")}</h2>
          <p className="small muted">{t("Click to open these ghosts.", "Нажмите, чтобы открыть этих призраков.")}</p>
          {catalog.error ? (
            <ErrorState message={catalog.error} onRetry={catalog.retry} />
          ) : !catalog.data ? (
            <Loading />
          ) : (
            GHOST_TYPES.map((type) => (
              <Link key={type} href={`/ghosts?type=${type}`} className={styles.bar}>
                <Meter label={`${t(TYPE_LABELS[type])} →`} value={catalog.data!.byType[type]} max={catalog.data!.total} tone="pink" />
              </Link>
            ))
          )}
        </section>
      </div>

      <section className="stack">
        <h2>{isFiltered ? t("Filtered shifts", "Смены по фильтру") : t("Shifts", "Смены")}</h2>
        {filtered.length === 0 ? (
          <EmptyState icon="🌘" title={
              nights.length === 0
                ? t("You have not run a single night yet", "Вы ещё не провели ни одной ночи")
                : t("Nothing matches the filter", "Под фильтр ничего не попало")
            }>
            <Link className="btn btnPrimary" href="/night">
              {t("Run a night of horror", "Устроить ночь ужаса")}
            </Link>
          </EmptyState>
        ) : (
          <ul className={styles.history}>
            {filtered.slice(0, 20).map((night) => (
              <li key={night.id}>
                <Link href={`/nights/${night.id}`} className="panel">
                  <span>
                    <strong>{night.placeName}</strong>
                    <span className="small muted">{format.dateTime(night.createdAt)}</span>
                  </span>
                  <span className={`badge outcome-${night.outcome}`}>{t(OUTCOME_LABELS[night.outcome])}</span>
                  <b>{format.signed(night.net)} 👻</b>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
