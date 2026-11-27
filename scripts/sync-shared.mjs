#!/usr/bin/env node
/* Copy shared modules into each extension's vendor/ dir so every
 * extension directory is self-contained for "load unpacked". */
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shared = join(root, 'shared');
const exts = readdirSync(join(root, 'extensions'));

const BASE = ['tokens.css', 'ui.css', 'icons.js', 'arabic.js'];
const AI = ['ai.js', 'prompts.js', 'background-ai.js', 'ai-options.js', 'ai-options.css'];

const FILES = {
  dirassa:  [...BASE, ...AI, 'offline-summary.js', 'panel-styles.js'],
  mulakhas: [...BASE, ...AI, 'panel-styles.js'],
  qari:     [...BASE, ...AI, 'panel-styles.js'],
  sakina:   BASE,
  sahih:    [...BASE, ...AI, 'panel-styles.js']
};

const FONTS = readdirSync(join(shared, 'fonts'));

for (const ext of exts) {
  const dest = join(root, 'extensions', ext, 'vendor');
  mkdirSync(dest, { recursive: true });
  for (const f of FILES[ext] || []) copyFileSync(join(shared, f), join(dest, f));
  const fontDest = join(dest, 'fonts');
  mkdirSync(fontDest, { recursive: true });
  for (const f of FONTS) copyFileSync(join(shared, 'fonts', f), join(fontDest, f));
  console.log(`${ext}: ${(FILES[ext] || []).length} modules + ${FONTS.length} font files synced`);
}
