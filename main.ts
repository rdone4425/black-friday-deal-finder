// Friday Find — a Black Friday deal finder for make.fun (Node 22, standard
// library only). The site itself is plain static files under app/: an
// index.html that opens in any browser, its styles, its deal data and the
// small modules that render and filter them. Nothing is built, nothing is
// fetched at run time, and nothing loads from another origin.
//
// This program is the hand-in step. It copies app/ and screenshots/ from
// beside this file into the output directory and writes dossier.json there,
// using the vendored make.fun library to summarise the site (its screenshots,
// the files a first load fetches, and the source) exactly as the scorer
// rebuilds it. Leave vendor/makefun-frontend.ts untouched: the scorer
// requires the dossier to be byte for byte what its own copy writes.
//
// Run it outside the grader with MAKEFUN_OUTPUT_DIR standing in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, "app"), join(outputDir, "app"), { recursive: true });
mkdirSync(join(outputDir, "screenshots"), { recursive: true });
if (existsSync(join(repoRoot, "screenshots"))) {
  cpSync(join(repoRoot, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
}

// The caps mirror the scorer's own: at most 4 screenshots, each at most
// 256 KiB; app/ at most 993 files and directories and 16 MiB in all. The
// dossier text is capped at 160 KiB, as the library's defaults require.
writeFileSync(
  join(outputDir, "dossier.json"),
  buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
