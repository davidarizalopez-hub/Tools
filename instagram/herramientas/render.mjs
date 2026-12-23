// Renderiza los posts de una semana a JPEG con las plantillas de marca.
// Uso: node herramientas/render.mjs semanas/2026-S49
// Lee <semana>/plan.json y escribe <semana>/render/<slot>-<n>.jpg (JPEG, listo para Instagram)
// y, si el plan trae "historias" (ver historias.mjs), render/<id>.jpg en 1080x1920

import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
// Playwright viene preinstalado globalmente en el entorno; require() lo encuentra, import no.
const { chromium } = createRequire(import.meta.url)('playwright');
const semanaDir = resolve(process.argv[2] || '');
if (!existsSync(join(semanaDir, 'plan.json'))) {
  console.error('No encuentro plan.json en', semanaDir);
  process.exit(1);
}
const plan = JSON.parse(readFileSync(join(semanaDir, 'plan.json'), 'utf8'));

// ---------- recursos embebidos ----------
const b64 = (p) => readFileSync(p).toString('base64');
const fuente = (pkg, archivo) =>
  `data:font/woff2;base64,${b64(join(RAIZ, 'node_modules/@fontsource', pkg, 'files', archivo))}`;
// Logo oficial vectorizado (marca/logo-horizontal.svg). No se modifica: solo se escala.
const LOGO = `data:image/svg+xml;base64,${b64(join(RAIZ, 'marca', 'logo-horizontal.svg'))}`;
const imagen = (rel) => {
  const p = resolve(semanaDir, rel);
  const tipo = extname(p).toLowerCase() === '.png' ? 'png' : 'jpeg';
  return `data:image/${tipo};base64,${b64(p)}`;
};

const FUENTES = `
@font-face{font-family:Anton;src:url(${fuente('anton', 'anton-latin-400-normal.woff2')}) format('woff2');}
@font-face{font-family:Inter;font-weight:400;src:url(${fuente('inter', 'inter-latin-400-normal.woff2')}) format('woff2');}
@font-face{font-family:Inter;font-weight:600;src:url(${fuente('inter', 'inter-latin-600-normal.woff2')}) format('woff2');}
@font-face{font-family:Inter;font-weight:800;src:url(${fuente('inter', 'inter-latin-800-normal.woff2')}) format('woff2');}
@font-face{font-family:Plex;font-weight:400;src:url(${fuente('ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2')}) format('woff2');}
@font-face{font-family:Plex;font-weight:600;src:url(${fuente('ibm-plex-mono', 'ibm-plex-mono-latin-600-normal.woff2')}) format('woff2');}
`;

