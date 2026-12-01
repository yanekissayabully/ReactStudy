import { text, type Locale, type Text } from "./i18n.ts";
import { PLACE_KINDS, WEAKNESSES, type PlaceInput } from "./types.ts";

export type Errors<T> = Partial<Record<keyof T, Text>>;

export interface Credentials {
  email: string;
  password: string;
  confirm: string;
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const PASSWORD_RULES: { label: Text; test: (value: string) => boolean }[] = [
  { label: text("At least 8 characters", "Не меньше 8 символов"), test: (v) => v.length >= 8 },
  { label: text("At least one number", "Хотя бы одна цифра"), test: (v) => /\d/.test(v) },
  { label: text("At least one special character", "Хотя бы один спецсимвол"), test: (v) => /[^\p{L}\p{N}\s]/u.test(v) },
];

export function validateLogin({ email, password }: Pick<Credentials, "email" | "password">): Errors<Credentials> {
  const errors: Errors<Credentials> = {};
  if (!EMAIL.test(email.trim())) errors.email = text("Enter a valid email.", "Введите корректный email.");
  if (!password) errors.password = text("Enter a password.", "Введите пароль.");
  return errors;
}

export function validateSignup(values: Credentials): Errors<Credentials> {
  const errors = validateLogin(values);
  const broken = PASSWORD_RULES.filter((rule) => !rule.test(values.password));
  if (broken.length > 0) {
    const list = (locale: Locale) => broken.map((rule) => rule.label[locale].toLowerCase()).join(", ");
    errors.password = text(`Password needs: ${list("en")}.`, `Пароль: ${list("ru")}.`);
  }
  if (values.confirm !== values.password) errors.confirm = text("Passwords do not match.", "Пароли не совпадают.");
  return errors;
}

export const EMPTY_PLACE: PlaceInput = {
  name: "",
  kind: "apartment",
  description: "",
  residents: 2,
  bravery: 40,
  skepticism: 40,
  protections: [],
};

function inRange(value: number, min: number, max: number): boolean {
  return Number.isInteger(value) && value >= min && value <= max;
}

export function validatePlace(place: PlaceInput): Errors<PlaceInput> {
  const errors: Errors<PlaceInput> = {};
  const name = place.name.trim();
  if (name.length < 3 || name.length > 60) errors.name = text("The name must be 3 to 60 characters.", "Название от 3 до 60 символов.");
  if (!PLACE_KINDS.includes(place.kind)) errors.kind = text("Choose the kind of place.", "Выберите тип объекта.");
  const description = place.description.trim();
  if (description.length < 10 || description.length > 300) errors.description = text("The description must be 10 to 300 characters.", "Описание от 10 до 300 символов.");
  if (!inRange(place.residents, 1, 12)) errors.residents = text("From 1 to 12 residents.", "Жильцов от 1 до 12.");
  if (!inRange(place.bravery, 1, 100)) errors.bravery = text("Bravery is 1 to 100.", "Смелость от 1 до 100.");
  if (!inRange(place.skepticism, 1, 100)) errors.skepticism = text("Skepticism is 1 to 100.", "Скептицизм от 1 до 100.");
  if (place.protections.length > 3 || place.protections.some((p) => !WEAKNESSES.includes(p))) {
    errors.protections = text("No more than three wards.", "Не больше трёх оберегов.");
  }
  return errors;
}

export function cleanPlace(place: PlaceInput): PlaceInput {
  const { name, kind, description, residents, bravery, skepticism, protections } = place;
  return {
    name: name.trim(),
    kind,
    description: description.trim(),
    residents,
    bravery,
    skepticism,
    protections: [...new Set(protections)],
  };
}

export const SAMPLE_PLACES: Record<Locale, PlaceInput[]> = {
  en: [
    { name: "Two-room flat, 14 Abay Ave", kind: "apartment", description: "A fresh mortgage, nervous owners and a suspiciously quiet cat.", residents: 3, bravery: 35, skepticism: 30, protections: ["cat"] },
    { name: "Dorm No. 3, room 404", kind: "dorm", description: "Four students in exam season. Sleep is not part of the plan.", residents: 4, bravery: 55, skepticism: 25, protections: [] },
    { name: "Dean's office after five", kind: "deanery", description: "A coordinator who has seen it all, and a safe full of grade books.", residents: 2, bravery: 75, skepticism: 70, protections: ["icon", "light"] },
  ],
  ru: [
    { name: "Двушка на Абая, 14", kind: "apartment", description: "Свежая ипотека, нервные хозяева и подозрительно тихий кот.", residents: 3, bravery: 35, skepticism: 30, protections: ["cat"] },
    { name: "Общага №3, комната 404", kind: "dorm", description: "Четыре студента в сессию. Спать не планируют в принципе.", residents: 4, bravery: 55, skepticism: 25, protections: [] },
    { name: "Деканат после пяти", kind: "deanery", description: "Методист, который видел всё, и сейф с зачётками.", residents: 2, bravery: 75, skepticism: 70, protections: ["icon", "light"] },
  ],
};
