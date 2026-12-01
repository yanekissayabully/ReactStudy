"use client";

import { useCallback, useRef, useState } from "react";
import { messageOf } from "@/lib/format";

/** Busy, error and success feedback around any asynchronous user action. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const running = useRef(false);

  const run = useCallback(async (action: () => Promise<unknown>, message?: string) => {
    // Double clicks must not repeat a purchase or a night.
    if (running.current) return false;
    running.current = true;
    setBusy(true);
    setError(null);
    setSuccess(null);
    try {
      await action();
      setSuccess(message ?? null);
      return true;
    } catch (e) {
      setError(messageOf(e));
      return false;
    } finally {
      running.current = false;
      setBusy(false);
    }
  }, []);

  return { run, busy, error, success };
}
