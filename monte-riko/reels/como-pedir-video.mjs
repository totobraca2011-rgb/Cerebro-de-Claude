// Video guía "cómo pedir" para historias: maneja la página local con un mouse dibujado y graba cuadro por cuadro.
// Uso: levantar la página en http://localhost:8090 y correr `node como-pedir-video.mjs salida.mp4`
import { spawn } from "child_process";
import { mkdtempSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";

const SALIDA = process.argv[2];
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const FPS = 30, PUERTO = 9333;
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
const js = async (expression) => { const r = await cdp("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };

await cdp("Network.enable");
// nada sale de la compu: ni la planilla de pedidos ni WhatsApp
await cdp("Network.setBlockedURLs", { urls: ["*script.google.com*", "*wa.me*"] });
await cdp("Emulation.setDeviceMetricsOverride", { width: 540, height: 960, deviceScaleFactor: 2, mobile: false });
await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await cdp("Page.enable");
await cdp("Page.navigate", { url: "http://localhost:8090/" });
await espera(3500);

await js(`(() => {
  const s = document.createElement('style');
  s.textContent = \`html{scroll-behavior:auto!important} body{padding-top:58px} .fab,.wa,[class*="fab"],.to-top{display:none!important}
  #v-barra{position:fixed;left:0;right:0;top:0;height:58px;background:#d9d6d1;z-index:9999;display:flex;align-items:center;gap:8px;padding:0 14px;border-bottom:1px solid #b9b5ae}
  #v-barra i{width:13px;height:13px;border-radius:50%;background:#ff5f57} #v-barra i:nth-child(2){background:#febc2e} #v-barra i:nth-child(3){background:#28c840}
  #v-barra div{flex:1;margin-left:10px;background:#fff;border-radius:20px;padding:8px 16px;font:600 17px Montserrat,sans-serif;color:#222}
  #v-cartel{position:fixed;left:20px;right:20px;bottom:86px;z-index:9999;background:#fff;color:#111;border:4px solid #222221;border-radius:18px;padding:14px 18px;text-align:center;font:800 25px/1.25 Montserrat,sans-serif;box-shadow:0 8px 28px rgba(0,0,0,.45)}
  #v-mouse{position:fixed;left:0;top:0;width:44px;height:44px;z-index:10001;pointer-events:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}
  #v-onda{position:fixed;width:70px;height:70px;margin:-35px 0 0 -35px;border-radius:50%;border:5px solid #FF6900;z-index:10000;opacity:0;pointer-events:none}\`;
  document.head.append(s);
  document.body.insertAdjacentHTML('beforeend', '<div id="v-barra"><i></i><i></i><i></i><div>monteriko.com.ar</div></div><div id="v-cartel"></div><div id="v-onda"></div><svg id="v-mouse" viewBox="0 0 24 24"><path d="M3 2l17 11-7.6 1.2 4.4 7.4-3.3 1.9-4.3-7.5L3 21z" fill="#fff" stroke="#000" stroke-width="1.4" stroke-linejoin="round"/></svg>');
  document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
  document.addEventListener('click', (e) => { if (e.target.closest('a')) e.preventDefault(); }, true);
})()`);
await espera(1500);

const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "19", "-movflags", "+faststart", SALIDA], { stdio: ["pipe", "inherit", "inherit"] });
const cuadro = async () => { const { data } = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 92 }); if (!ff.stdin.write(Buffer.from(data, "base64"))) await new Promise((r) => ff.stdin.once("drain", r)); };
const suave = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
let mx = 420, my = 760;
const mouse = () => js(`document.getElementById('v-mouse').style.transform='translate(${mx}px,${my}px)'`);
const quieto = async (seg) => { const { data } = await cdp("Page.captureScreenshot", { format: "jpeg", quality: 92 }); const b = Buffer.from(data, "base64"); for (let i = 0; i < seg * FPS; i++) ff.stdin.write(b); };
const cartel = (t) => js(`document.getElementById('v-cartel').innerHTML=${JSON.stringify(t)}`);
async function bajar(sel, arriba = 120, seg = 1.1) {
  const [de, a] = await js(`[scrollY, Math.max(0, document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect().top + scrollY - ${arriba})]`);
  for (let i = 1; i <= seg * FPS; i++) { await js(`scrollTo(0,${de + (a - de) * suave(i / (seg * FPS))})`); await cuadro(); }
}
async function ir(sel, seg = 0.8) {
  const [x, y] = await js(`(() => { const r = document.querySelector(${JSON.stringify(sel)}).getBoundingClientRect(); return [r.left + r.width * 0.55, r.top + r.height * 0.55]; })()`);
  const x0 = mx, y0 = my;
  for (let i = 1; i <= seg * FPS; i++) { const t = suave(i / (seg * FPS)); mx = x0 + (x - x0) * t; my = y0 + (y - y0) * t; await mouse(); await cuadro(); }
}
async function clic(sel, hacer = true) {
  if (hacer) await js(`document.querySelector(${JSON.stringify(sel)}).click()`);
  for (let i = 0; i < 9; i++) { await js(`(() => { const o = document.getElementById('v-onda'); o.style.left='${mx + 4}px'; o.style.top='${my + 3}px'; o.style.opacity=${1 - i / 9}; o.style.transform='scale(${0.3 + i / 9})'; })()`); await cuadro(); }
  await js(`document.getElementById('v-onda').style.opacity=0`);
}

await mouse();
await cartel("¿Cómo pedir tu caja?<br>Es un minuto");
await quieto(2);
await ir('.hero__actions a[href="#pedido"]');
await clic('.hero__actions a[href="#pedido"]', false);
await cartel("1. Elegí el tamaño de la caja");
await bajar('#boxes .box', 90, 1.3);
await ir('#boxes input[value="media"] + span');
await clic('#boxes input[value="media"] + span');
await quieto(1.2);
await cartel("2. Poné los sabores que quieras");
await bajar('#boxes .box__mix', 130);
await ir('#boxes [data-act="mdp"][data-d="1"]');
await clic('#boxes [data-act="mdp"][data-d="1"]');
await quieto(0.5);
await clic('#boxes [data-act="mdp"][data-d="1"]');
await quieto(1.2);
await cartel("3. ¿Es para regalar?<br>Marcá Caja navideña");
await bajar('.builder__xmas', 260);
await ir('label[for="navidad-check"]');
await clic('label[for="navidad-check"]');
await quieto(1.4);
await cartel("4. Elegí cómo te llega");
await bajar('input[name="entrega-cajas"]', 300);
await ir('input[name="entrega-cajas"][value^="Retiro"] + span');
await clic('input[name="entrega-cajas"][value^="Retiro"] + span');
await quieto(1.2);
await cartel("5. Revisá tu pedido<br>y el total");
await bajar('#total-cajas', 180);
await quieto(2.2);
await cartel("6. Tocá el botón<br>y se abre tu WhatsApp");
await bajar('#send-cajas', 520);
await ir('#send-cajas');
await clic('#send-cajas', false);
await quieto(1);
await cartel("¡Listo! El mensaje ya va escrito.<br>Pedila hasta el 19/12");
await quieto(2.8);

ff.stdin.end();
await new Promise((r) => ff.on("close", r));
ws.close(); edge.kill();