// ---------- marca (ver marca.md) ----------
const CSS = `
:root{
  --negro:#0B0A08; --carbon:#17140F; --hueso:#F4EEDF; --gris:#A39C8C;
  --oro:#D4AF37; --oro-claro:#F3D98B; --oro-profundo:#9A7420;
  --metal:linear-gradient(135deg,#8A6420 0%,#C9A13B 22%,#F5DC8C 45%,#D4AF37 62%,#9A7420 85%,#C9A13B 100%);
  --metal-texto:linear-gradient(180deg,#F8E6A8 0%,#E2BF5A 45%,#B88A2A 100%);
}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:var(--w);height:var(--h);overflow:hidden}
body{font-family:Inter,sans-serif;-webkit-font-smoothing:antialiased}
.lienzo{position:relative;width:var(--w);height:var(--h);overflow:hidden;display:flex;flex-direction:column;padding:72px 76px}
.negro{background:var(--negro);color:var(--hueso)}
.oro{background:var(--metal);color:var(--negro)}
.oro::after{content:"";position:absolute;inset:0;pointer-events:none;
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.035) 0 2px,transparent 2px 5px);mix-blend-mode:overlay}

/* cabecera */
.cab{display:flex;justify-content:space-between;align-items:flex-start;position:relative;z-index:2}
.marca{display:flex;flex-direction:column;gap:12px;align-items:flex-start}
.marca img{display:block;height:68px}
/* el logo es dorado: en casillas doradas va sobre una placa negra para no perderse (el logo no se recolorea) */
.oro .marca img{box-sizing:content-box;background:var(--negro);padding:12px 16px}
.marca small{font-family:Plex;font-size:15px;letter-spacing:.22em;text-transform:uppercase;opacity:.75}
.pilar{font-family:Plex;font-weight:600;font-size:19px;letter-spacing:.2em;text-transform:uppercase;
  padding:12px 18px;border:2px solid currentColor;line-height:1}
.negro .pilar{color:var(--oro)}

/* cuerpo */
.cuerpo{flex:1;display:flex;flex-direction:column;justify-content:center;gap:28px;position:relative;z-index:2;min-height:0}
.eyebrow{font-family:Plex;font-weight:600;font-size:24px;letter-spacing:.2em;text-transform:uppercase}
.negro .eyebrow{color:var(--oro)}
.titulo{font-family:Anton;font-weight:400;text-transform:uppercase;line-height:.92;letter-spacing:.005em;
  /* con line-height .92 las tildes de la primera línea salen de la caja y el degradado (background-clip:text) no las pinta:
     se agranda la caja hacia arriba sin mover el texto */
  padding-top:.18em;margin-top:-.18em}
.negro .titulo{background:var(--metal-texto);-webkit-background-clip:text;background-clip:text;color:transparent}
.bajada{font-size:36px;line-height:1.3;font-weight:600;max-width:880px}
.negro .bajada{color:var(--hueso)}
.texto{font-size:36px;line-height:1.42;max-width:900px}
.negro .texto{color:#DCD5C4}
.lista{list-style:none;display:flex;flex-direction:column;gap:18px}
.lista li{font-size:36px;line-height:1.35;padding-left:46px;position:relative}
.lista li::before{content:"";position:absolute;left:0;top:.48em;width:22px;height:22px;transform:rotate(45deg)}
.negro .lista li::before{background:var(--oro)}
.oro .lista li::before{background:var(--negro)}
.dato{font-family:Anton;font-size:190px;line-height:.85}
.negro .dato{background:var(--metal-texto);-webkit-background-clip:text;background-clip:text;color:transparent}
.fuente{font-family:Plex;font-size:19px;letter-spacing:.04em;opacity:.7}

/* pie: barra del proceso (posición del post en la semana) */
.pie{display:flex;justify-content:space-between;align-items:flex-end;position:relative;z-index:2;gap:24px}
.barra{display:flex;gap:8px}
.barra span{width:58px;display:flex;flex-direction:column;gap:8px;font-family:Plex;font-size:16px;letter-spacing:.1em;text-align:center}
.barra span i{display:block;height:8px;opacity:.28}
.negro .barra span i{background:var(--oro)} .oro .barra span i{background:var(--negro)}
.barra span.on i{opacity:1}
.barra span.on{font-weight:600}
.handle{font-family:Plex;font-weight:600;font-size:22px;letter-spacing:.06em;text-align:right;line-height:1.4}
.handle small{display:block;font-weight:400;font-size:17px;opacity:.7}

/* foto */
.foto{position:absolute;inset:0;background-size:cover;background-position:center;z-index:0}
.foto::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(11,10,8,.15) 0%,rgba(11,10,8,0) 30%,rgba(11,10,8,.55) 62%,rgba(11,10,8,.94) 100%)}
.foto.arriba::after{background:linear-gradient(180deg,rgba(11,10,8,.92) 0%,rgba(11,10,8,.55) 34%,rgba(11,10,8,0) 60%,rgba(11,10,8,.35) 100%)}
.ventana{position:relative;flex:1;min-height:0;background-size:cover;background-position:center;border:3px solid var(--negro);z-index:2}

/* WOD */
.wod{display:flex;flex-direction:column;gap:26px}
.bloque{display:grid;grid-template-columns:210px 1fr;gap:28px;padding-top:24px;border-top:2px solid rgba(212,175,55,.35)}
.bloque h3{font-family:Plex;font-weight:600;font-size:22px;letter-spacing:.16em;text-transform:uppercase;color:var(--oro);padding-top:6px}
.bloque .formato{font-family:Anton;font-size:52px;line-height:1;text-transform:uppercase;color:var(--hueso);margin-bottom:12px}
.bloque p{font-family:Plex;font-size:32px;line-height:1.5;color:#E8E1CF}
.nota{font-size:27px;line-height:1.4;color:var(--gris)}

/* fechas */
.fechas{display:flex;flex-direction:column}
.fechas div{display:grid;grid-template-columns:250px 1fr;gap:24px;padding:22px 0;border-top:2px solid rgba(11,10,8,.25);align-items:baseline}
.negro .fechas div{border-color:rgba(212,175,55,.3)}
.fechas b{font-family:Anton;font-weight:400;font-size:46px;line-height:1;text-transform:uppercase}
.negro .fechas b{color:var(--oro)}
.fechas span{font-size:33px;line-height:1.35;font-weight:600}

/* reel: la cuadrícula muestra el centro 1080x1440; todo lo importante va dentro */
.reel{padding:0}
.reel .zona{position:absolute;left:0;right:0;top:240px;height:1440px;padding:64px 76px;display:flex;flex-direction:column;z-index:2}
.reel .franja{position:absolute;left:0;right:0;height:240px;z-index:2;display:flex;align-items:center;justify-content:center;
  font-family:Plex;font-size:20px;letter-spacing:.3em;text-transform:uppercase;opacity:.6}
.reel .franja.top{top:0} .reel .franja.bot{bottom:0}
.etiqueta{display:inline-flex;align-self:flex-start;gap:14px;align-items:center;font-family:Plex;font-weight:600;font-size:24px;letter-spacing:.18em;text-transform:uppercase;padding:14px 20px}
.negro .etiqueta{background:var(--oro);color:var(--negro)}
.oro .etiqueta{background:var(--negro);color:var(--oro)}
.play{width:0;height:0;border-left:18px solid currentColor;border-top:11px solid transparent;border-bottom:11px solid transparent}

/* historia 1080x1920: arriba y abajo los tapa la interfaz de Instagram (barra de progreso, perfil, responder).
   --k escala la letra del cuerpo: el render la baja sola hasta que el texto de la hoja quepa. */
.lienzo.historia{padding:250px 76px 290px;--k:1}
.historia .cuerpo{gap:calc(26px * var(--k))}
.historia .wod{gap:calc(26px * var(--k))}
.historia .bloque{padding-top:calc(24px * var(--k))}
.historia .bloque p{font-size:calc(38px * var(--k))}
.historia .bloque .formato{font-size:calc(60px * var(--k))}
.historia .nota{font-size:calc(30px * var(--k))}
.historia .texto{font-size:calc(40px * var(--k));max-width:none}
.historia .dato{font-size:calc(150px * var(--k))}
.fichas{display:flex;flex-direction:column}
.ficha{display:grid;grid-template-columns:64px 1fr;gap:0 18px;padding:calc(22px * var(--k)) 0;border-top:2px solid rgba(212,175,55,.35)}
.ficha>i{font-style:normal;font-family:Plex;font-weight:600;font-size:22px;letter-spacing:.12em;color:var(--oro);padding-top:calc(14px * var(--k))}
.ficha h3{font-family:Anton;font-weight:400;font-size:calc(60px * var(--k));line-height:1;text-transform:uppercase;color:var(--hueso);margin-bottom:calc(12px * var(--k))}
.ficha dl{display:grid;grid-template-columns:auto 1fr;gap:calc(8px * var(--k)) 20px}
.ficha dt{font-family:Plex;font-weight:600;font-size:calc(23px * var(--k));letter-spacing:.14em;text-transform:uppercase;color:var(--oro);padding-top:.4em;white-space:nowrap}
.ficha dd{font-size:calc(34px * var(--k));line-height:1.28;color:#E8E1CF}
/* tabla de precios (posts e historias): plazo | precio + precio por mes y ahorro */
.precios{display:flex;flex-direction:column}
.precios>div{display:grid;grid-template-columns:var(--ancho,230px) 1fr;gap:20px;align-items:baseline;padding:calc(18px * var(--k,1)) 0;border-top:2px solid rgba(11,10,8,.28)}
.negro .precios>div{border-color:rgba(212,175,55,.35)}
.precios b{font-family:Plex;font-weight:600;font-size:calc(26px * var(--k,1));letter-spacing:.12em;text-transform:uppercase}
.negro .precios b{color:var(--oro)}
.precios strong{display:block;font-family:Anton;font-weight:400;font-size:calc(64px * var(--k,1));line-height:1}
.negro .precios strong{color:var(--hueso)}
.precios small{display:block;margin-top:8px;font-size:calc(26px * var(--k,1));line-height:1.3;font-weight:600;opacity:.8}
.frase{font-family:Anton;font-weight:400;text-transform:uppercase;font-size:calc(46px * var(--k,1));line-height:1.08;color:var(--oro);border-left:8px solid var(--oro);padding-left:22px;position:relative;z-index:2}
.oro .frase{color:var(--negro);border-color:var(--negro)}
.reto{font-family:Plex;font-weight:600;font-size:24px;letter-spacing:.12em;text-transform:uppercase;color:var(--oro);position:relative;z-index:2;margin-bottom:22px}
.cta{position:relative;z-index:2;background:var(--metal);color:var(--negro);padding:30px 36px;display:flex;flex-direction:column;gap:10px}
.cta b{font-family:Anton;font-weight:400;font-size:54px;line-height:1;text-transform:uppercase}
.cta span{font-size:31px;line-height:1.3;font-weight:600}
`;

