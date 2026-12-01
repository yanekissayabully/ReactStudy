"use client";

import Link from "next/link";
import { GhostAvatar } from "@/components/ghosts/GhostAvatar";
import { GhostCard } from "@/components/ghosts/GhostCard";
import { ErrorState, SkeletonGrid } from "@/components/ui/State";
import { useGhostsByIds } from "@/hooks/useGhosts";
import { useT } from "@/hooks/useLocale";
import { text, type Text } from "@/lib/i18n";
import styles from "@/styles/Home.module.css";

const FEATURED = [1, 2, 3, 5];

const STEPS: { icon: string; title: Text; body: Text }[] = [
  {
    icon: "📇",
    title: text("Hire ghosts", "Наймите призраков"),
    body: text(
      "150 candidates, from a poltergeist accountant to the spirit of a modem.",
      "150 кандидатов: от бухгалтера-полтергейста до духа модема.",
    ),
  },
  {
    icon: "🏚️",
    title: text("Add places", "Заведите объекты"),
    body: text(
      "Flats, dorms, the dean's office. Residents have their own nerves and wards.",
      "Квартиры, общаги, деканат. У жильцов свои нервы и обереги.",
    ),
  },
  {
    icon: "🌙",
    title: text("Run a night of horror", "Устройте ночь ужаса"),
    body: text(
      "Assemble a team, watch the panic and do not run into an exorcist.",
      "Соберите команду, следите за паникой и не нарвитесь на экзорциста.",
    ),
  },
];

export default function HomeView() {
  const featured = useGhostsByIds(FEATURED);
  const t = useT();

  return (
    <div className="stack">
      <section className={styles.hero}>
        <div>
          <p className={styles.kicker}>{t("Staffing agency of the otherworld", "Кадровое агентство потустороннего мира")}</p>
          <h1 className={styles.title}>
            <span>{t("BOO!", "БУ!")}</span> {t("Ghost Agency", "Агентство призраков")}
          </h1>
          <p className={styles.lead}>
            {t(
              "We match ghosts to your property. Payment in ectocoins, residents not guaranteed.",
              "Подбираем привидения под ваш объект. Оплата в эктокоинах, жильцы не гарантируются.",
            )}
          </p>
          <div className="row">
            <Link className="btn btnPrimary" href="/ghosts">
              {t("Open the catalog", "Открыть картотеку")}
            </Link>
            <Link className="btn" href="/night">
              {t("Run a night of horror", "Устроить ночь ужаса")}
            </Link>
          </div>
        </div>
        <div className={styles.mascots} aria-hidden>
          <GhostAvatar ghost={{ id: 3, type: "glitch", temperament: "mischievous", era: "digital", rarity: "legendary" }} size={230} />
          <GhostAvatar ghost={{ id: 4, type: "poltergeist", temperament: "grumpy", era: "soviet", rarity: "common" }} size={120} />
          <GhostAvatar ghost={{ id: 5, type: "phantom", temperament: "dramatic", era: "imperial", rarity: "common" }} size={140} />
        </div>
      </section>

      <ol className={styles.steps}>
        {STEPS.map(({ icon, title, body }) => (
          <li key={icon} className="panel">
            <span aria-hidden>{icon}</span>
            <h3>{t(title)}</h3>
            <p className="muted">{t(body)}</p>
          </li>
        ))}
      </ol>

      <section className="stack">
        <h2>{t("Agency stars", "Звёзды агентства")}</h2>
        {featured.error ? (
          <ErrorState message={featured.error} onRetry={featured.retry} />
        ) : featured.loading ? (
          <SkeletonGrid count={4} />
        ) : (
          <div className="grid">
            {featured.ghosts.map((ghost) => (
              <GhostCard key={ghost.id} ghost={ghost} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
