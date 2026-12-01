import assert from "node:assert/strict";
import { test } from "node:test";
import { fire, hire, newAgency, settleNight, assertCanWork, START_MONEY } from "../lib/agencyRules.ts";
import { apiQueryString, DEFAULT_QUERY, ghostQueryString, parseGhostQuery } from "../lib/ghostQuery.ts";
import { LOCALES } from "../lib/i18n.ts";
import { simulateNight } from "../lib/haunt/engine.ts";
import { CATALOG_SIZE, GHOSTS } from "../lib/server/catalog.ts";
import { queryGhosts } from "../lib/server/queryGhosts.ts";
import { ERAS, GHOST_TYPES, RARITIES, SPECIALTIES, TEMPERAMENTS, WEAKNESSES } from "../lib/types.ts";
import { SAMPLE_PLACES, validatePlace, validateSignup } from "../lib/validation.ts";

test("catalog: 150 unique ghosts covering every filter value", () => {
  assert.equal(GHOSTS.length, CATALOG_SIZE);
  assert.equal(new Set(GHOSTS.map((g) => g.id)).size, CATALOG_SIZE);
  for (const locale of LOCALES) {
    assert.equal(new Set(GHOSTS.map((g) => g.name[locale])).size, CATALOG_SIZE);
  }
  for (const ghost of GHOSTS) {
    for (const value of [ghost.name, ghost.bio, ghost.catchphrase, ghost.causeOfDeath]) {
      assert.ok(!/[а-яё]/i.test(value.en), value.en);
      assert.ok(value.en.trim() && value.ru.trim());
    }
  }
  const checks = [
    ["type", GHOST_TYPES], ["rarity", RARITIES], ["era", ERAS],
    ["temperament", TEMPERAMENTS], ["specialty", SPECIALTIES], ["weakness", WEAKNESSES],
  ] as const;
  for (const [key, values] of checks) {
    for (const value of values) assert.ok(GHOSTS.some((g) => g[key] === value), `${key}=${value}`);
  }
});

test("query: filters, sorting and pagination", () => {
  const page = queryGhosts(GHOSTS, { ...DEFAULT_QUERY, type: "glitch", minSpook: 50, sort: "spookiness", order: "desc" });
  assert.ok(page.total > 0);
  assert.ok(page.items.every((g) => g.type === "glitch" && g.spookiness >= 50));
  assert.deepEqual(page.items.map((g) => g.spookiness), [...page.items.map((g) => g.spookiness)].sort((a, b) => b - a));

  const last = queryGhosts(GHOSTS, { ...DEFAULT_QUERY, page: 999, pageSize: 48 });
  assert.equal(last.page, 4);
  assert.equal(last.items.length, 6);
  assert.equal(queryGhosts(GHOSTS, { ...DEFAULT_QUERY, search: "ГЕННАДИЙ" }).items[0].id, 1);
  assert.equal(queryGhosts(GHOSTS, { ...DEFAULT_QUERY, search: "gennady the" }).items[0].id, 1);
  for (const locale of LOCALES) {
    const names = queryGhosts(GHOSTS, { ...DEFAULT_QUERY, pageSize: 48 }, locale).items.map((g) => g.name[locale]);
    assert.deepEqual(names, [...names].sort((a, b) => a.localeCompare(b, locale)));
  }
  assert.equal(apiQueryString(DEFAULT_QUERY, "en"), "");
  assert.equal(apiQueryString(DEFAULT_QUERY, "ru"), "lang=ru");
  assert.equal(apiQueryString({ ...DEFAULT_QUERY, sort: "stealth" }, "ru"), "sort=stealth");
  assert.equal(queryGhosts(GHOSTS, { ...DEFAULT_QUERY, search: "zzzz" }).total, 0);
});

test("query string: round trip and invalid values", () => {
  const query = { ...DEFAULT_QUERY, search: "кот", era: "soviet" as const, page: 2, pageSize: 24 };
  assert.deepEqual(parseGhostQuery(new URLSearchParams(ghostQueryString(query))), query);
  const bad = parseGhostQuery(new URLSearchParams("type=dragon&page=-3&pageSize=1000&minSpook=abc"));
  assert.deepEqual(bad, DEFAULT_QUERY);
});

test("signup and place validation", () => {
  assert.ok(validateSignup({ email: "a@b.kz", password: "abcdefgh", confirm: "abcdefgh" }).password);
  assert.deepEqual(validateSignup({ email: "a@b.kz", password: "abcdef1!", confirm: "abcdef1!" }), {});
  assert.ok(validateSignup({ email: "bad", password: "abcdef1!", confirm: "x" }).confirm);
  for (const locale of LOCALES) {
    for (const place of SAMPLE_PLACES[locale]) assert.deepEqual(validatePlace(place), {});
  }
  assert.ok(validatePlace({ ...SAMPLE_PLACES.en[0], residents: 0 }).residents);
});

test("night: deterministic, bounded and settles the agency", () => {
  const ghost = GHOSTS.find((g) => g.rarity === "common")!;
  const agency = hire(newAgency(), ghost, 1);
  assert.equal(agency.money, START_MONEY - ghost.hireFee);
  assert.throws(() => hire(agency, ghost, 2));
  assert.throws(() => assertCanWork(agency, [999]));
  assert.deepEqual(fire(agency, ghost.id).staff, {});

  const team = [{ ghost, contract: agency.staff[ghost.id] }];
  const first = simulateNight(team, SAMPLE_PLACES.en[0], 7);
  assert.deepEqual(simulateNight(team, SAMPLE_PLACES.en[0], 7), first);
  assert.ok(first.panic >= 0 && first.panic <= 100);
  const after = settleNight(agency, [ghost.id], first);
  assert.ok(after.money >= 0);
  assert.equal(after.staff[ghost.id].nightsWorked, 1);
});

/** Prints how often each outcome happens, to keep the game balanced. */
test("balance report", () => {
  const byRarity = (rarity: string) => GHOSTS.filter((g) => g.rarity === rarity);
  for (const rarity of RARITIES) {
    for (const size of [1, 3]) {
      for (const [index, place] of SAMPLE_PLACES.en.entries()) {
        const counts: Record<string, number> = {};
        let net = 0;
        const pool = byRarity(rarity);
        for (let seed = 0; seed < 600; seed++) {
          const team = Array.from({ length: size }, (_, i) => {
            const ghost = pool[(seed * 3 + i) % pool.length];
            return { ghost, contract: { ghostId: ghost.id, hiredAt: 0, nickname: "", xp: 0, fatigue: 0, nightsWorked: 0 } };
          });
          const result = simulateNight(team, place, seed);
          counts[result.outcome] = (counts[result.outcome] ?? 0) + 1;
          net += result.net;
        }
        console.log(rarity, size, `place${index}`, JSON.stringify(counts), "avg net", Math.round(net / 600));
      }
    }
  }
});
