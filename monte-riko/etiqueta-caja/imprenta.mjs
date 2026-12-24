// node imprenta.mjs → etiqueta en RGB; ../tarjeta-caja/a-imprenta.sh la pasa a colores de imprenta
import { createRequire } from 'module'; import { fileURLToPath } from 'url'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright'); const dir = path.dirname(fileURLToPath(import.meta.url));
const b = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {}); const p = await b.newPage();
await p.goto('file://' + path.join(dir, 'imprenta.html'), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
if (![...await p.evaluate(() => [...document.fonts].map((f) => f.status))].includes('loaded')) throw new Error('No cargó la letra');
await p.pdf({ path: process.argv[2], width: '86mm', height: '146mm', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } }); await b.close();
