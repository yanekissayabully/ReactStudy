"use client";

import { useAction } from "@/hooks/useAction";
import { useFavorites } from "@/hooks/useFavorites";
import { useT } from "@/hooks/useLocale";
import styles from "@/styles/Ghosts.module.css";

export function FavoriteButton({ ghostId, name }: { ghostId: number; name: string }) {
  const { isFavorite, toggle, ready } = useFavorites();
  const { run, busy, error } = useAction();
  const active = isFavorite(ghostId);
  const t = useT();

  return (
    <span className={styles.favorite}>
      <button
        type="button"
        className={styles.heart}
        aria-pressed={active}
        aria-label={`${active ? t("Remove from favorites", "Убрать из избранного") : t("Add to favorites", "В избранное")}: ${name}`}
        title={active ? t("Remove from favorites", "Убрать из избранного") : t("Add to favorites", "В избранное")}
        disabled={busy || !ready}
        onClick={() => void run(() => toggle(ghostId))}
      >
        {active ? "♥" : "♡"}
      </button>
      {error && (
        <span className={styles.favoriteError} role="alert">
          {error}
        </span>
      )}
    </span>
  );
}
