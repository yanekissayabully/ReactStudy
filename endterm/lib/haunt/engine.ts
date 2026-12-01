/**
 * The night of horror: a pure, deterministic simulation.
 * The same ghosts, place and seed always give the same story.
 */
import { sameText, text, tr, type Text } from "../i18n.ts";
import { createRandom, int, pick, type Random } from "../random.ts";
import type {
  Contract,
  Ghost,
  GhostType,
  LogTone,
  NightEvent,
  Outcome,
  PlaceInput,
  PlaceKind,
  Specialty,
  Weakness,
} from "../types.ts";

export const MAX_TEAM = 3;
export const MAX_FATIGUE_TO_WORK = 80;
const FATIGUE_PER_NIGHT = 30;
export const REST_PER_NIGHT = 25;
const XP_PER_LEVEL = 100;

export interface TeamMember {
  ghost: Ghost;
  contract: Contract;
}

/** Specialties that work especially well in a kind of place. */
export const KIND_AFFINITY: Record<PlaceKind, Specialty[]> = {
  apartment: ["sounds", "objects"],
  dorm: ["sounds", "cold"],
  office: ["tech", "objects"],
  deanery: ["whispers", "tech"],
  fastfood: ["objects", "cold"],
  mansion: ["visions", "whispers"],
  school: ["visions", "sounds"],
  museum: ["cold", "visions"],
};

interface Combo {
  types: [GhostType, GhostType];
  power: number;
  text: Text;
}

export const COMBOS: Combo[] = [
  { types: ["poltergeist", "banshee"], power: 1.25, text: text("Crashing and wailing merge into a duet. The neighbours are recording it.", "Грохот и вой слились в дуэт. Соседи записывают на диктофон.") },
  { types: ["phantom", "spirit"], power: 1.2, text: text("The phantom and the spirit stage a joint parade down the hall.", "Фантом и дух устроили совместное шествие по коридору.") },
  { types: ["glitch", "phantom"], power: 1.2, text: text("The phantom steps right out of a screen, the digital ghost says hi.", "Фантом появился прямо в экране, цифровой призрак передаёт привет.") },
  { types: ["domovoi", "spirit"], power: 1.15, text: text("The domovoi shows the spirit every creaky board. Perfect teamwork.", "Домовой показал духу, где скрипит. Работают как родные.") },
  { types: ["domovoi", "poltergeist"], power: 0.8, text: text("The domovoi and the poltergeist quarrel over broken dishes.", "Домовой ругается с полтергейстом из-за разбитой посуды.") },
  { types: ["glitch", "banshee"], power: 0.85, text: text("The banshee screams into a mic and the digital ghost gets feedback. Drama.", "Банши кричит в микрофон, у цифрового призрака фонит всё. Скандал.") },
];

export function teamCombos(ghosts: Pick<Ghost, "type">[]): Combo[] {
  const types = ghosts.map((ghost) => ghost.type);
  return COMBOS.filter(({ types: [a, b] }) => types.includes(a) && types.includes(b));
}

export function levelOf(xp: number): number {
  return 1 + Math.floor(xp / XP_PER_LEVEL);
}

export function baseReward(place: PlaceInput): number {
  const difficulty = place.bravery * 4 + place.skepticism * 2 + place.protections.length * 120;
  return Math.round((200 + place.residents * 60 + difficulty) / 10) * 10;
}

