// Historias de Navidad 2026: toma la plantilla de luces y arma las placas con Edge.
// Uso: node armar.mjs (lunes 14) · jueves (portada del reel) · sabado · domingo · miercoles-historias · jueves-historias · viernes-historias
// En Windows usa Edge; en la nube (Linux) usa el Chromium de Playwright.
import { readFileSync, writeFileSync, unlinkSync, existsSync } from "fs";
import { createRequire } from "module";
import { execFileSync } from "child_process";
import { pathToFileURL, fileURLToPath } from "url";
import { dirname, join } from "path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

// foto, título, bajada, etiqueta naranja, texto arriba o abajo, encuadre de la foto
const TANDAS = {};
TANDAS.jueves = [
  // portada del reel "cómo pedir tu caja navideña": el texto queda en el centro para que se lea en la grilla
  { n: "reel-portada", img: "fotos-originales/caja-cuatro-alfajores", t: "ASÍ PEDÍS TU CAJA NAVIDEÑA", s: "En un minuto, desde el celu.", pos: "arriba", enc: "50% 70%", baja: "760", fin: "1700" },
];
TANDAS.sabado = [
  { n: "sabado-1", img: "fotos-originales/feria-cajas-alfajores", t: "QUEDAN 2 DÍAS", s: "Para pedir tu caja navideña.", pos: "arriba", enc: "50% 50%", baja: "620", fin: "1380" },
  { n: "sabado-2", img: "fotos-originales/mano-alfajor-frente", t: "¿TODAVÍA NO TENÉS EL REGALO?", s: "Tranqui, todavía llegás.", pos: "arriba", enc: "50% 45%", baja: "700", fin: "1500" },
  { n: "sabado-3", img: "fotos-originales/alfajor-papel-dorado", t: "PEDILA HASTA MAÑANA", s: "Domingo 20, en monteriko.com.ar\nPapel dorado, caja especial y galletitas.", pos: "arriba", enc: "50% 50%", baja: "830", fin: "1450" },
];
TANDAS.domingo = [
  { n: "domingo-1", img: "fotos-originales/caja-cuatro-alfajores", t: "HOY ES EL ÚLTIMO DÍA", s: "Para pedir tu caja navideña.", pos: "arriba", enc: "50% 70%", baja: "640", fin: "1400" },
  { n: "domingo-2", img: "fotos-originales/alfajor-luz-mesa", t: "ÚLTIMAS HORAS", s: "Se cierra hoy a la medianoche.\nArmá tu caja en monteriko.com.ar", pos: "arriba", enc: "50% 50%", baja: "700", fin: "1400" },
];
// Historias del 16 al 18 de diciembre 2026 (las que faltaban entre el lunes y el sábado)
TANDAS["miercoles-historias"] = [
  { n: "miercoles-1", img: "fotos-originales/mano-alfajor-arbol", t: "¿YA LE ESCRIBISTE A PAPÁ NOEL?", s: "Nosotros sí.\nA las 18 la ves en el feed.", pos: "arriba", enc: "50% 50%", baja: "700", fin: "1500" },
  { n: "miercoles-2", img: "fotos-originales/caja-cuatro-alfajores", t: "¿QUÉ LE VAS A PEDIR?", s: "", pos: "arriba", enc: "50% 70%", baja: "560", fin: "1340" },
  { n: "miercoles-3", img: "fotos-originales/alfajor-luz-mesa", t: "LA CAJA NAVIDEÑA", s: "Papel dorado, caja especial y galletitas.\nHasta el domingo 20, en monteriko.com.ar", pos: "arriba", enc: "50% 50%", baja: "700", fin: "1420" },
];
TANDAS["jueves-historias"] = [
  { n: "jueves-1", img: "fotos-originales/mano-alfajor-frente", t: "PEDIR TE LLEVA UN MINUTO", s: "A las 18 te mostramos cómo.", pos: "arriba", enc: "50% 50%", baja: "660", fin: "1500" },
  { n: "jueves-2", img: "fotos-originales/alfajor-partido-mitades", t: "¿MARPLATENSE O PATAGÓNICO?", s: "", pos: "arriba", enc: "50% 42%", baja: "500", fin: "1560" },
  { n: "jueves-3", img: "fotos-originales/caja-envio", t: "ARMALA EN MONTERIKO.COM.AR", s: "Elegís los sabores y el pedido\nnos llega por WhatsApp.", pos: "arriba", enc: "50% 50%", baja: "700", fin: "1420" },
];
TANDAS["viernes-historias"] = [
  { n: "viernes-1", img: "fotos-originales/alfajor-papel-dorado", t: "ASÍ SE ARMA TU CAJA", s: "Una por una, a mano.\nA las 18, en el feed.", pos: "arriba", enc: "50% 50%", baja: "660", fin: "1500" },
  { n: "viernes-2", img: "fotos-originales/patagonico-corte-frutos", t: "¿PARA QUIÉN ES TU CAJA?", s: "", pos: "arriba", enc: "50% 50%", baja: "520", fin: "1340" },
  { n: "viernes-3", img: "fotos-originales/termo-escollera-mar", t: "QUEDAN 3 DÍAS", s: "Pedila hasta el domingo 20\nen monteriko.com.ar", pos: "arriba", enc: "50% 50%" },
];
TANDAS.navidad = [
  { n: "feliz-navidad", img: "fotos-originales/alfajor-papel-dorado", t: "FELIZ NAVIDAD", s: "De parte de Monte Riko.\nQue la mesa esté llena.", pos: "arriba", enc: "50% 50%", baja: "660", fin: "1500" },
];
const PLACAS_LUNES = [
  { n: "navidad-1", img: "fotos-originales/alfajor-luz-mesa", t: "¿YA SABÉS QUÉ VAS A REGALAR?", s: "Pensá en alguien que se lo merezca.", pos: "arriba", enc: "50% 50%" },
  { n: "navidad-2", img: "fotos-originales/termo-playa-skyline-mdp", t: "PARA EL QUE ESTÁ LEJOS", s: "Un pedacito de Mardel,\nesté donde esté.", pos: "arriba", enc: "55% 50%", baja: "300" },
  { n: "navidad-3", img: "fotos-originales/alfajor-partido-mitades", t: "PARA EL QUE ESTÁ AL LADO", s: "Tu vieja, tu amigo,\nesa persona que siempre está.", pos: "abajo", enc: "50% 50%" },
  { n: "navidad-4", img: "fotos-originales/caja-cuatro-alfajores", t: "UNA CAJA PARA REGALAR", s: "De esas que se abren\ny sacan una sonrisa.", pos: "arriba", enc: "50% 70%", baja: "760", fin: "1480" },
  { n: "navidad-5", img: "fotos-originales/alfajor-partido-abierto", t: "¿A QUIÉN SE LA VAS A REGALAR?", s: "Armá la caja en monteriko.com.ar\nHasta el domingo 20.", pos: "arriba", enc: "50% 35%", baja: "640", fin: "1430" },
];
const PLACAS = TANDAS[process.argv[2]] || PLACAS_LUNES;

