// main.js — The Ninth Lantern: run state, screens and input.
// Wren climbs a drowned clocktower in three acts, drafting verses (cards),
// collecting lantern charms (relics) and reading enemy intents, until the
// Mother of Tides is beaten — or the ninth light goes dark like the eight.

import { CARD_BY_ID, draftChoices, starterDeck, cardName } from "./cards.js";
import { ACTS, ENEMIES, spawnEnemy } from "./enemies.js";
import { EVENTS, POTIONS, POTION_BY_ID, RELICS, RELIC_BY_ID, relicHooks, unownedRelic } from "./relics.js";
import { NODE_KINDS, generateActMap, nodeById, reachableNodes, seededRng, shuffle } from "./map.js";
import { combatRewards, drawCards, endPlayerTurn, healHero, livingEnemies, playCard, startCombat } from "./combat.js";
import { cardHtml, enemyFigure, esc, heroFigure, hpBar, intentBadge, statusChips } from "./render.js";

const params = new URLSearchParams(location.search);
const ui = { floaters: [], selectedTarget: null, sound: true, deckReturn: null, message: "" };
let run = null;

export function newRun(seed) {
  const rng = seededRng(seed);
  run = {
    seed, rng, hp: 80, maxHp: 80, gold: 99,
    deck: starterDeck(), relics: [], potions: ["ember_draught"],
    act: 1, map: generateActMap(rng, 1), currentNode: null,
    screen: "title", combat: null, log: [], pending: null,
    stats: { kills: 0, cardsPlayed: 0, rooms: 0, elites: 0, goldEarned: 0, turns: 0 },
  };
  say("Wren lights the ninth lantern. The water is listening.");
  return run;
}

function say(text) {
  run.log.push(text);
  if (run.log.length > 40) run.log.shift();
}

// ---------- tiny WebAudio lantern chimes (no audio files) ----------
let audioCtx = null;
function chime(freq, dur = 0.12, type = "sine", gain = 0.05) {
  if (!ui.sound) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator(), amp = audioCtx.createGain();
    osc.type = type; osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audioCtx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch { /* silence is also a sound */ }
}
const sfx = {
  card: () => chime(660, 0.1, "triangle"),
  hit: () => chime(150, 0.16, "sawtooth", 0.035),
  block: () => chime(320, 0.12, "square", 0.025),
  gold: () => { chime(990, 0.09, "triangle"); setTimeout(() => chime(1320, 0.12, "triangle"), 70); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => chime(f, 0.22, "triangle"), i * 110)),
  lose: () => [392, 311, 233].forEach((f, i) => setTimeout(() => chime(f, 0.3, "sine"), i * 160)),
};

// ---------- combat event drain: log lines + floating numbers ----------
function drainEvents() {
  if (!run.combat) return;
  for (const event of run.combat.events.splice(0)) {
    if (event.kind === "log") say(event.text);
    else ui.floaters.push({ ...event, id: Math.random() });
  }
  if (ui.floaters.length) {
    setTimeout(() => { ui.floaters = []; render(); }, 1250);
  }
}

function floaterPosition(target) {
  if (target === "hero") return { left: "13%", top: "34%" };
  const enemies = run.combat ? run.combat.enemies : [];
  const index = Math.max(0, enemies.findIndex((e) => e.uid === target));
  const spread = enemies.length <= 1 ? [68] : enemies.length === 2 ? [56, 82] : [46, 68, 88];
  return { left: (spread[index] || 68) + "%", top: (26 + (index % 2) * 7) + "%" };
}

// ---------- room flow ----------
function enterNode(node) {
  run.currentNode = node.id;
  node.done = true;
  run.stats.rooms += 1;
  ui.selectedTarget = null;
  if (node.kind === "battle" || node.kind === "elite" || node.kind === "boss") {
    if (node.kind === "elite") run.stats.elites += 1;
    startCombat(run, node.kind);
    run.screen = "combat";
    drainEvents();
  } else if (node.kind === "shop") {
    run.pending = makeShop();
    run.screen = "shop";
    say("Madame Silt weighs your gold with one eye closed.");
  } else if (node.kind === "event") {
    run.pending = { event: EVENTS[Math.floor(run.rng() * EVENTS.length)], result: null };
    run.screen = "event";
  } else if (node.kind === "rest") {
    run.pending = { mode: "choose" };
    run.screen = "rest";
  } else if (node.kind === "treasure") {
    const a = unownedRelic(run.rng, run.relics);
    const b = a ? unownedRelic(run.rng, [...run.relics, a.id]) : null;
    run.pending = { relics: [a, b].filter(Boolean) };
    run.screen = "treasure";
  }
  render();
}

function afterRoom() {
  run.pending = null;
  run.combat = null;
  if (run.hp <= 0) { run.screen = "end"; sfx.lose(); render(); return; }
  const node = nodeById(run.map, run.currentNode);
  if (node && node.kind === "boss") {
    if (run.act >= 3) { run.screen = "end"; run.wonRun = true; sfx.win(); render(); return; }
    run.act += 1;
    run.map = generateActMap(run.rng, run.act);
    run.currentNode = null;
    healHero(run, Math.round(run.maxHp * 0.25));
    say(`${ACTS[run.act - 1].name}. ${ACTS[run.act - 1].place}`);
  }
  run.screen = "map";
  render();
}

