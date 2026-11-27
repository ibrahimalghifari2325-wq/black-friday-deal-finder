// Bargain Beacon's hand-in program (Node 22, standard library only).
//
// It takes the finished site — the app/ folder of plain static files and the
// four screenshots of it running — and lays them out in the output folder the
// grader reads, then writes the dossier.json the judge reads beside them:
// which screenshots there are, what the first load costs, and what the
// source says. The dossier itself is written by make.fun's vendored library
// (vendor/makefun-frontend.ts, left exactly as handed out): the scorer
// requires dossier.json to be byte for byte what that library writes.
//
// Run it twice and the output is byte-identical both times: nothing here
// reads the clock, the environment or the network, and the files are copied
// as they stand.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

// The folder this file lives in, and the folder to hand in to.
const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

function copyIntoOutput(name) {
  const from = join(repoRoot, name);
  if (!existsSync(from)) return;
  cpSync(from, join(outputDir, name), { recursive: true });
}

mkdirSync(outputDir, { recursive: true });
copyIntoOutput("app");
copyIntoOutput("screenshots");

// The scorer's own caps (reference/gate.json): only text_max_bytes shapes
// the bytes; the others refuse an entry the scorer would refuse — more than
// 4 screenshots or one over 256 KiB; more than 993 files and directories in
// app/ or 16 MiB of app files.
const dossier = buildDossier(outputDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outputDir, "dossier.json"), dossier);