const SCARES: Record<Specialty, Text[]> = {
  sounds: [
    text("{g} scratches inside the wall", "{g} скребётся внутри стены"),
    text("{g} drops a pot in the empty kitchen", "{g} роняет кастрюлю в пустой кухне"),
    text("{g} stomps upstairs, though upstairs is the roof", "{g} топает этажом выше, хотя выше крыша"),
  ],
  cold: [
    text("{g} breathes frost onto a blanket", "{g} выдыхает иней на одеяло"),
    text("{g} turns hot tea into iced tea", "{g} превращает чай в айс-ти"),
    text("{g} throws every window open at once", "{g} открывает все форточки разом"),
  ],
  objects: [
    text("{g} launches a slipper into orbit", "{g} запускает тапок по орбите"),
    text("{g} builds a tower of chairs", "{g} строит башню из стульев"),
    text("{g} slowly pushes a mug to the edge of the table", "{g} медленно двигает кружку к краю стола"),
  ],
  tech: [
    text("{g} switches the TV to static", "{g} включает телевизор на канале с помехами"),
    text("{g} sends a text from a phone that is off", "{g} шлёт сообщение с выключенного телефона"),
    text("{g} makes the printer print “TURN AROUND”", "{g} заставляет принтер печатать «ОБЕРНИСЬ»"),
  ],
  visions: [
    text("{g} drifts past a mirror", "{g} проплывает мимо зеркала"),
    text("{g} stands at the end of the hall and waves", "{g} стоит в конце коридора и машет"),
    text("{g} shows up in a fifth-floor window", "{g} показывается в окне пятого этажа"),
  ],
  whispers: [
    text("{g} whispers a sleeper's name", "{g} шепчет имя спящего"),
    text("{g} quietly lists a resident's debts", "{g} тихо перечисляет долги жильца"),
    text("{g} hums a lullaby from the wardrobe", "{g} напевает колыбельную из шкафа"),
  ],
};

const BRUSH_OFFS: Text[] = [
  text("“It's the cat,” says a resident. There is no cat.", "«Это кот», — говорит жилец. Кота нет."),
  text("A resident rolls over to the other side.", "Жилец переворачивается на другой бок."),
  text("“Just the pipes,” someone explains confidently and dozes off.", "«Трубы», — уверенно объясняет кто-то и засыпает."),
  text("Nobody takes their headphones off.", "Никто не вышел из наушников."),
];

const REACTIONS: Text[] = [
  text("Someone dives under the blanket head first.", "Кто-то залез под одеяло с головой."),
  text("A phone torch lights up.", "Зажёгся фонарик телефона."),
  text("A very high-pitched scream is heard.", "Слышен очень высокий визг."),
  text("The residents whisper, trying to work out who did that.", "Жильцы шёпотом выясняют, кто это сделал."),
  text("A resident googles “how to sell a flat at night”.", "Один из жильцов гуглит «как продать квартиру ночью»."),
];

const BLOCKED: Record<Weakness, Text> = {
  salt: text("{g} bumps into a line of salt and grumbles", "{g} натыкается на дорожку из соли и ворчит"),
  light: text("{g} squints: someone left every light on", "{g} жмурится: кто-то оставил весь свет"),
  cat: text("{g} locks eyes with the cat and backs off", "{g} встречается взглядом с котом и отступает"),
  icon: text("{g} spots a charm above the door and takes a detour", "{g} замечает оберег над дверью и делает крюк"),
  vacuum: text("{g} hears the vacuum cleaner and hides in the chandelier", "{g} слышит пылесос и прячется в люстре"),
  mirror: text("{g} gets scared of their own reflection", "{g} пугается собственного отражения"),
};

interface RandomEvent {
  text: Text;
  panic: number;
  suspicion: number;
}

const RANDOM_EVENTS: RandomEvent[] = [
  { text: text("A neighbour starts drilling. Now everyone is horrified, ghosts included.", "Сосед начал сверлить. Теперь жутко всем, включая призраков."), panic: 8, suspicion: -6 },
  { text: text("The Wi-Fi is gone. Panic, no mysticism required.", "Пропал вайфай. Паника без всякой мистики."), panic: 14, suspicion: -4 },
  { text: text("A courier arrives with shawarma. The mood is ruined.", "Приехал курьер с шаурмой. Атмосфера разрушена."), panic: -12, suspicion: 0 },
  { text: text("The cat knocks over a vase and takes all the credit.", "Кот сбил вазу и взял всю славу себе."), panic: 5, suspicion: -12 },
  { text: text("Someone plays a paranormal podcast. Coincidence? The residents think not.", "Кто-то включил подкаст про паранормальное. Совпадение? Жильцы так не думают."), panic: 4, suspicion: 14 },
  { text: text("A fuse blows. Total darkness.", "Выбило пробки. Полная темнота."), panic: 12, suspicion: 0 },
];

