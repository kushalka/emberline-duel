// Hands the Emberline Duel entry in: copies game/ and screenshots/ to /output and writes
// the dossier with make.fun's unchanged vendored library. Node 22, standard library only.
// Locally: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(output, { recursive: true });
cpSync(join(here, 'game'), join(output, 'game'), { recursive: true });
mkdirSync(join(output, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(output, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(output, 'dossier.json'), buildDossier(output, caps));
  console.log(`Emberline Duel entry written to ${output}`);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  console.error(`main.ts: dossier refused: ${error.message}`);
  process.exitCode = 1;
}
