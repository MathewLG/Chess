/**
 * Icono provisional: el caballo del juego cburnett (Colin M. L. Burnett, GPL-2.0-or-later) sobre una casilla verde.
 * Uso: node scripts/genera-iconos.mjs. Necesita Playwright.
 */
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const require = createRequire(`${execSync('npm root -g').toString().trim()}/`);
const { chromium } = require('playwright');
const css = readFileSync('node_modules/@lichess-org/chessground/assets/chessground.cburnett.css', 'utf8');
const piece = css.match(/piece\.knight\.white\s*\{[^}]*url\((['"]?)(data:[^)'"]+)\1\)/)[2];
const browser = await chromium.launch();
for (const [name, size, share] of [['icono-180', 180, 0.86], ['icono-192', 192, 0.86], ['icono-512', 512, 0.86], ['icono-maskable-512', 512, 0.68]]) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(`<body style="margin:0;display:grid;place-items:center;height:100vh;background:#6f9a76"><img width="${size * share}" src="${piece}">`);
  await page.screenshot({ path: `public/${name}.png` });
  await page.close();
}
await browser.close();