/** Puts the ghost's name into a phrase, in both languages. */
function cast(phrase: Text, name: Text): Text {
  return text(phrase.en.replace("{g}", name.en), phrase.ru.replace("{g}", name.ru));
}

function sentences(first: Text, second: Text): Text {
  return text(`${first.en}. ${second.en}`, `${first.ru}. ${second.ru}`);
}

export interface NightResult {
  outcome: Outcome;
  panic: number;
  suspicion: number;
  reward: number;
  salaries: number;
  penalty: number;
  net: number;
  reputationDelta: number;
  log: NightEvent[];
}

const PAYOUT: Record<Outcome, { reward: number; reputation: number; xp: number }> = {
  evicted: { reward: 1.5, reputation: 12, xp: 70 },
  scared: { reward: 1, reputation: 6, xp: 50 },
  doubt: { reward: 0.45, reputation: 1, xp: 30 },
  failed: { reward: 0, reputation: -4, xp: 15 },
  exorcised: { reward: 0, reputation: -10, xp: 10 },
};

const clamp = (value: number) => Math.max(0, Math.min(100, Math.round(value)));

/** The nickname given by the user, otherwise the ghost's own name. */
export function displayName({ ghost, contract }: TeamMember): Text {
  return contract.nickname ? sameText(contract.nickname) : ghost.name;
}

export function memberPower({ ghost, contract }: TeamMember, place: PlaceInput): number {
  const level = 1 + (levelOf(contract.xp) - 1) * 0.08;
  const rested = 1 - contract.fatigue / 200;
  const affinity = KIND_AFFINITY[place.kind].includes(ghost.specialty) ? 1.3 : 1;
  const blocked = place.protections.includes(ghost.weakness) ? 0.45 : 1;
  return ghost.spookiness * level * rested * affinity * blocked;
}

function outcomeFor(panic: number): Outcome {
  if (panic >= 90) return "evicted";
  if (panic >= 60) return "scared";
  if (panic >= 30) return "doubt";
  return "failed";
}

