"use client";

/** Loading, empty, error and feedback blocks used by every page. */
import { useT } from "@/hooks/useLocale";
import type { ReactNode } from "react";
import styles from "@/styles/Ui.module.css";

interface StateProps {
  icon?: string;
  title: string;
  children?: ReactNode;
}

export function EmptyState({ icon = "🕸️", title, children }: StateProps) {
  return (
    <div className={`panel ${styles.state}`}>
      <span className={styles.stateIcon} aria-hidden>
        {icon}
      </span>
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const t = useT();
  return (
    <div className={`panel ${styles.state} ${styles.error}`} role="alert">
      <span className={styles.stateIcon} aria-hidden>
        💀
      </span>
      <h2>{t("Something went wrong", "Что-то пошло не так")}</h2>
      <p className="muted">{message}</p>
      {onRetry && (
        <button type="button" className="btn btnPrimary" onClick={onRetry}>
          {t("Retry", "Повторить")}
        </button>
      )}
    </div>
  );
}

export function Loading({ label }: { label?: string }) {
  const t = useT();
  return (
    <div className={styles.state} role="status" aria-busy="true">
      <span className={styles.stateIcon} aria-hidden>
        👻
      </span>
      <p className="muted">{label ?? t("Summoning data…", "Призываем данные…")}</p>
    </div>
  );
}

export function SkeletonGrid({ count = 8 }: { count?: number }) {
  const t = useT();
  return (
    <div className="grid" role="status" aria-label={t("Loading the list", "Загрузка списка")}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={styles.skeleton} />
      ))}
    </div>
  );
}

export function Feedback({ error, success }: { error?: string | null; success?: string | null }) {
  if (error) {
    return (
      <p className={styles.feedbackError} role="alert">
        {error}
      </p>
    );
  }
  if (success) {
    return (
      <p className={styles.feedbackSuccess} role="status">
        {success}
      </p>
    );
  }
  return null;
}
