// Arma la página de revisión (tablero) de una semana.
// Uso: node herramientas/tablero.mjs semanas/2026-S49
// Escribe <semana>/tablero.html e imprime el mapa de archivos para publicarla
// con la herramienta Artifact (las imágenes viajan como archivos aparte).

import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
import { huellaHistoria } from './comun.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const semanaDir = resolve(process.argv[2] || '');
const plan = JSON.parse(readFileSync(join(semanaDir, 'plan.json'), 'utf8'));
const temas = JSON.parse(readFileSync(join(semanaDir, 'temas.json'), 'utf8'));
const pendientes = JSON.parse(readFileSync(join(RAIZ, 'pendientes.json'), 'utf8'));
const config = JSON.parse(readFileSync(join(RAIZ, 'config.json'), 'utf8'));
const carpeta = basename(semanaDir); // p. ej. 2026-S49: separa las imágenes de cada semana

const archivos = {};
const posts = plan.posts.map((p) => {
  const imagenes = p.slides.map((_, i) => {
    const publicado = `${carpeta}/${p.slot}-${i + 1}.jpg`;
    archivos[publicado] = join(semanaDir, 'render', `${p.slot}-${i + 1}.jpg`).replace(RAIZ + '/', 'instagram/');
    return publicado;
  });
  const { slides, ...resto } = p;
  return { ...resto, imagenes };
});

// Historias (render/<id>.jpg). La huella del plan debe coincidir con el contenido: la aprobación se guarda con ella.
const historias = (plan.historias || []).map((h) => {
  if (h.huella !== huellaHistoria(h)) {
    console.error(`La historia ${h.id} cambió desde la última vez que corrió historias.mjs: córrelo otra vez antes del tablero.`);
    process.exit(1);
  }
  const publicado = `${carpeta}/${h.id}.jpg`;
  archivos[publicado] = join(semanaDir, 'render', `${h.id}.jpg`).replace(RAIZ + '/', 'instagram/');
  return {
    id: h.id, clase: h.clase, fecha: h.fecha, eyebrow: h.eyebrow, titulo: h.titulo, huella: h.huella,
    imagen: publicado, origen: h.origen || null, programada: Boolean(h.programada),
  };
});

const datos = {
  semana: plan.semana, rango: plan.rango, estado: plan.estado, posts, historias, temas, pendientes,
  hoja: { nombre: config.hojaWod.nombre, url: config.hojaWod.url },
};
const json = JSON.stringify(datos).replace(/</g, '\\u003c');
const isotipo = `data:image/svg+xml;base64,${readFileSync(join(RAIZ, 'marca', 'isotipo.svg')).toString('base64')}`;
const html = readFileSync(join(RAIZ, 'herramientas', 'tablero.plantilla.html'), 'utf8')
  .replace('__ISOTIPO__', isotipo)
  .replace('__DATOS__', () => json);
writeFileSync(join(semanaDir, 'tablero.html'), html);
writeFileSync(join(semanaDir, 'tablero.archivos.json'), JSON.stringify(archivos, null, 2));
console.log(`Tablero listo: ${join(semanaDir, 'tablero.html')} (${Object.keys(archivos).length} imágenes, ${historias.length} historias)`);
