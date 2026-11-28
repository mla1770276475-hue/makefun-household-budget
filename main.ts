// HearthLedger hand-in program (Node 22, standard library only).
// The site is the app/ folder beside this file: plain static files a browser opens at
// app/index.html, with no build step and no network request. This program copies app/
// and screenshots/ to the output directory (MAKEFUN_OUTPUT_DIR outside the grader,
// /output inside it) and writes dossier.json there with the vendored make.fun library.
// vendor/makefun-frontend.ts is the kit's copy, unchanged.

import { chmodSync, cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  // Screenshots ship as base64 text files (".jpg.b64"); decode them back to images.
  for (const name of readdirSync(join(here, 'screenshots'))) {
    if (name.endsWith('.b64')) {
      writeFileSync(
        join(out, 'screenshots', name.slice(0, -4)),
        Buffer.from(readFileSync(join(here, 'screenshots', name), 'utf8').trim(), 'base64'),
      );
    } else {
      cpSync(join(here, 'screenshots', name), join(out, 'screenshots', name));
    }
  }
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

// Plain, readable output permissions: files 0644, directories 0755.
// Best-effort only: in the grader the output directory itself is not owned
// by the running user, so chmod there throws EPERM; never let a permission
// tweak crash the hand-in, and never chmod the output directory itself.
function tryChmod(path: string, mode: number): void {
  try {
    chmodSync(path, mode);
  } catch {
    // Keep the existing mode; copied files stay world-readable (0444/0555).
  }
}
function fixPermissions(dir: string): void {
  for (const name of readdirSync(dir)) {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) {
      tryChmod(path, 0o755);
      fixPermissions(path);
    } else tryChmod(path, 0o644);
  }
}
fixPermissions(out);
