"use client";

import { useEffect, useRef } from "react";
import { useT } from "@/hooks/useLocale";
import { useNightPlayback } from "@/hooks/useNightPlayback";
import type { Ghost, Night } from "@/lib/types";
import styles from "@/styles/Night.module.css";
import { GhostAvatar } from "../ghosts/GhostAvatar";
import { Meter } from "../ui/Meter";

interface NightStageProps {
  night: Night;
  ghosts: Ghost[];
  autoplay: boolean;
  /** Rendered when the playback reaches the morning. */
  children: React.ReactNode;
}

const WINDOWS = Array.from({ length: 12 }, (_, index) => index);

export function NightStage({ night, ghosts, autoplay, children }: NightStageProps) {
  const { shown, done, skip, replay } = useNightPlayback(night.log.length, autoplay);
  const events = night.log.slice(0, shown);
  const current = events[events.length - 1];
  const logRef = useRef<HTMLOListElement>(null);
  const t = useT();

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [shown]);

  // Windows go dark as the panic rises: residents run away.
  const dark = Math.round((current.panic / 100) * WINDOWS.length);

  return (
    <div className="stack">
      <div key={done ? "morning" : shown} className={`${styles.scene} ${done ? "" : (styles[current.tone] ?? "")}`}>
        <span className={styles.clock}>{current.time}</span>
        <div className={styles.house} aria-hidden>
          {WINDOWS.map((index) => (
            <span key={index} className={`${styles.window} ${(index * 5) % 12 < dark ? styles.windowDark : ""}`} />
          ))}
        </div>
        <div className={styles.team} aria-hidden>
          {ghosts.map((ghost, index) => (
            <span key={ghost.id} className={styles.haunter} style={{ animationDelay: `${index * 0.5}s` }}>
              <GhostAvatar ghost={ghost} size={84} />
            </span>
          ))}
        </div>
      </div>

      <div className={`panel ${styles.meters}`}>
        <Meter label={t("Residents' panic", "Паника жильцов")} value={current.panic} tone="ecto" text={`${current.panic}%`} />
        <Meter label={t("Suspicion (100 = exorcist)", "Подозрительность (100 = экзорцист)")} value={current.suspicion} tone="red" text={`${current.suspicion}%`} />
      </div>

      <div className="panel stack">
        <div className="row spread">
          <h2>{t("Night log", "Хроника ночи")}</h2>
          {done ? (
            <button type="button" className="btn btnSmall" onClick={replay}>
              ↻ {t("Replay", "Пересмотреть")}
            </button>
          ) : (
            <button type="button" className="btn btnSmall" onClick={skip}>
              {t("Skip", "Пропустить")} ⏭
            </button>
          )}
        </div>
        <ol ref={logRef} className={styles.log} aria-live="polite">
          {events.map((event, index) => (
            <li key={index} className={styles[`tone-${event.tone}`]}>
              <time>{event.time}</time>
              <span>{t(event.text)}</span>
            </li>
          ))}
        </ol>
      </div>

      {done && children}
    </div>
  );
}