function finishCombat() {
  const kind = run.combat.kind;
  run.stats.turns += run.combat.turn;
  if (!run.combat.won) { run.screen = "end"; sfx.lose(); render(); return; }
  const hooks = relicHooks(run.relics);
  if (hooks.healAfter) healHero(run, hooks.healAfter);
  const rewards = combatRewards(run, kind);
  run.gold += rewards.gold;
  run.stats.goldEarned += rewards.gold;
  let relic = null;
  if (kind === "elite" || kind === "boss") relic = unownedRelic(run.rng, run.relics);
  if (relic) run.relics.push(relic.id);
  let potion = null;
  if (run.rng() < rewards.potionChance && run.potions.length < 3) {
    potion = POTIONS[Math.floor(run.rng() * POTIONS.length)];
    run.potions.push(potion.id);
  }
  run.pending = {
    gold: rewards.gold, relic, potion,
    cards: draftChoices(run.rng, 3, hooks.rareLuck || 0),
    boss: kind === "boss",
  };
  run.screen = "draft";
  sfx.win(); sfx.gold();
  say(`Victory. +${rewards.gold} Gold${relic ? `, and ${relic.name}` : ""}.`);
  render();
}

function makeShop() {
  const hooks = relicHooks(run.relics);
  const discount = 1 - (hooks.discount || 0);
  const price = (base) => Math.round(base * discount);
  const cards = draftChoices(run.rng, 4, hooks.rareLuck || 0)
    .map((card) => ({ card, price: price({ common: 50, uncommon: 80, rare: 150 }[CARD_BY_ID[card.id].rarity]), sold: false }));
  const relics = [];
  while (relics.length < 2) {
    const relic = unownedRelic(run.rng, [...run.relics, ...relics.map((r) => r.relic.id)]);
    if (!relic) break;
    relics.push({ relic, price: price(relic.price), sold: false });
  }
  const potions = shuffle(run.rng, POTIONS).slice(0, 2)
    .map((potion) => ({ potion, price: price(potion.price), sold: false }));
  return { cards, relics, potions, removePrice: price(75), removed: false, removing: false };
}

function applyEventFx(fx) {
  const notes = [];
  if (fx.heal) notes.push(`Healed ${healHero(run, fx.heal)} HP.`);
  if (fx.hurt) { run.hp = Math.max(1, run.hp - fx.hurt); notes.push(`Lost ${fx.hurt} HP.`); }
  if (fx.maxHp) { run.maxHp += fx.maxHp; run.hp += fx.maxHp; notes.push(`Max HP +${fx.maxHp}.`); }
  if (fx.gold) {
    if (fx.gold < 0 && run.gold < -fx.gold) { notes.push("Not enough Gold — the stallholder shrugs."); }
    else { run.gold += fx.gold; notes.push(`${fx.gold > 0 ? "Gained" : "Paid"} ${Math.abs(fx.gold)} Gold.`); }
  }
  if (fx.relic) {
    const relic = unownedRelic(run.rng, run.relics);
    if (relic) { run.relics.push(relic.id); notes.push(`Gained relic: ${relic.name}.`); }
  }
  if (fx.gambleRelic) {
    if (run.rng() < 0.5) {
      const relic = unownedRelic(run.rng, run.relics);
      if (relic) { run.relics.push(relic.id); notes.push(`The gap accepts the lantern — and returns ${relic.name}.`); }
    } else { run.hp = Math.max(1, run.hp - 12); notes.push("The stair counts you instead. Lost 12 HP."); }
  }
  if (fx.potion && run.potions.length < 3) {
    const potion = POTIONS[Math.floor(run.rng() * POTIONS.length)];
    run.potions.push(potion.id); notes.push(`Gained ${potion.name}.`);
  }
  if (fx.upgradeRandom) {
    const plain = run.deck.filter((c) => !c.upgraded);
    for (let i = 0; i < Math.min(fx.upgradeRandom === true ? 1 : fx.upgradeRandom, plain.length); i++) {
      const card = plain.splice(Math.floor(run.rng() * plain.length), 1)[0];
      card.upgraded = true; notes.push(`Upgraded ${cardName(card)}.`);
    }
  }
  if (fx.loseCard && run.deck.length > 5) {
    const [gone] = run.deck.splice(Math.floor(run.rng() * run.deck.length), 1);
    notes.push(`The memory of ${cardName(gone)} is sold.`);
  }
  if (fx.draftRare) {
    const rares = draftChoices(run.rng, 3, 60);
    run.pending = { gold: 0, relic: null, potion: null, cards: rares, fromEvent: true };
    run.screen = "draft";
    return notes.join(" ");
  }
  return notes.join(" ") || "The tower keeps its counsel.";
}

function usePotion(index) {
  const potion = POTION_BY_ID[run.potions[index]];
  if (!potion || run.screen !== "combat" || !run.combat || run.combat.over) return;
  run.potions.splice(index, 1);
  const combat = run.combat, fx = potion.fx;
  if (fx.energy) combat.energy += fx.energy;
  if (fx.heal) healHero(run, fx.heal);
  if (fx.block) combat.block += fx.block;
  if (fx.str) combat.str += fx.str;
  if (fx.poison) {
    const foes = livingEnemies(run);
    if (foes.length) foes[Math.floor(run.rng() * foes.length)].poison += fx.poison;
  }
  if (fx.draw) drawCards(run, fx.draw);
  say(`Wren drinks ${potion.name}.`);
  sfx.card();
  drainEvents();
  render();
}

function playFromHand(index) {
  const combat = run.combat;
  if (!combat || combat.over) return;
  const target = livingEnemies(run).find((e) => e.uid === ui.selectedTarget) || livingEnemies(run)[0];
  if (playCard(run, index, target)) {
    sfx.card(); setTimeout(() => sfx.hit(), 90);
    drainEvents();
    render();
    if (combat.over) setTimeout(finishCombat, 650);
  }
}

