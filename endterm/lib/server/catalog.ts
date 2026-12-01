/**
 * The ghost catalog. It lives on the server only: the browser receives ghosts
 * through /api/ghosts. Generation is deterministic, so ids are stable.
 */
import { text, type Text } from "../i18n.ts";
import { createRandom, int, pick, type Random } from "../random.ts";
import {
  ERAS,
  GHOST_TYPES,
  SPECIALTIES,
  TEMPERAMENTS,
  WEAKNESSES,
  type Era,
  type Ghost,
  type GhostType,
  type Rarity,
  type Specialty,
} from "../types.ts";

export const CATALOG_SIZE = 150;

type Legend = Omit<Ghost, "id" | "hireFee" | "salary" | "rarity">;

const LEGENDS: Legend[] = [
  { name: text("Gennady the Accountant", "Геннадий Бухгалтер"), type: "poltergeist", era: "soviet", temperament: "grumpy", specialty: "objects", weakness: "vacuum", spookiness: 91, stealth: 62, yearOfDeath: 1984, causeOfDeath: text("A quarterly report that never added up", "Квартальный отчёт, который так и не сошёлся"), catchphrase: text("Where is the receipt?", "А где чек?"), bio: text("Shuffles paperwork at night and clacks an abacus. Will not rest until debit matches credit.", "Перекладывает документы по ночам и громко щёлкает счётами. Не успокоится, пока дебет не сойдётся с кредитом.") },
  { name: text("Granny Zina the Overfeeder", "Баба Зина Вечносытая"), type: "domovoi", era: "soviet", temperament: "dramatic", specialty: "whispers", weakness: "cat", spookiness: 88, stealth: 80, yearOfDeath: 1979, causeOfDeath: text("Nobody finished the aspic", "Никто не доел холодец"), catchphrase: text("You are skin and bones!", "Совсем исхудали!"), bio: text("Appears by the fridge and stares reproachfully. The toughest residents break at the third bowl of borscht.", "Материализуется у холодильника и смотрит с укором. Самые стойкие жильцы ломаются на третьей тарелке борща.") },
  { name: text("Dial-Up", "Диалап"), type: "glitch", era: "nineties", temperament: "mischievous", specialty: "tech", weakness: "salt", spookiness: 94, stealth: 31, yearOfDeath: 1999, causeOfDeath: text("Someone picked up the phone mid-download", "Кто-то снял трубку во время загрузки"), catchphrase: text("PSHHH-KRRR-BEEEP", "ПШШШ-КРРР-ПИИИ"), bio: text("The ghost of a modem. Moves into your router and makes noises that leave young people helpless.", "Призрак модема. Вселяется в роутер и издаёт звуки, от которых молодёжь не знает, куда деться.") },
  { name: text("Countess Draught", "Графиня Сквозняк"), type: "phantom", era: "imperial", temperament: "polite", specialty: "cold", weakness: "light", spookiness: 86, stealth: 90, yearOfDeath: 1861, causeOfDeath: text("A ball with all the windows open", "Бал при открытых окнах"), catchphrase: text("Do you feel a draught?", "Вам не дует?"), bio: text("Opens windows with impeccable manners. The temperature drops and the apologies grow quieter.", "Открывает форточки с безупречными манерами. Температура падает, а извинения звучат всё тише.") },
  { name: text("Deadline", "Дедлайн"), type: "banshee", era: "digital", temperament: "dramatic", specialty: "sounds", weakness: "mirror", spookiness: 99, stealth: 22, yearOfDeath: 2020, causeOfDeath: text("The server went down at 23:59", "Сервер упал в 23:59"), catchphrase: text("ONE HOUR LEFT!", "ОСТАЛСЯ ОДИН ЧАС!"), bio: text("Wails until you remember every assignment you never submitted. Deadly in dorms and dean's offices.", "Воет так, что вспоминаются все несданные работы сразу. Особенно эффективен в общагах и деканатах.") },
  { name: text("The Sleepless Pharaoh", "Фараон Невыспамшийся"), type: "spirit", era: "ancient", temperament: "grumpy", specialty: "visions", weakness: "vacuum", spookiness: 93, stealth: 48, yearOfDeath: -1323, causeOfDeath: text("Woken up by archaeologists", "Разбудили археологи"), catchphrase: text("Five thousand years and no sleep!", "Пять тысяч лет поспать не дают!"), bio: text("Conjures visions of sandstorms and goes on and on about how things were built in his day.", "Показывает видения песчаных бурь и очень долго рассказывает, как строили при нём.") },
  { name: text("Sir Noparking", "Рыцарь Без Паркинга"), type: "phantom", era: "medieval", temperament: "dramatic", specialty: "sounds", weakness: "salt", spookiness: 84, stealth: 18, yearOfDeath: 1347, causeOfDeath: text("A stranger's horse took his spot at the castle", "Конь занял чужое место у замка"), catchphrase: text("That is MY stall!", "Это МОЁ стойло!"), bio: text("Clanks up the stairwell in full armour and demands respect for the road markings.", "Гремит доспехами по лестничной клетке и требует уважать разметку.") },
  { name: text("Pixel", "Пиксель"), type: "glitch", era: "digital", temperament: "shy", specialty: "tech", weakness: "light", spookiness: 72, stealth: 97, yearOfDeath: 2023, causeOfDeath: text("An update stuck at 99% forever", "Обновление в 99% длиной в вечность"), catchphrase: text("...restart later?", "...перезагрузить позже?"), bio: text("Quietly moves the cursor on a laptop that is switched off. Victims spend weeks insisting they imagined it.", "Тихо двигает курсор на выключенном ноутбуке. Жертвы неделями убеждают себя, что показалось.") },
];