const DIAS = ['L', 'M', 'X', 'J', 'V', 'S'];
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const lineas = (s = '') => esc(s).replace(/\n/g, '<br>');

// Pesos colombianos: 390000 -> "$390.000"
const pesos = (n) => '$' + String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
// p = {filas: [{meses, valor, etiqueta?, nota?}]}: en planes de varios meses calcula el precio por mes y el ahorro contra el mensual
function tablaPrecios(p) {
  const base = (p.filas.find((f) => f.meses === 1) || {}).valor;
  return `<div class="precios"${p.ancho ? ` style="--ancho:${p.ancho}px"` : ''}>${p.filas.map((f) => {
    const plazo = f.etiqueta || (f.meses === 1 ? '1 mes' : `${f.meses} meses`);
    let nota = f.nota || '';
    if (!nota && base && f.meses > 1) {
      const ahorro = base * f.meses - f.valor;
      nota = `≈ ${pesos(Math.round(f.valor / f.meses / 1000) * 1000)} al mes${ahorro > 0 ? ` · ahorras ${pesos(ahorro)}` : ''}`;
    }
    return `<div><b>${esc(plazo)}</b><span><strong>${pesos(f.valor)}</strong>${nota ? `<small>${esc(nota)}</small>` : ''}</span></div>`;
  }).join('')}</div>`;
}

