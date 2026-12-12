// combat.js — the turn engine: energy, hands, intents, statuses, powers.
// Pure state transitions; main.js renders and animates what happens here.
// Every notable moment is pushed to combat.events for damage numbers & log.

import { CARD_BY_ID, cardFx, cardName } from "./cards.js";
import { encounterFor, spawnEnemy } from "./enemies.js";
import { relicHooks } from "./relics.js";
import { shuffle } from "./map.js";

export function startCombat(run, kind) {
  const hooks = relicHooks(run.relics);
  const enemies = encounterFor(run.rng, run.act, kind).map((t) => spawnEnemy(t, run.rng, run.act));
  const combat = {
    kind, enemies, turn: 0, energy: 0, maxEnergy: 3 + (hooks.maxEnergy || 0),
    drawPile: shuffle(run.rng, run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    block: hooks.startBlock || 0, str: hooks.startStr || 0, dex: hooks.startDex || 0,
    vuln: 0, weak: 0, poison: 0, thorns: hooks.thorns || 0,
    powerBlock: 0, powerDraw: 0, powerEnergy: 0, poisonBonus: 0,
    retainBlock: !!hooks.blockRetain, events: [], over: false, won: false,
    cardsPlayed: 0, damageDealt: 0,
  };
  for (const enemy of enemies) enemy.poison += hooks.poisonStart || 0;
  run.combat = combat;
  logEvent(combat, `— ${enemies.map((e) => e.name).join(" & ")} —`);
  for (const enemy of enemies) logEvent(combat, enemy.bark);
  beginPlayerTurn(run, true);
  return combat;
}

export function logEvent(combat, text) {
  combat.events.push({ kind: "log", text });
}

export function floater(combat, target, text, tone) {
  combat.events.push({ kind: "floater", target, text, tone });
}

export function drawCards(run, count) {
  const combat = run.combat;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= 10) return;
    if (!combat.drawPile.length) {
      if (!combat.discardPile.length) return;
      combat.drawPile = shuffle(run.rng, combat.discardPile);
      combat.discardPile = [];
      logEvent(combat, "Discard shuffled into the draw pile.");
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

export function beginPlayerTurn(run, first = false) {
  const combat = run.combat;
  const hooks = relicHooks(run.relics);
  combat.turn += 1;
  if (!first && !combat.retainBlock) combat.block = 0;
  combat.retainBlock = !!hooks.blockRetain;
  combat.energy = combat.maxEnergy + combat.powerEnergy;
  if (combat.poison > 0) {
    hurtHero(run, combat.poison, "Poison");
    combat.poison = Math.max(0, combat.poison - 1);
  }
  if (combat.powerBlock) gainBlock(run, combat.powerBlock);
  const draw = 5 + combat.powerDraw + (first ? (hooks.firstDraw || 0) : 0);
  drawCards(run, draw);
  logEvent(combat, `Turn ${combat.turn} — your move, keeper.`);
}

export function gainBlock(run, amount) {
  const combat = run.combat;
  const total = amount + combat.dex;
  combat.block += total;
  floater(combat, "hero", `+${total} Block`, "block");
}

export function hurtHero(run, amount, source = "") {
  const combat = run.combat;
  let left = amount;
  const blocked = Math.min(combat.block, left);
  combat.block -= blocked;
  left -= blocked;
  if (left > 0) {
    run.hp -= left;
    floater(combat, "hero", `-${left} HP`, "hurt");
    logEvent(combat, `${source || "The tower"} hits Wren for ${left}${blocked ? ` (${blocked} blocked)` : ""}.`);
  } else if (amount > 0) {
    floater(combat, "hero", "Blocked!", "block");
    logEvent(combat, `Wren's Block swallows ${source || "the blow"} whole.`);
  }
  if (run.hp <= 0) { run.hp = 0; combat.over = true; combat.won = false; }
  return left;
}

export function hurtEnemy(run, enemy, amount, label = "") {
  const combat = run.combat;
  let dmg = amount;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  dmg -= blocked;
  enemy.hp -= dmg;
  combat.damageDealt += dmg;
  floater(combat, enemy.uid, dmg > 0 ? `-${dmg}` : "Blocked", dmg > 0 ? "dmg" : "block");
  if (label) logEvent(combat, `${label} deals ${dmg} to ${enemy.name}${blocked ? ` (${blocked} blocked)` : ""}.`);
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.dead = true;
    run.stats.kills += 1;
    logEvent(combat, `${enemy.name} goes dark.`);
    floater(combat, enemy.uid, "DARK!", "kill");
    const hooks = relicHooks(run.relics);
    if (hooks.drawOnKill) drawCards(run, hooks.drawOnKill);
  }
  checkVictory(run);
  return dmg;
}

export function checkVictory(run) {
  const combat = run.combat;
  if (!combat.over && combat.enemies.every((e) => e.dead)) {
    combat.over = true;
    combat.won = true;
  }
}

export function livingEnemies(run) {
  return run.combat.enemies.filter((e) => !e.dead);
}

export function applyPoison(run, enemy, amount) {
  const total = amount + run.combat.poisonBonus;
  enemy.poison += total;
  floater(run.combat, enemy.uid, `☣ ${total} Poison`, "poison");
}

// Play hand[index] at target (an enemy object, or null for untargeted cards).
export function playCard(run, index, target) {
  const combat = run.combat;
  const card = combat.hand[index];
  if (!card || combat.over) return false;
  const base = CARD_BY_ID[card.id];
  if (base.cost > combat.energy) return false;
  const fx = cardFx(card);
  const needsTarget = !fx.aoe && (fx.dmg || fx.poison || fx.vuln || fx.weak || fx.dmgPerPoison || fx.poisonPerHit);
  const foe = target && !target.dead ? target : livingEnemies(run)[0];
  if (needsTarget && !foe) return false;

  combat.energy -= base.cost;
  combat.hand.splice(index, 1);
  combat.cardsPlayed += 1;
  run.stats.cardsPlayed += 1;
  const name = cardName(card);
  logEvent(combat, `Wren plays ${name}.`);
  floater(combat, "hero", name, "card");

  const targets = fx.aoe ? livingEnemies(run) : foe ? [foe] : [];
  if (fx.dmgPerPoison && foe) hurtEnemy(run, foe, foe.poison * fx.dmgPerPoison, name);
  if (fx.dmg) {
    const hits = fx.hits || 1;
    for (let h = 0; h < hits; h++) {
      for (const t of [...targets]) {
        if (!t.dead) hurtEnemy(run, t, Math.max(0, fx.dmg + combat.str - (combat.weak > 0 ? Math.floor((fx.dmg + combat.str) * 0.25) : 0)), h === 0 ? name : "");
        if (fx.poisonPerHit && !t.dead) applyPoison(run, t, fx.poisonPerHit);
      }
    }
  }
  for (const t of targets) {
    if (t.dead) continue;
    if (fx.poison) applyPoison(run, t, fx.poison);
    if (fx.vuln) { t.vuln += fx.vuln; floater(combat, t.uid, `Vulnerable ${fx.vuln}`, "debuff"); }
    if (fx.weak) { t.weak += fx.weak; floater(combat, t.uid, `Weak ${fx.weak}`, "debuff"); }
  }
  if (fx.block) gainBlock(run, fx.block);
  if (fx.blockPerCard) gainBlock(run, fx.blockPerCard * (combat.hand.length + 1));
  if (fx.retainBlock) combat.retainBlock = true;
  if (fx.thorns) { combat.thorns += fx.thorns; floater(combat, "hero", `Thorns ${combat.thorns}`, "buff"); }
  if (fx.str) { combat.str += fx.str; floater(combat, "hero", `+${fx.str} Strength`, "buff"); }
  if (fx.dex) { combat.dex += fx.dex; floater(combat, "hero", `+${fx.dex} Dexterity`, "buff"); }
  if (fx.powerBlock) combat.powerBlock += fx.powerBlock;
  if (fx.powerDraw) combat.powerDraw += fx.powerDraw;
  if (fx.powerEnergy) combat.powerEnergy += fx.powerEnergy;
  if (fx.poisonBonus) combat.poisonBonus += fx.poisonBonus;
  if (fx.heal) healHero(run, fx.heal);
  if (fx.gold) { run.gold += fx.gold; floater(combat, "hero", `+${fx.gold} Gold`, "gold"); }
  if (fx.selfHurt) hurtHero(run, fx.selfHurt, name);
  if (fx.purge) { combat.weak = 0; combat.vuln = 0; floater(combat, "hero", "Cleansed", "buff"); }
  if (fx.copyHand && combat.hand.length) {
    const copy = { ...combat.hand[Math.floor(run.rng() * combat.hand.length)] };
    combat.hand.push(copy);
    logEvent(combat, `The tidepool reflects ${cardName(copy)} into your hand.`);
  }
  if (fx.energy) combat.energy += fx.energy;
  if (fx.drawIfBlock && combat.block > 0) drawCards(run, fx.drawIfBlock);
  if (fx.draw) drawCards(run, fx.draw);

  if (base.type === "power" || fx.exhaust) combat.exhaustPile.push(card);
  else combat.discardPile.push(card);
  checkVictory(run);
  return true;
}

export function healHero(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  if (run.combat) floater(run.combat, "hero", `+${run.hp - before} HP`, "heal");
  return run.hp - before;
}

export function enemyIntent(enemy) {
  const move = enemy.moves[enemy.moveIndex % enemy.moves.length];
  let amount = move.amount;
  if (move.kind === "attack" || move.kind === "multi") {
    amount += enemy.str;
    if (enemy.weak > 0) amount = Math.floor(amount * 0.75);
  }
  return { ...move, amount, hits: move.hits || 1 };
}

export function intentText(enemy) {
  const intent = enemyIntent(enemy);
  const icons = { attack: "⚔", multi: "⚔", block: "🛡", buff: "⬆", debuff: "⬇", poison: "☣", heal: "✚", summon: "✦" };
  const detail = intent.kind === "multi" ? `${intent.amount}×${intent.hits}`
    : intent.kind === "attack" ? `${intent.amount}` : `${intent.amount}`;
  return { icon: icons[intent.kind] || "?", detail, kind: intent.kind };
}

// End the player turn: discard hand, enemies act on their intents, poison ticks.
export function endPlayerTurn(run) {
  const combat = run.combat;
  if (combat.over) return;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  for (const enemy of livingEnemies(run)) {
    if (combat.over) break;
    if (enemy.poison > 0) {
      enemy.hp -= enemy.poison;
      floater(combat, enemy.uid, `☣ -${enemy.poison}`, "poison");
      logEvent(combat, `Poison eats ${enemy.name} for ${enemy.poison}.`);
      enemy.poison = Math.max(0, enemy.poison - 1);
      if (enemy.hp <= 0 && !enemy.dead) {
        enemy.dead = true; run.stats.kills += 1;
        logEvent(combat, `${enemy.name} dissolves into green dark.`);
        floater(combat, enemy.uid, "DARK!", "kill");
        continue;
      }
    }
    enemy.block = 0;
    const intent = enemyIntent(enemy);
    enemy.moveIndex += 1;
    if (intent.kind === "attack" || intent.kind === "multi") {
      for (let h = 0; h < intent.hits; h++) {
        hurtHero(run, intent.amount, enemy.name);
        if (combat.thorns > 0 && !enemy.dead) hurtEnemy(run, enemy, combat.thorns, "Thorns");
        if (combat.over) break;
      }
    } else if (intent.kind === "block") {
      enemy.block += intent.amount;
      floater(combat, enemy.uid, `+${intent.amount} Block`, "block");
      logEvent(combat, `${enemy.name} guards itself.`);
    } else if (intent.kind === "buff") {
      enemy.str += intent.amount;
      floater(combat, enemy.uid, `+${intent.amount} Strength`, "buff");
      logEvent(combat, `${enemy.name} rallies (+${intent.amount} Strength).`);
    } else if (intent.kind === "debuff") {
      combat.weak += intent.amount;
      floater(combat, "hero", `Weak ${intent.amount}`, "debuff");
      logEvent(combat, `${enemy.name} curses Wren: Weak ${intent.amount}.`);
    } else if (intent.kind === "poison") {
      combat.poison += intent.amount;
      floater(combat, "hero", `☣ ${intent.amount} Poison`, "poison");
      logEvent(combat, `${enemy.name} spits venom: ${intent.amount} Poison.`);
    } else if (intent.kind === "heal") {
      enemy.hp = Math.min(enemy.maxHp, enemy.hp + intent.amount);
      floater(combat, enemy.uid, `+${intent.amount} HP`, "heal");
      logEvent(combat, `${enemy.name} mends itself.`);
    }
    if (enemy.vuln > 0) enemy.vuln -= 1;
    if (enemy.weak > 0) enemy.weak -= 1;
  }
  if (combat.vuln > 0) combat.vuln -= 1;
  if (combat.weak > 0) combat.weak -= 1;
  checkVictory(run);
  if (!combat.over) beginPlayerTurn(run);
}

export function combatRewards(run, kind) {
  const hooks = relicHooks(run.relics);
  const base = kind === "boss" ? 90 : kind === "elite" ? 55 : 22;
  const gold = Math.round((base + Math.floor(run.rng() * 18)) * (1 + (hooks.goldBonus || 0)));
  return { gold, potionChance: kind === "battle" ? 0.35 : 0.7 };
}
