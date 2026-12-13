// Historias de Navidad 2026: toma la plantilla de luces y arma las placas con Edge. Uso: node armar.mjs
import { readFileSync, writeFileSync, unlinkSync } from "fs";
import { execFileSync } from "child_process";
import { pathToFileURL, fileURLToPath } from "url";
import { dirname, join } from "path";

const AQUI = dirname(fileURLToPath(import.meta.url));
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";

// foto, título, bajada, etiqueta naranja, texto arriba o abajo, encuadre de la foto
const PLACAS = [
  { n: "navidad-1", img: "fotos-originales/alfajor-luz-mesa", t: "¿A QUIÉN VAS A EXTRAÑAR ESTA NAVIDAD?", s: "Pensá en esa persona un segundo.", pos: "arriba", enc: "50% 50%" },
  { n: "navidad-2", img: "fotos-originales/termo-playa-skyline-mdp", t: "HAY GENTE QUE ESTÁ LEJOS", s: "Y un pedacito de casa\nla acerca un montón.", pos: "arriba", enc: "55% 50%", baja: "300" },
  { n: "navidad-3", img: "fotos-originales/alfajor-partido-mitades", t: "Y GENTE QUE ESTÁ AL LADO", s: "La que te banca todo el año\ny casi nunca se lo decís.", pos: "abajo", enc: "50% 50%" },
  { n: "navidad-4", img: "fotos-originales/caja-cuatro-alfajores", t: "NO ES UNA CAJA", s: "Es decirle a alguien:\n“me acordé de vos”.", pos: "arriba", enc: "50% 100%", baja: "600" },
  { n: "navidad-5", img: "fotos-originales/alfajor-partido-abierto", t: "QUE LO SEPA ESTA NAVIDAD", s: "Armá su caja en monteriko.com.ar\nHasta el jueves 17.", pos: "abajo", enc: "50% 50%" },
];

let html = readFileSync(join(AQUI, "../historias-noviembre/nube/navidad-luces.html"), "utf8");
html = html
  .replace("</style>", "#b{display:inline-block;margin-top:30px;background:#FF6900;color:#000;font-family:Montserrat;font-weight:800;font-size:40px;letter-spacing:2px;padding:16px 38px;border-radius:60px;box-shadow:0 6px 20px rgba(0,0,0,.45)}\n#s{font-size:44px!important}\n</style>")
  .replace('<div id="s"></div></div>', '<div id="s"></div><div id="b"></div></div>')
  .replace("Math.min(t.length>22?66:80,900/(largo*0.86))", "Math.min(t.length>22?76:96,930/(largo*0.86))")
  .replace("if(!s)", "document.getElementById('f').style.objectPosition=q.get('enc')||'50% 50%';const b=document.getElementById('b');const y=+q.get('baja');if(y){const f=document.getElementById('f');const bg=f.cloneNode();bg.removeAttribute('id');bg.style.cssText='position:absolute;left:-60px;top:-60px;width:1200px;height:2040px;object-fit:cover;filter:blur(38px) brightness(.55)';f.parentNode.insertBefore(bg,f);f.style.top=y+'px';f.style.height=(1920-y)+'px';f.style.webkitMaskImage='linear-gradient(180deg,transparent 0,#000 140px)';}if(q.get('b'))b.textContent=q.get('b');else b.remove();\nif(!s)")
  .replace("abajo?330:200", "abajo?250:190");
const tpl = join(AQUI, "_plantilla.html");
writeFileSync(tpl, html);

for (const p of PLACAS) {
  const q = new URLSearchParams({ img: `../${p.img}.jpg`, t: p.t, s: p.s || "", b: p.b || "", pos: p.pos, enc: p.enc, baja: p.baja || "" });
  const png = join(AQUI, `${p.n}.png`);
  execFileSync(EDGE, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--force-device-scale-factor=1",
    "--window-size=1080,1920", "--virtual-time-budget=8000", `--screenshot=${png}`, `${pathToFileURL(tpl).href}?${q.toString().replace(/\+/g, "%20")}`], { stdio: "ignore", timeout: 60000 });
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", png, "-pix_fmt", "yuvj420p", "-q:v", "2", join(AQUI, `${p.n}.jpg`)]);
  unlinkSync(png);
}
unlinkSync(tpl);