const FIRST_NAMES: Text[] = [
  text("Apollinary", "Аполлинарий"),
  text("Agrippina", "Агриппина"),
  text("Borislav", "Борислав"),
  text("Vasilisa", "Василиса"),
  text("Gavrila", "Гаврила"),
  text("Glafira", "Глафира"),
  text("Demyan", "Демьян"),
  text("Evdokia", "Евдокия"),
  text("Yefim", "Ефим"),
  text("Zinaida", "Зинаида"),
  text("Ignat", "Игнат"),
  text("Klavdia", "Клавдия"),
  text("Lavrenty", "Лаврентий"),
  text("Matryona", "Матрёна"),
  text("Nikifor", "Никифор"),
  text("Pelageya", "Пелагея"),
  text("Prokhor", "Прохор"),
  text("Raisa", "Раиса"),
  text("Savely", "Савелий"),
  text("Serafima", "Серафима"),
  text("Tikhon", "Тихон"),
  text("Ulyana", "Ульяна"),
  text("Fedot", "Федот"),
  text("Fyokla", "Фёкла"),
  text("Khariton", "Харитон"),
  text("Eduard", "Эдуард"),
  text("Elvira", "Эльвира"),
  text("Julian", "Юлиан"),
  text("Yaropolk", "Ярополк"),
  text("Nurlan", "Нурлан"),
  text("Aigerim", "Айгерим"),
  text("Bauyrzhan", "Бауыржан"),
  text("Gulnara", "Гульнара"),
  text("Yerbolat", "Ерболат"),
  text("Zhanel", "Жанель"),
];

const NICKNAMES: Text[] = [
  text("Quiet Horror", "Тихий Ужас"),
  text("Creaky Floorboard", "Скрипучая Половица"),
  text("Cold Tea", "Холодный Чай"),
  text("Lost Sock", "Потерянный Носок"),
  text("Midnight Fridge", "Ночной Холодильник"),
  text("Flickering Bulb", "Мигающая Лампочка"),
  text("Dead Battery", "Севшая Батарейка"),
  text("Endless Sniffles", "Вечная Простуда"),
  text("Dusty Carpet", "Пыльный Ковёр"),
  text("Forgotten Password", "Забытый Пароль"),
  text("Rusty Tap", "Ржавый Кран"),
  text("Dead of Night", "Глухая Полночь"),
  text("Old Receipt", "Старая Квитанция"),
  text("Lonely Slipper", "Одинокий Тапок"),
  text("Crooked Mirror", "Кривое Зеркало"),
  text("Damp Cellar", "Сырой Подвал"),
  text("Spare Part", "Лишняя Деталь"),
  text("Closed Tab", "Закрытая Вкладка"),
  text("Unfinished Coffee", "Недопитый Кофе"),
  text("Wardrobe Rustle", "Шорох в Шкафу"),
  text("Third Ring", "Третий Звонок"),
  text("Empty Stairwell", "Пустой Подъезд"),
];

