# Estrategia de contenido

## La cuadrícula "tablero"

Seis posts por semana, de lunes a sábado, siempre en el mismo orden. Como la cuadrícula de Instagram tiene 3 columnas y cada semana suma 6 posts (un múltiplo de 3), dos cosas se mantienen solas:

- **Cada columna es un pilar.** Izquierda = VOZ (reels), centro = MENTALIDAD Y DISCIPLINA (carruseles), derecha = PROGRAMA (WODs y planes).
- **Damero negro/oro.** Los posts alternan casilla negra y dorada. Con 3 columnas (número impar), alternar produce un tablero de ajedrez perfecto en el perfil.

| Día | Slot | Pilar | Formato | Casilla | Columna |
|---|---|---|---|---|---|
| Lunes | 1 | Programa | WOD de thefitprocess.com | Negra | Derecha |
| Martes | 2 | Mentalidad y disciplina | Tip de la semana: nutrición, suplementación o recuperación contado como hábito (carrusel) | Dorada | Centro |
| Miércoles | 3 | Voz | Reel IA: mi opinión sobre el tema caliente | Negra | Izquierda |
| Jueves | 4 | Programa | Planes y promociones 2027, o segundo WOD | Dorada | Derecha |
| Viernes | 5 | Mentalidad y disciplina | Periodización, constancia, cabeza para competir o un estudio reciente (carrusel) | Negra | Centro |
| Sábado | 6 | Voz | Reel de campaña para captar seguidores | Dorada | Izquierda |

**Regla de oro:** nada más entra a la cuadrícula. Lo extra (repost, avisos, encuestas, historias del box) va a Historias o como reel con "mostrar en el feed" apagado (`showReelOnFeed: false` en Metricool). Si un post falla o se borra, el damero se rompe: se repone en el mismo slot.

## Pilares

1. **Programa** (punto 1 y 3 del pedido): WODs reales de la programación y posts de planes y promociones 2027.
2. **Mentalidad y disciplina** (punto 2): rotación de temas — nutrición, estudios recientes, recuperación, suplementación, periodización — siempre aterrizados a hábitos, constancia y mentalidad de atleta. La voz es de coach, no de científico: "lo que dice un estudio" y "cómo lo aplico", nunca "la ciencia dice". Cada dato con fuente revisada.
3. **Voz** (puntos 4 y 5): el reel de opinión sobre el tema más comentado de CrossFit esa semana, y el reel de campaña (retos, tendencias en alta demanda).

## Campañas de captación

- **Reto mensual** con mecánica comenta + etiqueta + sigue (ej. Reto 27.0 rumbo al Open). Premio: programación gratis.
- **Trial Reels** (Metricool los soporta): el reel de campaña se publica primero solo para no seguidores; si funciona, se pasa al feed.
- **Anuncios**: Higgsfield tiene conexión con Meta Ads; cuando haya un reel ganador (más guardados/compartidos), se promociona con presupuesto pequeño.
- **Ventana del Open 2027**: inscripciones 7 ene, Open 17 feb – 8 mar. De diciembre a marzo todo el contenido de campaña apunta ahí.

## Historias: WOD gratis diario

Cortesía para quien no puede pagar la membresía: hace algo gratis con nosotros cada día, y eso trae tráfico y clientes. No entran a la cuadrícula. **Arranca el 1 ene 2027** (`config.json` → `historias.wodDesde`); hasta entonces las historias son promociones de los planes 2027, una por plan, a las 7:00 a. m.

| Cuándo | Qué | De dónde sale |
|---|---|---|
| Lunes a sábado, 5:00 a. m. | El WOD gratis del día (`h1`…`h6`) | Hoja de Google **WOD gratis · The Process**, pestaña WODs (la llena el dueño) |
| Domingo, 9:30 p. m. | `h0`: movimientos de la semana con sus estándares (por defecto), o una promoción o un próximo evento | Pestaña Domingos de la hoja; si está vacía, el agente arma las fichas con los WODs de la semana |

- Salen en Instagram y Facebook como historia, sin texto aparte: todo va en la imagen.
- Llamado a la acción: "Escríbenos PLAN por DM" (las historias programadas por API no llevan sticker de enlace ni encuestas). La invitación "etiquétanos en tu historia" trae menciones y alcance.
- Se aprueban en el tablero como los posts (también hay "Aprobar las que faltan"). Si el dueño edita la hoja después de aprobar, la historia vuelve a quedar por revisar.
- La hoja se llena antes del domingo a la 1:30 p. m. Si se llena después, el chequeo de la noche (8:34 p. m.) arma las historias que falten.
- Recomendación: que el WOD gratis sea una línea aparte de la programación paga (más simple, sin la progresión completa), para que la membresía siga teniendo valor.

## Facebook

Cada post aprobado también sale en la página de Facebook (ver `facebook.md`), a la misma hora y desde Metricool. En Facebook el enlace va directo en el texto y se usan máximo 3 hashtags. La cuadrícula tablero es solo de Instagram.

## Horarios iniciales (Bogotá)

WOD 6:30 a. m. · tips 12:15 p. m. · reel de opinión 7:00 p. m. · reel de campaña sábado 10:00 a. m. Se reemplazan por la "mejor hora" de Metricool cuando la cuenta lleve unas semanas conectada.

## Presupuesto Higgsfield (≈107 créditos/semana)

| Pieza | Modelo | Créditos |
|---|---|---|
| 4 fondos/fotos | GPT Image 2.6, 2K, calidad media | ~7 |
| Reel de opinión (2 clips de 10 s) | MAGI-2, 1080p | 50 |
| Reel de campaña (2 clips de 10 s) | MAGI-2, 1080p | 50 |

Seedance 2.5 (70 créditos por 10 s a 720p) solo para campañas que vayan a pauta. Cotizado el 27 nov 2026 con saldo de 1.000 créditos (plan Plus).
