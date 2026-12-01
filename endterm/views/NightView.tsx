"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { GhostAvatar } from "@/components/ghosts/GhostAvatar";
import { EmptyState, ErrorState, Feedback, Loading } from "@/components/ui/State";
import { useAction } from "@/hooks/useAction";
import { useAgency } from "@/hooks/useAgency";
import { useGhostsByIds } from "@/hooks/useGhosts";
import { useFormat, useT } from "@/hooks/useLocale";
import { useOnline } from "@/hooks/useOnline";
import { usePlaces } from "@/hooks/usePlaces";
import { baseReward, KIND_AFFINITY, levelOf, MAX_FATIGUE_TO_WORK, MAX_TEAM, teamCombos } from "@/lib/haunt/engine";
import { KIND_EMOJI, KIND_LABELS, SPECIALTY_LABELS, WEAKNESS_LABELS } from "@/lib/labels";
import { runNight } from "@/lib/store/slices/workspaceSlice";
import { useAppDispatch } from "@/lib/store/store";
import styles from "@/styles/Night.module.css";

export default function NightView() {
  const { places } = usePlaces();
  const { agency, contracts, dayOff } = useAgency();
  const ids = useMemo(() => contracts.map((contract) => contract.ghostId), [contracts]);
  const staff = useGhostsByIds(ids);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const online = useOnline();
  const t = useT();
  const format = useFormat();
  const { run, busy, error, success } = useAction();

  const requested = useSearchParams().get("place");
  const [chosenPlace, setPlaceId] = useState<string | null>(null);
  const [selected, setSelected] = useState<number[]>([]);

  const place = places.find((p) => p.id === (chosenPlace ?? requested));
  // Fired or tired ghosts drop out of the selection automatically.
  const team = useMemo(
    () =>
      staff.ghosts.filter(
        (ghost) => selected.includes(ghost.id) && (agency?.staff[ghost.id]?.fatigue ?? 100) <= MAX_FATIGUE_TO_WORK,
      ),
    [staff.ghosts, selected, agency?.staff],
  );
  const combos = useMemo(() => teamCombos(team), [team]);
  const salaries = team.reduce((sum, ghost) => sum + ghost.salary, 0);

  if (places.length === 0 || contracts.length === 0) {
    return (
      <EmptyState icon="🌙" title={t("Nothing to build a shift from yet", "Смену пока не из чего собрать")}>
        <p className="muted">
          {places.length === 0 && t("You need at least one place. ", "Нужен хотя бы один объект. ")}
          {contracts.length === 0 && t("You need at least one hired ghost.", "Нужен хотя бы один нанятый призрак.")}
        </p>
        <div className="row">
          {places.length === 0 && (
            <Link className="btn btnPrimary" href="/places">
              {t("Add a place", "Добавить объект")}
            </Link>
          )}
          {contracts.length === 0 && (
            <Link className="btn btnPrimary" href="/ghosts?sort=hireFee">
              {t("Hire a ghost", "Нанять призрака")}
            </Link>
          )}
        </div>
      </EmptyState>
    );
  }
  if (staff.error) return <ErrorState message={staff.error} onRetry={staff.retry} />;
  if (staff.loading) return <Loading label={t("Waking the staff…", "Будим сотрудников…")} />;

  function toggle(id: number) {
    setSelected(
      team.some((g) => g.id === id)
        ? team.filter((g) => g.id !== id).map((g) => g.id)
        : [...team.map((g) => g.id), id],
    );
  }

  function start() {
    if (!place) return;
    void run(async () => {
      const result = await dispatch(runNight({ placeId: place.id, ghosts: team })).unwrap();
      router.push(`/nights/${result.night.id}?live=1`);
    });
  }

  const exhausted = contracts.every((contract) => contract.fatigue > MAX_FATIGUE_TO_WORK);

  return (
    <div className="stack">
      <header>
        <h1>{t("Night of horror", "Ночь ужаса")}</h1>
        <p className="muted">
          {t(`Pick a place and up to ${MAX_TEAM} ghosts.`, `Выберите объект и до ${MAX_TEAM} призраков.`)}{" "}
          {t("Balance", "На счёте")}: {format.coins(agency?.money ?? 0)}.
        </p>
      </header>

      <fieldset className={styles.step}>
        <legend>{t("1. Where to", "1. Куда идём")}</legend>
        <div className="grid">
          {places.map((p) => (
            <label key={p.id} className={`panel ${styles.option}`}>
              <input type="radio" name="place" checked={place?.id === p.id} onChange={() => setPlaceId(p.id)} />
              <span>
                <strong>
                  {KIND_EMOJI[p.kind]} {p.name}
                </strong>
                <span className="small muted">
                  {t(KIND_LABELS[p.kind])} · {t("fee", "гонорар")} {format.coins(baseReward(p))}
                </span>
                <span className="small muted">
                  {t("Bravery", "Смелость")} {p.bravery} · {t("skepticism", "скептицизм")} {p.skepticism}
                </span>
                <span className="small muted">
                  {t("Wards", "Обереги")}:{" "}
                  {p.protections.map((w) => t(WEAKNESS_LABELS[w])).join(", ") || t("none", "нет")}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.step}>
        <legend>
          {t("2. Who goes", "2. Кто выходит")} ({team.length}/{MAX_TEAM})
        </legend>
        <div className="grid">
          {staff.ghosts.map((ghost) => {
            const contract = agency?.staff[ghost.id];
            if (!contract) return null;
            const tired = contract.fatigue > MAX_FATIGUE_TO_WORK;
            const checked = team.some((g) => g.id === ghost.id);
            return (
              <label key={ghost.id} className={`panel ${styles.option}`}>
                <input type="checkbox" checked={checked} disabled={tired || (!checked && team.length >= MAX_TEAM)} onChange={() => toggle(ghost.id)} />
                <GhostAvatar ghost={ghost} size={64} />
                <span>
                  <strong>{contract.nickname || t(ghost.name)}</strong>
                  <span className="small muted">
                    {t("Lv.", "Ур.")} {levelOf(contract.xp)} · {t("spook", "жуть")} {ghost.spookiness} · {t("stealth", "скрытность")}{" "}
                    {ghost.stealth}
                  </span>
                  <span className="small muted">
                    {t(SPECIALTY_LABELS[ghost.specialty])} · {t("fears", "боится")}:{" "}
                    {t(WEAKNESS_LABELS[ghost.weakness]).toLowerCase()}
                  </span>
                  <span className="small">
                    {t("Fatigue", "Усталость")} {contract.fatigue}% {tired && t("— needs rest", "— нужен отдых")}
                  </span>
                  {place && KIND_AFFINITY[place.kind].includes(ghost.specialty) && (
                    <span className="small outcome-evicted">✔ {t("Talent suits this place", "Талант подходит объекту")}</span>
                  )}
                  {place?.protections.includes(ghost.weakness) && (
                    <span className="small outcome-exorcised">✖ {t("Their weakness is here", "Здесь есть его слабость")}</span>
                  )}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <section className="panel stack" aria-label={t("Shift plan", "План смены")}>
        <h2>{t("Shift plan", "План смены")}</h2>
        {combos.map((combo) => (
          <p key={combo.text.en} className={combo.power > 1 ? "outcome-evicted" : "outcome-exorcised"}>
            {combo.power > 1 ? t("Synergy", "Синергия") : t("Conflict", "Конфликт")} ×{combo.power}: {t(combo.text)}
          </p>
        ))}
        <p className="muted small">
          {t(
            "A bigger team is scarier, but the risk of an exorcist is higher.",
            "Чем больше команда, тем больше жути, но и выше риск, что вызовут экзорциста.",
          )}
        </p>
        <p>
          {t("Salaries", "Зарплаты")}: <strong>{format.coins(salaries)}</strong>
          {place && (
            <>
              {" "}
              · {t("fee on full success", "гонорар при полном успехе")}: <strong>{format.coins(Math.round(baseReward(place) * 1.5))}</strong>
            </>
          )}
        </p>
        <div className="row">
          <button type="button" className="btn btnPrimary" disabled={!place || team.length === 0 || busy || !online} onClick={start}>
            {busy ? t("Lights out…", "Гасим свет…") : t("🌙 Start the night", "🌙 Начать ночь")}
          </button>
          <button type="button" className="btn" disabled={busy || !online} onClick={() => void run(dayOff, t("The team has rested.", "Команда отдохнула."))}>
            {exhausted ? t("Everyone is tired: take a day off", "Все устали: объявить выходной") : t("Take a day off", "Объявить выходной")}
          </button>
        </div>
        {!online && <p className="small outcome-doubt">{t("Shifts are available online only.", "Смены доступны только онлайн.")}</p>}
        <Feedback error={error} success={success} />
      </section>
    </div>
  );
}
