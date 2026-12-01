"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { GhostAvatar } from "@/components/ghosts/GhostAvatar";
import { ConfirmButton } from "@/components/ui/ConfirmButton";
import { Meter } from "@/components/ui/Meter";
import { ErrorState, Feedback, Loading } from "@/components/ui/State";
import { useAuth } from "@/context/AuthContext";
import { useAction } from "@/hooks/useAction";
import { useAgency } from "@/hooks/useAgency";
import { useFavorites } from "@/hooks/useFavorites";
import { useGhostsByIds } from "@/hooks/useGhosts";
import { useFormat, useT } from "@/hooks/useLocale";
import { useWorkspace } from "@/hooks/useWorkspace";
import { NICKNAME_LIMIT, rankOf, REST_COST } from "@/lib/agencyRules";
import { levelOf } from "@/lib/haunt/engine";
import { OUTCOME_LABELS } from "@/lib/labels";
import { removeNight } from "@/lib/store/slices/workspaceSlice";
import { useAppDispatch } from "@/lib/store/store";
import type { Contract, Ghost } from "@/lib/types";
import styles from "@/styles/Profile.module.css";

type Action = ReturnType<typeof useAction>["run"];

function StaffCard({ ghost, contract, run, busy }: { ghost: Ghost; contract: Contract; run: Action; busy: boolean }) {
  const { agency, rename, rest, fire } = useAgency();
  const [nickname, setNickname] = useState(contract.nickname);
  const t = useT();
  const format = useFormat();
  const changed = nickname.trim() !== contract.nickname;

  return (
    <article className={`panel ${styles.staff}`}>
      <div className="row">
        <GhostAvatar ghost={ghost} size={64} />
        <div>
          <Link href={`/ghosts/${ghost.id}`}>{t(ghost.name)}</Link>
          <p className="small muted">
            {t("Lv.", "Ур.")} {levelOf(contract.xp)} · {t("shifts", "смен")} {contract.nightsWorked}
          </p>
        </div>
      </div>
      <Meter label={t("Fatigue", "Усталость")} value={contract.fatigue} tone="amber" text={`${contract.fatigue}%`} />
      <form
        className={styles.rename}
        onSubmit={(e) => {
          e.preventDefault();
          void run(() => rename(ghost.id, nickname), t("Nickname saved.", "Прозвище сохранено."));
        }}
      >
        <input value={nickname} maxLength={NICKNAME_LIMIT} aria-label={`${t("Nickname", "Прозвище")}: ${t(ghost.name)}`} placeholder={t("Nickname", "Прозвище")} onChange={(e) => setNickname(e.target.value)} />
        <button type="submit" className="btn btnSmall" disabled={busy || !changed}>
          {t("Save", "Сохранить")}
        </button>
      </form>
      <div className="row">
        <button
          type="button"
          className="btn btnSmall"
          disabled={busy || contract.fatigue === 0 || (agency?.money ?? 0) < REST_COST}
          onClick={() => void run(() => rest(ghost.id), t("Rested in the spa crypt.", "Отдохнул в спа-склепе."))}
        >
          {t("Spa crypt", "Спа-склеп")} · {format.coins(REST_COST)}
        </button>
        <ConfirmButton label={t("Fire", "Уволить")} confirmLabel={t("Really fire?", "Точно уволить?")} disabled={busy} onConfirm={() => void run(() => fire(ghost.id), t("Contract terminated.", "Контракт расторгнут."))} />
      </div>
    </article>
  );
}

