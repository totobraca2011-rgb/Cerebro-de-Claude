// Arma la tarjeta: node armar.mjs  → PDF para la imprenta, PDF para imprimir en casa y vista previa
import { createRequire } from 'module'; import { fileURLToPath } from 'url'; import path from 'path';
const { chromium } = createRequire(import.meta.url)('playwright');
const dir = path.dirname(fileURLToPath(import.meta.url)); const en = (f) => path.join(dir, f);
const b = await chromium.launch(process.env.HTTPS_PROXY ? { proxy: { server: process.env.HTTPS_PROXY } } : {});
const p = await b.newPage({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 2 });
await p.goto('file://' + en('tarjeta.html'), { waitUntil: 'networkidle' }); await p.evaluate(() => document.fonts.ready);
if (!(await p.evaluate(() => document.fonts.check('20px "Rubik Mono One"') && [...document.fonts].filter((f) => f.status === 'loaded').length >= 3))) throw new Error('No cargaron las letras de la marca');
/* nada puede pisar el cupón ni salirse de la zona segura (5 mm del corte) */
console.log(await p.evaluate(() => { const mm = 96 / 25.4, r = (s) => document.querySelector(s).getBoundingClientRect(), d = r('.dorso'); return { cartaAlCuponMm: ((r('.cupon').top - r('.carta').bottom) / mm).toFixed(1), cuponAlCorteMm: ((d.bottom - r('.cupon .w').bottom) / mm - 3).toFixed(1), anchoPARA: (r('.oct .mono').width / mm).toFixed(1) }; }));
await p.pdf({ path: en('tarjeta-imprenta.pdf'), width: '111mm', height: '154mm', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
/* vista previa: las dos caras ya cortadas */
await p.addStyleTag({ content: '@media screen{body{width:248mm;padding:8mm;display:flex;gap:10mm;background:#cdbba8}.cara{flex:none;clip-path:inset(3mm)}}' });
await p.screenshot({ path: en('vista-previa.png'), clip: { x: 0, y: 0, width: 937, height: 642 } });
/* casa: 4 por hoja A4, un poco más chicas (97 x 137 mm) para que entren en el margen de la impresora */
await p.evaluate(() => { const [f, d] = document.querySelectorAll('.cara'); document.body.innerHTML = ''; [f, d].forEach((c) => { const h = document.createElement('div'); h.className = 'hoja'; for (let i = 0; i < 4; i++) { const k = document.createElement('div'); k.className = 'k'; k.append(c.cloneNode(true)); h.append(k); } document.body.append(h); }); });
await p.addStyleTag({ content: '@media print{.hoja{width:210mm;height:297mm;padding:11.500mm 8mm;display:grid;grid-template-columns:97mm 97mm;grid-template-rows:137mm 137mm;break-after:page}.hoja:last-child{break-after:auto}.k{position:relative;overflow:hidden;outline:.2mm solid #999}.k .cara{position:absolute;left:-2.770mm;top:-2.770mm;transform-origin:0 0;transform:scale(.9238)}}' });
await p.pdf({ path: en('tarjeta-en-casa-A4.pdf'), width: '210mm', height: '297mm', printBackground: true, margin: { top: 0, right: 0, bottom: 0, left: 0 } });
await b.close();
