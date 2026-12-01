"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { EmptyState, Feedback } from "@/components/ui/State";
import { useAction } from "@/hooks/useAction";
import { useFormat, useT } from "@/hooks/useLocale";
import { usePlaces } from "@/hooks/usePlaces";
import { baseReward } from "@/lib/haunt/engine";
import { KIND_EMOJI, KIND_LABELS, OUTCOME_LABELS, WEAKNESS_LABELS } from "@/lib/labels";
import styles from "@/styles/Places.module.css";

export default function PlacesView() {
  const { places, remove, addSamples } = usePlaces();
  const { run, busy, error, success } = useAction();
  const saved = useSearchParams().get("saved");
  const t = useT();
  const format = useFormat();

  return (
    <div className="stack">
      <header className="row spread">
        <div>
          <h1>{t("My places", "Мои объекты")}</h1>
          <p className="muted">
            {t("Addresses your agency takes orders for.", "Адреса, по которым ваше агентство принимает заказы.")}
          </p>
        </div>
        <Link className="btn btnPrimary" href="/places/new">
          + {t("Add a place", "Добавить объект")}
        </Link>
      </header>

      <Feedback
        error={error}
        success={
          success ??
          (saved === "created"
            ? t("Place added.", "Объект добавлен.")
            : saved === "updated"
              ? t("Changes saved.", "Изменения сохранены.")
              : null)
        }
      />

      {places.length === 0 ? (
        <EmptyState icon="🏚️" title={t("No places yet", "Объектов пока нет")}>
          <p className="muted">
            {t("Add your own address or take three ready-made ones to warm up.", "Добавьте свой адрес или возьмите три готовых для разминки.")}
          </p>
          <button type="button" className="btn" disabled={busy} onClick={() => void run(addSamples, t("Three places added.", "Добавили три объекта."))}>
            {busy ? t("Adding…", "Добавляем…") : t("Use samples", "Взять примеры")}
          </button>
        </EmptyState>
      ) : (
        <div className="grid">
          {places.map((place) => (
            <article key={place.id} className={`panel ${styles.card}`}>
              <span className={styles.emoji} aria-hidden>
                {KIND_EMOJI[place.kind]}
              </span>
              <h3>{place.name}</h3>
              <p className="muted small">{t(KIND_LABELS[place.kind])}</p>
              <p>{place.description}</p>
              <p className="small">
                {t("Residents", "Жильцов")}: {place.residents} · {t("bravery", "смелость")} {place.bravery} ·{" "}
                {t("skepticism", "скептицизм")} {place.skepticism}
              </p>
              <p className="small muted">
                {t("Wards", "Обереги")}:{" "}
                {place.protections.map((p) => t(WEAKNESS_LABELS[p])).join(", ") || t("none", "нет")}
              </p>
              <p className="small">
                {t("Fee", "Гонорар")}: <strong>{format.coins(baseReward(place))}</strong> · {t("shifts", "смен")}:{" "}
                {place.hauntCount}
              </p>
              {place.lastOutcome && (
                <p>
                  <span className={`badge outcome-${place.lastOutcome}`}>{t(OUTCOME_LABELS[place.lastOutcome])}</span>
                </p>
              )}
              <div className={`row ${styles.actions}`}>
                <Link className="btn btnSmall btnPrimary" href={`/night?place=${place.id}`}>
                  {t("Haunt", "Напугать")}
                </Link>
                <Link className="btn btnSmall" href={`/places/${place.id}/edit`}>
                  {t("Edit", "Изменить")}
                </Link>
                <ConfirmButton
                  label={t("Delete", "Удалить")}
                  confirmLabel={t("Really delete?", "Точно удалить?")}
                  disabled={busy}
                  onConfirm={() => void run(() => remove(place.id), t("Place deleted.", "Объект удалён."))}
                />
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
