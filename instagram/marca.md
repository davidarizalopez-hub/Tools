# Marca The Process en Instagram

Cuenta: **@theprocess.ts** · Web: thefitprocess.com · Lema: *Train hard, enjoy the process*.
Idioma de los posts: español (audiencia en Colombia, zona horaria America/Bogota).

## Paleta negro y oro

| Token | Hex | Uso |
|---|---|---|
| Negro | `#0B0A08` | Fondo de las casillas negras |
| Carbón | `#17140F` | Paneles y superficies secundarias |
| Hueso | `#F4EEDF` | Texto sobre negro |
| Oro | `#D4AF37` | Acentos, etiquetas, marca sobre negro |
| Oro claro | `#F3D98B` | Brillos, enlaces |
| Oro profundo | `#9A7420` | Sombras del metal |
| Metal (degradado) | `#8A6420 → #C9A13B → #F5DC8C → #D4AF37 → #9A7420` | Fondo de las casillas doradas y títulos metálicos |

Reglas: sobre dorado el texto va en negro; sobre negro los títulos llevan el degradado metálico y el texto corrido va en hueso. Nada de otros colores en los posts.

## Tipografía

- **Anton** (títulos, siempre en mayúsculas): impacto de pizarra de box.
- **Inter** (texto corrido y bajadas).
- **IBM Plex Mono** (datos: cargas, repeticiones, fechas, etiquetas). Parece la pizarra del WOD y el cronómetro.

Las fuentes vienen de `@fontsource` (ver `package.json`), así el render no depende de internet.

## Elementos fijos de cada post

1. **Logo** arriba a la izquierda (`marca/logo-horizontal.svg`) + lema. En casillas doradas va sobre una placa negra.
2. **Pilar** arriba a la derecha: VOZ, MENTALIDAD Y DISCIPLINA o PROGRAMA (coincide con la columna de la cuadrícula).
3. **Barra del proceso** abajo a la izquierda: seis segmentos L M X J V S; el encendido es el día del post.
4. **Handle** abajo a la derecha: @theprocess.ts + código de semana (2026-S49) y número de slide.

## Formatos

| Formato | Tamaño | Zona segura en la cuadrícula |
|---|---|---|
| Post y carrusel | 1080 × 1350 (4:5) | La cuadrícula recorta a 3:4: dejar 40 px libres a cada lado |
| Portada de reel | 1080 × 1920 (9:16) | Todo lo importante en la franja central de 1080 × 1440 |
| Historia | 1080 × 1920 (9:16) | 250 px libres arriba (barra de progreso y perfil) y 290 px abajo (responder). Siempre en negro |

### Historias

Plantilla `historia` de `herramientas/render.mjs`. Arriba, logo y etiqueta (WOD GRATIS, ESTÁNDARES, PROMOCIÓN o EVENTO); abajo, la línea "etiquétanos" en oro y la caja dorada del llamado a la acción. Sin barra del proceso ni handle.

- **WOD:** título = nombre del WOD (o "WOD del día"), bloques en IBM Plex Mono como en la pizarra, escala o nota en gris.
- **Movimientos de la semana (domingo):** fichas de parámetros numeradas: nombre del movimiento y 2–3 parámetros (Carga, Abajo, Arriba, Inicio, Final, Recibe…). Máximo 4 fichas por historia; si hay más movimientos clave, una segunda historia (`h0b`).
- **Promoción o evento:** título grande, texto corto y, si hace falta, un dato grande (fecha) o una foto de fondo.
- La letra del cuerpo se ajusta sola (hasta 64 %) para que quepa todo lo que venga de la hoja; si aun así no cabe, el render avisa.

### Destacadas

Portadas negras con círculo dorado, isotipo oficial (sin modificar), palabra en Plex y número o título en Anton dorado; todo dentro del círculo central porque Instagram recorta un círculo. Archivo: `marca/destacadas/<id>.jpg` (`node herramientas/destacadas.mjs`).

