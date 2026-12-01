"use client";

import { useT } from "@/hooks/useLocale";
import { useServiceWorker } from "@/hooks/useServiceWorker";
import { useOnline } from "@/hooks/useOnline";
import styles from "@/styles/Pwa.module.css";

/** Offline banner and the "new version" prompt. */
export function PwaProvider() {
  const online = useOnline();
  const t = useT();
  const { waiting, update, dismiss } = useServiceWorker();

  return (
    <>
      {!online && (
        <p className={styles.offline} role="status">
          {t(
            "No network: showing saved data. Changes are available once you reconnect.",
            "Нет сети: показываем сохранённые данные. Изменения станут доступны после подключения.",
          )}
        </p>
      )}
      {waiting && (
        <div className={styles.update} role="status">
          <span>{t("A new version of the agency is out.", "Вышла новая версия агентства.")}</span>
          <div className="row">
            <button type="button" className="btn btnPrimary btnSmall" onClick={update}>
              {t("Update", "Обновить")}
            </button>
            <button type="button" className="btn btnSmall" onClick={dismiss}>
              {t("Later", "Позже")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
