"use client";

import { useCallback, useEffect, useState } from "react";

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
}

/** Offers the "Install app" button when the browser allows installation. */
export function useInstallPrompt() {
  const [event, setEvent] = useState<InstallEvent | null>(null);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setEvent(e as InstallEvent);
    };
    const onInstalled = () => setEvent(null);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = useCallback(async () => {
    await event?.prompt();
    setEvent(null);
  }, [event]);

  return { canInstall: event !== null, install };
}
