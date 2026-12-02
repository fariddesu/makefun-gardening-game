// Sunloom Garden — make.fun entry hand-in script (Node 22, standard library only).
// Copies the offline static game/ directory and screenshots/ into the grader output directory,
// then builds and writes dossier.json deterministically using the kit's vendored buildDossier.

import {
  closeSync,
  cpSync,
  existsSync,
  lstatSync,
  mkdirSync,
  openSync,
  readdirSync,
  readSync,
  writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DOSSIER_MAX_BYTES,
  DOSSIER_MAX_IMAGES,
  DossierError,
  GAME_PATH_MAX_BYTES,
  INDEX_HTML_MAX_BYTES,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const DOSSIER_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function stageOutputDirectory(srcRoot: string, destRoot: string): void {
  mkdirSync(destRoot, { recursive: true });
  cpSync(join(srcRoot, 'game'), join(destRoot, 'game'), { recursive: true });
  const shotsDest = join(destRoot, 'screenshots');
  mkdirSync(shotsDest, { recursive: true });
  const shotsSrc = join(srcRoot, 'screenshots');
  if (existsSync(shotsSrc)) {
    cpSync(shotsSrc, shotsDest, { recursive: true });
  }
}

function collectDossierRefusals(dir: string, caps: DossierCaps): string[] {
  const issues: string[] = [];
  const fmt = (value: number): string => value.toLocaleString('en-US');
  const isDir = (target: string): boolean => {
    try {
      return lstatSync(target).isDirectory();
    } catch {
      return false;
    }
  };
  const listDir = (target: string, label: string) => {
    try {
      return readdirSync(target, { withFileTypes: true });
    } catch {
      issues.push(`dossier: ${label} cannot be read`);
      return [];
    }
  };

  const gameDir = join(dir, 'game');
  const maxEntries = caps.game_max_files ?? Infinity;
  const maxBytes = caps.game_max_bytes ?? Infinity;
  const maxPathBytes = caps.game_path_max_bytes ?? GAME_PATH_MAX_BYTES;

  if (!isDir(gameDir)) {
    issues.push('dossier: game/ directory is missing');
  } else {
    const files: { path: string; bytes: number }[] = [];
    const dirs: string[] = [];
    let entryCount = 0;
    const stack = [''];

    while (stack.length > 0) {
      const rel = stack.pop()!;
      const abs = rel === '' ? gameDir : join(gameDir, rel);
      for (const entry of listDir(abs, rel === '' ? 'game/' : `game/${rel}/`)) {
        const relPath = rel === '' ? entry.name : `${rel}/${entry.name}`;
        const byteLen = Buffer.byteLength(relPath);
        if (byteLen > maxPathBytes) {
          issues.push(`dossier cap: game/${relPath} path is ${fmt(byteLen)} bytes (max ${fmt(maxPathBytes)})`);
        }
        entryCount += 1;
        const stat = lstatSync(join(gameDir, relPath));
        if (stat.isDirectory()) {
          dirs.push(relPath);
          stack.push(relPath);
        } else if (stat.isFile()) {
          files.push({ path: relPath, bytes: stat.size });
        } else {
          issues.push(`dossier: game/${relPath} must be a regular file or directory`);
        }
      }
    }

    if (entryCount > maxEntries) {
      issues.push(`dossier cap: game/ contains ${fmt(entryCount)} entries (max ${fmt(maxEntries)})`);
    }
    const totalBytes = files.reduce((acc, item) => acc + item.bytes, 0);
    if (totalBytes > maxBytes) {
      issues.push(`dossier cap: game/ total size is ${fmt(totalBytes)} bytes (max ${fmt(maxBytes)})`);
    }
    const indexEntry = files.find((item) => item.path === 'index.html');
    if (dirs.includes('index.html') || !indexEntry) {
      issues.push('dossier: game/index.html is missing');
    } else if (indexEntry.bytes > INDEX_HTML_MAX_BYTES) {
      issues.push(`dossier cap: game/index.html is ${fmt(indexEntry.bytes)} bytes (max ${fmt(INDEX_HTML_MAX_BYTES)})`);
    }
  }

  const shotsDir = join(dir, 'screenshots');
  const maxShots = Math.min(caps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
  const maxShotBytes = Math.min(caps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

  if (!isDir(shotsDir)) {
    issues.push('dossier: screenshots/ directory is missing');
  } else {
    const names = listDir(shotsDir, 'screenshots/')
      .filter((entry) => entry.isFile() && !entry.name.startsWith('.'))
      .map((entry) => entry.name)
      .sort();

    if (names.length === 0) {
      issues.push('dossier: screenshots/ has no images');
    }
    if (names.length > maxShots) {
      issues.push(`dossier cap: screenshots/ has ${fmt(names.length)} files (max ${fmt(maxShots)})`);
    }

    const pngSig = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    for (const name of names) {
      const fullPath = join(shotsDir, name);
      if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) {
        issues.push(`dossier: screenshots/${name} has an invalid filename`);
      }
      const size = lstatSync(fullPath).size;
      if (size > maxShotBytes) {
        issues.push(`dossier cap: screenshots/${name} is ${fmt(size)} bytes (max ${fmt(maxShotBytes)})`);
      }
      const header = Buffer.alloc(8);
      const fd = openSync(fullPath, 'r');
      try {
        readSync(fd, header, 0, 8, 0);
      } finally {
        closeSync(fd);
      }
      const isPng = header.equals(pngSig);
      const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
      if (!isPng && !isJpeg) {
        issues.push(`dossier: screenshots/${name} is neither a PNG nor a JPEG image`);
      }
    }
  }

  return issues;
}

stageOutputDirectory(repoRoot, outputDir);

try {
  const dossierBytes = buildDossier(outputDir, DOSSIER_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
} catch (error) {
  if (!(error instanceof DossierError)) throw error;
  const refusals = collectDossierRefusals(outputDir, DOSSIER_CAPS);
  if (refusals.length === 0) {
    console.error(`main.ts: no dossier.json written: ${error.message}`);
  } else {
    console.error(
      [
        `main.ts: buildDossier refused this entry (${refusals.length} issue${refusals.length === 1 ? '' : 's'}):`,
        ...refusals.map((line) => `  ${line}`),
        `(first refusal: ${error.message})`,
      ].join('\n'),
    );
  }
  process.exitCode = 1;
}
