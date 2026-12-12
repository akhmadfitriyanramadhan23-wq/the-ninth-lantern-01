// cards.js — the 38 verses Wren can learn: attacks, skills and powers.
// Every card is plain data; combat.js interprets the `fx` verbs, and an
// upgraded copy (name + "+") adds the `up` numbers on top of the base fx.

export const CARD_TYPES = { attack: "Attack", skill: "Skill", power: "Power" };
export const RARITY_COLORS = { starter: "#9db4c0", common: "#cfe3ec", uncommon: "#57c7a3", rare: "#f2b64f" };

// fx verbs: dmg, hits, block, draw, energy, vuln, weak, poison, str, dex,
// heal, gold, exhaust (self), aoe, retainBlock, thorns, purge (remove debuffs),
// drawIfBlock, dmgPerPoison, blockPerCard, copyHand (duplicate a random card)
export const CARDS = [
  // ---- starter deck verses ----
  { id: "lantern_swing", name: "Lantern Swing", cost: 1, type: "attack", rarity: "starter", icon: "✦", hue: 42,
    text: "Deal 6 damage.", fx: { dmg: 6 }, up: { dmg: 3 } },
  { id: "tide_guard", name: "Tide Guard", cost: 1, type: "skill", rarity: "starter", icon: "◈", hue: 205,
    text: "Gain 5 Block.", fx: { block: 5 }, up: { block: 3 } },
  { id: "ember_step", name: "Ember Step", cost: 0, type: "skill", rarity: "starter", icon: "➤", hue: 18,
    text: "Gain 3 Block. Draw 1 card.", fx: { block: 3, draw: 1 }, up: { block: 2 } },
  { id: "bell_strike", name: "Bell Strike", cost: 2, type: "attack", rarity: "starter", icon: "♩", hue: 265,
    text: "Deal 11 damage. Apply 1 Vulnerable.", fx: { dmg: 11, vuln: 1 }, up: { dmg: 4 } },

  // ---- common attacks ----
  { id: "gutter_hook", name: "Gutter Hook", cost: 1, type: "attack", rarity: "common", icon: "⚓", hue: 190,
    text: "Deal 7 damage. Draw 1 card.", fx: { dmg: 7, draw: 1 }, up: { dmg: 3 } },
  { id: "salt_lash", name: "Salt Lash", cost: 1, type: "attack", rarity: "common", icon: "∿", hue: 160,
    text: "Deal 4 damage twice.", fx: { dmg: 4, hits: 2 }, up: { dmg: 2 } },
  { id: "harpoon_verse", name: "Harpoon Verse", cost: 1, type: "attack", rarity: "common", icon: "†", hue: 350,
    text: "Deal 9 damage. Lose 2 HP.", fx: { dmg: 9, selfHurt: 2 }, up: { dmg: 4 } },
  { id: "cinder_arc", name: "Cinder Arc", cost: 1, type: "attack", rarity: "common", icon: "☄", hue: 25,
    text: "Deal 5 damage to ALL enemies.", fx: { dmg: 5, aoe: true }, up: { dmg: 3 } },
  { id: "rustbite", name: "Rustbite", cost: 1, type: "attack", rarity: "common", icon: "☣", hue: 95,
    text: "Deal 5 damage. Apply 3 Poison.", fx: { dmg: 5, poison: 3 }, up: { poison: 2 } },
  { id: "low_tide_cut", name: "Low-Tide Cut", cost: 0, type: "attack", rarity: "common", icon: "≋", hue: 200,
    text: "Deal 4 damage.", fx: { dmg: 4 }, up: { dmg: 3 } },
  { id: "gear_grind", name: "Gear Grind", cost: 2, type: "attack", rarity: "common", icon: "⚙", hue: 35,
    text: "Deal 8 damage. Gain 8 Block.", fx: { dmg: 8, block: 8 }, up: { dmg: 3, block: 3 } },
  { id: "undertow", name: "Undertow", cost: 1, type: "attack", rarity: "common", icon: "↯", hue: 215,
    text: "Deal 6 damage. Apply 2 Weak.", fx: { dmg: 6, weak: 2 }, up: { dmg: 3 } },

  // ---- common skills ----
  { id: "oilskin_coat", name: "Oilskin Coat", cost: 1, type: "skill", rarity: "common", icon: "▣", hue: 120,
    text: "Gain 8 Block.", fx: { block: 8 }, up: { block: 4 } },
  { id: "wick_trim", name: "Wick Trim", cost: 0, type: "skill", rarity: "common", icon: "✂", hue: 45,
    text: "Draw 2 cards. Exhaust.", fx: { draw: 2, exhaust: true }, up: { draw: 1 } },
  { id: "second_breath", name: "Second Breath", cost: 1, type: "skill", rarity: "common", icon: "❀", hue: 150,
    text: "Heal 4 HP. Draw 1 card.", fx: { heal: 4, draw: 1 }, up: { heal: 3 } },
  { id: "brass_mirror", name: "Brass Mirror", cost: 1, type: "skill", rarity: "common", icon: "◎", hue: 48,
    text: "Gain 4 Block and 3 Thorns this combat.", fx: { block: 4, thorns: 3 }, up: { block: 3, thorns: 2 } },
  { id: "chart_the_dark", name: "Chart the Dark", cost: 1, type: "skill", rarity: "common", icon: "✧", hue: 230,
    text: "Draw 2 cards. Gain 1 Energy.", fx: { draw: 2, energy: 1 }, up: { draw: 1 } },
  { id: "rope_and_pulley", name: "Rope & Pulley", cost: 1, type: "skill", rarity: "common", icon: "⚖", hue: 80,
    text: "Gain 6 Block. If you have Block, draw 1.", fx: { block: 6, drawIfBlock: 1 }, up: { block: 3 } },

  // ---- uncommon ----
  { id: "choir_of_nails", name: "Choir of Nails", cost: 2, type: "attack", rarity: "uncommon", icon: "✚", hue: 285,
    text: "Deal 3 damage 4 times.", fx: { dmg: 3, hits: 4 }, up: { dmg: 1 } },
  { id: "drowned_psalm", name: "Drowned Psalm", cost: 1, type: "attack", rarity: "uncommon", icon: "♫", hue: 250,
    text: "Deal damage equal to twice the target's Poison.", fx: { dmgPerPoison: 2 }, up: { dmgPerPoison: 1 } },
  { id: "lantern_flare", name: "Lantern Flare", cost: 2, type: "attack", rarity: "uncommon", icon: "☀", hue: 40,
    text: "Deal 10 damage to ALL enemies. Apply 1 Weak to all.", fx: { dmg: 10, aoe: true, weak: 1 }, up: { dmg: 4 } },
  { id: "keelbreaker", name: "Keelbreaker", cost: 3, type: "attack", rarity: "uncommon", icon: "⚒", hue: 10,
    text: "Deal 24 damage.", fx: { dmg: 24 }, up: { dmg: 8 } },
  { id: "venom_ledger", name: "Venom Ledger", cost: 1, type: "skill", rarity: "uncommon", icon: "☠", hue: 110,
    text: "Apply 6 Poison. Draw 1 card.", fx: { poison: 6, draw: 1 }, up: { poison: 3 } },
  { id: "glasshouse_ward", name: "Glasshouse Ward", cost: 2, type: "skill", rarity: "uncommon", icon: "⬡", hue: 175,
    text: "Gain 14 Block. Block is retained next turn.", fx: { block: 14, retainBlock: true }, up: { block: 5 } },
  { id: "tidepool_mirror", name: "Tidepool Mirror", cost: 1, type: "skill", rarity: "uncommon", icon: "◐", hue: 195,
    text: "Add a copy of a random card in your hand to your hand.", fx: { copyHand: true }, up: { draw: 1 } },
  { id: "salvage_rights", name: "Salvage Rights", cost: 0, type: "skill", rarity: "uncommon", icon: "♜", hue: 55,
    text: "Gain 18 Gold. Exhaust.", fx: { gold: 18, exhaust: true }, up: { gold: 12 } },
  { id: "storm_lantern", name: "Storm Lantern", cost: 1, type: "power", rarity: "uncommon", icon: "⚡", hue: 50,
    text: "At the start of your turn, gain 4 Block.", fx: { powerBlock: 4 }, up: { powerBlock: 2 } },
  { id: "iron_wick", name: "Iron Wick", cost: 1, type: "power", rarity: "uncommon", icon: "♨", hue: 20,
    text: "Gain 2 Strength.", fx: { str: 2 }, up: { str: 1 } },
  { id: "sailors_knot", name: "Sailor's Knot", cost: 1, type: "power", rarity: "uncommon", icon: "∞", hue: 140,
    text: "Gain 2 Dexterity. Block from cards +2.", fx: { dex: 2 }, up: { dex: 1 } },
  { id: "moth_swarm", name: "Moth Swarm", cost: 1, type: "attack", rarity: "uncommon", icon: "🦋", hue: 300,
    text: "Deal 2 damage 3 times. Apply 1 Poison per hit.", fx: { dmg: 2, hits: 3, poisonPerHit: 1 }, up: { dmg: 1 } },
  { id: "purge_the_bilge", name: "Purge the Bilge", cost: 0, type: "skill", rarity: "uncommon", icon: "✿", hue: 165,
    text: "Remove your Weak and Vulnerable. Draw 1.", fx: { purge: true, draw: 1 }, up: { block: 4 } },

  // ---- rare ----
  { id: "ninth_bell", name: "The Ninth Bell", cost: 3, type: "attack", rarity: "rare", icon: "🔔", hue: 45,
    text: "Deal 16 damage to ALL enemies. Apply 2 Vulnerable to all.", fx: { dmg: 16, aoe: true, vuln: 2 }, up: { dmg: 6 } },
  { id: "heart_of_the_tide", name: "Heart of the Tide", cost: 2, type: "power", rarity: "rare", icon: "♥", hue: 340,
    text: "At the start of your turn, draw 1 extra card and gain 1 Energy.", fx: { powerDraw: 1, powerEnergy: 1 }, up: { powerBlock: 3 } },
  { id: "widows_fury", name: "Widow's Fury", cost: 2, type: "attack", rarity: "rare", icon: "♠", hue: 320,
    text: "Deal 7 damage 3 times.", fx: { dmg: 7, hits: 3 }, up: { dmg: 2 } },
  { id: "cathedral_wall", name: "Cathedral Wall", cost: 2, type: "skill", rarity: "rare", icon: "⛪", hue: 220,
    text: "Gain 8 Block for each card in your hand.", fx: { blockPerCard: 8 }, up: { blockPerCard: 3 } },
  { id: "second_dawn", name: "Second Dawn", cost: 2, type: "skill", rarity: "rare", icon: "🌅", hue: 30,
    text: "Heal 12 HP. Gain 10 Block. Exhaust.", fx: { heal: 12, block: 10, exhaust: true }, up: { heal: 6, block: 4 } },
  { id: "deep_current", name: "Deep Current", cost: 1, type: "power", rarity: "rare", icon: "≈", hue: 210,
    text: "Whenever you apply Poison, apply 2 more. Gain 1 Strength.", fx: { poisonBonus: 2, str: 1 }, up: { poisonBonus: 1 } },
  { id: "all_hands", name: "All Hands on Deck", cost: 1, type: "skill", rarity: "rare", icon: "⚑", hue: 60,
    text: "Draw 3 cards. Gain 2 Energy. Exhaust.", fx: { draw: 3, energy: 2, exhaust: true }, up: { draw: 1 } },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

export function starterDeck() {
  return [
    "lantern_swing", "lantern_swing", "lantern_swing", "lantern_swing",
    "tide_guard", "tide_guard", "tide_guard", "tide_guard",
    "ember_step", "bell_strike",
  ].map((id) => ({ id, upgraded: false }));
}

export function cardFx(card) {
  const base = CARD_BY_ID[card.id];
  if (!card.upgraded) return { ...base.fx };
  const fx = { ...base.fx };
  for (const [k, v] of Object.entries(base.up || {})) fx[k] = (fx[k] || 0) + v;
  return fx;
}

export function cardName(card) {
  return CARD_BY_ID[card.id].name + (card.upgraded ? "+" : "");
}

// Weighted draft pool: commons are the tide, rares are the bells.
export function draftChoices(rng, count = 3, luck = 0) {
  const pool = CARDS.filter((c) => c.rarity !== "starter");
  const weight = { common: 62, uncommon: 30, rare: 8 + luck };
  const picks = [];
  while (picks.length < count) {
    let roll = rng() * 100, rarity = "common";
    for (const r of ["rare", "uncommon", "common"]) {
      if (roll < weight[r]) { rarity = r; break; }
      roll -= weight[r];
    }
    const options = pool.filter((c) => c.rarity === rarity && !picks.includes(c.id));
    if (options.length) picks.push(options[Math.floor(rng() * options.length)].id);
  }
  return picks.map((id) => ({ id, upgraded: false }));
}