function endTurn() {
  const combat = run.combat;
  if (!combat || combat.over) return;
  endPlayerTurn(run);
  sfx.block();
  drainEvents();
  render();
  if (combat.over) setTimeout(finishCombat, 650);
}

function runScore() {
  return run.stats.kills * 40 + run.stats.rooms * 25 + run.stats.elites * 120
    + run.relics.length * 60 + run.deck.length * 8 + (run.wonRun ? 1000 + run.hp * 6 : run.act * 150);
}
function runGrade() {
  const score = runScore();
  return score >= 2400 ? "S" : score >= 1800 ? "A" : score >= 1250 ? "B" : score >= 750 ? "C" : "D";
}

// ---------- rendering ----------
function hudHtml() {
  const combat = run.combat;
  const hooks = relicHooks(run.relics);
  const energy = combat ? `${combat.energy} / ${combat.maxEnergy}` : `— / ${3 + (hooks.maxEnergy || 0)}`;
  return `
    <h1>The Ninth Lantern<small>a roguelike deckbuilder</small></h1>
    <div class="hero-card">${heroFigure()}
      <div style="flex:1"><div class="who">Wren, Lantern Keeper</div>
      <div class="role">climbing the drowned clocktower</div>
      <div class="bar"><i style="width:${(run.hp / run.maxHp) * 100}%"></i><span>${run.hp} / ${run.maxHp} HP</span></div></div>
    </div>
    <div class="stat-grid">
      <div class="stat"><small>Gold</small><b>◉ ${run.gold}</b></div>
      <div class="stat"><small>Energy</small><b>✦ ${energy}</b></div>
      <div class="stat"><small>Deck</small><b>${run.deck.length} verses</b></div>
      <div class="stat"><small>Seed</small><b>${run.seed}</b></div>
    </div>
    <div><div class="hud-title">The climb</div>
      <div id="act-pips">${ACTS.map((a) => `<span class="pip ${run.act > a.n ? "done" : run.act === a.n ? "now" : ""}">${run.act > a.n ? "✓" : a.n}</span>`).join("")}
      <span>${esc(ACTS[run.act - 1].name.replace(/^Act [IV]+ — /, ""))} · room ${run.stats.rooms + 1}</span></div></div>
    <div><div class="hud-title">Lantern charms (${run.relics.length})</div>
      <div id="relic-tray">${run.relics.length
        ? run.relics.map((id) => { const r = RELIC_BY_ID[id]; return `<span class="relic" title="${esc(r.name)} — ${esc(r.text)}"><span class="ic">${r.icon}</span>${esc(r.name)}</span>`; }).join("")
        : `<span style="color:var(--dim);font-size:12px">No charms yet — elites carry them.</span>`}</div></div>
    <div><div class="hud-title">Potions (click in combat)</div>
      <div id="potion-row">${[0, 1, 2].map((i) => {
        const potion = POTION_BY_ID[run.potions[i]];
        return `<button class="potion" data-potion="${i}" ${potion && run.screen === "combat" ? "" : "disabled"}
          title="${potion ? esc(potion.name + " — " + potion.text) : "Empty slot"}">${potion ? potion.icon + " " + esc(potion.name.split(" ")[0]) : "· empty ·"}</button>`;
      }).join("")}</div></div>
    <div class="hud-title">Tower log</div>
    <div id="log">${run.log.slice(-9).map((line) => `<div class="${line.startsWith("Turn") || line.startsWith("—") ? "sys" : ""}">${esc(line)}</div>`).join("")}</div>
    <div class="controls"><b>Click</b> card to play · <b>1–9</b> play card · <b>E</b> end turn<br>
    <b>Click enemy</b> to aim · <b>D</b> deck · <b>M</b> map</div>`;
}

function topbarHtml() {
  const titles = {
    title: ["The Drowned Clocktower", "Eight lanterns went dark. Carry the ninth to the belfry."],
    map: [ACTS[run.act - 1].name, ACTS[run.act - 1].place + " Choose a glowing room."],
    combat: [run.combat && run.combat.kind === "boss" ? "♛ Boss — " + run.combat.enemies[0].name
      : run.combat && run.combat.kind === "elite" ? "♜ Elite battle" : "⚔ Battle",
      "Read the intent badges, spend Energy, end the turn when you mean it."],
    draft: ["Victory — draft a verse", "Choose 1 of 3 cards for your deck, or skip."],
    shop: ["Madame Silt's Low-Tide Shop", "Cards, charms and potions. She also buys memories (card removal)."],
    event: ["Something in the tower…", "Every kindness here has a price."],
    rest: ["☾ A Dry Landing", "Rest, or hone a verse by lantern-light."],
    treasure: ["✦ A Relic Shrine", "Choose one lantern charm."],
    deck: ["Your deck", `${run.deck.length} verses. Upgraded verses carry a +. `],
    end: [run.wonRun ? "The Ninth Lantern Burns" : "The Ninth Light Goes Dark", "The run ends; the tower remembers."],
  };
  const [where, objective] = titles[run.screen] || titles.map;
  return `<span class="where">${esc(where)}</span><span class="objective">${esc(objective)}</span>
    <button class="top-btn" data-action="deck">Deck (${run.deck.length})</button>
    <button class="top-btn" data-action="map-view">Map</button>
    <button class="top-btn" data-action="sound">${ui.sound ? "♪ Sound on" : "♪ Muted"}</button>
    <button class="top-btn" data-action="new-run">↻ New run</button>`;
}

