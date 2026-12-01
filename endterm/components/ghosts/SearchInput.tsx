"use client";

import { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useT } from "@/hooks/useLocale";
import { Field } from "../ui/Field";

interface SearchInputProps {
  /** The value currently in the URL. */
  value: string;
  onSearch: (value: string) => void;
}

/** Debounced search that follows browser back and forward navigation. */
export function SearchInput({ value, onSearch }: SearchInputProps) {
  const t = useT();
  const [text, setText] = useState(value);
  const [seen, setSeen] = useState(value);
  const [sent, setSent] = useState(value);
  const debounced = useDebounce(text, 350);

  const next = debounced.trim();
  if (seen !== value) {
    // The URL changed. If not because of typing (back button, reset), show its value.
    setSeen(value);
    if (value !== sent) {
      setSent(value);
      setText(value);
    }
  } else if (debounced === text && next !== sent) {
    // Typing has stopped on a new value.
    setSent(next);
  }

  // Runs once per new value, so an unchanged search is never requested again.
  useEffect(() => {
    if (sent !== value && sent === next) onSearch(sent);
  }, [sent, value, next, onSearch]);

  return (
    <Field label={t("Search", "Поиск")}>
      <input
        type="search"
        value={text}
        maxLength={80}
        placeholder={t("Name, cause of death, catchphrase…", "Имя, причина смерти, коронная фраза…")}
        onChange={(e) => setText(e.target.value)}
      />
    </Field>
  );
}
