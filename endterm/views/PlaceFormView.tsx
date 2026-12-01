"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlaceForm } from "@/components/places/PlaceForm";
import { EmptyState, Feedback } from "@/components/ui/State";
import { useAction } from "@/hooks/useAction";
import { useT } from "@/hooks/useLocale";
import { usePlaces } from "@/hooks/usePlaces";
import type { PlaceInput } from "@/lib/types";
import { cleanPlace, EMPTY_PLACE } from "@/lib/validation";

/** Create (no id) and update (with id) share one form. */
export default function PlaceFormView({ id }: { id?: string }) {
  const { places, save } = usePlaces();
  const { run, busy, error } = useAction();
  const router = useRouter();
  const t = useT();
  const place = places.find((candidate) => candidate.id === id);

  if (id && !place) {
    return (
      <EmptyState icon="🧭" title={t("Place not found", "Объект не найден")}>
        <p className="muted">{t("It was deleted or belongs to another agency.", "Он удалён или принадлежит другому агентству.")}</p>
        <Link className="btn btnPrimary" href="/places">
          {t("To my places", "К моим объектам")}
        </Link>
      </EmptyState>
    );
  }

  function submit(input: PlaceInput) {
    void run(async () => {
      await save(input, id);
      router.push(`/places?saved=${id ? "updated" : "created"}`);
    });
  }

  return (
    <div className="stack">
      <h1>{id ? t("Edit place", "Изменить объект") : t("New place", "Новый объект")}</h1>
      <Feedback error={error} />
      <PlaceForm
        key={id ?? "new"}
        initial={place ? cleanPlace(place) : EMPTY_PLACE}
        submitLabel={id ? t("Save changes", "Сохранить изменения") : t("Add the place", "Добавить объект")}
        busy={busy}
        onSubmit={submit}
      />
    </div>
  );
}
