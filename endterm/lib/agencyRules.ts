/** Business rules of the agency. Pure functions: they take data and return new data. */
import { MAX_FATIGUE_TO_WORK, MAX_TEAM, REST_PER_NIGHT, staffAfterNight, type NightResult } from "./haunt/engine.ts";
import { text, tr, type Text } from "./i18n.ts";
import type { Agency, Contract, Ghost } from "./types.ts";

export const START_MONEY = 1500;
export const MAX_STAFF = 12;
export const REST_COST = 80;
export const NICKNAME_LIMIT = 30;

export function newAgency(favorites: number[] = []): Agency {
  return { money: START_MONEY, reputation: 0, favorites, staff: {} };
}

/** A common ghost is free for an agency that has nobody left to work. */
export function contractPrice(agency: Agency, ghost: Ghost): number {
  const empty = Object.keys(agency.staff).length === 0;
  return empty && ghost.rarity === "common" && agency.money < ghost.hireFee ? 0 : ghost.hireFee;
}

export function hire(agency: Agency, ghost: Ghost, now: number): Agency {
  if (agency.staff[ghost.id]) throw new Error(tr("This ghost is already on your staff.", "Этот призрак уже в штате."));
  if (Object.keys(agency.staff).length >= MAX_STAFF) {
    throw new Error(tr(`The staff is limited to ${MAX_STAFF} ghosts.`, `В штате максимум ${MAX_STAFF} призраков.`));
  }
  const price = contractPrice(agency, ghost);
  if (agency.money < price) throw new Error(tr("Not enough money for the contract.", "Не хватает денег на контракт."));

  const contract: Contract = { ghostId: ghost.id, hiredAt: now, nickname: "", xp: 0, fatigue: 0, nightsWorked: 0 };
  return { ...agency, money: agency.money - price, staff: { ...agency.staff, [ghost.id]: contract } };
}

function contractOf(agency: Agency, ghostId: number): Contract {
  const contract = agency.staff[ghostId];
  if (!contract) throw new Error(tr("This ghost does not work for the agency.", "Этот призрак не работает в агентстве."));
  return contract;
}

export function fire(agency: Agency, ghostId: number): Agency {
  contractOf(agency, ghostId);
  const staff = { ...agency.staff };
  delete staff[ghostId];
  return { ...agency, staff };
}

export function rename(agency: Agency, ghostId: number, nickname: string): Agency {
  const value = nickname.trim();
  if (value.length > NICKNAME_LIMIT) throw new Error(tr(`A nickname is at most ${NICKNAME_LIMIT} characters.`, `Прозвище не длиннее ${NICKNAME_LIMIT} символов.`));
  const contract = contractOf(agency, ghostId);
  return { ...agency, staff: { ...agency.staff, [ghostId]: { ...contract, nickname: value } } };
}

/** Paid spa day: removes all fatigue. */
export function rest(agency: Agency, ghostId: number): Agency {
  const contract = contractOf(agency, ghostId);
  if (contract.fatigue === 0) throw new Error(tr("This ghost is already fresh.", "Этот призрак и так бодр."));
  if (agency.money < REST_COST) throw new Error(tr("Not enough money for the spa crypt.", "Не хватает денег на спа-склеп."));
  return {
    ...agency,
    money: agency.money - REST_COST,
    staff: { ...agency.staff, [ghostId]: { ...contract, fatigue: 0 } },
  };
}

/** A free day off for everybody, so tired staff can never block the game. */
export function dayOff(agency: Agency): Agency {
  const staff = Object.fromEntries(
    Object.entries(agency.staff).map(([key, c]) => [key, { ...c, fatigue: Math.max(0, c.fatigue - REST_PER_NIGHT) }]),
  );
  return { ...agency, staff };
}

export function toggleFavorite(agency: Agency, ghostId: number): Agency {
  const favorites = agency.favorites.includes(ghostId)
    ? agency.favorites.filter((id) => id !== ghostId)
    : [...agency.favorites, ghostId];
  return { ...agency, favorites };
}

export function assertCanWork(agency: Agency, ghostIds: number[]): void {
  if (ghostIds.length < 1 || ghostIds.length > MAX_TEAM || new Set(ghostIds).size !== ghostIds.length) {
    throw new Error(tr(`Pick 1 to ${MAX_TEAM} different ghosts.`, `Выберите от 1 до ${MAX_TEAM} разных призраков.`));
  }
  for (const id of ghostIds) {
    if (contractOf(agency, id).fatigue > MAX_FATIGUE_TO_WORK) {
      throw new Error(tr("One of the ghosts is too tired. Let them rest.", "Один из призраков слишком устал. Дайте ему отдохнуть."));
    }
  }
}

export function settleNight(agency: Agency, ghostIds: number[], result: NightResult): Agency {
  return {
    ...agency,
    money: Math.max(0, agency.money + result.net),
    reputation: agency.reputation + result.reputationDelta,
    staff: staffAfterNight(agency.staff, ghostIds, result.outcome),
  };
}

export function rankOf(reputation: number): Text {
  if (reputation < 0) return text("Laughing stock of the afterlife", "Посмешище загробного мира");
  if (reputation < 25) return text("Amateur dramatics club", "Кружок самодеятельности");
  if (reputation < 70) return text("A solid haunting firm", "Крепкая контора с привидениями");
  if (reputation < 150) return text("Terror of the suburbs", "Гроза спальных районов");
  return text("Legend of the otherworld business", "Легенда потустороннего бизнеса");
}
