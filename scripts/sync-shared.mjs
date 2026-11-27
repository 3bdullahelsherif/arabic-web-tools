#!/usr/bin/env node
/* Copy shared modules into each extension's vendor/ dir so every
 * extension directory is self-contained for "load unpacked". */
import { copyFileSync, mkdirSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shared = join(root, 'shared');
const exts = readdirSync(join(root, 'extensions'));

const FILES = {
  dirassa:  ['ai.js', 'arabic.js', 'offline-summary.js', 'prompts.js',
             'background-ai.js', 'panel-styles.js', 'ai-options.js', 'ai-options.css'],
  mulakhas: ['ai.js', 'arabic.js', 'prompts.js', 'background-ai.js',
             'panel-styles.js', 'ai-options.js', 'ai-options.css'],
  qari:     ['ai.js', 'arabic.js', 'prompts.js', 'background-ai.js',
             'panel-styles.js', 'ai-options.js', 'ai-options.css'],
  sakina:   ['arabic.js'],
  sahih:    ['ai.js', 'arabic.js', 'prompts.js', 'background-ai.js',
             'panel-styles.js', 'ai-options.js', 'ai-options.css']
};

for (const ext of exts) {
  const dest = join(root, 'extensions', ext, 'vendor');
  mkdirSync(dest, { recursive: true });
  for (const f of FILES[ext] || []) {
    copyFileSync(join(shared, f), join(dest, f));
  }
  console.log(`${ext}: ${(FILES[ext] || []).length} shared files synced`);
}