function combatHtml() {
  const combat = run.combat;
  const fanStep = combat.hand.length > 1 ? Math.min(5, 26 / combat.hand.length) : 0;
  const heroFighter = { block: combat.block, poison: combat.poison, vuln: combat.vuln, weak: combat.weak, str: combat.str, dex: combat.dex, thorns: combat.thorns };
  return `
  <div id="combat-row">
    <div id="hero-figure">${heroFigure()}
      <div class="foe-name">Wren</div>
      ${hpBar(run.hp, run.maxHp, "hero-hp")}
      ${statusChips(heroFighter, true)}
    </div>
    <div id="enemies">${combat.enemies.map((enemy) => `
      <div class="enemy targetable ${enemy.dead ? "dead" : ""}" data-target="${enemy.uid}"
           style="${ui.selectedTarget === enemy.uid && !enemy.dead ? "filter:drop-shadow(0 0 18px rgba(255,217,122,.85))" : ""}">
        ${intentBadge(enemy)}
        <div>${enemyFigure(enemy)}</div>
        <div class="foe-name">${esc(enemy.name)}${ui.selectedTarget === enemy.uid && !enemy.dead ? " ◎" : ""}</div>
        <div class="foe-bark">${esc(enemy.bark)}</div>
        ${hpBar(enemy.hp, enemy.maxHp)}
        ${statusChips(enemy)}
      </div>`).join("")}
    </div>
  </div>
  <div id="hand-zone">
    <div id="energy-orb"><div class="orb">${combat.energy}/${combat.maxEnergy}</div><small>ENERGY ✦</small></div>
    <div id="hand">${combat.hand.map((card, i) => cardHtml(card, {
      key: i + 1,
      disabled: CARD_BY_ID[card.id].cost > combat.energy || combat.over,
      fan: (i - (combat.hand.length - 1) / 2) * fanStep,
      attrs: `data-card="${i}"`,
    })).join("") || `<div style="color:var(--dim);font-style:italic;padding-bottom:70px">Hand empty — end the turn.</div>`}
    </div>
    <div id="turn-box">
      <button id="end-turn" data-action="end-turn" ${combat.over ? "disabled" : ""}>End Turn ⏎</button>
      <div class="piles">
        <span class="pile">Draw <b>${combat.drawPile.length}</b></span>
        <span class="pile">Discard <b>${combat.discardPile.length}</b></span>
        <span class="pile">Exhaust <b>${combat.exhaustPile.length}</b></span>
      </div>
      <div style="font-size:11.5px;color:var(--dim);margin-top:6px">Turn ${combat.turn} · ${combat.cardsPlayed} verses played</div>
    </div>
  </div>`;
}

function mapHtml() {
  const reachable = new Set(reachableNodes(run.map, run.currentNode).map((n) => n.id));
  const pos = (node) => ({ x: node.x * 100, y: 6 + (node.row / (run.map.rows.length)) * 86 });
  const edges = run.map.nodes.flatMap((node) => node.next.map((nextId) => {
    const next = nodeById(run.map, nextId);
    const a = pos(node), b = pos(next);
    const lit = reachable.has(nextId) && (node.id === run.currentNode || !run.currentNode);
    return `<line x1="${a.x}%" y1="${100 - a.y}%" x2="${b.x}%" y2="${100 - b.y}%"
      stroke="${lit ? "#ffd97a" : "rgba(140,190,200,.4)"}" stroke-width="${lit ? 3.5 : 2}" stroke-dasharray="7 6"/>`;
  })).join("");
  return `<div class="screen">
    <h2>${esc(ACTS[run.act - 1].name)}</h2>
    <p class="sub">${esc(ACTS[run.act - 1].place)} Climb to the ♛ boss. ⚔ battle · ♜ elite (relic!) · ⚖ shop · ? event · ☾ rest · ✦ relic shrine.</p>
    ${ui.mapReturn ? `<button class="ghost-btn" data-action="map-back" style="margin-bottom:8px">← Back to the room</button>` : ""}
    <div id="map-board"><svg class="edges">${edges}</svg>
      ${run.map.nodes.map((node) => {
        const p = pos(node), kind = NODE_KINDS[node.kind];
        return `<button class="map-node ${node.kind} ${reachable.has(node.id) ? "reachable" : ""} ${node.done ? "done" : ""} ${node.id === run.currentNode ? "current" : ""}"
          style="left:${p.x}%;bottom:${p.y}%;color:${kind.color}" data-node="${node.id}" ${reachable.has(node.id) ? "" : "disabled"}
          title="${kind.label}">${node.done && node.id !== run.currentNode ? "✓" : kind.icon}<small>${kind.label}</small></button>`;
      }).join("")}
    </div></div>`;
}

function draftHtml() {
  const pending = run.pending;
  return `<div class="screen"><h2>${pending.fromEvent ? "A verse surfaces" : "Victory — draft a verse"}</h2>
    <p class="sub">${pending.gold ? `+${pending.gold} Gold. ` : ""}${pending.relic ? `Relic gained: ${pending.relic.icon} ${esc(pending.relic.name)} — ${esc(pending.relic.text)} ` : ""}
    ${pending.potion ? `Potion gained: ${pending.potion.icon} ${esc(pending.potion.name)}. ` : ""}Choose 1 of 3 verses for your deck (${run.deck.length} cards), or skip to keep it lean.</p>
    <div class="offer-row">${pending.cards.map((card, i) => `<div class="offer">${cardHtml(card, { attrs: `data-draft="${i}"` })}
      <div class="price">Draft ${esc(cardName(card))}</div></div>`).join("")}</div>
    <div style="text-align:center"><button class="ghost-btn" data-action="skip-draft">Skip — keep the deck lean</button></div></div>`;
}

