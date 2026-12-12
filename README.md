# the-ninth-lantern-01

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/akhmadfitriyanramadhan23-wq/the-ninth-lantern-01/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/akhmadfitriyanramadhan23-wq/the-ninth-lantern-01/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**The Ninth Lantern** is a complete roguelike deckbuilder in a drowned clocktower. You are Wren, keeper of the ninth lantern, climbing three acts — the Flooded Nave, the Gearworks and the Belfry of Bells — drafting verses (cards), reading enemy intents, stacking lantern charms (relics) and spending gold in Madame Silt's low-tide shop, until you face the Mother of Tides, Warden of the Ninth Lantern. Death is permanent; the seed is yours to retry.

![Elite combat against Cogmother Vex](screenshots/1-elite-combat.jpg)

## The game

- **38 verses** — attacks, skills and powers in three rarities, every one upgradeable (+), with combos across Poison, Vulnerable, Weak, Strength, Dexterity, Thorns and retained Block.
- **18 named foes** — 12 drowned congregation members, 3 elites (Sir Brine, Cogmother Vex, the Belfry Widow) and 3 act bosses, each cycling a readable intent pattern (Attack / Flurry / Guard / Rally / Curse / Venom / Mend) shown in a badge before it hits.
- **A branching tower map** — 7 rows of rooms per act (battle, elite, shop, event, rest, relic shrine) climbing to the boss; the road you pick is the run you get.
- **14 lantern charms** that stack into builds (extra Energy, turn-1 draw, poison on entry, retained Block, shop discounts…), **6 potions**, **6 tower events** with risky choices, rest sites (heal or hone a verse), card removal, and a 1-of-3 draft after every victory.
- **Real win/lose** — beat the Mother of Tides or join the eight dark lanterns; the end screen grades the run S–D with full statistics. Seeded runs: same seed, same tower.
- **Feel** — fanned parchment hand, damage numbers, status chips, tower log, procedural SVG figures, WebAudio lantern chimes, no image or audio files, no network: every asset is drawn by the game's own code.

## Controls

Click a card (or press **1–9**) to play it, click an enemy to aim, **E** or Space ends the turn, **D** shows the deck, **M** shows the map.

![The Gearworks map](screenshots/2-tower-map.jpg)
![Madame Silt's shop](screenshots/3-draft-and-shop.jpg)
![The Mother of Tides](screenshots/4-final-boss.jpg)

## Run it

```sh
node serve.ts   # then open http://localhost:8080
# or hand the entry in:
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=4g7knchf&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
