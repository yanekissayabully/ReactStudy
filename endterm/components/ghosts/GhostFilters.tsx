"use client";

import { useCallback } from "react";
import { useT } from "@/hooks/useLocale";
import {
  ERA_LABELS,
  RARITY_LABELS,
  SORT_LABELS,
  SPECIALTY_LABELS,
  TEMPERAMENT_LABELS,
  TYPE_LABELS,
  WEAKNESS_LABELS,
} from "@/lib/labels";
import {
  ERAS,
  GHOST_SORT_KEYS,
  GHOST_TYPES,
  RARITIES,
  SPECIALTIES,
  TEMPERAMENTS,
  WEAKNESSES,
  type GhostQuery,
} from "@/lib/types";
import styles from "@/styles/Ghosts.module.css";
import { Field, SelectField } from "../ui/Field";
import { SearchInput } from "./SearchInput";

const SPOOK_STEPS = [30, 50, 70, 85];
const FEE_STEPS = [400, 1000, 2500, 4500];

interface GhostFiltersProps {
  query: GhostQuery;
  activeFilters: number;
  onChange: (patch: Partial<GhostQuery>, options?: { replace?: boolean }) => void;
  onReset: () => void;
}

export function GhostFilters({ query, activeFilters, onChange, onReset }: GhostFiltersProps) {
  const t = useT();
  const search = useCallback((value: string) => onChange({ search: value }, { replace: true }), [onChange]);

  return (
    <form className={`panel ${styles.filters}`} role="search" onSubmit={(e) => e.preventDefault()}>
      <div className={styles.searchRow}>
        <SearchInput value={query.search} onSearch={search} />
        <SelectField label={t("Sort by", "Сортировка")} value={query.sort} options={GHOST_SORT_KEYS} labels={SORT_LABELS} onChange={(sort) => onChange({ sort })} />
        <button
          type="button"
          className="btn"
          onClick={() => onChange({ order: query.order === "asc" ? "desc" : "asc" })}
        >
          {query.order === "asc" ? t("↑ Ascending", "↑ По возрастанию") : t("↓ Descending", "↓ По убыванию")}
        </button>
      </div>

      <div className={styles.filterGrid}>
        <SelectField label={t("Type", "Тип")} all={t("All types", "Все типы")} value={query.type} options={GHOST_TYPES} labels={TYPE_LABELS} onChange={(type) => onChange({ type })} />
        <SelectField label={t("Rarity", "Редкость")} all={t("Any", "Любая")} value={query.rarity} options={RARITIES} labels={RARITY_LABELS} onChange={(rarity) => onChange({ rarity })} />
        <SelectField label={t("Era", "Эпоха")} all={t("All eras", "Все эпохи")} value={query.era} options={ERAS} labels={ERA_LABELS} onChange={(era) => onChange({ era })} />
        <SelectField label={t("Temper", "Характер")} all={t("Any", "Любой")} value={query.temperament} options={TEMPERAMENTS} labels={TEMPERAMENT_LABELS} onChange={(temperament) => onChange({ temperament })} />
        <SelectField label={t("Talent", "Талант")} all={t("Any", "Любой")} value={query.specialty} options={SPECIALTIES} labels={SPECIALTY_LABELS} onChange={(specialty) => onChange({ specialty })} />
        <SelectField label={t("Weakness", "Слабость")} all={t("Any", "Любая")} value={query.weakness} options={WEAKNESSES} labels={WEAKNESS_LABELS} onChange={(weakness) => onChange({ weakness })} />
        <Field label={t("Spookiness from", "Жуткость от")}>
          <select value={query.minSpook} onChange={(e) => onChange({ minSpook: Number(e.target.value) })}>
            <option value={0}>{t("Any", "Любая")}</option>
            {[...new Set([...SPOOK_STEPS, query.minSpook])].filter(Boolean).sort((a, b) => a - b).map((step) => (
              <option key={step} value={step}>
                {step}+
              </option>
            ))}
          </select>
        </Field>
        <Field label={t("Contract up to", "Контракт до")}>
          <select value={query.maxFee} onChange={(e) => onChange({ maxFee: Number(e.target.value) })}>
            <option value={0}>{t("No limit", "Без лимита")}</option>
            {[...new Set([...FEE_STEPS, query.maxFee])].filter(Boolean).sort((a, b) => a - b).map((step) => (
              <option key={step} value={step}>
                {step} 👻
              </option>
            ))}
          </select>
        </Field>
      </div>

      {activeFilters > 0 && (
        <div>
          <button type="button" className="btn btnSmall" onClick={onReset}>
            {t("Reset filters", "Сбросить фильтры")} ({activeFilters})
          </button>
        </div>
      )}
    </form>
  );
}
