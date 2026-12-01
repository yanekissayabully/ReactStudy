"use client";

import { useFormat, useT } from "@/hooks/useLocale";
import Link from "next/link";
import { RARITY_LABELS, SPECIALTY_LABELS, TYPE_LABELS } from "@/lib/labels";
import type { Ghost } from "@/lib/types";
import styles from "@/styles/Ghosts.module.css";
import { Meter } from "../ui/Meter";
import { FavoriteButton } from "./FavoriteButton";
import { GhostAvatar } from "./GhostAvatar";

export function GhostCard({ ghost, hired }: { ghost: Ghost; hired?: boolean }) {
  const t = useT();
  const format = useFormat();
  return (
    <article className={`panel ${styles.card} ${styles[ghost.rarity]}`}>
      <div className="row spread">
        <span className={`badge rarity-${ghost.rarity}`}>{t(RARITY_LABELS[ghost.rarity])}</span>
        <FavoriteButton ghostId={ghost.id} name={t(ghost.name)} />
      </div>
      <GhostAvatar ghost={ghost} className={styles.cardAvatar} />
      <h3>
        <Link href={`/ghosts/${ghost.id}`} className={styles.cardLink}>
          {t(ghost.name)}
        </Link>
      </h3>
      <p className="muted small">
        {t(TYPE_LABELS[ghost.type])} · {t(SPECIALTY_LABELS[ghost.specialty])}
      </p>
      <Meter label={t("Spookiness", "Жуткость")} value={ghost.spookiness} tone="pink" />
      <Meter label={t("Stealth", "Скрытность")} value={ghost.stealth} tone="violet" />
      <div className="row spread small">
        <strong>{format.coins(ghost.hireFee)}</strong>
        {hired && <span className="badge outcome-evicted">{t("On staff", "В штате")}</span>}
      </div>
    </article>
  );
}
