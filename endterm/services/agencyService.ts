/**
 * Private user data in Firestore:
 *   users/{uid}                 Agency
 *   users/{uid}/places/{id}     Place
 *   users/{uid}/nights/{id}     Night
 * Access is limited to the owner by firestore.rules.
 */
import { FirebaseError } from "firebase/app";
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  runTransaction,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { assertCanWork, newAgency, settleNight } from "@/lib/agencyRules";
import { getDb } from "@/lib/firebase";
import { displayName, simulateNight } from "@/lib/haunt/engine";
import { getLocale, text, tr, type Text } from "@/lib/i18n";
import type { Agency, Ghost, Night, Place, PlaceInput } from "@/lib/types";
import { cleanPlace, validatePlace } from "@/lib/validation";

const TIMEOUT_MS = 15000;
const HISTORY_LIMIT = 200;

const userDoc = (uid: string) => doc(getDb(), "users", uid);
const placesOf = (uid: string) => collection(getDb(), "users", uid, "places");
const nightsOf = (uid: string) => collection(getDb(), "users", uid, "nights");

const FIRESTORE_ERRORS: Record<string, Text> = {
  "permission-denied": text("Firestore rejected the request. Check that firestore.rules are published.", "Firestore отклонил запрос. Проверьте, что опубликованы правила из firestore.rules."),
  unavailable: text("The database is unreachable. Check your connection.", "Нет связи с базой данных. Проверьте интернет."),
  "not-found": text("Record not found. It may already be deleted.", "Запись не найдена. Возможно, она уже удалена."),
  "failed-precondition": text("Firestore is not ready. Create the database in the Firebase console.", "База Firestore не готова. Создайте её в консоли Firebase."),
};

