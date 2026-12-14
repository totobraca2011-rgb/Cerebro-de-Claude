// Videos guía "cómo pedir" (historias y destacada). Muestra la página real dentro de una ventana animada,
// con un mouse dibujado, acercamientos y pasos, y graba cuadro por cuadro. Nada se envía.
// Uso (con la página en http://localhost:8090): node como-pedir-video.mjs navidad|normal salida.mp4
import { spawn } from "child_process";
import { mkdtempSync, writeFileSync, unlinkSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

const [MODO, SALIDA, ESTILO] = process.argv.slice(2);
const MEDIO = ESTILO === "medio";   // textos grandes en el centro, con la página en pausa
const MUDO = SALIDA + ".mudo.mp4";
const NAV = MODO === "navidad";
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const FPS = 30, PUERTO = 9334, ESC = 1.7, VW = 540, VH = 720;
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

const edge = spawn(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", `--remote-debugging-port=${PUERTO}`,
  `--user-data-dir=${mkdtempSync(join(tmpdir(), "edge-"))}`, "about:blank"], { stdio: "ignore" });
let pagina;
for (let i = 0; i < 50 && !pagina; i++) {
  await espera(300);
  pagina = await fetch(`http://127.0.0.1:${PUERTO}/json/list`).then((r) => r.json()).then((l) => l.find((t) => t.type === "page")).catch(() => null);
}
const ws = new WebSocket(pagina.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pend = new Map();
ws.addEventListener("message", (e) => { const m = JSON.parse(e.data); if (pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const cdp = (method, params = {}) => new Promise((ok, mal) => { pend.set(++id, (m) => (m.error ? mal(new Error(method + ": " + m.error.message)) : ok(m.result))); ws.send(JSON.stringify({ id, method, params })); });
const js = async (expression) => { const r = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(expression.slice(0, 200) + " -> " + r.exceptionDetails.exception?.description); return r.result.value; };

await cdp("Network.enable");
await cdp("Network.setBlockedURLs", { urls: ["*script.google.com*", "*wa.me*"] });
await cdp("Emulation.setDeviceMetricsOverride", { width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false });
await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await cdp("Page.enable");
await cdp("Page.navigate", { url: "http://localhost:8090/" });
await espera(2500);

// ---------- escenario ----------
const fondo = NAV ? "#222221 url(/assets/navidad/nieve.svg) 0 0/560px 420px" : "#222221";
const luces = NAV ? '<div id="guirnalda"></div>' : "";
const escenario = `<style>
html,body{margin:0;width:1080px;height:1920px;overflow:hidden;background:${fondo};font-family:Montserrat,sans-serif}
.orbe{position:absolute;border-radius:50%;background:#FF6900}
#o1{width:760px;height:760px;right:-420px;top:-300px}#o2{width:620px;height:620px;left:-400px;bottom:-280px;background:${NAV ? "#D2B480" : "#FF6900"}}
#guirnalda{position:absolute;left:0;right:0;top:0;height:64px;background:url(/assets/navidad/guirnalda.svg) 0 0/180px 64px repeat-x;z-index:3}
#titulo{position:absolute;left:60px;right:60px;top:96px;height:200px;display:${MEDIO ? "none" : "flex"};flex-direction:column;justify-content:center;align-items:center;text-align:center;z-index:4}
#paso{font-weight:800;font-size:30px;letter-spacing:4px;color:${NAV ? "#D2B480" : "#FF6900"};margin-bottom:14px}
#texto{font-family:'Rubik Mono One';font-size:46px;line-height:1.15;letter-spacing:-1px;color:#EBD9C6;text-transform:uppercase}
#vent{position:absolute;left:81px;top:320px;width:918px;border-radius:34px;overflow:hidden;background:#d9d6d1;box-shadow:0 40px 90px rgba(0,0,0,.6),0 0 0 3px ${NAV ? "#D2B480" : "#FF6900"};z-index:2}
#barra{height:76px;display:flex;align-items:center;gap:12px;padding:0 24px}
#barra i{width:18px;height:18px;border-radius:50%;background:#ff5f57}#barra i:nth-child(2){background:#febc2e}#barra i:nth-child(3){background:#28c840}
#barra div{flex:1;margin-left:14px;background:#fff;border-radius:30px;padding:11px 24px;font-weight:600;font-size:24px;color:#222}
#pantalla{position:relative;width:918px;height:${VH * ESC}px;overflow:hidden}
iframe{width:${VW}px;height:${VH}px;border:0;transform:scale(${ESC});transform-origin:0 0;display:block}
#mouse{position:absolute;left:0;top:0;width:70px;height:70px;z-index:6;filter:drop-shadow(0 6px 7px rgba(0,0,0,.5))}
#onda{position:absolute;width:130px;height:130px;margin:-65px 0 0 -65px;border-radius:50%;border:9px solid #FF6900;box-shadow:0 0 0 3px #fff;opacity:0;z-index:5}
#prog{position:absolute;left:81px;right:81px;bottom:200px;display:flex;gap:12px;z-index:4}
#prog span{flex:1;height:12px;border-radius:8px;background:rgba(235,217,198,.25);overflow:hidden}
#velo{position:absolute;inset:0;background:rgba(20,20,19,.72);opacity:0;z-index:7}
#cartel{position:absolute;left:70px;right:70px;top:50%;z-index:8;opacity:0;background:#FF6900;border-radius:48px;padding:56px 36px;text-align:center;box-shadow:0 30px 80px rgba(0,0,0,.55);border:6px solid #EBD9C6}
#cpaso{font-weight:800;font-size:34px;letter-spacing:5px;color:#222221;margin-bottom:22px}
#ctexto{font-family:'Rubik Mono One';font-size:62px;line-height:1.18;letter-spacing:-2px;color:#fff;text-transform:uppercase}
#marca{position:absolute;left:0;right:0;top:130px;display:${MEDIO ? "flex" : "none"};justify-content:center;z-index:4}#marca img{width:330px}
#prog b{display:block;height:100%;width:0;background:#FF6900}
.tapa{position:absolute;inset:0;z-index:10;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 80px;background:${fondo}}
.tapa img{width:560px}
.tapa h1{font-family:'Rubik Mono One';font-weight:400;font-size:96px;line-height:1.1;letter-spacing:-3px;color:#EBD9C6;margin:70px 0 30px}
.tapa p{font-weight:800;font-size:44px;line-height:1.3;color:${NAV ? "#D2B480" : "#FF6900"};margin:0}
.tapa .url{margin-top:80px;background:#FF6900;color:#222221;border-radius:60px;padding:26px 56px;font-size:42px}
</style>
<div class="orbe" id="o1"></div><div class="orbe" id="o2"></div>${luces}
<div id="titulo"><div id="paso"></div><div id="texto"></div></div>
<div id="vent"><div id="barra"><i></i><i></i><i></i><div>monteriko.com.ar</div></div><div id="pantalla"><iframe src="/?video=${MODO}"></iframe><div id="onda"></div><svg id="mouse" viewBox="0 0 24 24"><path d="M3 2l17 11-7.6 1.2 4.4 7.4-3.3 1.9-4.3-7.5L3 21z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg></div></div>
<div id="prog"></div><div id="marca"><img src="/assets/logo/monteriko-color.svg"></div><div id="velo"></div><div id="cartel"><div id="cpaso"></div><div id="ctexto"></div></div>
<div class="tapa" id="intro"><img src="/assets/logo/monteriko-color.svg"><h1>${NAV ? "TU CAJA<br>NAVIDEÑA" : "CÓMO<br>PEDIR"}</h1><p>${NAV ? "Armala en un minuto" : "En un minuto, desde la página"}</p></div>
<div class="tapa" id="outro" style="opacity:0;display:none"><img src="/assets/logo/monteriko-color.svg"><h1>¡LISTO!</h1><p>${NAV ? "Pedila hasta el 20 de diciembre" : "Disfrutalo hoy."}</p><p class="url">monteriko.com.ar</p></div>`;
await js(`document.head.innerHTML='<meta charset="utf-8"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik+Mono+One&family=Montserrat:wght@600;800&display=block">';document.body.innerHTML=${JSON.stringify(escenario)}`);
await espera(4000);
const F = "document.querySelector('iframe')";
await js(`(() => { const w=${F}.contentWindow, d=w.document;
  if(!${NAV}) d.documentElement.classList.add('sin-navidad');
  const s=d.createElement('style'); s.textContent='html{scroll-behavior:auto!important}.fab,.wa,[class*="fab"],.to-top{display:none!important}'; d.head.append(s);
  d.querySelectorAll('img').forEach(i=>i.loading='eager');
  d.addEventListener('click',e=>{ if(e.target.closest('a')) e.preventDefault(); },true);
})()`);
await espera(2000);

// ---------- cuadros ----------
const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-movflags", "+faststart", MUDO], { stdio: ["pipe", "inherit", "inherit"] });
const foto = async () => Buffer.from((await cdp("Page.captureScreenshot", { format: "jpeg", quality: 90 })).data, "base64");
let nCuadros = 0; const sonidos = [];
// TIEMPO < 1 acelera todo el video (13/12: Tomás pidió más rápido, 0.75)
const TIEMPO = 0.75;
const suena = (tipo, despues = 0) => sonidos.push([nCuadros / FPS + despues * TIEMPO, tipo]);
const manda = async (b) => { nCuadros++; if (!ff.stdin.write(b)) await new Promise((r) => ff.stdin.once("drain", r)); };
const cuadro = async () => manda(await foto());
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const anim = async (seg, fn) => { const n = Math.max(1, Math.round(seg * TIEMPO * FPS)); for (let i = 1; i <= n; i++) { await fn(suave(i / n), i / n); await cuadro(); } };
const quieto = async (seg) => { const b = await foto(); for (let i = 0; i < Math.round(seg * TIEMPO * FPS); i++) await manda(b); };

let mx = 760, my = 1050, z = 1, zx = 459, zy = 612;
const pinta = () => js(`document.getElementById('mouse').style.transform='translate(${mx}px,${my}px)'; ${F}.style.transform='translate(${(1 - z) * zx}px,${(1 - z) * zy}px) scale(${ESC * z})'`);
// posición en pantalla (con el acercamiento aplicado) de un punto del sitio
const punto = (sel) => js(`(()=>{const e=${F}.contentDocument.querySelector(${JSON.stringify(sel)}); if(!e) throw new Error('no está ${sel.replace(/'/g, "")}'); const r=e.getBoundingClientRect(); return [(r.left+r.width*0.55)*${ESC},(r.top+r.height*0.55)*${ESC}]})()`);
const TOTAL = NAV ? 7 : 7;
await js(`document.getElementById('prog').innerHTML='<span><b></b></span>'.repeat(${TOTAL})`);
let nPaso = 0;
async function paso(etiqueta, texto) {
  nPaso++;
  if (MEDIO) {
    await alejar(0.35);
    await js(`document.getElementById('cpaso').textContent=${JSON.stringify(etiqueta)};document.getElementById('ctexto').innerHTML=${JSON.stringify(texto)}`);
    const pone = (o, e) => js(`(()=>{document.getElementById('velo').style.opacity=${o}; const c=document.getElementById('cartel'); c.style.opacity=${o}; c.style.transform='translateY(-50%) scale(${e})'; document.querySelectorAll('#prog b')[${nPaso - 1}].style.width='${100 * o}%'})()`);
    suena("barrido"); suena("pop", 0.22);
    await anim(0.35, async (t) => pone(t, 0.75 + 0.25 * t + 0.06 * Math.sin(Math.PI * t)));
    await quieto(1 / TIEMPO);   // el cartel queda 1 segundo real, para que se llegue a leer
    await anim(0.25, async (t) => pone(1 - t, 1 + 0.08 * t));
    await js(`document.querySelectorAll('#prog b')[${nPaso - 1}].style.width='100%'`);
    return;
  }
  suena("barrido"); suena("pop", 0.4);
  await anim(0.35, async (t) => js(`(()=>{const c=document.getElementById('titulo'); c.style.opacity=${1 - t}; c.style.transform='translateY(${-30 * t}px)'})()`));
  await js(`document.getElementById('paso').textContent=${JSON.stringify(etiqueta)};document.getElementById('texto').innerHTML=${JSON.stringify(texto)}`);
  await anim(0.4, async (t) => js(`(()=>{const c=document.getElementById('titulo'); c.style.opacity=${t}; c.style.transform='translateY(${30 * (1 - t)}px)'; document.querySelectorAll('#prog b')[${nPaso - 1}].style.width='${100 * t}%'})()`));
}
async function alejar(seg = 0.5) { if (z === 1) return; const z0 = z; await anim(seg, async (t) => { z = z0 + (1 - z0) * t; await pinta(); }); z = 1; }
async function bajar(sel, arriba = 100, seg = 1) {
  await alejar(0.35);
  await js(`document.getElementById('mouse').style.opacity=1`);
  const [de, a] = await js(`(()=>{const w=${F}.contentWindow; const e=w.document.querySelector(${JSON.stringify(sel)}); const max=w.document.documentElement.scrollHeight-${VH}; return [w.scrollY, Math.min(max, Math.max(0, e.getBoundingClientRect().top+w.scrollY-${arriba}))]})()`);
  if (Math.abs(a - de) > 60) suena("deslizar");
  await anim(seg, async (t) => js(`${F}.contentWindow.scrollTo(0,${de + (a - de) * t})`));
}
async function ir(sel, seg = 0.7, zoom = 1.28) {
  await alejar(0.25);
  const [x, y] = await punto(sel);
  const x0 = mx, y0 = my;
  await anim(seg, async (t) => { mx = x0 + (x - x0) * t; my = y0 + (y - y0) * t; await pinta(); });
  if (zoom > 1) { zx = Math.min(918, Math.max(0, x)); zy = Math.min(VH * ESC, Math.max(0, y)); await anim(0.4, async (t) => { z = 1 + (zoom - 1) * t; await pinta(); }); }
}
async function clic(sel, hacer = true) {
  suena("clic");
  if (hacer) await js(`${F}.contentDocument.querySelector(${JSON.stringify(sel)}).click()`);
  await anim(0.3, async (_, t) => js(`(()=>{const o=document.getElementById('onda'); o.style.left='${mx + 6}px'; o.style.top='${my + 5}px'; o.style.opacity=${1 - t}; o.style.transform='scale(${0.3 + t})'})()`));
}
const tocar = async (sel, pausa = 0.5, zoom) => { await ir(sel, 0.6, zoom); await clic(sel); await quieto(pausa); };

// ---------- guion ----------
await pinta();
// la entrada va a velocidad normal (13/12: Tomás la sintió apurada)
await quieto(1.8 / TIEMPO);
suena("barrido");
await anim(1 / TIEMPO, async (t) => js(`(()=>{const i=document.getElementById('intro'); i.style.opacity=${1 - t}; i.style.transform='translateY(${-200 * t}px)'; document.getElementById('vent').style.transform='translateY(${500 * (1 - t)}px)'})()`));
await js(`document.getElementById('intro').style.display='none'`);
await quieto(0.6 / TIEMPO);

await paso("PASO 1", "Entrá a la página");
await quieto(0.3);
if (NAV) {
  await bajar("#xmas-title", 60, 1.6);
  await quieto(0.8);
  await bajar(".xmas__prices", 250, 1);
  await quieto(0.6);
  await bajar("[data-navidad-cta]", 450, 0.8);
  await tocar("[data-navidad-cta]", 0.3, 1.2);
} else {
  await ir('.hero__actions a[href="#pedido"]', 0.8, 1.2);
  await clic('.hero__actions a[href="#pedido"]', false);
}

await paso("PASO 2", "Elegí el tamaño");
await bajar("#boxes .box", 40, 1.1);
await tocar('#boxes input[value="media"] + span', 0.7);
await tocar('#boxes input[value="docena"] + span', 0.7);

await paso("PASO 3", "Mezclá los sabores");
await bajar("#boxes .box__mix", 80, 0.8);
await ir('#boxes [data-act="mdp"][data-d="1"]', 0.6, 1.25);
for (let i = 0; i < 3; i++) { await clic('#boxes [data-act="mdp"][data-d="1"]'); await quieto(0.2); }
await quieto(0.8);

await paso("PASO 4", "¿Querés otra caja?<br>Sumala");
await bajar("#add-box", 380, 0.7);
await tocar("#add-box", 0.3, 1.15);
await bajar("#boxes .box:nth-child(2)", 40, 0.9);
await tocar('#boxes .box:nth-child(2) input[value="media"] + span', 0.6);
if (NAV) {
  await bajar(".builder__xmas", 260, 1);
  await js(`(()=>{const c=${F}.contentDocument.getElementById('navidad-check'); if(c.checked) c.click()})()`);
  await quieto(0.3);
  await tocar('label[for="navidad-check"]', 1, 1.2);
}

await paso("PASO 5", "Elegí cómo te llega");
await bajar('input[name="entrega-cajas"]', 230, 0.9);
await tocar('input[name="entrega-cajas"][value^="Envío a otra"] + span', 0.8);
await tocar('input[name="entrega-cajas"][value^="Retiro"] + span', 0.6);

await paso("PASO 6", "Revisá y mandalo<br>por WhatsApp");
await bajar("#total-cajas", 90, 1);
await quieto(1.2);
await bajar("#send-cajas", 480, 0.8);
await ir("#send-cajas", 0.7, 1.2);
await clic("#send-cajas", false);
await quieto(1);

await paso("EN MAR DEL PLATA", "También podés<br>pedir sueltos");
await bajar("#pedido-sueltos .loose", 120, 1.1);
await tocar('[data-loose="marplatense"][data-d="1"]', 0.1);
await clic('[data-loose="marplatense"][data-d="1"]'); await quieto(0.3);
await tocar('[data-loose="patagonico"][data-d="1"]', 0.6);
await bajar("#total-line-sueltos", 140, 0.9);
await quieto(0.8);
await bajar("#send-sueltos", 480, 0.7);
await ir("#send-sueltos", 0.6, 1.2);
await clic("#send-sueltos", false);
await quieto(0.8);
await alejar();

await js(`(()=>{const o=document.getElementById('outro'); o.style.display='flex'})()`);
suena("barrido"); suena("campana", 0.45);
await anim(0.6, async (t) => js(`(()=>{const o=document.getElementById('outro'); o.style.opacity=${t}; o.style.transform='translateY(${200 * (1 - t)}px)'})()`));
await quieto(2);

ff.stdin.end();
await new Promise((r) => ff.on("close", r));
ws.close(); edge.kill();

// ---------- efectos de sonido, hechos por código (sin archivos de terceros) ----------
const HZ = 44100, pista = new Float32Array(Math.ceil((nCuadros / FPS) * HZ));
let semilla = 7; const ruido = () => { semilla = (semilla * 16807) % 2147483647; return (semilla / 2147483647) * 2 - 1; };
const EFECTOS = {
  clic: [0.07, (t) => ruido() * Math.exp(-t * 320) * 0.55 + Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-t * 130) * 0.45],
  pop: [0.16, (t) => Math.sin(2 * Math.PI * (320 * t + 9 * (1 - Math.exp(-t * 45)))) * Math.exp(-t * 28) * 0.6],
  campana: [1.4, (t) => (Math.sin(2 * Math.PI * 880 * t) + (t > 0.13 ? Math.sin(2 * Math.PI * 1318.5 * t) : 0)) * Math.exp(-t * 3.4) * 0.28 * Math.min(1, t * 300)],
};
const barrido = (dur, fuerza, desde, hasta) => { let y = 0; return [dur, (t) => { const k = t / dur; y += (1 - Math.exp(-2 * Math.PI * (desde + (hasta - desde) * k) / HZ)) * (ruido() - y); return y * Math.sin(Math.PI * k) ** 2 * fuerza; }]; };
for (const [cuando, tipo] of sonidos) {
  const [dur, fn] = tipo === "barrido" ? barrido(0.4, 0.7, 300, 3500) : tipo === "deslizar" ? barrido(0.55, 0.28, 250, 1400) : EFECTOS[tipo];
  const ini = Math.round(cuando * HZ);
  for (let i = 0; i < dur * HZ && ini + i < pista.length; i++) pista[ini + i] += fn(i / HZ);
}
const wav = Buffer.alloc(44 + pista.length * 2);
wav.write("RIFF"); wav.writeUInt32LE(36 + pista.length * 2, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(HZ, 24); wav.writeUInt32LE(HZ * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(pista.length * 2, 40);
pista.forEach((v, i) => wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 30000), 44 + i * 2));
writeFileSync(SALIDA + ".wav", wav);
const mezcla = spawn("ffmpeg", ["-v", "error", "-y", "-i", MUDO, "-i", SALIDA + ".wav", "-c:v", "copy", "-c:a", "aac", "-b:a", "160k", "-shortest", "-movflags", "+faststart", SALIDA], { stdio: "inherit" });
await new Promise((r, m) => mezcla.on("close", (c) => (c ? m(new Error("ffmpeg " + c)) : r())));
unlinkSync(MUDO); unlinkSync(SALIDA + ".wav");