const NOMBRE_PILAR = { programa: 'Programa', mentalidad: 'Mentalidad y disciplina', voz: 'Voz' };

function cabecera(post) {
  return `<div class="cab">
    <div class="marca"><img src="${LOGO}" alt="The Process"><small>Train hard · enjoy the process</small></div>
    <div class="pilar">${esc(NOMBRE_PILAR[post.pilar] || post.pilar)}</div>
  </div>`;
}

function pie(post, i, total) {
  // el día marcado sale de la fecha de publicación (lunes = 1); si no hay fecha, del número de slot
  const dia = post.fecha ? new Date(post.fecha.slice(0, 10) + 'T12:00:00Z').getUTCDay() : post.slot;
  const barra = DIAS.map((d, k) => `<span class="${k + 1 === dia ? 'on' : ''}"><i></i>${d}</span>`).join('');
  const pag = total > 1 ? `${String(i + 1).padStart(2, '0')}/${String(total).padStart(2, '0')}` : '';
  return `<div class="pie">
    <div class="barra">${barra}</div>
    <div class="handle">@theprocess.ts<small>${esc(plan.semana)}${pag ? ' · ' + pag : ''}</small></div>
  </div>`;
}

const tam = (t, base) => (t.length > 34 ? base * 0.62 : t.length > 22 ? base * 0.78 : base);