function shopHtml() {
  const shop = run.pending;
  return `<div class="screen"><h2>Madame Silt's Low-Tide Shop</h2>
    <p class="sub">“Coin, keeper. Or memories. I take both.” You carry ◉ ${run.gold} Gold.</p>
    <div class="offer-row">${shop.cards.map((offer, i) => `<div class="offer">
      ${cardHtml(offer.card, { disabled: offer.sold || run.gold < offer.price, attrs: `data-buy-card="${i}"` })}
      <div class="price">${offer.sold ? "Sold" : "◉ " + offer.price + " Gold"}</div></div>`).join("")}</div>
    <div class="shop-grid">
      ${shop.relics.map((offer, i) => `<div class="shop-item"><div class="ic">${offer.relic.icon}</div>
        <h4>${esc(offer.relic.name)}</h4><p>${esc(offer.relic.text)}</p>
        <button class="buy-btn" data-buy-relic="${i}" ${offer.sold || run.gold < offer.price ? "disabled" : ""}>${offer.sold ? "Sold" : "Buy ◉ " + offer.price}</button></div>`).join("")}
      ${shop.potions.map((offer, i) => `<div class="shop-item"><div class="ic">${offer.potion.icon}</div>
        <h4>${esc(offer.potion.name)}</h4><p>${esc(offer.potion.text)}</p>
        <button class="buy-btn" data-buy-potion="${i}" ${offer.sold || run.gold < offer.price || run.potions.length >= 3 ? "disabled" : ""}>${offer.sold ? "Sold" : "Buy ◉ " + offer.price}</button></div>`).join("")}
      <div class="shop-item"><div class="ic">✂</div><h4>Forget a Verse</h4>
        <p>Remove one card from your deck, forever.</p>
        <button class="buy-btn" data-action="remove-card" ${shop.removed || run.gold < shop.removePrice ? "disabled" : ""}>
        ${shop.removed ? "Forgotten" : "Remove ◉ " + shop.removePrice}</button></div>
      <div class="shop-item"><div class="ic">➤</div><h4>Climb On</h4><p>The tide is coming back in.</p>
        <button class="buy-btn" data-action="leave">Leave shop</button></div>
    </div>
    ${shop.removing ? `<div class="panel" style="margin-top:14px"><h3 style="color:var(--amber)">Choose a verse to forget</h3>
      <div class="deck-grid" style="margin-top:10px">${run.deck.map((card, i) =>
        `<span class="deck-chip">${esc(cardName(card))} (${CARD_BY_ID[card.id].cost}✦)<button data-remove-index="${i}">✕ forget</button></span>`).join("")}</div></div>` : ""}
  </div>`;
}

function eventHtml() {
  const { event, result } = run.pending;
  return `<div class="screen"><h2>${esc(event.title)}</h2>
    <div class="panel" style="max-width:760px"><p style="font-size:17px;line-height:1.55">${esc(event.body)}</p>
    ${result ? `<p style="margin:16px 0;color:var(--amber);font-size:16px">${esc(result)}</p>
      <button class="big-btn" data-action="leave">Climb on ➤</button>`
    : `<div class="choice-list" style="margin-top:16px">${event.choices.map((choice, i) =>
        `<button class="choice" data-event-choice="${i}">${esc(choice.label)}<small>${esc(choice.detail)}</small></button>`).join("")}</div>`}
    </div></div>`;
}

function restHtml() {
  const hooks = relicHooks(run.relics);
  const heal = Math.round(run.maxHp * 0.3 * (1 + (hooks.healOnRest || 0)));
  if (run.pending.mode === "upgrade") {
    return `<div class="screen"><h2>Hone a Verse</h2><p class="sub">By lantern-light, one verse becomes its better self (+).</p>
      <div class="offer-row">${run.deck.map((card, i) => card.upgraded ? "" :
        `<div class="offer">${cardHtml(card, { attrs: `data-upgrade="${i}"` })}<div class="price">Upgrade to ${esc(cardName(card))}+</div></div>`).join("")}</div>
      <div style="text-align:center"><button class="ghost-btn" data-action="rest-back">← Back</button></div></div>`;
  }
  return `<div class="screen"><h2>☾ A Dry Landing</h2>
    <p class="sub">For once, the floor is only damp. Wren sets the lantern down. HP ${run.hp} / ${run.maxHp}.</p>
    <div class="choice-list">
      <button class="choice" data-action="rest-heal">Sleep by the lantern<small>Heal ${heal} HP (30% of max)</small></button>
      <button class="choice" data-action="rest-upgrade">Hone a verse<small>Upgrade one card in your deck (+)</small></button>
    </div></div>`;
}

function treasureHtml() {
  return `<div class="screen"><h2>✦ A Relic Shrine</h2>
    <p class="sub">Two charms wait in a dry niche. The tower allows one.</p>
    <div class="shop-grid" style="max-width:640px">${run.pending.relics.map((relic, i) =>
      `<div class="shop-item"><div class="ic">${relic.icon}</div><h4>${esc(relic.name)}</h4><p>${esc(relic.text)}</p>
       <button class="buy-btn" data-treasure="${i}">Take ${esc(relic.name)}</button></div>`).join("")}
       ${run.pending.relics.length ? "" : `<div class="shop-item"><h4>Empty niche</h4><p>You carry every charm already.</p>
       <button class="buy-btn" data-action="leave">Climb on</button></div>`}
    </div></div>`;
}

