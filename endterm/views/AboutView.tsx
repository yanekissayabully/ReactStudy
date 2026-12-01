"use client";

import { useT } from "@/hooks/useLocale";
import { text, type Text } from "@/lib/i18n";

const RULES: [Text, Text][] = [
  [
    text("Fright against bravery", "Жуть против смелости"),
    text(
      "Panic grows when a ghost's power beats the residents' bravery. Skeptics blame the cat at first.",
      "Паника растёт, когда сила призрака перекрывает смелость жильцов. Скептики сначала всё списывают на кота.",
    ),
  ],
  [
    text("Talent and place", "Талант и объект"),
    text(
      "Every kind of place has two talents that work 30% better there.",
      "У каждого типа объекта есть два таланта, которые работают на нём на 30% сильнее.",
    ),
  ],
  [
    text("Wards", "Обереги"),
    text(
      "If the place holds a ghost's weakness, it loses more than half its power and gives itself away more often.",
      "Если на объекте есть слабость призрака, он теряет больше половины силы и чаще выдаёт себя.",
    ),
  ],
  [
    text("Team", "Команда"),
    text(
      "Some types boost each other, others quarrel. A big team is scarier but easier to notice.",
      "Некоторые типы усиливают друг друга, другие ссорятся. Большая команда пугает сильнее, но её легче заметить.",
    ),
  ],
  [
    text("Suspicion", "Подозрительность"),
    text(
      "Low stealth and skeptical residents soon lead to an exorcist: a fine and lost reputation.",
      "Низкая скрытность и скептичные жильцы быстро доводят до вызова экзорциста: штраф и минус репутация.",
    ),
  ],
  [
    text("Fatigue and experience", "Усталость и опыт"),
    text(
      "Ghosts on shift get tired and level up, while the others rest.",
      "Участники смены устают и растут в уровне, остальные в это время отдыхают.",
    ),
  ],
];

export default function AboutView() {
  const t = useT();

  return (
    <div className="stack">
      <header>
        <h1>{t("About the agency", "Об агентстве")}</h1>
        <p className="muted">
          {t(
            "BOO! is a management game: you hire ghosts, keep a list of problem places and run night shifts. Money, reputation, staff and history are saved in your account.",
            "«БУ!» — игра-менеджер: вы нанимаете призраков, ведёте список проблемных объектов и проводите ночные смены. Деньги, репутация, штат и история сохраняются в вашем аккаунте.",
          )}
        </p>
      </header>
      <h2>{t("How a night works", "Как устроена ночь")}</h2>
      <div className="grid">
        {RULES.map(([title, body]) => (
          <article key={title.en} className="panel">
            <h3>{t(title)}</h3>
            <p className="muted">{t(body)}</p>
          </article>
        ))}
      </div>
      <section className="panel">
        <h2>{t("Under the hood", "Под капотом")}</h2>
        <p className="muted">
          {t(
            "Next.js App Router, TypeScript, Redux Toolkit, Firebase Authentication and Cloud Firestore, CSS Modules and a hand-written Service Worker. The catalog is served by an API with server-side search, filters, sorting and pagination.",
            "Next.js App Router, TypeScript, Redux Toolkit, Firebase Authentication и Cloud Firestore, CSS Modules, собственный Service Worker. Картотека отдаётся через API с поиском, фильтрами, сортировкой и пагинацией на сервере.",
          )}
        </p>
      </section>
    </div>
  );
}