const PLANTILLAS = {
  portada: (s, post) => `
    ${s.fondo ? `<div class="foto ${s.fondoArriba ? 'arriba' : ''}" style="background-image:url(${imagen(s.fondo)})"></div>` : ''}
    ${cabecera(post)}
    <div class="cuerpo" style="${s.fondo ? 'justify-content:flex-end' : ''}">
      ${s.eyebrow ? `<div class="eyebrow">${esc(s.eyebrow)}</div>` : ''}
      <h1 class="titulo" style="font-size:${s.tamano || tam(s.titulo, 168)}px">${lineas(s.titulo)}</h1>
      ${s.bajada ? `<p class="bajada">${lineas(s.bajada)}</p>` : ''}
    </div>`,

  punto: (s, post) => `
    ${cabecera(post)}
    <div class="cuerpo">
      ${s.eyebrow ? `<div class="eyebrow">${esc(s.eyebrow)}</div>` : ''}
      ${s.dato ? `<div class="dato">${esc(s.dato)}</div>` : ''}
      <h2 class="titulo" style="font-size:${s.tamano || tam(s.titulo, 104)}px">${lineas(s.titulo)}</h2>
      ${s.texto ? `<p class="texto">${lineas(s.texto)}</p>` : ''}
      ${s.items ? `<ul class="lista">${s.items.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
      ${s.fuente ? `<p class="fuente">${esc(s.fuente)}</p>` : ''}
    </div>`,

  fechas: (s, post) => `
    ${cabecera(post)}
    <div class="cuerpo">
      ${s.eyebrow ? `<div class="eyebrow">${esc(s.eyebrow)}</div>` : ''}
      <h2 class="titulo" style="font-size:${s.tamano || 96}px">${lineas(s.titulo)}</h2>
      <div class="fechas">${s.filas.map((f) => `<div><b>${esc(f.fecha)}</b><span>${esc(f.evento)}</span></div>`).join('')}</div>
      ${s.fuente ? `<p class="fuente">${esc(s.fuente)}</p>` : ''}
    </div>`,

  wod: (s, post) => `
    ${cabecera(post)}
    <div class="cuerpo" style="justify-content:flex-start;padding-top:44px">
      <div class="eyebrow">${esc(s.eyebrow)}</div>
      <h1 class="titulo" style="font-size:${s.tamano || 132}px">${lineas(s.titulo)}</h1>
      <div class="wod">${s.bloques.map((b) => `
        <div class="bloque"><h3>${esc(b.nombre)}</h3><div>
          <div class="formato">${esc(b.formato)}</div>
          <p>${lineas(b.detalle)}</p></div></div>`).join('')}
      </div>
      ${s.nota ? `<p class="nota">${lineas(s.nota)}</p>` : ''}
    </div>`,

  precios: (s, post) => `
    ${cabecera(post)}
    <div class="cuerpo" style="justify-content:flex-start;padding-top:36px;gap:22px">
      ${s.eyebrow ? `<div class="eyebrow">${esc(s.eyebrow)}</div>` : ''}
      <h2 class="titulo" style="font-size:${s.tamano || tam(s.titulo, 110)}px">${lineas(s.titulo)}</h2>
      ${s.frase ? `<p class="frase" style="font-size:38px">${lineas(s.frase)}</p>` : ''}
      ${s.texto ? `<p class="texto" style="font-size:31px">${lineas(s.texto)}</p>` : ''}
      ${tablaPrecios(s.precios)}
      ${s.nota ? `<p class="fuente" style="font-size:22px">${lineas(s.nota)}</p>` : ''}
    </div>`,

  promo: (s, post) => `
    ${cabecera(post)}
    <div class="cuerpo" style="justify-content:flex-start;padding-top:40px;gap:22px">
      ${s.eyebrow ? `<div class="eyebrow">${esc(s.eyebrow)}</div>` : ''}
      <h1 class="titulo" style="font-size:${s.tamano || 150}px">${lineas(s.titulo)}</h1>
      ${s.bajada ? `<p class="bajada">${lineas(s.bajada)}</p>` : ''}
      ${s.fondo ? `<div class="ventana" style="background-image:url(${imagen(s.fondo)})${s.posicion ? `;background-position:${s.posicion}` : ''}"></div>` : ''}
    </div>`,

  // historia (siempre en negro para que se lea bien en el celular). Clases (s.clase):
  //   wod          WOD gratis del día: bloques {nombre, formato, detalle}
  //   movimientos  domingo: fichas de parámetros {nombre, parametros: [[etiqueta, valor], …]} (máx. 4, 2–3 parámetros)
  //   promo/evento domingo: texto (y dato, p. ej. la fecha del evento; fondo opcional)
  historia: (s, post) => {
    const lista = s.bloques || s.fichas || s.precios;
    return `
    ${s.fondo ? `<div class="foto" style="background-image:url(${imagen(s.fondo)})"></div>` : ''}
    ${cabecera(post)}
    <div class="cuerpo" style="justify-content:${lista ? 'flex-start;padding-top:56px' : 'center'}">
      ${s.eyebrow ? `<div class="eyebrow">${esc(s.eyebrow)}</div>` : ''}
      ${s.dato ? `<div class="dato">${esc(s.dato)}</div>` : ''}
      <h1 class="titulo" style="font-size:calc(${s.tamano || tam(s.titulo, 150)}px * var(--k))">${lineas(s.titulo)}</h1>
      ${s.frase ? `<p class="frase">${lineas(s.frase)}</p>` : ''}
      ${s.bloques ? `<div class="wod">${s.bloques.map((b) => `
        <div class="bloque"><h3>${esc(b.nombre)}</h3><div>
          ${b.formato ? `<div class="formato">${esc(b.formato)}</div>` : ''}
          <p>${lineas(b.detalle)}</p></div></div>`).join('')}
      </div>` : ''}
      ${s.fichas ? `<div class="fichas">${s.fichas.map((f, i) => `
        <div class="ficha"><i>${String(i + 1).padStart(2, '0')}</i><div>
          <h3>${esc(f.nombre)}</h3>
          <dl>${f.parametros.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl></div></div>`).join('')}
      </div>` : ''}
      ${s.texto ? `<p class="texto">${lineas(s.texto)}</p>` : ''}
      ${s.precios ? tablaPrecios(s.precios) : ''}
      ${s.nota ? `<p class="nota">${lineas(s.nota)}</p>` : ''}
    </div>
    ${s.reto ? `<p class="reto">${esc(s.reto)}</p>` : ''}
    ${s.cta ? `<div class="cta"><b>${esc(s.cta.titulo)}</b><span>${esc(s.cta.texto)}</span></div>` : ''}`;
  },

  // reel: fondo a sangre (tono negro) o en ventana sobre oro (s.ventana = true)
  reel: (s, post) => `
    ${s.fondo && !s.ventana ? `<div class="foto ${s.fondoArriba ? 'arriba' : ''}" style="background-image:url(${imagen(s.fondo)})"></div>` : ''}
    <div class="franja top">Reel · ${esc(plan.semana)}</div>
    <div class="zona">
      ${cabecera(post)}
      <div class="cuerpo" style="justify-content:${s.ventana || s.fondoArriba ? 'flex-start;padding-top:48px' : 'flex-end'};gap:24px">
        <div class="etiqueta"><span class="play"></span>${esc(s.etiqueta)}</div>
        <h1 class="titulo" style="font-size:${s.tamano || tam(s.titulo, 150)}px">${lineas(s.titulo)}</h1>
        ${s.bajada ? `<p class="bajada">${lineas(s.bajada)}</p>` : ''}
        ${s.ventana && s.fondo ? `<div class="ventana" style="background-image:url(${imagen(s.fondo)});background-position:${s.posicion || 'center 20%'}"></div>` : ''}
      </div>
      ${pie(post, 0, 1)}
    </div>
    <div class="franja bot">thefitprocess.com</div>`,
};

function html(post, s, i, total) {
  const w = 1080;
  const h = s.tipo === 'reel' || s.tipo === 'historia' ? 1920 : 1350;
  const tono = s.tono || post.tono;
  const cuerpo = PLANTILLAS[s.tipo](s, post);
  const conPie = s.tipo === 'reel' || s.tipo === 'historia' ? cuerpo : cuerpo + pie(post, i, total);
  return {
    w, h,
    doc: `<!doctype html><html><head><meta charset="utf-8"><style>${FUENTES}${CSS}</style></head>
      <body style="--w:${w}px;--h:${h}px"><div class="lienzo ${tono} ${s.tipo === 'reel' || s.tipo === 'historia' ? s.tipo : ''}">${conPie}</div></body></html>`,
  };
}

const salida = join(semanaDir, 'render');
mkdirSync(salida, { recursive: true });
const navegador = await chromium.launch();
const pagina = await navegador.newPage({ deviceScaleFactor: 1 });
const generados = [];
for (const post of plan.posts || []) {
  for (const [i, s] of post.slides.entries()) {
    const { w, h, doc } = html(post, s, i, post.slides.length);
    await pagina.setViewportSize({ width: w, height: h });
    await pagina.setContent(doc, { waitUntil: 'load' });
    await pagina.evaluate(() => document.fonts.ready);
    const archivo = join(salida, `${post.slot}-${i + 1}.jpg`);
    await pagina.screenshot({ path: archivo, type: "jpeg", quality: 92 });
    generados.push(archivo.replace(semanaDir + '/', ''));
  }
}
// Historias (no entran a la cuadrícula): render/<id>.jpg (h0 domingo, h1..h6 lunes a sábado)
const PILAR_HISTORIA = { wod: 'WOD gratis', movimientos: 'Estándares', promo: 'Promoción', evento: 'Evento' };
// Baja la letra del cuerpo (--k) de a 4 % hasta que todo quepa entre la cabecera y el reto (mínimo 64 %).
const ajustar = () => {
  const lienzo = document.querySelector('.lienzo');
  const cuerpo = lienzo.querySelector('.cuerpo');
  const cabe = () => {
    const caja = cuerpo.getBoundingClientRect();
    const hijos = [...cuerpo.children].map((n) => n.getBoundingClientRect());
    return Math.min(...hijos.map((r) => r.top)) >= caja.top - 1 && Math.max(...hijos.map((r) => r.bottom)) <= caja.bottom + 1;
  };
  let k = 1;
  while (!cabe() && k > 0.66) { k = Math.round((k - 0.04) * 100) / 100; lienzo.style.setProperty('--k', k); }
  return { k, cabe: cabe() };
};
const avisos = [];
for (const h of plan.historias || []) {
  const post = { pilar: PILAR_HISTORIA[h.clase] || 'Historia', tono: 'negro' };
  const { w, h: alto, doc } = html(post, { tono: 'negro', ...h, tipo: 'historia' }, 0, 1);
  await pagina.setViewportSize({ width: w, height: alto });
  await pagina.setContent(doc, { waitUntil: 'load' });
  await pagina.evaluate(() => document.fonts.ready);
  const { k, cabe } = await pagina.evaluate(ajustar);
  if (!cabe) avisos.push(`${h.id}: el texto no cabe ni con la letra al ${Math.round(k * 100)} %. Acórtalo (o pide al dueño un WOD más corto).`);
  else if (k < 1) console.log(`${h.id}: letra del cuerpo al ${Math.round(k * 100)} % para que quepa.`);
  const archivo = join(salida, `${h.id}.jpg`);
  await pagina.screenshot({ path: archivo, type: 'jpeg', quality: 92 });
  generados.push(archivo.replace(semanaDir + '/', ''));
}
await navegador.close();
for (const a of avisos) console.log('Aviso:', a);
writeFileSync(join(salida, 'indice.json'), JSON.stringify(generados, null, 2));
console.log(`Listo: ${generados.length} imágenes en ${salida}`);
