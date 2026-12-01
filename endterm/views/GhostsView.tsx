"use client";

import { GhostCard } from "@/components/ghosts/GhostCard";
import { GhostFilters } from "@/components/ghosts/GhostFilters";
import { Pagination } from "@/components/ui/Pagination";
import { EmptyState, ErrorState, SkeletonGrid } from "@/components/ui/State";
import { useGhostList } from "@/hooks/useGhosts";
import { useGhostSearchParams } from "@/hooks/useGhostSearchParams";
import { useT } from "@/hooks/useLocale";
import { useAppSelector } from "@/lib/store/store";
import styles from "@/styles/Ghosts.module.css";

export default function GhostsView() {
  const { query, update, reset, activeFilters } = useGhostSearchParams();
  const list = useGhostList(query);
  const t = useT();
  const staff = useAppSelector((state) => state.workspace.agency?.staff);

  return (
    <div className="stack">
      <header>
        <h1>{t("Ghost catalog", "Картотека призраков")}</h1>
        <p className="muted" role="status">
          {list.current ? `${t("Found", "Найдено")}: ${list.total}` : t("Searching the crypts…", "Ищем по склепам…")}
        </p>
      </header>

      <GhostFilters query={query} activeFilters={activeFilters} onChange={update} onReset={reset} />

      {list.error ? (
        <ErrorState message={list.error} onRetry={list.retry} />
      ) : list.loading ? (
        <SkeletonGrid />
      ) : list.current && list.total === 0 ? (
        <EmptyState icon="🔦" title={t("Nobody found", "Никого не нашли")}>
          <p className="muted">
            {t("Not even the humblest ghost matches these conditions.", "Даже самый скромный призрак не подходит под эти условия.")}
          </p>
          <button type="button" className="btn btnPrimary" onClick={reset}>
            {t("Reset filters", "Сбросить фильтры")}
          </button>
        </EmptyState>
      ) : (
        <>
          <div className={`grid ${styles.results} ${list.refreshing ? styles.stale : ""}`} aria-busy={list.refreshing}>
            {list.ghosts.map((ghost) => (
              <GhostCard key={ghost.id} ghost={ghost} hired={Boolean(staff?.[ghost.id])} />
            ))}
          </div>
          <Pagination
            page={list.current ? list.page : query.page}
            totalPages={list.totalPages}
            pageSize={query.pageSize}
            onPage={(page) => update({ page })}
            onPageSize={(pageSize) => update({ pageSize })}
          />
        </>
      )}
    </div>
  );
}
