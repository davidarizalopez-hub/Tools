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

1. **Marca** arriba a la izquierda: THE PROCESS + lema.
2. **Pilar** arriba a la derecha: VOZ, CIENCIA o PROGRAMA (coincide con la columna de la cuadrícula).
3. **Barra del proceso** abajo a la izquierda: seis segmentos L M X J V S; el encendido es el día del post.
4. **Handle** abajo a la derecha: @theprocess.ts + código de semana (2026-S49) y número de slide.

## Formatos

| Formato | Tamaño | Zona segura en la cuadrícula |
|---|---|---|
| Post y carrusel | 1080 × 1350 (4:5) | La cuadrícula recorta a 3:4: dejar 40 px libres a cada lado |
| Portada de reel | 1080 × 1920 (9:16) | Todo lo importante en la franja central de 1080 × 1440 |

## Tono de voz

Directo, de coach a atleta, con datos. Tuteo. Una idea por slide. Cifras con su fuente. Sin promesas médicas: los tips de salud cierran con "información educativa; no reemplaza la consulta con tu médico o nutricionista".

## Logo

Pendiente: hoy se usa el texto THE PROCESS como marca provisional. Si llega un logo, va en `marca/` y se cambia la cabecera en `herramientas/render.mjs`.
