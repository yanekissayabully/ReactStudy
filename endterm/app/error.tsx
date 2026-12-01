"use client";

import { ErrorState } from "@/components/ui/State";
import { useT } from "@/hooks/useLocale";

export default function ErrorPage({ reset }: { reset: () => void }) {
  const t = useT();
  const message = t(
    "The page failed to load. Check your connection and try again.",
    "Страница не смогла загрузиться. Проверьте связь и попробуйте ещё раз.",
  );
  return <ErrorState message={message} onRetry={reset} />;
}
