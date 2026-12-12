// enemies.js — the drowned congregation: 12 named foes, 3 elites, 3 bosses.
// Each foe cycles a readable intent pattern, so the player plans around the
// telegraphed hit, block, buff or curse shown above its head.

export const INTENT_LABELS = {
  attack: "Attack", block: "Guard", buff: "Rally", debuff: "Curse",
  poison: "Venom", summon: "Call", heal: "Mend", multi: "Flurry",
};

// move: { kind, amount, hits?, text } — amount scales with the act.
export const ENEMIES = [
  { id: "pew_crab", name: "Pew Crab", act: 1, hp: 30, shape: "crab", hue: 12, scale: 1,
    bark: "“No seats left, keeper.”",
    moves: [{ kind: "attack", amount: 7 }, { kind: "block", amount: 8 }, { kind: "attack", amount: 9 }] },
  { id: "hymn_eel", name: "Hymn Eel", act: 1, hp: 26, shape: "eel", hue: 150, scale: 1,
    bark: "It sings through its teeth.",
    moves: [{ kind: "poison", amount: 3 }, { kind: "attack", amount: 6, hits: 2 }, { kind: "debuff", amount: 1 }] },
  { id: "candle_wraith", name: "Candle Wraith", act: 1, hp: 34, shape: "wraith", hue: 45, scale: 1,
    bark: "“One more flame for the nave.”",
    moves: [{ kind: "attack", amount: 10 }, { kind: "buff", amount: 2 }, { kind: "attack", amount: 8 }] },
  { id: "bilge_rat_king", name: "Bilge Ratling", act: 1, hp: 24, shape: "rat", hue: 80, scale: 0.9,
    bark: "It guards a stolen spoon like a sceptre.",
    moves: [{ kind: "multi", amount: 3, hits: 3 }, { kind: "block", amount: 6 }, { kind: "attack", amount: 8 }] },
  { id: "gear_ghoul", name: "Gear Ghoul", act: 2, hp: 48, shape: "ghoul", hue: 35, scale: 1,
    bark: "Its ribs are a broken escapement.",
    moves: [{ kind: "attack", amount: 12 }, { kind: "block", amount: 12 }, { kind: "multi", amount: 5, hits: 2 }] },
  { id: "furnace_moth", name: "Furnace Moth", act: 2, hp: 42, shape: "moth", hue: 25, scale: 1,
    bark: "It has eaten every lamp but yours.",
    moves: [{ kind: "attack", amount: 9, hits: 2 }, { kind: "debuff", amount: 2 }, { kind: "attack", amount: 14 }] },
  { id: "pipe_organist", name: "Pipe Organist", act: 2, hp: 52, shape: "organist", hue: 265, scale: 1.05,
    bark: "Ten fingers, all of them pipes.",
    moves: [{ kind: "buff", amount: 3 }, { kind: "attack", amount: 13 }, { kind: "heal", amount: 10 }] },
  { id: "rivet_hound", name: "Rivet Hound", act: 2, hp: 44, shape: "hound", hue: 200, scale: 1,
    bark: "It fetches. It does not bring back.",
    moves: [{ kind: "multi", amount: 4, hits: 3 }, { kind: "attack", amount: 11 }, { kind: "block", amount: 10 }] },
  { id: "bell_bat_swarm", name: "Bell-Bat Swarm", act: 3, hp: 46, shape: "bats", hue: 290, scale: 1,
    bark: "A hundred small bells, all hungry.",
    moves: [{ kind: "multi", amount: 4, hits: 4 }, { kind: "debuff", amount: 1 }, { kind: "attack", amount: 15 }] },
  { id: "tide_priest", name: "Tide Priest", act: 3, hp: 64, shape: "priest", hue: 190, scale: 1.05,
    bark: "“The water provides. The water collects.”",
    moves: [{ kind: "poison", amount: 5 }, { kind: "attack", amount: 16 }, { kind: "buff", amount: 3 }] },
  { id: "gargoyle_choir", name: "Gargoyle Chorister", act: 3, hp: 70, shape: "gargoyle", hue: 220, scale: 1.1,
    bark: "Stone throat, perfect pitch.",
    moves: [{ kind: "block", amount: 16 }, { kind: "attack", amount: 18 }, { kind: "multi", amount: 7, hits: 2 }] },
  { id: "drowned_keeper", name: "The Previous Keeper", act: 3, hp: 66, shape: "keeper", hue: 170, scale: 1.05,
    bark: "He still carries lantern number eight.",
    moves: [{ kind: "attack", amount: 14 }, { kind: "debuff", amount: 2 }, { kind: "attack", amount: 10, hits: 2 }] },
];

