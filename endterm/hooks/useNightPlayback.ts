"use client";

import { useCallback, useEffect, useState } from "react";

/** Reveals the events of a night one by one. */
export function useNightPlayback(length: number, autoplay: boolean, stepMs = 1400) {
  const [shown, setShown] = useState(() => (autoplay ? 1 : length));
  const done = shown >= length;

  useEffect(() => {
    if (done) return;
    const timer = setTimeout(() => setShown((value) => value + 1), stepMs);
    return () => clearTimeout(timer);
  }, [shown, done, stepMs]);

  const skip = useCallback(() => setShown(length), [length]);
  const replay = useCallback(() => setShown(1), []);

  return { shown: Math.min(shown, length), done, skip, replay };
}
