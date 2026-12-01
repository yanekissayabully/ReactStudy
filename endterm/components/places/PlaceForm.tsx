"use client";

import { useState, type FormEvent } from "react";
import { useFormat, useT } from "@/hooks/useLocale";
import { text } from "@/lib/i18n";
import { baseReward } from "@/lib/haunt/engine";
import { KIND_LABELS, WEAKNESS_LABELS } from "@/lib/labels";
import { PLACE_KINDS, WEAKNESSES, type PlaceInput, type Weakness } from "@/lib/types";
import { validatePlace, type Errors } from "@/lib/validation";
import styles from "@/styles/Places.module.css";
import { Field, SelectField } from "../ui/Field";

interface PlaceFormProps {
  initial: PlaceInput;
  submitLabel: string;
  busy: boolean;
  onSubmit: (value: PlaceInput) => void;
}

const SLIDERS = [
  { key: "residents", label: text("Residents", "Жильцов"), min: 1, max: 12 },
  { key: "bravery", label: text("Residents' bravery", "Смелость жильцов"), min: 1, max: 100 },
  { key: "skepticism", label: text("Skepticism", "Скептицизм"), min: 1, max: 100 },
] as const;

export function PlaceForm({ initial, submitLabel, busy, onSubmit }: PlaceFormProps) {
  const [value, setValue] = useState(initial);
  const [errors, setErrors] = useState<Errors<PlaceInput>>({});
  const t = useT();
  const format = useFormat();
  const problem = (key: keyof PlaceInput) => {
    const found = errors[key];
    return found && t(found);
  };

  function patch(change: Partial<PlaceInput>) {
    const next = { ...value, ...change };
    setValue(next);
    // Once errors are visible, they update while the user fixes the fields.
    if (Object.keys(errors).length > 0) setErrors(validatePlace(next));
  }

  function toggle(protection: Weakness) {
    const has = value.protections.includes(protection);
    patch({
      protections: has ? value.protections.filter((p) => p !== protection) : [...value.protections, protection],
    });
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const found = validatePlace(value);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(value);
  }

  return (
    <form className={`panel ${styles.form}`} onSubmit={submit} noValidate>
      <Field label={t("Place name", "Название объекта")} error={problem("name")}>
        <input value={value.name} aria-invalid={Boolean(errors.name)} placeholder={t("E.g. Shared flat on Satpayev Street", "Например: Коммуналка на Сатпаева")} onChange={(e) => patch({ name: e.target.value })} />
      </Field>
      <SelectField label={t("Kind of place", "Тип объекта")} value={value.kind} options={PLACE_KINDS} labels={KIND_LABELS} onChange={(kind) => patch({ kind })} />
      <Field label={t("Description", "Описание")} error={problem("description")}>
        <textarea rows={3} value={value.description} aria-invalid={Boolean(errors.description)} placeholder={t("Who lives there and why it is time to scare them", "Кто там живёт и почему их пора напугать")} onChange={(e) => patch({ description: e.target.value })} />
      </Field>

      {SLIDERS.map(({ key, label, min, max }) => (
        <Field key={key} label={`${t(label)}: ${value[key]}`} error={problem(key)}>
          <input type="range" min={min} max={max} value={value[key]} onChange={(e) => patch({ [key]: Number(e.target.value) })} />
        </Field>
      ))}

      <fieldset className={styles.protections}>
        <legend>{t("Wards (up to three)", "Обереги (до трёх)")}</legend>
        {WEAKNESSES.map((protection) => {
          const checked = value.protections.includes(protection);
          return (
            <label key={protection} className={styles.chip}>
              <input type="checkbox" checked={checked} disabled={!checked && value.protections.length >= 3} onChange={() => toggle(protection)} />
              {t(WEAKNESS_LABELS[protection])}
            </label>
          );
        })}
      </fieldset>

      <p className={styles.reward}>
        {t("Base fee for this place:", "Базовый гонорар за объект:")} <strong>{format.coins(baseReward(value))}</strong>
        <span className="muted small"> {t("Tougher residents mean a bigger fee.", "Чем крепче жильцы, тем дороже заказ.")}</span>
      </p>

      <button type="submit" className="btn btnPrimary" disabled={busy}>
        {busy ? t("Saving…", "Сохраняем…") : submitLabel}
      </button>
    </form>
  );
}