export const ELITES = [
  { id: "elite_brine_knight", name: "Sir Brine, Knight of the Font", act: 1, hp: 78, shape: "knight", hue: 205, scale: 1.2,
    bark: "“Kneel, or be baptised.”",
    moves: [{ kind: "attack", amount: 14 }, { kind: "block", amount: 14 }, { kind: "multi", amount: 6, hits: 2 }, { kind: "buff", amount: 2 }] },
  { id: "elite_cogmother", name: "Cogmother Vex, Foreman of Gears", act: 2, hp: 105, shape: "cogmother", hue: 30, scale: 1.25,
    bark: "“Quota is quota, little flame.”",
    moves: [{ kind: "multi", amount: 6, hits: 3 }, { kind: "buff", amount: 3 }, { kind: "attack", amount: 19 }, { kind: "block", amount: 16 }] },
  { id: "elite_widow", name: "The Belfry Widow", act: 3, hp: 128, shape: "widow", hue: 320, scale: 1.25,
    bark: "She rings for husbands. You will do.",
    moves: [{ kind: "poison", amount: 6 }, { kind: "attack", amount: 21 }, { kind: "debuff", amount: 2 }, { kind: "multi", amount: 8, hits: 3 }] },
];

export const BOSSES = [
  { id: "boss_abbess", name: "Sister Brine, the Drowned Abbess", act: 1, hp: 118, shape: "abbess", hue: 195, scale: 1.45,
    bark: "“Child, the tide has already forgiven you.”",
    moves: [{ kind: "attack", amount: 15 }, { kind: "poison", amount: 4 }, { kind: "block", amount: 18 }, { kind: "multi", amount: 7, hits: 3 }, { kind: "buff", amount: 2 }] },
  { id: "boss_clockheart", name: "The Clockheart Engine", act: 2, hp: 165, shape: "engine", hue: 40, scale: 1.5,
    bark: "It beats. The tower obeys. So will you.",
    moves: [{ kind: "multi", amount: 7, hits: 3 }, { kind: "block", amount: 20 }, { kind: "attack", amount: 24 }, { kind: "buff", amount: 3 }, { kind: "debuff", amount: 2 }] },
  { id: "boss_mother", name: "Mother of Tides, Warden of the Ninth Lantern", act: 3, hp: 215, shape: "mother", hue: 175, scale: 1.6,
    bark: "“Nine lanterns I lit. Eight came home dark.”",
    moves: [{ kind: "attack", amount: 26 }, { kind: "poison", amount: 7 }, { kind: "multi", amount: 9, hits: 3 }, { kind: "block", amount: 24 }, { kind: "buff", amount: 3 }, { kind: "debuff", amount: 2 }] },
];

export const ACTS = [
  { n: 1, name: "Act I — The Flooded Nave", place: "Pews float like rafts. Something hums under the water." },
  { n: 2, name: "Act II — The Gearworks", place: "The clock still ticks, one tooth at a time, hungry." },
  { n: 3, name: "Act III — The Belfry of Bells", place: "Nine bells. Eight are silent. Yours is the ninth light." },
];

export function encounterFor(rng, act, kind) {
  if (kind === "boss") return [BOSSES[act - 1]];
  if (kind === "elite") {
    const elite = ELITES[act - 1];
    const pool = ENEMIES.filter((e) => e.act === act);
    return rng() < 0.5 ? [elite] : [elite, pool[Math.floor(rng() * pool.length)]];
  }
  const pool = ENEMIES.filter((e) => e.act === act);
  const first = pool[Math.floor(rng() * pool.length)];
  if (rng() < 0.45) {
    const second = pool[Math.floor(rng() * pool.length)];
    return [first, second];
  }
  return [first];
}

export function spawnEnemy(template, rng, act) {
  const hp = Math.round(template.hp * (0.92 + rng() * 0.16));
  return {
    ...template, hp, maxHp: hp, block: 0, poison: 0, vuln: 0, weak: 0, str: 0,
    moveIndex: Math.floor(rng() * template.moves.length), act,
    uid: template.id + "-" + Math.floor(rng() * 1e9),
  };
}
