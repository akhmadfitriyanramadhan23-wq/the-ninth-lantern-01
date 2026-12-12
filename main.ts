// The Ninth Lantern — entry program (Node 22, standard library only).
// The game itself is the static site under game/ (open game/index.html in a
// desktop browser, or run `node serve.ts` and visit http://localhost:8080).
// This program hands the entry in: it copies game/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there
// with the vendored make.fun library, which is the summary the judge reads.
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The dossier caps this competition grades under: 160 KiB of source text,
// at most 4 screenshots of at most 256 KiB each, and the game/ tree limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyEntryTree(): void {
  // Fail loudly here, not in the grader, if the game tree is missing.
  if (!existsSync(join(here, 'game', 'index.html'))) {
    throw new Error('game/index.html is missing beside main.ts');
  }
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
}

function writeJudgeDossier(): void {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
}

try {
  copyEntryTree();
  writeJudgeDossier();
  console.log('The Ninth Lantern: game/, screenshots/ and dossier.json written to ' + out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error('dossier refused: ' + err.message);
  process.exitCode = 1;
}
