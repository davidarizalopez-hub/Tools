// Portadas de Destacadas (highlights) de Instagram: 1080x1920, todo lo importante dentro del
// círculo central (Instagram recorta un círculo del centro). Salida: marca/destacadas/<id>.jpg
// Uso: node herramientas/destacadas.mjs
// Instagram no deja crear Destacadas por API: el dueño las arma en la app (ver marca.md).

import { readFileSync, mkdirSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const b64 = (p) => readFileSync(p).toString('base64');
const fuente = (pkg, f) => `data:font/woff2;base64,${b64(join(RAIZ, 'node_modules/@fontsource', pkg, 'files', f))}`;
// Isotipo oficial: no se modifica, solo se escala.
const ISO = `data:image/svg+xml;base64,${b64(join(RAIZ, 'marca', 'isotipo.svg'))}`;

const PORTADAS = [
  { id: 'planes-2027', arriba: 'Planes', grande: '2027' },
];

const doc = (p) => `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:Anton;src:url(${fuente('anton', 'anton-latin-400-normal.woff2')})}
@font-face{font-family:Plex;font-weight:600;src:url(${fuente('ibm-plex-mono', 'ibm-plex-mono-latin-600-normal.woff2')})}
html,body{margin:0}
.l{width:1080px;height:1920px;background:radial-gradient(circle at 50% 50%,#1d1912 0,#0B0A08 62%);display:grid;place-items:center}
.c{width:760px;height:760px;border-radius:50%;border:6px solid #D4AF37;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;box-shadow:0 0 0 18px #0B0A08,0 0 0 22px rgba(212,175,55,.35)}
img{height:150px;margin-bottom:6px}
.a{font-family:Plex;font-weight:600;font-size:52px;letter-spacing:.3em;margin-right:-.3em;text-transform:uppercase;color:#F3D98B}
.g{font-family:Anton;font-size:250px;line-height:1;padding-top:.06em;background:linear-gradient(180deg,#F3D98B,#D4AF37 55%,#9A7420);-webkit-background-clip:text;background-clip:text;color:transparent}
</style></head><body><div class="l"><div class="c"><img src="${ISO}" alt=""><div class="a">${p.arriba}</div><div class="g">${p.grande}</div></div></div></body></html>`;

const salida = join(RAIZ, 'marca', 'destacadas');
mkdirSync(salida, { recursive: true });
const nav = await chromium.launch();
const pag = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
for (const p of PORTADAS) {
  await pag.setContent(doc(p), { waitUntil: 'load' });
  await pag.evaluate(() => document.fonts.ready);
  await pag.screenshot({ path: join(salida, `${p.id}.jpg`), type: 'jpeg', quality: 92 });
  console.log('Listo:', join(salida, `${p.id}.jpg`));
}
await nav.close();
