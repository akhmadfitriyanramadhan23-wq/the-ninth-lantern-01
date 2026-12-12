// relics.js — 14 lantern charms, 6 potions and 6 tower events.
// Relic hooks are flags the combat engine checks: startBlock, startStr,
// maxEnergy, firstDraw, healAfter, goldBonus, discount, thorns, poisonStart,
// drawOnKill, blockRetain, healOnRest, rareLuck, startDex.

export const RELICS = [
  { id: "brass_key", name: "Brass Nave Key", icon: "🗝", price: 150, text: "Start each combat with 8 Block.", hook: { startBlock: 8 } },
  { id: "moth_jar", name: "Jar of Trained Moths", icon: "🦋", price: 170, text: "Enemies start each combat with 4 Poison.", hook: { poisonStart: 4 } },
  { id: "fourth_wick", name: "The Fourth Wick", icon: "🕯", price: 240, text: "Gain 1 extra Energy every turn.", hook: { maxEnergy: 1 } },
  { id: "tide_compass", name: "Tide Compass", icon: "🧭", price: 140, text: "Draw 2 extra cards on turn 1.", hook: { firstDraw: 2 } },
  { id: "abbess_teacup", name: "The Abbess's Teacup", icon: "🍵", price: 130, text: "Heal 6 HP after every combat.", hook: { healAfter: 6 } },
  { id: "salvage_hook", name: "Salvage Hook", icon: "⚓", price: 120, text: "Gain 40% more Gold from combats.", hook: { goldBonus: 0.4 } },
  { id: "merchants_bell", name: "Merchant's Bell", icon: "🔔", price: 110, text: "Everything in shops costs 25% less.", hook: { discount: 0.25 } },
  { id: "barnacle_mail", name: "Barnacle Mail", icon: "🐚", price: 160, text: "Gain 3 Thorns in every combat.", hook: { thorns: 3 } },
  { id: "iron_rosary", name: "Iron Rosary", icon: "📿", price: 150, text: "Start each combat with 1 Strength.", hook: { startStr: 1 } },
  { id: "silk_gloves", name: "Silk Rigger's Gloves", icon: "🧤", price: 150, text: "Start each combat with 1 Dexterity.", hook: { startDex: 1 } },
  { id: "hourglass", name: "Silt Hourglass", icon: "⏳", price: 190, text: "Your Block is retained between turns.", hook: { blockRetain: true } },
  { id: "crows_eye", name: "Crow's Glass Eye", icon: "👁", price: 160, text: "Card drafts offer rare verses more often.", hook: { rareLuck: 10 } },
  { id: "ember_heart", name: "Ember Heart", icon: "❤", price: 180, text: "Whenever an enemy dies, draw 1 card.", hook: { drawOnKill: 1 } },
  { id: "dry_bedroll", name: "The Only Dry Bedroll", icon: "🛏", price: 120, text: "Rest sites heal 50% more.", hook: { healOnRest: 0.5 } },
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

export function relicHooks(ownedIds) {
  const hooks = {};
  for (const id of ownedIds) {
    for (const [k, v] of Object.entries(RELIC_BY_ID[id].hook)) {
      hooks[k] = typeof v === "boolean" ? true : (hooks[k] || 0) + v;
    }
  }
  return hooks;
}

export function unownedRelic(rng, ownedIds) {
  const pool = RELICS.filter((r) => !ownedIds.includes(r.id));
  return pool.length ? pool[Math.floor(rng() * pool.length)] : null;
}

export const POTIONS = [
  { id: "ember_draught", name: "Ember Draught", icon: "🧪", price: 50, text: "Gain 2 Energy.", fx: { energy: 2 } },
  { id: "brine_tonic", name: "Brine Tonic", icon: "🍶", price: 45, text: "Heal 14 HP.", fx: { heal: 14 } },
  { id: "glass_shield", name: "Bottled Glass Shield", icon: "🫙", price: 45, text: "Gain 16 Block.", fx: { block: 16 } },
  { id: "venom_flask", name: "Venom Flask", icon: "☠", price: 55, text: "Apply 10 Poison to a random enemy.", fx: { poison: 10 } },
  { id: "bell_oil", name: "Bell Oil", icon: "🛢", price: 60, text: "Gain 2 Strength this combat.", fx: { str: 2 } },
  { id: "moth_wine", name: "Moth Wine", icon: "🍷", price: 50, text: "Draw 3 cards.", fx: { draw: 3 } },
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));

// Tower events: a small story, two or three risky choices, real consequences.
export const EVENTS = [
  { id: "floating_confessional", title: "The Floating Confessional",
    body: "A confessional bobs in the nave, curtain still drawn. Something inside whispers your name — correctly, which is worse.",
    choices: [
      { label: "Confess a small sin", detail: "Heal 16 HP", fx: { heal: 16 } },
      { label: "Confess the big one", detail: "Lose 8 HP, gain a relic", fx: { hurt: 8, relic: true } },
      { label: "Paddle on", detail: "Gain 30 Gold", fx: { gold: 30 } },
    ] },
  { id: "gear_choir", title: "The Gear Choir Rehearses",
    body: "Gears turn in four-part harmony. The conductor is a glove on a stick. It beckons: your lantern would make a fine soloist.",
    choices: [
      { label: "Sing with them", detail: "Upgrade a random card", fx: { upgradeRandom: true } },
      { label: "Oil the loudest gear", detail: "Lose 6 HP, gain 70 Gold", fx: { hurt: 6, gold: 70 } },
      { label: "Cover your ears", detail: "Nothing happens", fx: {} },
    ] },
  { id: "tide_market", title: "A Market at Low Tide",
    body: "For one hour the water drops and a market stands revealed: stalls of bottled weather, priced in memories and coin.",
    choices: [
      { label: "Buy bottled dawn", detail: "Pay 60 Gold, heal 20 HP", fx: { gold: -60, heal: 20 } },
      { label: "Sell a memory", detail: "Lose a random card, gain 90 Gold", fx: { loseCard: true, gold: 90 } },
      { label: "Just browse", detail: "Gain a potion", fx: { potion: true } },
    ] },
  { id: "ninth_stair", title: "The Stair That Counts",
    body: "Each step announces its number. The ninth step is missing, and the gap is exactly lantern-shaped.",
    choices: [
      { label: "Leap the gap", detail: "50%: gain a relic. Else lose 12 HP", fx: { gambleRelic: true } },
      { label: "Climb carefully", detail: "Heal 8 HP", fx: { heal: 8 } },
    ] },
  { id: "widows_tea", title: "Tea with the Belfry Widow's Sister",
    body: "She is not the Widow, she insists, pouring. The tea smells of copper and rain. Her smile has too much practice.",
    choices: [
      { label: "Drink deep", detail: "Gain 5 max HP, lose 5 HP", fx: { maxHp: 5, hurt: 5 } },
      { label: "Trade stories", detail: "Draft a rare verse", fx: { draftRare: true } },
      { label: "Politely leave", detail: "Gain 25 Gold", fx: { gold: 25 } },
    ] },
  { id: "sunken_library", title: "The Sunken Library",
    body: "Books swell like sponges, still legible. One is a manual for a lantern exactly like yours. The margin notes are in your handwriting.",
    choices: [
      { label: "Study the margins", detail: "Upgrade 2 random cards", fx: { upgradeRandom: 2 } },
      { label: "Take the dry book", detail: "Gain a relic, lose 6 HP", fx: { relic: true, hurt: 6 } },
      { label: "Leave them sleeping", detail: "Heal 10 HP", fx: { heal: 10 } },
    ] },
];