export default function ProfileView() {
  const { user, logout, error: authError } = useAuth();
  const { agency, nights } = useWorkspace();
  const { contracts } = useAgency();
  const favorites = useFavorites();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const t = useT();
  const format = useFormat();
  const { run, busy, error, success } = useAction();

  const ids = useMemo(
    () => [...new Set([...contracts.map((c) => c.ghostId), ...favorites.ids])],
    [contracts, favorites.ids],
  );
  const ghosts = useGhostsByIds(ids);
  const byId = useMemo(() => new Map(ghosts.ghosts.map((g) => [g.id, g])), [ghosts.ghosts]);

  if (!user) return null;

  const provider = user.providerData[0]?.providerId === "google.com" ? "Google" : t("Email and password", "Email и пароль");

  return (
    <div className="stack">
      <h1>{t("Director's profile", "Профиль директора")}</h1>

      <section className={`panel ${styles.account}`}>
        <dl>
          <div>
            <dt>Email</dt>
            <dd>{user.email ?? "—"}</dd>
          </div>
          <div>
            <dt>{t("Sign-in method", "Способ входа")}</dt>
            <dd>{provider}</dd>
          </div>
          <div>
            <dt>{t("Account created", "Аккаунт создан")}</dt>
            <dd>{user.metadata.creationTime ? format.dateTime(Date.parse(user.metadata.creationTime)) : "—"}</dd>
          </div>
          <div>
            <dt>{t("User ID", "ID пользователя")}</dt>
            <dd>{user.uid}</dd>
          </div>
          <div>
            <dt>{t("Rank", "Ранг")}</dt>
            <dd>{t(rankOf(agency?.reputation ?? 0))}</dd>
          </div>
          <div>
            <dt>{t("Balance", "Баланс")}</dt>
            <dd>{format.coins(agency?.money ?? 0)}</dd>
          </div>
        </dl>
        <button
          type="button"
          className="btn"
          onClick={async () => {
            if (await logout()) router.replace("/");
          }}
        >
          {t("Log out", "Выйти")}
        </button>
        <Feedback error={authError} />
      </section>

      <Feedback error={error} success={success} />
      {ghosts.error && <ErrorState message={ghosts.error} onRetry={ghosts.retry} />}
      {ghosts.loading && <Loading />}

      <section className="stack">
        <h2>
          {t("Staff", "Штат")} ({contracts.length})
        </h2>
        {contracts.length === 0 ? (
          <p className="muted">
            {t("Nobody yet.", "Пока никого.")}{" "}
            <Link href="/ghosts?sort=hireFee">{t("Hire your first ghost →", "Нанять первого призрака →")}</Link>
          </p>
        ) : (
          <div className="grid">
            {contracts.map((contract) => {
              const ghost = byId.get(contract.ghostId);
              return ghost && <StaffCard key={ghost.id} ghost={ghost} contract={contract} run={run} busy={busy} />;
            })}
          </div>
        )}
      </section>

      <section className="stack">
        <h2>
          {t("Favorites", "Избранное")} ({favorites.ids.length})
        </h2>
        {favorites.ids.length === 0 ? (
          <p className="muted">
            {t("Mark ghosts with a heart in the", "Отмечайте призраков сердечком в")}{" "}
            <Link href="/ghosts">{t("catalog", "картотеке")}</Link>.
          </p>
        ) : (
          <ul className={styles.list}>
            {favorites.ids.map((id) => {
              const ghost = byId.get(id);
              return (
                ghost && (
                  <li key={id} className="panel">
                    <GhostAvatar ghost={ghost} size={44} />
                    <Link href={`/ghosts/${id}`}>{t(ghost.name)}</Link>
                    <button type="button" className="btn btnSmall" disabled={busy} onClick={() => void run(() => favorites.toggle(id), t("Removed from favorites.", "Убрали из избранного."))}>
                      {t("Remove", "Убрать")}
                    </button>
                  </li>
                )
              );
            })}
          </ul>
        )}
      </section>

      <section className="stack">
        <h2>
          {t("Shift history", "История смен")} ({nights.length})
        </h2>
        {nights.length === 0 ? (
          <p className="muted">{t("Your nights will appear here.", "Здесь появятся ваши ночи.")}</p>
        ) : (
          <ul className={styles.list}>
            {nights.slice(0, 15).map((night) => (
              <li key={night.id} className="panel">
                <span className={`badge outcome-${night.outcome}`}>{t(OUTCOME_LABELS[night.outcome])}</span>
                <Link href={`/nights/${night.id}`}>
                  {night.placeName} · {format.dateTime(night.createdAt)} · {format.signed(night.net)} 👻
                </Link>
                <ConfirmButton
                  label={t("Delete", "Удалить")}
                  confirmLabel={t("Really delete?", "Точно удалить?")}
                  disabled={busy}
                  onConfirm={() => void run(() => dispatch(removeNight(night.id)).unwrap(), t("Record deleted.", "Запись удалена."))}
                />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
