// Arma las historias de una semana a partir de la hoja "WOD gratis · The Process" (config.json).
// Uso: node herramientas/historias.mjs semanas/2026-S51 hoja-wods.json hoja-domingos.json
//      node herramientas/historias.mjs semanas/2026-S51            (solo recalcula huellas tras editar a mano)
//
// hoja-*.json: la respuesta de get_values de los rangos de config.json (tal cual, o solo el arreglo "values").
// Escribe plan.historias:
//   h1..h6  lunes a sábado a las 5:00 a. m.: el WOD gratis del día, tomado de la pestaña WODs.
//   h0      domingo anterior (9:30 p. m.): promoción o próximo evento de la pestaña Domingos;
//           si está vacía o dice "Movimientos de la semana", la escribe el agente (fichas de parámetros).
// Conserva en cada historia "ajustes" (cambios pedidos en el tablero, se reaplican sobre la hoja)
// y "programada" (lo que ya está en Metricool). Cada historia lleva su huella: si cambia, hay que
// volver a aprobarla en el tablero.

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { huellaHistoria } from './comun.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const config = JSON.parse(readFileSync(join(RAIZ, 'config.json'), 'utf8'));
const [dirArg, wodsArg, domArg] = process.argv.slice(2);
const semanaDir = resolve(dirArg || '');
const planRuta = join(semanaDir, 'plan.json');
if (!existsSync(planRuta)) { console.error('No encuentro plan.json en', semanaDir); process.exit(1); }
const plan = JSON.parse(readFileSync(planRuta, 'utf8'));

const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const CTA = {
  wod: { titulo: '¿Quieres el programa completo?', texto: 'Fuerza, técnica y escalas para tu nivel. Escríbenos PLAN por DM.' },
  movimientos: { titulo: 'Mañana arranca la semana', texto: 'El WOD gratis sale aquí de lunes a sábado a las 5:00\u00a0a.\u00a0m.' },
  promo: { titulo: '¿Te interesa?', texto: 'Escríbenos PLAN por DM y te contamos todo.' },
  evento: { titulo: '¿Te apuntas?', texto: 'Escríbenos por DM para reservar tu cupo.' },
};
const RETO = 'Hazlo hoy y etiquétanos en tu historia: @theprocess.ts';

