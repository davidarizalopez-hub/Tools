// Renderiza la portada de la página de Facebook y copia la foto de perfil de la marca.
// Uso: node herramientas/marca.mjs && node herramientas/facebook.mjs
// Lee facebook/fondo-portada.jpg, marca/logo-horizontal.svg y marca/perfil.jpg;
// escribe facebook/portada.jpg y facebook/perfil.jpg

import { createRequire } from 'node:module';
import { readFileSync, existsSync, copyFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const DIR = join(RAIZ, 'facebook');

const b64 = (p) => readFileSync(p).toString('base64');
const fuente = (pkg, archivo) =>
  `data:font/woff2;base64,${b64(join(RAIZ, 'node_modules/@fontsource', pkg, 'files', archivo))}`;
const fondo = join(DIR, 'fondo-portada.jpg');
// Logo oficial vectorizado: no se modifica, solo se escala.
const LOGO = `data:image/svg+xml;base64,${b64(join(RAIZ, 'marca', 'logo-horizontal.svg'))}`;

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

// Portada 1640x624. En celular Facebook muestra solo el centro (~1110 px de ancho):
// todo el texto va dentro de esa franja central.
const PORTADA = `<!doctype html><html><head><meta charset="utf-8"><style>${BASE}
.lienzo{position:relative;width:1640px;height:624px;overflow:hidden;background:var(--negro)}
.foto{position:absolute;inset:0;background:url(data:image/jpeg;base64,${existsSync(fondo) ? b64(fondo) : ''}) center/cover}
.foto::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse 46% 70% at 50% 50%,rgba(11,10,8,.88) 0%,rgba(11,10,8,.6) 55%,rgba(11,10,8,0) 100%)}
.centro{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:1040px;display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center}
.eyebrow{font-family:Plex;font-weight:600;font-size:21px;letter-spacing:.2em;text-transform:uppercase;color:var(--oro)}
.logo{display:block;width:620px;margin:6px 0 2px}
.linea{width:120px;height:4px;background:var(--metal)}
p{font-family:Inter;font-weight:600;font-size:34px;color:var(--hueso)}
.pie{font-family:Plex;font-weight:600;font-size:22px;letter-spacing:.14em;color:var(--oro)}
</style></head><body><div class="lienzo"><div class="foto"></div>
<div class="centro"><div class="eyebrow">Programación · Entrenamiento · Mentalidad · Disciplina</div><img class="logo" src="${LOGO}" alt="The Process"><div class="linea"></div>
<p>Train hard, enjoy the process.</p><div class="pie">@theprocess.ts · thefitprocess.com</div></div></div></body></html>`;

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ deviceScaleFactor: 1 });
for (const [archivo, doc, w, h] of [['portada.jpg', PORTADA, 1640, 624]]) {
  await pagina.setViewportSize({ width: w, height: h });
  await pagina.setContent(doc, { waitUntil: 'load' });
  await pagina.evaluate(() => document.fonts.ready);
  await pagina.screenshot({ path: join(DIR, archivo), type: 'jpeg', quality: 93 });
}
await navegador.close();
// Foto de perfil: la misma de Instagram (isotipo sobre negro), generada por herramientas/marca.mjs.
copyFileSync(join(RAIZ, 'marca', 'perfil.jpg'), join(DIR, 'perfil.jpg'));
console.log('Listo: facebook/portada.jpg y facebook/perfil.jpg');