let html = readFileSync(join(AQUI, "../historias-noviembre/nube/navidad-luces.html"), "utf8");
html = html
  .replace("</style>", "#b{display:inline-block;margin-top:30px;background:#FF6900;color:#000;font-family:Montserrat;font-weight:800;font-size:40px;letter-spacing:2px;padding:16px 38px;border-radius:60px;box-shadow:0 6px 20px rgba(0,0,0,.45)}\n#s{font-size:44px!important}\n</style>")
  .replace('<div id="s"></div></div>', '<div id="s"></div><div id="b"></div></div>')
  .replace("Math.min(t.length>22?66:80,900/(largo*0.86))", "Math.min(t.length>22?76:96,930/(largo*0.86))")
  .replace("if(!s)", "document.getElementById('f').style.objectPosition=q.get('enc')||'50% 50%';const b=document.getElementById('b');const y=+q.get('baja');if(y){const f=document.getElementById('f');const bg=f.cloneNode();bg.removeAttribute('id');bg.style.cssText='position:absolute;left:-60px;top:-60px;width:1200px;height:2040px;object-fit:cover;filter:blur(38px) brightness(.55)';f.parentNode.insertBefore(bg,f);f.style.top=y+'px';const z=+q.get('fin')||1920;f.style.height=(z-y)+'px';f.style.webkitMaskImage='linear-gradient(180deg,transparent 0,#000 140px,#000 calc(100% - 140px),transparent '+(z<1920?'100%':'calc(100% + 140px)')+')';}if(q.get('b'))b.textContent=q.get('b');else b.remove();\nif(!s)")
  .replace("abajo?330:200", "abajo?250:190");
const tpl = join(AQUI, "_plantilla.html");
writeFileSync(tpl, html);

const enWindows = existsSync(EDGE);
const browser = enWindows ? null : await createRequire(import.meta.url)("playwright").chromium.launch();
const page = browser && await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
for (const p of PLACAS) {
  const q = new URLSearchParams({ img: `../${p.img}.jpg`, t: p.t, s: p.s || "", b: p.b || "", pos: p.pos, enc: p.enc, baja: p.baja || "", fin: p.fin || "" });
  const png = join(AQUI, `${p.n}.png`);
  const url = `${pathToFileURL(tpl).href}?${q.toString().replace(/\+/g, "%20")}`;
  if (enWindows) {
    execFileSync(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
      "--window-size=1080,1920", "--virtual-time-budget=8000", `--screenshot=${png}`, url], { stdio: "ignore", timeout: 60000 });
  } else {
    await page.goto(url, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(400);
    await page.screenshot({ path: png });
  }
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-pix_fmt", "yuvj420p", "-q:v", "2", join(AQUI, `${p.n}.jpg`)]);
  unlinkSync(png);
}
if (browser) await browser.close();
unlinkSync(tpl);
