// Exporta el logo vectorizado a PNG transparente y arma la foto de perfil.
// Uso: node herramientas/marca.mjs
// Lee marca/logo-horizontal.svg y marca/isotipo.svg (salen de vectorizar_logo.py; el diseño no se toca)
// y escribe marca/logo-horizontal.png, marca/isotipo.png y marca/perfil.jpg (Instagram y Facebook).

import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(import.meta.url)('playwright');
const MARCA = join(RAIZ, 'marca');
const svg = (n) => `data:image/svg+xml;base64,${readFileSync(join(MARCA, `${n}.svg`)).toString('base64')}`;

// [archivo, ancho, alto, fondo, contenido]
const piezas = [
  ['logo-horizontal.png', 2400, 678, 'transparent', `<img src="${svg('logo-horizontal')}" style="width:100%;height:100%">`],
  ['isotipo.png', 1000, 1278, 'transparent', `<img src="${svg('isotipo')}" style="width:100%;height:100%">`],
  // Instagram y Facebook recortan la foto en círculo: el isotipo cabe completo dentro del círculo.
  ['perfil.jpg', 1080, 1080, '#0B0A08', `<div style="width:100%;height:100%;display:grid;place-items:center;
     background:radial-gradient(circle at 50% 46%,#1d1912 0%,#0B0A08 68%)">
     <img src="${svg('isotipo')}" style="height:790px"></div>`],
];

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ deviceScaleFactor: 1 });
for (const [archivo, w, h, fondo, contenido] of piezas) {
  await pagina.setViewportSize({ width: w, height: h });
  await pagina.setContent(`<!doctype html><html><body style="margin:0;background:${fondo};width:${w}px;height:${h}px;overflow:hidden">${contenido}</body></html>`, { waitUntil: 'load' });
  const jpg = archivo.endsWith('.jpg');
  await pagina.screenshot({ path: join(MARCA, archivo), type: jpg ? 'jpeg' : 'png', quality: jpg ? 93 : undefined, omitBackground: !jpg });
}
await navegador.close();
console.log('Listo: marca/logo-horizontal.png, marca/isotipo.png y marca/perfil.jpg');