const CAUSES: Record<Era, Text[]> = {
  ancient: [text("An argument with an oracle", "Спор с оракулом"), text("A scroll with fine print", "Свиток с мелким шрифтом"), text("A joke that flopped at court", "Неудачная шутка при дворе"), text("A mammoth with a temper", "Мамонт с плохим характером")],
  medieval: [text("Tasting a suspicious ale", "Дегустация подозрительного эля"), text("A tournament without insurance", "Турнир без страховки"), text("Alchemy in the kitchen", "Алхимия на кухне"), text("The dragon turned out to be real", "Дракон оказался настоящим")],
  imperial: [text("A duel over a rhyme", "Дуэль из-за рифмы"), text("A corset laced too tight", "Слишком тугой корсет"), text("Longing for Paris", "Тоска по Парижу"), text("A seance gone wrong", "Спиритический сеанс пошёл не так")],
  soviet: [text("A queue that never ended", "Очередь, которая не кончилась"), text("A rug fell off the wall", "Ковёр упал со стены"), text("Volunteer work on a Monday", "Субботник в понедельник"), text("A shortage of patience", "Дефицит терпения")],
  nineties: [text("A Tamagotchi demanded too much", "Тамагочи требовал слишком многого"), text("The tape got chewed up along with all hope", "Кассету зажевало вместе с надеждой"), text("The pager stayed silent", "Пейджер молчал"), text("A crimson blazer in a heatwave", "Малиновый пиджак в жару")],
  digital: [text("The phone died at 1%", "Телефон разрядился на 1%"), text("A call that could have been an email", "Созвон, который мог быть письмом"), text("A deleted main branch", "Удалённая ветка main"), text("An endless captcha", "Бесконечная капча")],
};

const YEARS: Record<Era, [number, number]> = {
  ancient: [-2000, 400],
  medieval: [900, 1500],
  imperial: [1800, 1916],
  soviet: [1922, 1990],
  nineties: [1991, 2002],
  digital: [2008, 2025],
};

const CATCHPHRASES: Text[] = [
  text("Boo. I mean, BOO!", "Бу. Ну то есть БУ!"),
  text("Did you hear that?", "Вы это слышали?"),
  text("I will just stand here.", "Я тут просто постою."),
  text("Lights off, please.", "Выключите свет, пожалуйста."),
  text("That is not a draught.", "Это не сквозняк."),
  text("Who touched my chain?", "Кто трогал мою цепь?"),
  text("3 a.m. Showtime.", "Три часа ночи. Пора."),
  text("Do not turn around.", "Не оборачивайтесь."),
  text("I did warn you…", "А я предупреждал…"),
  text("Cosy place you have.", "Уютненько у вас."),
  text("Creak, creak.", "Скрип-скрип."),
  text("Just a quick question.", "Мне только спросить."),
];

const HABITS: Text[] = [
  text("Hides one sock from every pair", "Прячет по одному носку из каждой пары"),
  text("Moves mugs to the very edge of the table", "Переставляет кружки на самый край стола"),
  text("Breathes down your neck at exactly 03:00", "Дышит в затылок ровно в 03:00"),
  text("Writes on fogged mirrors", "Пишет на запотевшем зеркале"),
  text("Slams cupboard doors", "Хлопает дверцами шкафов"),
  text("Boils an empty kettle", "Включает чайник без воды"),
  text("Walks on the floor above an empty floor", "Ходит этажом выше пустого этажа"),
  text("Changes the TV language", "Меняет язык на телевизоре"),
  text("Rustles the bag full of bags", "Шуршит пакетом с пакетами"),
  text("Hums elevator music", "Напевает мелодию из лифта"),
];

