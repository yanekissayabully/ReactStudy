"use client";

import { useT } from "@/hooks/useLocale";
import type { Text } from "@/lib/i18n";
import type { ReactNode } from "react";
import styles from "@/styles/Ui.module.css";

interface FieldProps {
  label: ReactNode;
  error?: string;
  children: ReactNode;
}

/** Label, control and validation message. */
export function Field({ label, error, children }: FieldProps) {
  return (
    <label className={styles.field}>
      <span className={styles.label}>{label}</span>
      {children}
      {error && (
        <span className={styles.fieldError} role="alert">
          {error}
        </span>
      )}
    </label>
  );
}

interface SelectFieldProps<T extends string, V extends string> {
  label: string;
  /** One of the options, or "all" for optional filters. */
  value: V;
  options: readonly T[];
  labels: Record<T, Text>;
  /** Text of the "all" option; omit it for a required choice. */
  all?: string;
  onChange: (value: V) => void;
}

export function SelectField<T extends string, V extends string = T>(props: SelectFieldProps<T, V>) {
  const { label, value, options, labels, all, onChange } = props;
  const t = useT();
  return (
    <Field label={label}>
      <select value={value} onChange={(e) => onChange(e.target.value as V)}>
        {all && <option value="all">{all}</option>}
        {options.map((option) => (
          <option key={option} value={option}>
            {t(labels[option])}
          </option>
        ))}
      </select>
    </Field>
  );
}