function deckHtml() {
  const sorted = [...run.deck].sort((a, b) => CARD_BY_ID[a.id].cost - CARD_BY_ID[b.id].cost || cardName(a).localeCompare(cardName(b)));
  return `<div class="screen"><h2>Your Deck — ${run.deck.length} verses</h2>
    <p class="sub">${run.deck.filter((c) => c.upgraded).length} upgraded · ${run.deck.filter((c) => CARD_BY_ID[c.id].type === "attack").length} attacks ·
    ${run.deck.filter((c) => CARD_BY_ID[c.id].type === "skill").length} skills · ${run.deck.filter((c) => CARD_BY_ID[c.id].type === "power").length} powers</p>
    <div class="offer-row" style="justify-content:flex-start">${sorted.map((card) =>
      `<div class="offer">${cardHtml(card, { disabled: true })}</div>`).join("")}</div>
    <button class="big-btn" data-action="deck-back">← Back</button></div>`;
}

function titleHtml() {
  return `<div class="screen" style="text-align:center;padding-top:44px">
    <div class="title-art">🏮</div>
    <h2 style="font-size:46px">The Ninth Lantern</h2>
    <p class="sub" style="font-size:17px;max-width:720px;margin:8px auto 16px">
      A roguelike deckbuilder in a drowned clocktower. Draft verses, read enemy intents,
      stack lantern charms, and climb three acts — Flooded Nave, Gearworks, Belfry of Bells —
      to face the Mother of Tides. Death is permanent; the seed is yours to retry.</p>
    <div class="panel" style="max-width:780px;margin:0 auto 18px;text-align:left;font-size:14.5px;line-height:1.65">
      <b style="color:var(--amber)">How to play:</b> each turn you draw 5 verses and gain ✦ Energy.
      Click a card (or press <b>1–9</b>) to play it; click an enemy to aim. Intent badges show exactly
      what each foe will do — block the big hits, poison the armoured, draft cards that combo.
      Branching map rooms hold elites, shops, events, rests and relic shrines. <b>E</b> ends the turn.</div>
    <button class="big-btn" data-action="start" style="font-size:20px;padding:14px 44px">Light the Lantern — Start Run</button>
    <div class="seed-row" style="justify-content:center"><label>Seed <input id="seed-input" value="${run.seed}"></label>
    <span>same seed = same tower</span></div>
  </div>`;
}

