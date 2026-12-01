import { text, type Text } from "./i18n.ts";
import type {
  Era,
  GhostSortKey,
  GhostType,
  Outcome,
  PlaceKind,
  Rarity,
  Specialty,
  Temperament,
  Weakness,
} from "./types.ts";

export const TYPE_LABELS: Record<GhostType, Text> = {
  poltergeist: text("Poltergeist", "Полтергейст"),
  spirit: text("Spirit", "Дух"),
  phantom: text("Phantom", "Фантом"),
  banshee: text("Banshee", "Банши"),
  domovoi: text("Domovoi", "Домовой"),
  glitch: text("Digital ghost", "Цифровой призрак"),
};

export const RARITY_LABELS: Record<Rarity, Text> = {
  common: text("Common", "Обычный"),
  rare: text("Rare", "Редкий"),
  epic: text("Epic", "Эпический"),
  legendary: text("Legendary", "Легендарный"),
};

export const ERA_LABELS: Record<Era, Text> = {
  ancient: text("Ancient world", "Древний мир"),
  medieval: text("Middle Ages", "Средневековье"),
  imperial: text("19th century", "XIX век"),
  soviet: text("USSR", "СССР"),
  nineties: text("The wild 90s", "Лихие 90-е"),
  digital: text("Wi-Fi age", "Эпоха вайфая"),
};

export const TEMPERAMENT_LABELS: Record<Temperament, Text> = {
  shy: text("Shy", "Стеснительный"),
  mischievous: text("Mischievous", "Проказливый"),
  dramatic: text("Dramatic", "Драматичный"),
  grumpy: text("Grumpy", "Ворчливый"),
  polite: text("Polite", "Вежливый"),
};

export const SPECIALTY_LABELS: Record<Specialty, Text> = {
  sounds: text("Noises", "Звуки"),
  cold: text("Chills", "Холод"),
  objects: text("Flying objects", "Летающие предметы"),
  tech: text("Tech sabotage", "Порча техники"),
  visions: text("Apparitions", "Видения"),
  whispers: text("Whispers", "Шёпот"),
};

export const WEAKNESS_LABELS: Record<Weakness, Text> = {
  salt: text("Salt", "Соль"),
  light: text("Bright light", "Яркий свет"),
  cat: text("Cat", "Кот"),
  icon: text("Charm", "Оберег"),
  vacuum: text("Vacuum cleaner", "Пылесос"),
  mirror: text("Mirror", "Зеркало"),
};

export const KIND_LABELS: Record<PlaceKind, Text> = {
  apartment: text("Mortgaged flat", "Квартира в ипотеке"),
  dorm: text("Student dorm", "Общага"),
  office: text("Office", "Офис"),
  deanery: text("Dean's office", "Деканат"),
  fastfood: text("Fast food joint", "Фастфуд"),
  mansion: text("Mansion", "Особняк"),
  school: text("School", "Школа"),
  museum: text("Museum", "Музей"),
};

export const KIND_EMOJI: Record<PlaceKind, string> = {
  apartment: "🏢",
  dorm: "🛏️",
  office: "💼",
  deanery: "🗂️",
  fastfood: "🍔",
  mansion: "🏚️",
  school: "🏫",
  museum: "🏛️",
};

export const OUTCOME_LABELS: Record<Outcome, Text> = {
  evicted: text("Residents fled", "Жильцы сбежали"),
  scared: text("Properly scared", "Знатно напуганы"),
  doubt: text("Mild unease", "Легкая тревога"),
  failed: text("Nobody noticed", "Никто не заметил"),
  exorcised: text("Exorcist called", "Вызвали экзорциста"),
};

export const SORT_LABELS: Record<GhostSortKey, Text> = {
  name: text("Name", "Имя"),
  spookiness: text("Spookiness", "Жуткость"),
  stealth: text("Stealth", "Скрытность"),
  hireFee: text("Contract price", "Цена контракта"),
  yearOfDeath: text("Year of death", "Год смерти"),
};
