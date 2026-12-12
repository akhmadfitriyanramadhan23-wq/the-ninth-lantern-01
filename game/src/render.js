// render.js — how the tower looks: procedural SVG figures for Wren and the
// drowned congregation, parchment cards, intent badges and status chips.
// No image files: every figure is drawn from its shape + hue at runtime.

import { CARD_BY_ID, RARITY_COLORS, cardName } from "./cards.js";
import { intentText } from "./combat.js";

export function esc(text) {
  return String(text).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

// Wren, keeper of the ninth lantern: hooded, brass lamp held high.
export function heroFigure() {
  return `<svg viewBox="0 0 150 210" aria-label="Wren the lantern keeper">
    <defs><radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fff3c4"/><stop offset="55%" stop-color="#f2b64f"/><stop offset="100%" stop-color="#f2b64f" stop-opacity="0"/>
    </radialGradient></defs>
    <circle cx="112" cy="52" r="44" fill="url(#lampGlow)" opacity=".85"/>
    <path d="M45 205 L58 92 Q75 74 92 92 L105 205 Q75 194 45 205Z" fill="#14505e"/>
    <path d="M58 92 Q75 74 92 92 L97 150 Q75 140 53 150Z" fill="#1d6a7a"/>
    <path d="M52 96 Q75 52 98 96 Q75 84 52 96Z" fill="#0d3540"/>
    <circle cx="75" cy="84" r="15" fill="#f0c8a0"/>
    <path d="M60 80 Q75 62 90 80 L90 70 Q75 56 60 70Z" fill="#2b1d3a"/>
    <circle cx="69" cy="85" r="2.4" fill="#231603"/><circle cx="81" cy="85" r="2.4" fill="#231603"/>
    <path d="M92 104 Q108 88 110 68" stroke="#f0c8a0" stroke-width="8" fill="none" stroke-linecap="round"/>
    <rect x="100" y="36" width="24" height="34" rx="5" fill="#3a2a10" stroke="#f2b64f" stroke-width="2.5"/>
    <rect x="105" y="42" width="14" height="22" rx="3" fill="#ffe9a8"/>
    <path d="M112 36 v-8 M104 28 h16" stroke="#f2b64f" stroke-width="3" stroke-linecap="round"/>
    <path d="M58 150 h34" stroke="#f2b64f" stroke-width="4"/>
    <ellipse cx="75" cy="206" rx="34" ry="5" fill="rgba(0,0,0,.45)"/>
  </svg>`;
}

// One silhouette family per shape, tinted by the enemy's hue. Eyes always
// glow: in a drowned tower, that is how you know it is looking back.
const SHAPE_EXTRAS = {
  crab: `<path d="M18 118 q-22-26 4-40 q18 14 8 34Z M182 118 q22-26-4-40 q-18 14-8 34Z" fill="HUE2"/>
         <path d="M40 160 l-24 18 M62 168 l-14 22 M160 160 l24 18 M138 168 l14 22" stroke="HUE2" stroke-width="9" stroke-linecap="round"/>`,
  eel: `<path d="M100 30 q46 40 8 78 q-34 34 6 66" stroke="HUE2" stroke-width="34" fill="none" stroke-linecap="round"/>`,
  wraith: `<path d="M52 176 q10-18 22 0 q12-18 24 0 q12-18 24 0 q12-18 26 0 l0 14 l-96 0Z" fill="HUE2"/>`,
  rat: `<circle cx="52" cy="52" r="17" fill="HUE2"/><circle cx="148" cy="52" r="17" fill="HUE2"/>
        <path d="M168 168 q44 6 34-34" stroke="#d99a8a" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  ghoul: `<circle cx="100" cy="118" r="34" fill="none" stroke="#e8dcc0" stroke-width="9" stroke-dasharray="12 8"/>
          <path d="M100 84 v68 M66 118 h68" stroke="#e8dcc0" stroke-width="6"/>`,
  moth: `<path d="M84 92 Q8 40 22 118 Q30 162 86 138Z M116 92 Q192 40 178 118 Q170 162 114 138Z" fill="HUE2" opacity=".9"/>`,
  organist: `<path d="M34 40 v120 M58 26 v134 M142 26 v134 M166 40 v120" stroke="#d8c9a0" stroke-width="13" stroke-linecap="round"/>`,
  hound: `<path d="M56 60 l-16-34 34 14 M144 60 l16-34-34 14" fill="HUE2"/>
          <path d="M76 128 h48 l-8 26 h-32Z" fill="#e8dcc0"/>`,
  bats: `<path d="M20 60 q24-22 44 0 q-22 6-44 0 M136 44 q24-22 44 0 q-22 6-44 0 M66 26 q20-18 38 0 q-19 5-38 0" fill="HUE2"/>`,
  priest: `<path d="M100 14 l20 40 h-40Z" fill="#e8dcc0"/><path d="M100 96 v56 M78 118 h44" stroke="#ffd97a" stroke-width="7"/>`,
  gargoyle: `<path d="M60 56 q-40-34-52 6 q30 10 52 8 M140 56 q40-34 52 6 q-30 10-52 8" fill="HUE2"/>
             <path d="M70 44 l-8-26 24 16 M130 44 l8-26-24 16" fill="HUE2"/>`,
  keeper: `<rect x="150" y="84" width="26" height="38" rx="5" fill="#223" stroke="#9db8b4" stroke-width="2.5"/>
           <rect x="156" y="91" width="14" height="24" fill="#5a6d6a"/>`,
  knight: `<path d="M100 18 l30 22 v34 h-60 v-34Z" fill="#b9cdd6"/><path d="M100 30 v44 M82 52 h36" stroke="#33505e" stroke-width="7"/>
           <path d="M158 92 l34 66 M192 92 l-34 66" stroke="#d8e6ec" stroke-width="8" stroke-linecap="round"/>`,
  cogmother: `<circle cx="100" cy="104" r="58" fill="none" stroke="HUE2" stroke-width="20" stroke-dasharray="16 11"/>
              <circle cx="100" cy="104" r="26" fill="none" stroke="#e8dcc0" stroke-width="8"/>`,
  widow: `<path d="M48 44 q52-40 104 0 l8 74 q-60-26-120 0Z" fill="rgba(20,8,26,.75)"/>
          <path d="M36 150 q-30 30-12 48 M164 150 q30 30 12 48" stroke="HUE2" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  abbess: `<path d="M52 66 q48-58 96 0 l-6 44 q-42-20-84 0Z" fill="#e8f2f0"/>
           <path d="M100 108 v58 M76 132 h48" stroke="#ffd97a" stroke-width="8"/>`,
  engine: `<circle cx="100" cy="106" r="66" fill="none" stroke="HUE2" stroke-width="24" stroke-dasharray="20 13"/>
           <circle cx="100" cy="106" r="34" fill="#7a1d14"/><circle cx="100" cy="106" r="18" fill="#ffb199"/>`,
  mother: `<path d="M30 168 q24-34 44-6 q20-40 44-8 q22-34 52 14 l0 22 l-140 0Z" fill="HUE2"/>
           <path d="M56 52 q44-46 88 0" stroke="#ffd97a" stroke-width="6" fill="none"/>
           <circle cx="56" cy="52" r="7" fill="#ffd97a"/><circle cx="100" cy="30" r="8" fill="#ffd97a"/><circle cx="144" cy="52" r="7" fill="#ffd97a"/>`,
};

export function enemyFigure(enemy) {
  const hue = enemy.hue;
  const body = `hsl(${hue} 42% 30%)`;
  const dark = `hsl(${hue} 48% 18%)`;
  const light = `hsl(${hue} 62% 52%)`;
  const extras = (SHAPE_EXTRAS[enemy.shape] || "").replaceAll("HUE2", light);
  const tall = enemy.scale > 1.3;
  return `<svg viewBox="0 0 200 205" style="height:${Math.round(205 * enemy.scale)}px" aria-label="${esc(enemy.name)}">
    <ellipse cx="100" cy="196" rx="62" ry="8" fill="rgba(0,0,0,.5)"/>
    ${extras}
    <path d="M100 ${tall ? 22 : 38} Q152 44 156 112 Q158 172 128 190 L72 190 Q42 172 44 112 Q48 44 100 ${tall ? 22 : 38}Z" fill="${body}"/>
    <path d="M100 ${tall ? 22 : 38} Q152 44 156 112 Q140 84 100 82 Q60 84 44 112 Q48 44 100 ${tall ? 22 : 38}Z" fill="${dark}" opacity=".75"/>
    <circle cx="80" cy="96" r="7" fill="#ffd97a"/><circle cx="120" cy="96" r="7" fill="#ffd97a"/>
    <circle cx="80" cy="96" r="3" fill="#231603"/><circle cx="120" cy="96" r="3" fill="#231603"/>
    <path d="M76 130 q24 14 48 0" stroke="#0a1418" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M84 134 l5 12 6-11 M106 135 l5 11 6-12" fill="#e8f2f0"/>
    <path d="M58 150 q42 18 84 0" stroke="${light}" stroke-width="5" fill="none" opacity=".7"/>
  </svg>`;
}

export function statusChips(fighter, isHero = false) {
  const chips = [];
  if (fighter.block > 0) chips.push(`<span class="chip block">🛡 Block ${fighter.block}</span>`);
  if (fighter.poison > 0) chips.push(`<span class="chip poison">☣ Poison ${fighter.poison}</span>`);
  if (fighter.vuln > 0) chips.push(`<span class="chip vuln">Vulnerable ${fighter.vuln}</span>`);
  if (fighter.weak > 0) chips.push(`<span class="chip weak">Weak ${fighter.weak}</span>`);
  if (fighter.str > 0) chips.push(`<span class="chip str">⬆ Strength ${fighter.str}</span>`);
  if (isHero && fighter.dex > 0) chips.push(`<span class="chip str">Dexterity ${fighter.dex}</span>`);
  if (isHero && fighter.thorns > 0) chips.push(`<span class="chip thorns">Thorns ${fighter.thorns}</span>`);
  return `<div class="chips">${chips.join("")}</div>`;
}

export function intentBadge(enemy) {
  if (enemy.dead) return `<div class="intent guard">✦ dark</div>`;
  const intent = intentText(enemy);
  const cls = intent.kind === "block" || intent.kind === "heal" ? "guard"
    : intent.kind === "buff" ? "buff"
    : intent.kind === "debuff" || intent.kind === "poison" ? "curse" : "";
  const label = { attack: "Attack", multi: "Flurry", block: "Guard", buff: "Rally", debuff: "Curse", poison: "Venom", heal: "Mend" }[intent.kind];
  return `<div class="intent ${cls}" title="Next move">${intent.icon} ${label} ${intent.detail}</div>`;
}

export function hpBar(hp, maxHp, cls = "") {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar ${cls}"><i style="width:${pct}%"></i><span>${Math.max(0, hp)} / ${maxHp} HP</span></div>`;
}

// One parchment verse card. `key` shows the keyboard shortcut in hand.
export function cardHtml(card, { key = null, disabled = false, fan = 0, attrs = "" } = {}) {
  const base = CARD_BY_ID[card.id];
  const rotate = fan ? `transform: rotate(${fan}deg) translateY(${Math.abs(fan) * 1.6}px);` : "";
  return `<button class="card ${base.rarity}" style="${rotate}" ${disabled ? "disabled" : ""} ${attrs}
      title="${esc(cardName(card))} — ${esc(base.text)}">
    <span class="cost">${base.cost}</span>
    ${key !== null ? `<span class="key">${key}</span>` : ""}
    <div class="cname">${esc(cardName(card))}</div>
    <div class="art" style="background:linear-gradient(160deg, hsl(${base.hue} 65% 46%), hsl(${(base.hue + 50) % 360} 70% 26%))">${base.icon}</div>
    <div class="ctype" style="color:${base.rarity === "rare" ? "#a86a12" : "#6d521f"}">${base.rarity} ${base.type}</div>
    <div class="ctext">${esc(base.text)}</div>
  </button>`;
}

export function rarityDot(rarity) {
  return `<span style="color:${RARITY_COLORS[rarity]}">●</span>`;
}