// ---------- fechas (todo en UTC para no depender de la zona del servidor) ----------
function lunesIso(anio, semana) {
  const ene4 = new Date(Date.UTC(anio, 0, 4));
  const lunes1 = new Date(ene4); lunes1.setUTCDate(4 - ((ene4.getUTCDay() + 6) % 7));
  lunes1.setUTCDate(lunes1.getUTCDate() + (semana - 1) * 7);
  return lunes1;
}
const masDias = (d, n) => { const x = new Date(d); x.setUTCDate(x.getUTCDate() + n); return x; };
const iso = (d) => d.toISOString().slice(0, 10);
const legible = (d) => `${DIAS[d.getUTCDay()]} ${d.getUTCDate()} ${MESES[d.getUTCMonth()]}`;
// La hoja muestra dd/mm/yyyy (configuración es_CO); también acepta yyyy-mm-dd.
function fechaCelda(v) {
  const s = String(v ?? '').trim();
  let m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

const [anio, num] = plan.semana.split('-S').map(Number);
const lunes = lunesIso(anio, num);
const dia = (k) => masDias(lunes, k - 1); // k: 0 = domingo anterior, 1 = lunes … 6 = sábado

// ---------- lectura de la hoja ----------
function filas(ruta) {
  const j = JSON.parse(readFileSync(resolve(ruta), 'utf8'));
  const valores = Array.isArray(j) ? j : j.values || [];
  // fila 1 = encabezados; n = número de fila en la hoja
  return valores.slice(1).map((celdas, i) => ({ n: i + 2, c: celdas.map((x) => String(x ?? '').trim()) }));
}
const buscar = (lista, fecha) => lista.find((f) => fechaCelda(f.c[0]) === fecha);

const actuales = new Map((plan.historias || []).map((h) => [h.id, h]));
const avisos = [];
const estados = []; // celdas "Estado" que el agente escribe de vuelta en la hoja

function poner(id, base, origen, previa) {
  const h = { id, ...base, origen };
  if (previa?.ajustes) { h.ajustes = previa.ajustes; Object.assign(h, previa.ajustes); }
  if (previa?.programada) h.programada = previa.programada;
  actuales.set(id, h);
}
function quitar(id, motivo) {
  const previa = actuales.get(id);
  if (!previa) return;
  if (previa.programada) { avisos.push(`${id}: ${motivo}, pero ya está programada en Metricool (${previa.programada.id || 'sin id'}). Bórrala allá o vuelve a llenar la fila.`); return; }
  actuales.delete(id);
  avisos.push(`${id}: quitada (${motivo}).`);
}

if (wodsArg) {
  const wods = filas(wodsArg);
  for (let k = 1; k <= 6; k++) {
    const d = dia(k); const id = `h${k}`;
    if (config.historias.wodDesde && iso(d) < config.historias.wodDesde) continue; // el WOD gratis arranca en esa fecha
    const fila = buscar(wods, iso(d));
    const [, , nombre, t1, f1, d1, t2, f2, d2, nota] = fila ? fila.c : [];
    const vacia = !fila || ![nombre, t1, f1, d1, t2, f2, d2, nota].some(Boolean);
    if (vacia) {
      if (actuales.get(id)?.origen?.hoja === 'WODs') quitar(id, `la fila del ${legible(d)} quedó vacía`);
      else if (!actuales.has(id)) avisos.push(`${id}: el ${legible(d)} no tiene WOD en la hoja; ese día no sale historia.`);
      continue;
    }
    const bloques = [[t1, f1, d1], [t2, f2, d2]]
      .filter((b) => b.some(Boolean))
      .map(([t, f, det], i) => ({ nombre: t || `Bloque ${i + 1}`, formato: f || '', detalle: det || '' }));
    poner(id, {
      clase: 'wod',
      fecha: `${iso(d)}T${config.historias.lunesASabado}`,
      eyebrow: `WOD gratis · ${legible(d)}`,
      titulo: nombre || 'WOD del día',
      bloques,
      ...(nota ? { nota } : {}),
      reto: RETO,
      cta: CTA.wod,
    }, { hoja: 'WODs', fila: fila.n }, actuales.get(id));
    estados.push({ id, celda: `WODs!K${fila.n}` });
  }
}

if (domArg) {
  const d = dia(0); const id = 'h0';
  const fila = buscar(filas(domArg), iso(d));
  const [, tipo = '', titulo = '', detalle = ''] = fila ? fila.c : [];
  const clase = { 'Promoción': 'promo', 'Próximo evento': 'evento' }[tipo];
  if (clase && titulo) {
    poner(id, {
      clase,
      fecha: `${iso(d)}T${config.historias.domingo}`,
      eyebrow: tipo,
      titulo,
      ...(detalle ? { texto: detalle } : {}),
      cta: CTA[clase],
    }, { hoja: 'Domingos', fila: fila.n }, actuales.get(id));
    estados.push({ id, celda: `Domingos!E${fila.n}` });
  } else {
    if (clase && !titulo) avisos.push(`h0: el ${legible(d)} dice "${tipo}" pero no tiene título; se toma como movimientos de la semana.`);
    if (actuales.get(id)?.origen?.hoja === 'Domingos') quitar(id, 'la pestaña Domingos ya no pide promoción ni evento');
    if (!actuales.has(id) && [...actuales.values()].some((h) => h.clase === 'wod')) {
      avisos.push(`h0: falta la historia del ${legible(d)} (movimientos de la semana). Escríbela en plan.json con "clase": "movimientos" y sus fichas, y vuelve a correr este script.`);
    }
    if (fila) estados.push({ id, celda: `Domingos!E${fila.n}` });
  }
}

// orden: por fecha; huella de cada historia (también de las escritas a mano)
const historias = [...actuales.values()].sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id));
for (const h of historias) {
  if (!h.cta && CTA[h.clase]) h.cta = CTA[h.clase];
  const antes = h.huella;
  h.huella = huellaHistoria(h);
  if (antes && antes !== h.huella) avisos.push(`${h.id}: cambió el contenido; hay que aprobarla de nuevo en el tablero${h.programada ? ' y actualizar el post en Metricool' : ''}.`);
}
plan.historias = historias;
writeFileSync(planRuta, JSON.stringify(plan, null, 2) + '\n');

console.log(`Historias de ${plan.semana} (${legible(dia(0))} – ${legible(dia(6))}):`);
for (const h of historias) console.log(`  ${h.id}  ${h.fecha}  ${h.clase.padEnd(11)} ${h.titulo.replace(/\n/g, ' ')}  [${h.huella}]${h.programada ? '  · programada' : ''}`);
if (!historias.length) console.log('  (ninguna)');
for (const a of avisos) console.log('Aviso:', a);
if (estados.length) console.log('Estado en la hoja:', JSON.stringify(estados.map((e) => ({ ...e, existe: actuales.has(e.id) }))));
