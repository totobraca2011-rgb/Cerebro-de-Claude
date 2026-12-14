// Historias de Navidad 2026: toma la plantilla de luces y arma las placas con Edge. Uso: node armar.mjs
import { readFileSync, writeFileSync, unlinkSync } from "fs";
import { execFileSync } from "child_process";
import { pathToFileURL, fileURLToPath } from "url";
import { dirname, join } from "path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

// foto, título, bajada, etiqueta naranja, texto arriba o abajo, encuadre de la foto
const PLACAS = [
  { n: "navidad-1", img: "fotos-originales/alfajor-luz-mesa", t: "¿YA SABÉS QUÉ VAS A REGALAR?", s: "Pensá en alguien que se lo merezca.", pos: "arriba", enc: "50% 50%" },
  { n: "navidad-2", img: "fotos-originales/termo-playa-skyline-mdp", t: "PARA EL QUE ESTÁ LEJOS", s: "Un pedacito de Mardel,\nesté donde esté.", pos: "arriba", enc: "55% 50%", baja: "300" },
  { n: "navidad-3", img: "fotos-originales/alfajor-partido-mitades", t: "PARA EL QUE ESTÁ AL LADO", s: "Tu vieja, tu amigo,\nesa persona que siempre está.", pos: "abajo", enc: "50% 50%" },
  { n: "navidad-4", img: "fotos-originales/caja-cuatro-alfajores", t: "UNA CAJA PARA REGALAR", s: "De esas que se abren\ny sacan una sonrisa.", pos: "arriba", enc: "50% 70%", baja: "760", fin: "1480" },
  { n: "navidad-5", img: "fotos-originales/alfajor-partido-abierto", t: "¿A QUIÉN SE LA VAS A REGALAR?", s: "Armá la caja en monteriko.com.ar\nHasta el domingo 20.", pos: "arriba", enc: "50% 35%", baja: "640", fin: "1430" },
];

let html = readFileSync(join(AQUI, "../historias-noviembre/nube/navidad-luces.html"), "utf8");
html = html
  .replace("</style>", "#b{display:inline-block;margin-top:30px;background:#FF6900;color:#000;font-family:Montserrat;font-weight:800;font-size:40px;letter-spacing:2px;padding:16px 38px;border-radius:60px;box-shadow:0 6px 20px rgba(0,0,0,.45)}\n#s{font-size:44px!important}\n</style>")
  .replace('<div id="s"></div></div>', '<div id="s"></div><div id="b"></div></div>')
  .replace("Math.min(t.length>22?66:80,900/(largo*0.86))", "Math.min(t.length>22?76:96,930/(largo*0.86))")
  .replace("if(!s)", "document.getElementById('f').style.objectPosition=q.get('enc')||'50% 50%';const b=document.getElementById('b');const y=+q.get('baja');if(y){const f=document.getElementById('f');const bg=f.cloneNode();bg.removeAttribute('id');bg.style.cssText='position:absolute;left:-60px;top:-60px;width:1200px;height:2040px;object-fit:cover;filter:blur(38px) brightness(.55)';f.parentNode.insertBefore(bg,f);f.style.top=y+'px';const z=+q.get('fin')||1920;f.style.height=(z-y)+'px';f.style.webkitMaskImage='linear-gradient(180deg,transparent 0,#000 140px,#000 calc(100% - 140px),transparent '+(z<1920?'100%':'calc(100% + 140px)')+')';}if(q.get('b'))b.textContent=q.get('b');else b.remove();\nif(!s)")
  .replace("abajo?330:200", "abajo?250:190");
const tpl = join(AQUI, "_plantilla.html");
writeFileSync(tpl, html);

for (const p of PLACAS) {
  const q = new URLSearchParams({ img: `../${p.img}.jpg`, t: p.t, s: p.s || "", b: p.b || "", pos: p.pos, enc: p.enc, baja: p.baja || "", fin: p.fin || "" });
  const png = join(AQUI, `${p.n}.png`);
  execFileSync(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
    "--window-size=1080,1920", "--virtual-time-budget=8000", `--screenshot=${png}`, `${pathToFileURL(tpl).href}?${q.toString().replace(/\+/g, "%20")}`], { stdio: "ignore", timeout: 60000 });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-pix_fmt", "yuvj420p", "-q:v", "2", join(AQUI, `${p.n}.jpg`)]);
  unlinkSync(png);
}
unlinkSync(tpl);
