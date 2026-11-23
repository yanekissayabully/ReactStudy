"use client";

import { useEffect, useState } from "react";
import styles from "@/styles/Pwa.module.css";

export default function PwaProvider() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;

    let reloading = false;
    const onControllerChange = () => {
      if (reloading) return;
      reloading = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    let registration: ServiceWorkerRegistration | undefined;

    function watch(reg: ServiceWorkerRegistration) {
      if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);

      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (installing.state === "installed" && navigator.serviceWorker.controller) {
            setWaiting(installing);
          }
        });
      });
    }

    navigator.serviceWorker
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .then((reg) => {
        registration = reg;
        watch(reg);
      })
      .catch((error) => console.error("Service worker registration failed", error));

    const checkForUpdate = () => {
      if (document.visibilityState === "visible") {
        void registration?.update().catch(() => {});
      }
    };
    document.addEventListener("visibilitychange", checkForUpdate);

    return () => {
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", checkForUpdate);
    };
  }, []);

  if (!waiting) return null;

  return (
    <div className={styles.update} role="status">
      <span>A new version of Lab Inventory is available.</span>
      <div className={styles.updateActions}>
        <button
          type="button"
          className="btn btnPrimary"
          onClick={() => waiting.postMessage({ type: "SKIP_WAITING" })}
        >
          Update now
        </button>
        <button type="button" className="btn" onClick={() => setWaiting(null)}>
          Later
        </button>
      </div>
    </div>
  );
}
