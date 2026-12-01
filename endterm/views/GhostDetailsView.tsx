"use client";

import Link from "next/link";
import { FavoriteButton } from "@/components/ghosts/FavoriteButton";
import { GhostAvatar } from "@/components/ghosts/GhostAvatar";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Meter } from "@/components/ui/Meter";
import { EmptyState, ErrorState, Feedback, Loading } from "@/components/ui/State";
import { useAuth } from "@/context/AuthContext";
import { useAction } from "@/hooks/useAction";
import { useAgency } from "@/hooks/useAgency";
import { useGhost } from "@/hooks/useGhosts";
import { useFormat, useT } from "@/hooks/useLocale";
import { contractPrice } from "@/lib/agencyRules";
import { KIND_AFFINITY, levelOf } from "@/lib/haunt/engine";
import {
  ERA_LABELS,
  KIND_LABELS,
  RARITY_LABELS,
  SPECIALTY_LABELS,
  TEMPERAMENT_LABELS,
  TYPE_LABELS,
  WEAKNESS_LABELS,
} from "@/lib/labels";
import { PLACE_KINDS, type Ghost } from "@/lib/types";
import styles from "@/styles/Ghosts.module.css";

function Contract({ ghost }: { ghost: Ghost }) {
  const { user, loading } = useAuth();
  const { agency, hire, fire } = useAgency();
  const { run, busy, error, success } = useAction();
  const t = useT();
  const format = useFormat();

  if (loading) return <p className="muted small">{t("Checking your session…", "Проверяем сессию…")}</p>;
  if (!user) {
    return (
      <Link className="btn btnPrimary" href={`/login?next=/ghosts/${ghost.id}`}>
        {t("Log in to hire", "Войдите, чтобы нанять")}
      </Link>
    );
  }
  if (!agency) return <p className="muted small">{t("Opening the agency vault…", "Открываем сейф агентства…")}</p>;

  const contract = agency.staff[ghost.id];
  const price = contractPrice(agency, ghost);

  return (
    <div className="stack">
      <p className="small muted">
        {t("Balance", "На счёте")}: {format.coins(agency.money)}
      </p>
      {contract ? (
        <>
          <p>
            <span className="badge outcome-evicted">{t("On staff", "В штате")}</span> {t("Level", "Уровень")}{" "}
            {levelOf(contract.xp)}, {t("fatigue", "усталость")} {contract.fatigue}%
          </p>
          <div className="row">
            <Link className="btn btnPrimary" href="/night">
              {t("Send to work", "На смену")}
            </Link>
            <ConfirmButton
              label={t("Fire", "Уволить")}
              confirmLabel={t("Really fire?", "Точно уволить?")}
              disabled={busy}
              onConfirm={() => void run(() => fire(ghost.id), t("Contract terminated.", "Контракт расторгнут."))}
            />
          </div>
        </>
      ) : (
        <button
          type="button"
          className="btn btnPrimary"
          disabled={busy || agency.money < price}
          onClick={() => void run(() => hire(ghost), t(`${ghost.name.en} has joined the staff!`, `${ghost.name.ru} теперь в штате!`))}
        >
          {busy
            ? t("Signing…", "Подписываем…")
            : price === 0
              ? t("Hire for free (starter grant)", "Нанять бесплатно (грант новичка)")
              : `${t("Hire for", "Нанять за")} ${format.coins(price)}`}
        </button>
      )}
      {!contract && agency.money < price && <p className="small muted">
          {t("Not enough money yet. Earn it on night shifts.", "Пока не хватает денег. Заработайте ночными сменами.")}
        </p>}
      <Feedback error={error} success={success} />
    </div>
  );
}

export default function GhostDetailsView({ id }: { id: number }) {
  const { ghost, loading, notFound, error, retry } = useGhost(id);
  const t = useT();
  const format = useFormat();

  if (notFound) {
    return (
      <EmptyState icon="🪦" title={t("File not found", "Досье не найдено")}>
        <p className="muted">
          {t("There is no ghost with this number in the catalog.", "Призрака с таким номером в картотеке нет.")}
        </p>
        <Link className="btn btnPrimary" href="/ghosts">
          {t("Go to the catalog", "К картотеке")}
        </Link>
      </EmptyState>
    );
  }
  if (error) return <ErrorState message={error} onRetry={retry} />;
  if (loading || !ghost) return <Loading label={t("Fetching the file from the archive…", "Достаём досье из архива…")} />;

  const goodPlaces = PLACE_KINDS.filter((kind) => KIND_AFFINITY[kind].includes(ghost.specialty));
  const facts: [string, string][] = [
    [t("Type", "Тип"), t(TYPE_LABELS[ghost.type])],
    [t("Era", "Эпоха"), t(ERA_LABELS[ghost.era])],
    [t("Year of death", "Год смерти"), format.year(ghost.yearOfDeath)],
    [t("Cause of death", "Причина смерти"), t(ghost.causeOfDeath)],
    [t("Temper", "Характер"), t(TEMPERAMENT_LABELS[ghost.temperament])],
    [t("Talent", "Талант"), t(SPECIALTY_LABELS[ghost.specialty])],
    [t("Weakness", "Слабость"), t(WEAKNESS_LABELS[ghost.weakness])],
    [t("Contract", "Контракт"), format.coins(ghost.hireFee)],
    [t("Pay per night", "Ставка за ночь"), format.coins(ghost.salary)],
    [t("Shines at", "Особенно хорош на объектах"), goodPlaces.map((kind) => t(KIND_LABELS[kind])).join(", ")],
  ];

  return (
    <article className={styles.details}>
      <aside className={`panel ${styles.portrait}`}>
        <GhostAvatar ghost={ghost} size={200} className={styles.portraitAvatar} />
        <p className={styles.quote}>
          {t("“", "«")}
          {t(ghost.catchphrase)}
          {t("”", "»")}
        </p>
        <FavoriteButton ghostId={ghost.id} name={t(ghost.name)} />
        <Contract key={ghost.id} ghost={ghost} />
      </aside>
      <div className="stack">
        <header>
          <span className={`badge rarity-${ghost.rarity}`}>{t(RARITY_LABELS[ghost.rarity])}</span>
          <h1>{t(ghost.name)}</h1>
          <p>{t(ghost.bio)}</p>
        </header>
        <div className="panel stack">
          <Meter label={t("Spookiness", "Жуткость")} value={ghost.spookiness} tone="pink" />
          <Meter label={t("Stealth", "Скрытность")} value={ghost.stealth} tone="violet" />
        </div>
        <dl className={styles.facts}>
          {facts.map(([term, value]) => (
            <div key={term}>
              <dt>{term}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </article>
  );
}
