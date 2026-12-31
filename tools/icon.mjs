// Schreibt icons/ aus der Standardvorlage: node tools/icon.mjs (braucht Playwright, PW und CHROME wie bei den Tests). Die Schrift Inter muss installiert sein.
import fs from 'node:fs'; import { createRequire } from 'node:module'; import { appSvg } from '../js/symbol.js';
const { chromium } = createRequire(import.meta.url)(process.env.PW || 'playwright'), dir = new URL('../icons/', import.meta.url), inter = s => s.replace(/font-family="[^"]*"/g, 'font-family="Inter"');
fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(new URL('icon.svg', dir), appSvg());
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }), p = await b.newPage();
for (const [s, n, svg] of [[180, 'icon-180', appSvg()], [192, 'icon-192', appSvg()], [512, 'icon-512', appSvg()], [512, 'icon-maskable-512', appSvg({ mask: true })]]) { await p.setViewportSize({ width: s, height: s }); await p.setContent(`<style>body{margin:0}svg{width:${s}px;height:${s}px;display:block}</style>${inter(svg)}`); await p.screenshot({ path: new URL(`${n}.png`, dir).pathname }); }
await b.close();
