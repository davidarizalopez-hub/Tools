# Estrategia de contenido

## Enfoque (desde el 4 ene 2027)

El contenido vende **el programa**: los beneficios de entrenar con un plan personalizado de The Process (Comp Prep Program, One On One y los planes con seguimiento) frente a entrenar sin plan o con un plan genérico. Cada pieza termina en un llamado a la acción: «Escríbenos PLAN por DM».

Formato principal: **reels sin voz**, con texto animado palabra por palabra (Anton blanco, palabras clave en caja dorada) sobre clips de IA, y **música de fondo rock** puesta en Metricool. 4 reels y 2 carruseles por semana. (Pedido del dueño, 28 dic 2026.)

## La cuadrícula "tablero"

Seis posts por semana, de lunes a sábado, siempre en el mismo orden. Como la cuadrícula de Instagram tiene 3 columnas y cada semana suma 6 posts (un múltiplo de 3), dos cosas se mantienen solas:

- **Cada columna es un pilar.** Columna de los slots 1 y 4 = BENEFICIOS Y PLANES; slots 2 y 5 = MENTALIDAD Y DISCIPLINA aterrizada al plan; slots 3 y 6 = CAMPAÑA.
- **Damero negro/oro.** Los posts alternan casilla negra y dorada. Con 3 columnas (número impar), alternar produce un tablero de ajedrez perfecto en el perfil.

| Día | Slot | Pilar | Formato | Casilla |
|---|---|---|---|---|
| Lunes | 1 | Beneficios | Reel: un beneficio del plan personalizado (p. ej. progresas sin estancarte, menos lesiones, tu agenda manda) | Negra |
| Martes | 2 | Mentalidad y disciplina | Carrusel: un hábito o tip (nutrición, recuperación, constancia) y cómo lo resuelve tu plan | Dorada |
| Miércoles | 3 | Campaña | Reel: cómo funciona el programa (evaluación → plan → seguimiento → ajustes) o el tema caliente aterrizado al plan | Negra |
| Jueves | 4 | Planes | Carrusel: planes 2027, comparativa personalizado vs genérico y llamado a PLAN por DM | Dorada |
| Viernes | 5 | Mentalidad y disciplina | Reel: constancia, cabeza para competir o rumbo al Open, con el plan como solución | Negra |
| Sábado | 6 | Campaña | Reel de captación (oferta del mes, Open, logros de atletas del programa) | Dorada |

Nunca inventar precios, cupos, testimonios ni resultados de atletas: usar solo lo que el dueño confirme (`pendientes.json`) o marcar `[CONFIRMAR]`.

**Regla de oro:** nada más entra a la cuadrícula. Lo extra (repost, avisos, encuestas, historias del box) va a Historias o como reel con "mostrar en el feed" apagado (`showReelOnFeed: false` en Metricool). Si un post falla o se borra, el damero se rompe: se repone en el mismo slot.

## Pilares

1. **Beneficios y planes**: por qué un plan personalizado te hace progresar más, con menos lesiones y a tu ritmo; qué incluye cada plan 2027.
2. **Mentalidad y disciplina**: hábitos, constancia, nutrición y recuperación, siempre aterrizados a «esto es lo que tu plan hace por ti». Voz de coach, no de científico: "lo que dice un estudio" y "cómo lo aplico", nunca "la ciencia dice". Cada dato con fuente revisada.
3. **Campaña**: cómo funciona el programa, temas calientes de CrossFit llevados al plan, y reels de captación.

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

Reel de beneficios lunes 6:30 a. m. · carruseles 12:15 p. m. · reels miércoles y viernes 7:00 p. m. · reel de campaña sábado 10:00 a. m. Se reemplazan por la "mejor hora" de Metricool cuando la cuenta lleve unas semanas conectada.

## Presupuesto Higgsfield (≈220 créditos/semana)

| Pieza | Modelo | Créditos |
|---|---|---|
| Fondos de carruseles y portadas | GPT Image 2.6, 2K, calidad media | ~7 |
| 4 reels (2 clips de 10 s c/u) | MAGI-2, 1080p, sin audio | 4 × 50 = 200 |

Sin voz: el texto va animado en pantalla y la música rock se agrega en Metricool (`audioConfiguration`, `audioVolume` 100, `videoVolume` 0). Si un reel necesita más de 2 clips o el saldo no alcanza, preguntar antes.