const FLAWS: Text[] = [
  text("but sulks when nobody notices.", "но обижается, если этого не замечают."),
  text("and is terribly proud of it.", "и страшно этим гордится."),
  text("although afraid of their own reflection.", "хотя боится собственного отражения."),
  text("and will never admit it.", "и никогда в этом не признаётся."),
  text("but only on even days.", "но только по чётным дням."),
  text("and expects a bonus for it.", "и требует за это премию."),
  text("and then apologizes.", "а потом извиняется."),
  text("until someone offers tea.", "пока не позовут пить чай."),
];

const TYPE_SPECIALTIES: Record<GhostType, Specialty[]> = {
  poltergeist: ["objects", "sounds"],
  spirit: ["whispers", "visions", "cold"],
  phantom: ["visions", "cold"],
  banshee: ["sounds", "whispers"],
  domovoi: ["objects", "whispers"],
  glitch: ["tech", "visions"],
};

const RARITY_RANGE: Record<Rarity, { spook: [number, number]; fee: [number, number]; salary: [number, number] }> = {
  common: { spook: [20, 50], fee: [200, 400], salary: [25, 50] },
  rare: { spook: [45, 68], fee: [600, 1000], salary: [70, 110] },
  epic: { spook: [65, 84], fee: [1500, 2400], salary: [140, 220] },
  legendary: { spook: [82, 99], fee: [3800, 5500], salary: [300, 420] },
};

function round10(value: number): number {
  return Math.round(value / 10) * 10;
}

function join(a: Text, b: Text, separator: string): Text {
  return text(a.en + separator + b.en, a.ru + separator + b.ru);
}

function rarityFor(index: number): Rarity {
  // Stable distribution for generated ghosts: about 55% / 30% / 15%.
  const bucket = (index * 7) % 20;
  if (bucket < 11) return "common";
  if (bucket < 17) return "rare";
  return "epic";
}

function price(random: Random, rarity: Rarity) {
  const range = RARITY_RANGE[rarity];
  return { hireFee: round10(int(random, ...range.fee)), salary: round10(int(random, ...range.salary)) };
}

function buildCatalog(): Ghost[] {
  const random = createRandom(1313);
  const ghosts: Ghost[] = LEGENDS.map((legend, index) => ({
    id: index + 1,
    rarity: "legendary",
    ...legend,
    ...price(random, "legendary"),
  }));

  const usedNames = new Set(ghosts.map((ghost) => ghost.name.ru));

  for (let index = 0; ghosts.length < CATALOG_SIZE; index++) {
    // Stepping through the lists keeps every filter value well populated.
    const type = GHOST_TYPES[index % GHOST_TYPES.length];
    const era = ERAS[(index + Math.floor(index / 6)) % ERAS.length];
    const rarity = rarityFor(index);

    let name: Text;
    do {
      name = join(pick(random, FIRST_NAMES), pick(random, NICKNAMES), " ");
    } while (usedNames.has(name.ru));
    usedNames.add(name.ru);

    const specialty = random() < 0.8 ? pick(random, TYPE_SPECIALTIES[type]) : pick(random, SPECIALTIES);

    ghosts.push({
      id: ghosts.length + 1,
      name,
      type,
      rarity,
      era,
      temperament: pick(random, TEMPERAMENTS),
      specialty,
      weakness: pick(random, WEAKNESSES),
      spookiness: int(random, ...RARITY_RANGE[rarity].spook),
      stealth: int(random, 15, 95),
      ...price(random, rarity),
      yearOfDeath: int(random, ...YEARS[era]),
      causeOfDeath: pick(random, CAUSES[era]),
      catchphrase: pick(random, CATCHPHRASES),
      bio: join(pick(random, HABITS), pick(random, FLAWS), ", "),
    });
  }

  return ghosts;
}

export const GHOSTS: readonly Ghost[] = buildCatalog();