/** Turns library errors into readable ones and never waits forever. */
async function guard<T>(operation: () => Promise<T>): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(
      () => reject(new Error(tr("The database is not responding. Check your connection and Firestore setup.", "База данных не отвечает. Проверьте интернет и настройки Firestore."))),
      TIMEOUT_MS,
    );
  });
  try {
    return await Promise.race([operation(), timeout]);
  } catch (error) {
    if (error instanceof FirebaseError) {
      const known = FIRESTORE_ERRORS[error.code]?.[getLocale()];
      throw new Error(known ?? tr(`Database error (${error.code}).`, `Ошибка базы данных (${error.code}).`));
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

/** Writes need the server; offline the private data is read-only. */
function online<T>(operation: () => Promise<T>): Promise<T> {
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return Promise.reject(new Error(tr("You are offline. Changes are available once you reconnect.", "Вы офлайн. Изменения станут доступны после подключения.")));
  }
  return guard(operation);
}

/** Creates the agency on first login and moves guest favorites into it. */
export function openAgency(uid: string, guestFavorites: number[]): Promise<Agency> {
  return guard(async () => {
    const snapshot = await getDoc(userDoc(uid));
    const stored = snapshot.data() as Agency | undefined;
    const missing = guestFavorites.filter((id) => !stored?.favorites.includes(id));
    if (stored && (missing.length === 0 || !navigator.onLine)) return stored;

    return runTransaction(getDb(), async (tx) => {
      const current = (await tx.get(userDoc(uid))).data() as Agency | undefined;
      const next = current
        ? { ...current, favorites: [...new Set([...current.favorites, ...guestFavorites])] }
        : newAgency(guestFavorites);
      tx.set(userDoc(uid), next);
      return next;
    });
  });
}

/** Applies a business rule to the latest stored agency inside a transaction. */
export function changeAgency(uid: string, change: (agency: Agency) => Agency): Promise<Agency> {
  return online(() =>
    runTransaction(getDb(), async (tx) => {
      const current = (await tx.get(userDoc(uid))).data() as Agency | undefined;
      const next = change(current ?? newAgency());
      tx.set(userDoc(uid), next);
      return next;
    }),
  );
}

export function listPlaces(uid: string): Promise<Place[]> {
  return guard(async () => {
    const snapshot = await getDocs(query(placesOf(uid), orderBy("createdAt", "desc")));
    return snapshot.docs.map((entry) => ({ ...(entry.data() as Omit<Place, "id">), id: entry.id }));
  });
}

function assertPlace(input: PlaceInput): PlaceInput {
  const problem = Object.values(validatePlace(input))[0];
  if (problem) throw new Error(problem[getLocale()]);
  return cleanPlace(input);
}

export function createPlace(uid: string, input: PlaceInput): Promise<Place> {
  return online(async () => {
    const reference = doc(placesOf(uid));
    const now = Date.now();
    const data: Omit<Place, "id"> = {
      ...assertPlace(input),
      createdAt: now,
      updatedAt: now,
      hauntCount: 0,
      lastOutcome: null,
    };
    await setDoc(reference, data);
    return { ...data, id: reference.id };
  });
}

export function updatePlace(uid: string, place: Place, input: PlaceInput): Promise<Place> {
  return online(async () => {
    const changes = { ...assertPlace(input), updatedAt: Date.now() };
    await updateDoc(doc(placesOf(uid), place.id), changes);
    return { ...place, ...changes };
  });
}

export function deletePlace(uid: string, id: string): Promise<void> {
  return online(() => deleteDoc(doc(placesOf(uid), id)));
}

export function listNights(uid: string): Promise<Night[]> {
  return guard(async () => {
    const snapshot = await getDocs(query(nightsOf(uid), orderBy("createdAt", "desc"), limit(HISTORY_LIMIT)));
    return snapshot.docs.map((entry) => ({ ...(entry.data() as Omit<Night, "id">), id: entry.id }));
  });
}

export function deleteNight(uid: string, id: string): Promise<void> {
  return online(() => deleteDoc(doc(nightsOf(uid), id)));
}

export interface NightReceipt {
  agency: Agency;
  place: Place;
  night: Night;
}

/**
 * The business operation. One transaction updates three resources: the agency
 * (money, reputation, staff), the haunted place and the night history.
 */
export function runNight(uid: string, placeId: string, ghosts: Ghost[]): Promise<NightReceipt> {
  return online(() => {
    const nightRef = doc(nightsOf(uid));
    const placeRef = doc(placesOf(uid), placeId);
    const seed = crypto.getRandomValues(new Uint32Array(1))[0];
    const ids = ghosts.map((ghost) => ghost.id);

    return runTransaction(getDb(), async (tx) => {
      const agency = (await tx.get(userDoc(uid))).data() as Agency | undefined;
      const placeData = (await tx.get(placeRef)).data() as Omit<Place, "id"> | undefined;
      if (!agency) throw new Error(tr("Agency not found. Reload the page.", "Агентство не найдено. Обновите страницу."));
      if (!placeData) throw new Error(tr("Place not found. It may have been deleted.", "Объект не найден. Возможно, он удалён."));
      assertCanWork(agency, ids);

      const place: Place = { ...placeData, id: placeId };
      const team = ghosts.map((ghost) => ({ ghost, contract: agency.staff[ghost.id] }));
      const result = simulateNight(team, place, seed);
      const nextAgency = settleNight(agency, ids, result);
      const createdAt = Date.now();

      const night: Omit<Night, "id"> = {
        ...result,
        createdAt,
        placeId,
        placeName: place.name,
        placeKind: place.kind,
        ghostIds: ids,
        ghostNames: team.map(displayName),
      };
      const placeChanges = { hauntCount: place.hauntCount + 1, lastOutcome: result.outcome, updatedAt: createdAt };

      tx.set(userDoc(uid), nextAgency);
      tx.update(placeRef, placeChanges);
      tx.set(nightRef, night);

      return { agency: nextAgency, place: { ...place, ...placeChanges }, night: { ...night, id: nightRef.id } };
    });
  });
}
