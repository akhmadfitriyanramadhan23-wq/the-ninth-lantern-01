// map.js — the tower road: a branching map of rooms for each act.
// Rows climb from the flooded floor (bottom) to the act boss (top); every
// node links upward so a run always has a road, and the road always ends.

export const NODE_KINDS = {
  battle: { icon: "⚔", label: "Battle", color: "#e86a5e" },
  elite: { icon: "♜", label: "Elite", color: "#f2b64f" },
  shop: { icon: "⚖", label: "Shop", color: "#57c7a3" },
  event: { icon: "?", label: "Event", color: "#b18cff" },
  rest: { icon: "☾", label: "Rest", color: "#6fc3df" },
  treasure: { icon: "✦", label: "Relic", color: "#ffd97a" },
  boss: { icon: "♛", label: "Boss", color: "#ff4d6d" },
};

const ROW_KINDS = [
  ["battle", "battle", "event"],
  ["battle", "event", "shop", "battle"],
  ["elite", "battle", "rest", "event"],
  ["shop", "battle", "treasure", "battle"],
  ["battle", "elite", "event", "rest"],
  ["rest", "battle", "shop", "elite"],
  ["battle", "event", "rest"],
];

export function seededRng(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle(rng, list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// One act: 7 rows of 3-4 rooms plus the boss. Node ids are "r{row}c{col}".
export function generateActMap(rng, act) {
  const rows = ROW_KINDS.map((kinds, row) => {
    const shuffled = shuffle(rng, kinds);
    return shuffled.map((kind, col) => ({
      id: `a${act}r${row}c${col}`, row, col, kind,
      x: (col + 0.5) / shuffled.length + (rng() - 0.5) * 0.06,
      next: [], done: false,
    }));
  });
  for (let row = 0; row < rows.length - 1; row++) {
    for (const node of rows[row]) {
      const above = rows[row + 1];
      const near = above
        .map((n) => ({ n, d: Math.abs(n.x - node.x) }))
        .sort((a, b) => a.d - b.d);
      node.next.push(near[0].n.id);
      if (rng() < 0.55 && near[1]) node.next.push(near[1].n.id);
    }
    // No orphan rooms: every room above is reachable from somewhere.
    for (const above of rows[row + 1]) {
      if (!rows[row].some((n) => n.next.includes(above.id))) {
        const nearest = [...rows[row]].sort((a, b) => Math.abs(a.x - above.x) - Math.abs(b.x - above.x))[0];
        nearest.next.push(above.id);
      }
    }
  }
  const boss = { id: `a${act}boss`, row: rows.length, col: 0, kind: "boss", x: 0.5, next: [], done: false };
  for (const node of rows[rows.length - 1]) node.next.push(boss.id);
  return { act, rows, boss, nodes: [...rows.flat(), boss] };
}

export function nodeById(map, id) {
  return map.nodes.find((n) => n.id === id) || null;
}

// Rooms the player may enter next: row 0 at the start, then the current
// node's upward links.
export function reachableNodes(map, currentId) {
  if (!currentId) return map.rows[0];
  const current = nodeById(map, currentId);
  return current ? current.next.map((id) => nodeById(map, id)).filter(Boolean) : [];
}