export function simulateNight(team: TeamMember[], place: PlaceInput, seed: number): NightResult {
  if (team.length < 1 || team.length > MAX_TEAM) {
    throw new Error(tr(`A shift needs 1 to ${MAX_TEAM} ghosts.`, `В смену выходит от 1 до ${MAX_TEAM} призраков.`));
  }

  const random: Random = createRandom(seed);
  const log: NightEvent[] = [];
  let panic = 0;
  let suspicion = 0;

  const combos = teamCombos(team.map((member) => member.ghost));
  const crowd = 1 + (team.length - 1) * 0.08;
  const teamBonus = combos.reduce((total, combo) => total * combo.power, crowd);
  const title = displayName;

  const add = (time: string, line: Text, tone: LogTone) =>
    log.push({ time, text: line, tone, panic: clamp(panic), suspicion: clamp(suspicion) });

  const names = team.map(title);
  add(
    "23:50",
    text(
      `The shift arrives on site: ${names.map((name) => name.en).join(", ")}.`,
      `Смена выходит на объект: ${names.map((name) => name.ru).join(", ")}.`,
    ),
    "info",
  );
  combos.forEach((combo) => add("23:55", combo.text, "synergy"));

  // A bigger team makes more noise: more scares, but also more chances to be noticed.
  const turns = 5 + team.length * 2;
  let exorcised = false;

  for (let turn = 0; turn < turns && !exorcised; turn++) {
    const slot = Math.floor(340 / turns);
    const minutes = turn * slot + int(random, 5, slot - 1);
    const time = `0${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;

    if (random() < 0.15) {
      const event = pick(random, RANDOM_EVENTS);
      panic = Math.max(0, panic + event.panic);
      suspicion = Math.max(0, suspicion + event.suspicion);
      add(time, event.text, "event");
    } else {
      const member = team[turn % team.length];
      const { ghost } = member;
      const blocked = place.protections.includes(ghost.weakness);
      const power = memberPower(member, place) * teamBonus * (0.7 + random() * 0.6);
      // Skeptics explain away the first scares; bravery softens all of them.
      const doubt = panic < place.skepticism * 0.5 ? place.skepticism / 4 : 0;
      const gain = (power - place.bravery * 0.35 - doubt) * 0.24;

      suspicion += Math.max(1, (100 - ghost.stealth) * 0.17 + place.skepticism * 0.05) + (blocked ? 6 : 0);

      if (blocked && random() < 0.5) {
        const retreat = cast(BLOCKED[ghost.weakness], title(member));
        add(time, text(`${retreat.en}.`, `${retreat.ru}.`), "fail");
      } else {
        const scare = cast(pick(random, SCARES[ghost.specialty]), title(member));
        if (gain >= 4) {
          panic += gain;
          add(time, sentences(scare, pick(random, REACTIONS)), "scare");
        } else {
          panic += Math.max(0, gain);
          add(time, sentences(scare, pick(random, BRUSH_OFFS)), "fail");
        }
      }
    }

    if (suspicion >= 100) {
      exorcised = true;
      add(
        time,
        text(
          "The residents call an exorcist! He arrives on a scooter, swinging a censer. The shift evacuates.",
          "Жильцы вызвали экзорциста! Он приехал на самокате и с кадилом. Смена эвакуируется.",
        ),
        "danger",
      );
    }
    panic = Math.min(100, panic);
  }

  const outcome: Outcome = exorcised ? "exorcised" : outcomeFor(clamp(panic));
  const payout = PAYOUT[outcome];
  const reward = Math.round(baseReward(place) * payout.reward);
  const salaries = team.reduce((sum, member) => sum + member.ghost.salary, 0);
  const penalty = exorcised ? 150 : 0;

  const endings: Record<Outcome, Text> = {
    evicted: text("05:55 — the residents run out in slippers and swear never to return. Brilliant!", "05:55 — жильцы выбегают в тапках и обещают не возвращаться. Блестяще!"),
    scared: text("Dawn. Nobody slept a wink and the sedatives are out. The client is pleased.", "Рассвет. Жильцы не спали ни минуты и пьют валерьянку. Заказчик доволен."),
    doubt: text("Dawn. “Weird night,” the residents say and head to work.", "Рассвет. «Странная была ночь», — говорят жильцы и идут на работу."),
    failed: text("Dawn. Everyone slept beautifully. A total flop.", "Рассвет. Все отлично выспались. Это провал."),
    exorcised: text("The agency pays a fine and pretends nothing happened.", "Агентство платит штраф и делает вид, что ничего не было."),
  };
  add("06:00", endings[outcome], exorcised || outcome === "failed" ? "danger" : "info");

  return {
    outcome,
    panic: clamp(panic),
    suspicion: clamp(suspicion),
    reward,
    salaries,
    penalty,
    net: reward - salaries - penalty,
    reputationDelta: payout.reputation,
    log,
  };
}

/** Staff after a night: workers gain experience and tire, others rest. */
export function staffAfterNight(
  staff: Record<string, Contract>,
  workerIds: number[],
  outcome: Outcome,
): Record<string, Contract> {
  return Object.fromEntries(
    Object.entries(staff).map(([key, contract]) => {
      const worked = workerIds.includes(contract.ghostId);
      return [
        key,
        worked
          ? {
              ...contract,
              xp: contract.xp + PAYOUT[outcome].xp,
              fatigue: Math.min(100, contract.fatigue + FATIGUE_PER_NIGHT),
              nightsWorked: contract.nightsWorked + 1,
            }
          : { ...contract, fatigue: Math.max(0, contract.fatigue - REST_PER_NIGHT) },
      ];
    }),
  );
}
