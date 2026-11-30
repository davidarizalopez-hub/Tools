// Renderiza la foto de perfil y la portada de la página de Facebook.
// Uso: node herramientas/facebook.mjs
// Lee facebook/fondo-portada.jpg y escribe facebook/perfil.jpg y facebook/portada.jpg

import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = join(RAIZ, 'facebook');

const b64 = (p) => readFileSync(p).toString('base64');
const fuente = (pkg, archivo) =>
  `data:font/woff2;base64,${b64(join(RAIZ, 'node_modules/@fontsource', pkg, 'files', archivo))}`;
const fondo = join(DIR, 'fondo-portada.jpg');

const BASE = `
@font-face{font-family:Anton;src:url(${fuente('anton', 'anton-latin-400-normal.woff2')}) format('woff2');}
@font-face{font-family:Inter;font-weight:600;src:url(${fuente('inter', 'inter-latin-600-normal.woff2')}) format('woff2');}
@font-face{font-family:Plex;font-weight:600;src:url(${fuente('ibm-plex-mono', 'ibm-plex-mono-latin-600-normal.woff2')}) format('woff2');}
*{box-sizing:border-box;margin:0;padding:0}
:root{--negro:#0B0A08;--hueso:#F4EEDF;--oro:#D4AF37;
  --metal:linear-gradient(135deg,#8A6420 0%,#C9A13B 22%,#F5DC8C 45%,#D4AF37 62%,#9A7420 85%,#C9A13B 100%);
  --metal-texto:linear-gradient(180deg,#F8E6A8 0%,#E2BF5A 45%,#B88A2A 100%)}
body{background:var(--negro);overflow:hidden}
`;

// Foto de perfil: Facebook la recorta en círculo y la muestra pequeña, así que solo el monograma.
const PERFIL = `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}
.lienzo{width:1080px;height:1080px;display:grid;place-items:center;background:radial-gradient(circle at 50% 42%,#1d1912 0%,#0B0A08 70%)}
.anillo{width:900px;height:900px;border-radius:50%;padding:26px;background:var(--metal);display:grid;place-items:center}
.disco{width:100%;height:100%;border-radius:50%;background:var(--negro);display:grid;place-items:center}
.tp{font-family:Anton;font-size:440px;line-height:1;letter-spacing:.02em;background:var(--metal-texto);-webkit-background-clip:text;background-clip:text;color:transparent;transform:translateY(-12px)}
</style></head><body><div class="lienzo"><div class="anillo"><div class="disco"><div class="tp">TP</div></div></div></div></body></html>`;

// Portada 1640x624. En celular Facebook muestra solo el centro (~1110 px de ancho):
// todo el texto va dentro de esa franja central.
const PORTADA = `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}
.lienzo{position:relative;width:1640px;height:624px;overflow:hidden;background:var(--negro)}
.foto{position:absolute;inset:0;background:url(data:image/jpeg;base64,${existsSync(fondo) ? b64(fondo) : ''}) center/cover}
.foto::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 46% 70% at 50% 50%,rgba(11,10,8,.88) 0%,rgba(11,10,8,.6) 55%,rgba(11,10,8,0) 100%)}
.centro{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:1040px;display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center}
.eyebrow{font-family:Plex;font-weight:600;font-size:24px;letter-spacing:.32em;text-transform:uppercase;color:var(--oro)}
h1{font-family:Anton;font-weight:400;font-size:168px;line-height:.9;letter-spacing:.06em;background:var(--metal-texto);-webkit-background-clip:text;background-clip:text;color:transparent}
.linea{width:120px;height:4px;background:var(--metal)}
p{font-family:Inter;font-weight:600;font-size:34px;color:var(--hueso)}
.pie{font-family:Plex;font-weight:600;font-size:22px;letter-spacing:.14em;color:var(--oro)}
</style></head><body><div class="lienzo"><div class="foto"></div>
<div class="centro"><div class="eyebrow">Programación · Entrenamiento · Ciencia</div><h1>THE PROCESS</h1><div class="linea"></div>
<p>Train hard, enjoy the process.</p><div class="pie">@theprocess.ts · thefitprocess.com</div></div></div></body></html>`;

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ deviceScaleFactor: 1 });
for (const [archivo, doc, w, h] of [['perfil.jpg', PERFIL, 1080, 1080], ['portada.jpg', PORTADA, 1640, 624]]) {
  await pagina.setViewportSize({ width: w, height: h });
  await pagina.setContent(doc, { waitUntil: 'load' });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.screenshot({ path: join(DIR, archivo), type: 'jpeg', quality: 93 });
}
await navegador.close();
console.log('Listo: facebook/perfil.jpg y facebook/portada.jpg');
