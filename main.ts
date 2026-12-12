// Emberfall: Relics of the Ashen Crown — hand-in program.
//
// The game itself lives as static files under game/. This program's only job
// is to carry that folder, plus the screenshots, into the output directory
// and to seal them with the dossier the judges read. It runs on Node 22 with
// the standard library alone, twice in a row in the grader, and both runs
// must leave byte-identical output — so everything here is deterministic:
// fixed copy order, no timestamps, no randomness, no network.
//
// Locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps this bounty grades under: dossier text held to 160 KiB,
// screenshots to four images of at most 256 KiB each, and the game tree to
// 993 entries totalling 48 MiB with paths of at most 1000 bytes.
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function requireDirectory(name: string): string {
  const path = join(repoRoot, name);
  if (!existsSync(path)) {
    throw new Error(`Emberfall hand-in: ${name}/ is missing from the repository`);
  }
  return path;
}

function copyTree(name: string): void {
  const from = requireDirectory(name);
  const to = join(outputDir, name);
  mkdirSync(to, { recursive: true });
  // Copy entry by entry in sorted order so the output tree is laid down the
  // same way on every run, whatever order the filesystem lists names in.
  for (const entry of readdirSync(from).sort()) {
    cpSync(join(from, entry), join(to, entry), { recursive: true });
  }
}

mkdirSync(outputDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

const dossier = buildDossier(outputDir, dossierCaps);
writeFileSync(join(outputDir, 'dossier.json'), dossier);