function endHtml() {
  const won = run.wonRun;
  return `<div class="screen" style="text-align:center;padding-top:34px">
    <div class="title-art">${won ? "🏮" : "🌊"}</div>
    <h2 style="font-size:40px">${won ? "The Ninth Lantern Burns" : "The Ninth Light Goes Dark"}</h2>
    <p class="sub" style="max-width:680px;margin:8px auto">${won
      ? "The Mother of Tides bows her great head, and the belfry rings — nine bells, nine lights, the water going out like a held breath released."
      : `Wren's lantern joins the eight dark ones, somewhere in ${esc(ACTS[run.act - 1].name)}. The tower keeps the seed, if you want it back.`}</p>
    <div class="grade">${runGrade()}</div>
    <div style="color:var(--dim)">run grade · score ${runScore()} · seed ${run.seed}</div>
    <div class="stat-table" style="max-width:820px;margin:18px auto">
      <div class="stat"><b>${run.stats.kills}</b><small>Foes darkened</small></div>
      <div class="stat"><b>${run.stats.rooms}</b><small>Rooms climbed</small></div>
      <div class="stat"><b>${run.deck.length}</b><small>Verses drafted</small></div>
      <div class="stat"><b>${run.relics.length}</b><small>Lantern charms</small></div>
      <div class="stat"><b>${run.stats.elites}</b><small>Elites faced</small></div>
      <div class="stat"><b>${run.stats.cardsPlayed}</b><small>Verses played</small></div>
      <div class="stat"><b>◉ ${run.stats.goldEarned}</b><small>Gold salvaged</small></div>
      <div class="stat"><b>${run.hp}/${run.maxHp}</b><small>HP remaining</small></div>
    </div>
    <button class="big-btn" data-action="new-run">↻ New Run</button>
    <button class="ghost-btn" data-action="retry-seed">Retry seed ${run.seed}</button>
  </div>`;
}

function render() {
  document.getElementById("hud").innerHTML = hudHtml();
  document.getElementById("topbar").innerHTML = topbarHtml();
  const screens = { map: mapHtml, draft: draftHtml, shop: shopHtml, event: eventHtml,
    rest: restHtml, treasure: treasureHtml, deck: deckHtml, title: titleHtml, end: endHtml };
  document.getElementById("scene").innerHTML =
    (run.screen === "combat" ? combatHtml() : screens[run.screen]()) +
    `<div id="floaters">${ui.floaters.map((f) => {
      const p = floaterPosition(f.target);
      const frozen = params.get("shot") ? "animation-delay:-.35s;animation-play-state:paused;" : "";
      return `<span class="floater ${f.tone}" style="left:${p.left};top:${p.top};${frozen}">${esc(f.text)}</span>`;
    }).join("")}</div>`;
  const log = document.getElementById("log");
  if (log) log.scrollTop = log.scrollHeight;
  document.getElementById("status").textContent =
    `${ACTS[run.act - 1].name}. HP ${run.hp} of ${run.maxHp}. Gold ${run.gold}. Screen ${run.screen}.`;
}

// ---------- input ----------
function handleAction(action) {
  if (action === "start") { run.screen = "map"; sfx.win(); render(); }
  else if (action === "new-run") { newRun(Math.floor(Math.random() * 900000) + 100000); run.screen = "map"; render(); }
  else if (action === "retry-seed") { const seed = run.seed; newRun(seed); run.screen = "map"; render(); }
  else if (action === "sound") { ui.sound = !ui.sound; render(); }
  else if (action === "deck") { if (run.screen !== "deck") { ui.deckReturn = run.screen; run.screen = "deck"; render(); } }
  else if (action === "deck-back") { run.screen = ui.deckReturn || "map"; render(); }
  else if (action === "map-view") {
    if (run.screen === "map") return;
    ui.mapReturn = run.screen; run.screen = "map"; render();
  }
  else if (action === "map-back") { run.screen = ui.mapReturn || "map"; ui.mapReturn = null; render(); }
  else if (action === "end-turn") endTurn();
  else if (action === "skip-draft") { say("Wren leaves the verses in the water."); afterRoom(); }
  else if (action === "leave") afterRoom();
  else if (action === "remove-card") { run.pending.removing = true; render(); }
  else if (action === "rest-heal") {
    const hooks = relicHooks(run.relics);
    const healed = healHero(run, Math.round(run.maxHp * 0.3 * (1 + (hooks.healOnRest || 0))));
    say(`Wren sleeps. +${healed} HP.`);
    afterRoom();
  }
  else if (action === "rest-upgrade") { run.pending.mode = "upgrade"; render(); }
  else if (action === "rest-back") { run.pending.mode = "choose"; render(); }
}

document.addEventListener("click", (event) => {
  const el = event.target.closest("[data-action],[data-card],[data-node],[data-target],[data-draft]," +
    "[data-buy-card],[data-buy-relic],[data-buy-potion],[data-remove-index],[data-event-choice]," +
    "[data-upgrade],[data-treasure],[data-potion]");
  if (!el) return;
  const data = el.dataset;
  if (data.action) return handleAction(data.action);
  if (data.card !== undefined) return playFromHand(Number(data.card));
  if (data.potion !== undefined) return usePotion(Number(data.potion));
  if (data.target) { ui.selectedTarget = data.target; sfx.block(); return render(); }
  if (data.node) {
    const node = nodeById(run.map, data.node);
    const choosing = !run.combat && !run.pending;
    if (node && choosing && reachableNodes(run.map, run.currentNode).some((n) => n.id === node.id)) enterNode(node);
    return;
  }
  if (data.draft !== undefined) {
    const card = run.pending.cards[Number(data.draft)];
    run.deck.push(card);
    say(`Drafted ${cardName(card)} — deck now ${run.deck.length} verses.`);
    sfx.gold();
    return afterRoom();
  }
  if (data.buyCard !== undefined) {
    const offer = run.pending.cards[Number(data.buyCard)];
    if (!offer.sold && run.gold >= offer.price) {
      run.gold -= offer.price; offer.sold = true; run.deck.push(offer.card);
      say(`Bought ${cardName(offer.card)} for ${offer.price} Gold.`); sfx.gold(); render();
    }
    return;
  }
  if (data.buyRelic !== undefined) {
    const offer = run.pending.relics[Number(data.buyRelic)];
    if (!offer.sold && run.gold >= offer.price) {
      run.gold -= offer.price; offer.sold = true; run.relics.push(offer.relic.id);
      say(`Bought ${offer.relic.name}.`); sfx.gold(); render();
    }
    return;
  }
  if (data.buyPotion !== undefined) {
    const offer = run.pending.potions[Number(data.buyPotion)];
    if (!offer.sold && run.gold >= offer.price && run.potions.length < 3) {
      run.gold -= offer.price; offer.sold = true; run.potions.push(offer.potion.id);
      say(`Bought ${offer.potion.name}.`); sfx.gold(); render();
    }
    return;
  }
  if (data.removeIndex !== undefined) {
    const [gone] = run.deck.splice(Number(data.removeIndex), 1);
    run.gold -= run.pending.removePrice;
    run.pending.removed = true; run.pending.removing = false;
    say(`Madame Silt pockets the memory of ${cardName(gone)}.`);
    return render();
  }
  if (data.eventChoice !== undefined) {
    const choice = run.pending.event.choices[Number(data.eventChoice)];
    say(`${run.pending.event.title}: ${choice.label}.`);
    const result = applyEventFx(choice.fx);
    if (run.screen === "draft") return render();
    run.pending.result = result;
    say(result);
    return render();
  }
  if (data.upgrade !== undefined) {
    const card = run.deck[Number(data.upgrade)];
    card.upgraded = true;
    say(`Honed ${cardName(card)} by lantern-light.`);
    sfx.win();
    return afterRoom();
  }
  if (data.treasure !== undefined) {
    const relic = run.pending.relics[Number(data.treasure)];
    run.relics.push(relic.id);
    say(`Took ${relic.name} from the shrine.`);
    sfx.gold();
    return afterRoom();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.target.tagName === "INPUT") {
    if (event.key === "Enter") {
      const seed = parseInt(event.target.value, 10);
      if (Number.isFinite(seed)) { newRun(seed); run.screen = "map"; render(); }
    }
    return;
  }
  const key = event.key.toLowerCase();
  if (run.screen === "combat" && /^[1-9]$/.test(key)) playFromHand(Number(key) - 1);
  else if (run.screen === "combat" && (key === "e" || key === " ")) { event.preventDefault(); endTurn(); }
  else if (key === "d") handleAction(run.screen === "deck" ? "deck-back" : "deck");
  else if (key === "m") handleAction("map-view");
  else if (key === "escape" && run.screen === "deck") handleAction("deck-back");
});

// ---------- screenshot staging (?shot=1..4): dense mid-run moments ----------
function stageShot(shot) {
  // A believable mid-run Wren: drafted deck, charms, potions, scars.
  run.deck = [
    ...starterDeck(),
    { id: "choir_of_nails", upgraded: true }, { id: "venom_ledger", upgraded: false },
    { id: "glasshouse_ward", upgraded: false }, { id: "storm_lantern", upgraded: true },
    { id: "moth_swarm", upgraded: false }, { id: "chart_the_dark", upgraded: false },
    { id: "lantern_flare", upgraded: false }, { id: "iron_wick", upgraded: false },
  ];
  run.relics = ["brass_key", "moth_jar", "fourth_wick", "tide_compass", "barnacle_mail"];
  run.potions = ["ember_draught", "venom_flask", "brine_tonic"];
  run.gold = 187;
  run.stats = { kills: 14, cardsPlayed: 96, rooms: 11, elites: 2, goldEarned: 640, turns: 58 };

  if (shot === "2") {
    run.act = 2; run.hp = 57;
    run.map = generateActMap(run.rng, 2);
    const path = [run.map.rows[0][1], null, null, null];
    path[1] = nodeById(run.map, path[0].next[0]);
    path[2] = nodeById(run.map, path[1].next[0]);
    path[3] = nodeById(run.map, path[2].next[0]);
    for (const node of path.slice(0, 3)) node.done = true;
    run.currentNode = path[2].id;
    run.screen = "map";
    say("Act II — the Gearworks. Cogmother Vex is stamping quotas somewhere above.");
    say("Chose the elite road: relics are worth the bruises.");
    return;
  }
  if (shot === "3") {
    run.act = 2; run.hp = 63; run.gold = 214; run.potions = ["ember_draught"];
    run.pending = makeShop();
    run.pending.cards[0] = { card: { id: "ninth_bell", upgraded: false }, price: 150, sold: false };
    run.screen = "shop";
    say("Madame Silt: “The Ninth Bell, keeper. It rings itself.”");
    return;
  }
  if (shot === "4") {
    run.act = 3; run.hp = 48; run.maxHp = 85; run.gold = 96;
    run.relics.push("hourglass", "ember_heart");
    startCombat(run, "boss");
    const combat = run.combat, boss = combat.enemies[0];
    combat.turn = 6; combat.energy = 3; combat.block = 14; combat.str = 3; combat.thorns = 3; combat.cardsPlayed = 23;
    boss.hp = 121; boss.poison = 9; boss.vuln = 2; boss.str = 3; boss.moveIndex = 2;
    combat.hand = [
      { id: "ninth_bell", upgraded: true }, { id: "widows_fury", upgraded: false },
      { id: "cathedral_wall", upgraded: false }, { id: "venom_ledger", upgraded: true },
      { id: "ember_step", upgraded: false }, { id: "all_hands", upgraded: false },
    ];
    ui.selectedTarget = boss.uid;
    run.screen = "combat";
    say("Turn 6 — the Mother of Tides raises all nine bells at once.");
    say("Poison ticks for 9. Her Flurry intent reads 12×3 — block or end it.");
    ui.floaters = [
      { target: boss.uid, text: "-24", tone: "dmg" },
      { target: "hero", text: "+14 Block", tone: "block" },
    ];
    return;
  }
  // shot=1 (cover): Act II elite, mid-combat, everything on screen at once.
  run.act = 2; run.hp = 54;
  startCombat(run, "elite");
  const combat = run.combat;
  if (combat.enemies.length === 1) {
    // Guarantee the two-foe staging the cover wants: Vex plus her hound.
    combat.enemies.push(spawnEnemy(ENEMIES.find((e) => e.id === "rivet_hound"), run.rng, 2));
  }
  combat.turn = 4; combat.energy = 2; combat.block = 11; combat.str = 2; combat.thorns = 3; combat.cardsPlayed = 17;
  combat.poison = 2;
  combat.enemies[0].hp = Math.round(combat.enemies[0].maxHp * 0.58);
  combat.enemies[0].poison = 7; combat.enemies[0].vuln = 2; combat.enemies[0].moveIndex = 2;
  if (combat.enemies[1]) {
    combat.enemies[1].hp = Math.round(combat.enemies[1].maxHp * 0.74);
    combat.enemies[1].weak = 1; combat.enemies[1].block = 8; combat.enemies[1].moveIndex = 0;
  }
  combat.hand = [
    { id: "choir_of_nails", upgraded: true }, { id: "glasshouse_ward", upgraded: false },
    { id: "moth_swarm", upgraded: false }, { id: "chart_the_dark", upgraded: false },
    { id: "lantern_swing", upgraded: true }, { id: "venom_ledger", upgraded: false },
  ];
  combat.drawPile = run.deck.slice(0, 7);
  combat.discardPile = run.deck.slice(7, 12);
  ui.selectedTarget = combat.enemies[0].uid;
  run.screen = "combat";
  say("Turn 4 — Cogmother Vex stamps a quota on the floor. It has your name on it.");
  say("Choir of Nails+ dealt 20. Poison ticks for 7. Intent: Attack 19.");
  ui.floaters = [
    { target: combat.enemies[0].uid, text: "-20", tone: "dmg" },
    { target: "hero", text: "+11 Block", tone: "block" },
  ];
}

// ---------- boot ----------
const seedParam = parseInt(params.get("seed") || "", 10);
newRun(Number.isFinite(seedParam) ? seedParam : 20261212);
const shot = params.get("shot");
if (shot) stageShot(shot);
render();