| Destacada | Portada | Qué guarda |
|---|---|---|
| Planes 2027 | `planes-2027.jpg` | Las 6 historias de precios (Comp Prep, Home Edition, Open Box, Partners Prog, One On One 3 y 5 días) |

## Tono de voz

Directo, de coach a atleta. Disciplina y constancia por encima de la motivación. No hablamos como científicos: los estudios se citan con su fuente y se traducen a qué hacer. Tuteo. Una idea por slide. Cifras con su fuente. Sin promesas médicas: los tips de salud cierran con "información educativa; no reemplaza la consulta con tu médico o nutricionista".

## Logo

**El logo no se modifica.** Ni colores, ni proporciones, ni tipografía, ni efectos: solo se escala. Tiene dos capas: el mapa con degradado dorado al 50 % de opacidad y el monograma y las letras opacos, cada pieza con su degradado horizontal.

| Archivo | Uso |
|---|---|
| `marca/logo-horizontal.svg` / `.png` | Cabecera de los posts, portada de Facebook, web |
| `marca/isotipo.svg` / `.png` | Monograma solo: avatar, marca de agua, espacios pequeños |
| `marca/perfil.jpg` | Foto de perfil de Instagram y Facebook (isotipo sobre negro, 1080 × 1080) |
| `marca/original/` | Archivos originales del dueño (referencia) |

Los SVG salen de `herramientas/vectorizar_logo.py` (traza contornos y mide los degradados del original; diferencia media contra el original menor a 1 sobre 255). Los PNG y la foto de perfil: `node herramientas/marca.mjs`.

Fondos: el logo es dorado, así que va sobre negro o sobre foto oscura. Sobre dorado se pone una placa negra detrás; nunca se recolorea.

## Planes 2027 (The Process Training Series)

Precios del dueño (14 dic 2026), en pesos colombianos. La plantilla `precios` (posts) y el campo `precios` de las historias calculan solos el precio por mes y el ahorro contra el plan mensual.

| Plan | Tipo | Precios |
|---|---|---|
| Comp Prep Program | Personalizado · Follow Alone | Primer mes $750.000 (incluye el pago inicial de $390.000 por la app de por vida; en 1 pago o 3 cuotas) · renovación 1 mes $360.000 · 2 meses $660.000 · 3 meses $880.000 |
| Home Edition | Abierto · Follow Alone | 1 mes $150.000 · 2 meses $270.000 · 3 meses $390.000 · 6 meses $650.000 |
| Open Box | Abierto · Follow Alone | 1 mes $390.000 · 2 meses $750.000 · 3 meses $1.070.000 · 6 meses $2.000.000 |
| Partners Prog | Follow Alone · precio por pareja | 1 mes $370.000 · 2 meses $670.000 · 3 meses $900.000 · 6 meses $1.590.000 |
| One On One 3 días/semana | Presencial | 1 mes $600.000 · 2 meses $1.100.000 · 3 meses $1.500.000 |
| One On One 5 días/semana | Presencial | 1 mes $800.000 · 2 meses $1.500.000 · 3 meses $2.200.000 |

Sesiones presenciales de 70 a 120 min según la intensidad y la carga.

Cada plan lleva una frase motivadora (campo `frase`, en oro con barra a la izquierda) entre el título y la descripción. Frases cortas, deportivas, en tú, sin promesas de resultados:
- Comp Prep: «El podio se gana en los días que nadie ve.»
- Home Edition: «No necesitas un box para ser disciplinado. Necesitas empezar.»
- Open Box: «Tu box pone los fierros. Nosotros, el plan.»
- Partners Prog: «Solo vas rápido. En pareja llegas más lejos.»
- One On One 3 días: «Cada repetición, corregida. Cada sesión, con propósito.»
- One On One 5 días: «Cinco días, un objetivo: tu mejor versión en 2027.»
