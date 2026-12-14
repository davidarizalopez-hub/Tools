// Funciones compartidas por historias.mjs y tablero.mjs.
import { createHash } from 'node:crypto';

// Campos que cambian lo que se ve en una historia (o cuándo sale).
// Si cambia cualquiera, la huella cambia y la aprobación del tablero deja de valer.
const CAMPOS = ['clase', 'fecha', 'eyebrow', 'titulo', 'tamano', 'bloques', 'fichas', 'dato', 'frase', 'texto', 'precios', 'nota', 'reto', 'cta', 'fondo'];

export function huellaHistoria(h) {
  const contenido = Object.fromEntries(CAMPOS.filter((k) => h[k] != null).map((k) => [k, h[k]]));
  return createHash('sha1').update(JSON.stringify(contenido)).digest('hex').slice(0, 10);
}
