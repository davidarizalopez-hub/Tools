# Instrucciones del agente semanal de @theprocess.ts

Este archivo es el procedimiento que sigue Claude cada semana. Una tarea programada ("Semana de contenido The Process") lo ejecuta cada domingo a la 1:32 p. m. (Bogotá) desde el 13 dic 2026; también se puede correr a mano pidiendo "prepara la semana". Otra tarea ("Chequeo nocturno The Process") corre todos los días a las 8:34 p. m. (Bogotá): arma las historias que falten si la hoja se llenó tarde (paso 3b), programa en Metricool lo aprobado que falte y aplica los cambios pedidos (pasos 1 y 7), sin preparar semanas.

Lee antes: `marca.md`, `estrategia.md`, `pendientes.json`, `config.json` y el `plan.json` de la semana anterior (para no repetir temas).

Página de revisión (tablero): https://claude.ai/artifact/DhidvFxiq2ZxihMzQo72AS
Marca de Metricool para publicar: **The Process** (`blogId` 8727817), con Instagram @theprocess.ts y la página de Facebook conectadas el 10 dic 2026. La otra marca, `communitycupbaq` (7262467), es otra cuenta: nunca publicar ahí.
Hoja de los WODs gratis: **WOD gratis · The Process** (Google Sheets, id y rangos en `config.json`). La llena el dueño; el agente solo escribe la columna Estado.

## 0. Preparar

```bash
cd instagram && npm install --no-audit --no-fund
```

Semana nueva = carpeta `semanas/AAAA-Snn` (semana ISO que empieza el lunes siguiente).

## 1. Leer las decisiones de la semana anterior

`ArtifactData list` de la colección `aprobaciones` del tablero. Cada documento: `{semana, slot, estado: "aprobado"|"cambios", nota, postura}`; las historias además traen `tipo: "historia"` y `huella` (id `AAAA-Snn-h1`).
- `cambios`: ajustar ese post según `nota`, volver a renderizar y dejarlo otra vez para revisión.
- `aprobado`: pasa al paso 7.
- `postura` (reels de opinión): A, B o C del guion; el video se arma con esa postura.
- Historias: una decisión solo vale si su `huella` es igual a la de la historia en `plan.json`. Si no, la historia cambió después de la decisión y está otra vez por revisar.

## 2. Investigar (temas calientes + estudios para mentalidad y disciplina)

- Primero lee el último `reportes/AAAA-Snn.md` y `reportes/aprendizajes.json` (del agente analista, `ANALISTA.md`) y `campanas.md`: repite lo que funcionó, deja lo que no y aplica las recomendaciones en el plan.

- Temas de CrossFit más comentados de la semana: buscar en Morning Chalk Up, The Barbell Spin, BoxRox, games.crossfit.com, Reddit r/crossfit. Elegir 1 para el reel del miércoles y aterrizarlo al plan personalizado (si es de opinión, proponer 3 posturas).
- Estudios: 2 recientes (PubMed, JISSN, Nutrients, Sports Medicine) para los tips de mentalidad y disciplina. Leer el resumen original; nunca publicar una cifra sacada solo de un buscador. Se cuentan como coach ("lo que dice un estudio", "cómo lo aplico"), no como científico: no usar la palabra "ciencia" en posts, captions ni hashtags.
- Guardar en `semanas/AAAA-Snn/temas.json` con fuentes.

## 3. Escribir el plan

`semanas/AAAA-Snn/plan.json`, 6 posts en el orden de `estrategia.md` (slots, pilares y casillas fijos). Para cada post: slides, caption, 5–7 hashtags, fuentes y `pendiente` si falta algo del dueño. Nunca inventar precios, premios ni WODs: si no están en `pendientes.json` resueltos, dejar marcador `[CONFIRMAR]` y anotarlo en `pendiente`.

Desde el 4 ene 2027 el lunes es un reel de beneficios: los WODs van solo en las historias del WOD gratis (paso 3b).

## 3b. Historias del WOD gratis

1. Leer la hoja con `get_values` (rangos `config.json` → `hojaWod.rangos`) y guardar cada respuesta tal cual en un archivo temporal (fuera del repo).
2. Armar las historias:
   ```bash
   node herramientas/historias.mjs semanas/AAAA-Snn /ruta/hoja-wods.json /ruta/hoja-domingos.json
   ```
   Crea en `plan.json` → `historias`: `h1`…`h6` (lunes a sábado, 5:00 a. m.) con el WOD de cada día tal como está en la hoja, y `h0` (domingo anterior, 9:30 p. m.) si la pestaña Domingos pide una promoción o un evento. Un día sin WOD no lleva historia.
3. Si el script avisa que falta `h0` (movimientos de la semana), escribirla en `plan.json`:
   `{"id": "h0", "clase": "movimientos", "fecha": "<domingo>T21:30", "eyebrow": "Movimientos de la semana · 14–19 dic", "titulo": "Estándares", "fichas": [{"nombre": "Wall Ball", "parametros": [["Carga", "20/14 lb a 10/9 ft"], ["Abajo", "cadera bajo la rodilla"], ["Arriba", "el centro del balón pega en el blanco"]]}]}`
   Máximo 4 fichas (los movimientos más técnicos o donde más se falla), 2–3 parámetros cortos cada una, según los estándares oficiales de CrossFit y con las cargas de la hoja. Si hay más movimientos clave, una segunda historia `h0b` a las 21:31. Después correr `node herramientas/historias.mjs semanas/AAAA-Snn` (sin hoja) para calcular su huella.
4. Cambios pedidos en el tablero sobre una historia de la hoja: ponerlos en `"ajustes"` de esa historia (p. ej. `{"nota": "Escala: ring rows"}`); el script los reaplica cada vez. Nunca editar la hoja salvo que el dueño lo pida.
5. Escribir en la columna Estado de la hoja (solo esa columna, celdas que imprime el script) con `update_values`: "En el tablero · por aprobar", "Programada · lun 14 dic 5:00 a. m." o "Cambió · por aprobar otra vez".

### Historias de promoción repetidas (campañas)

Una tanda de promoción puede repetirse en otras fechas: cada repetición es una historia propia con id `r<día>-<n>` y `"repiteDe": "<id original>"`, mismo contenido y su propia fecha y huella. Las de una misma tanda salen una tras otra, con un minuto de diferencia (7:00, 7:01, …) para que Instagram las muestre en orden. Pueden quedar en el `plan.json` de la semana en que se pidieron aunque su fecha caiga en semanas siguientes.

Campaña vigente: Planes 2027 (p2–p7, 15–20 dic) se repite completa el 21, 24, 27 y 30 dic a partir de las 7:00 a. m. (`r21-*`, `r24-*`, `r27-*`, `r30-*` en `2026-S51`). Al armar una semana nueva, las repeticiones de la semana anterior que sigan sin aprobar y con fecha futura se mueven al `plan.json` nuevo (para que aparezcan en el tablero); las aprobadas se quedan donde están y el chequeo nocturno las programa.

### Destacadas

Instagram no permite crear Destacadas por API: el dueño las arma en la app. Las portadas salen de `node herramientas/destacadas.mjs` (`marca/destacadas/<id>.jpg`). Cuando una historia de campaña ya salió, recordarle al dueño añadirla a su Destacada.

## 4. Imágenes y video (Higgsfield)

- Fondos: `generate_image_batch` con `gpt_image_2_6`, calidad media, 2K; prompts en negro y oro, sin texto ni logos, con espacio vacío donde irá el título. Bajarlos a `fondos/` en JPEG (máx. 1440 px de ancho).
- Reels (desde el 4 ene 2027, 4 por semana): clips con MAGI-2 (1080p, 10 s, `generate_audio: false`); 2 clips por reel. Tope: **220 créditos por semana**. Cotizar con `estimate_video_cost` antes de generar; si se pasa, preguntar. Se generan cuando el dueño aprueba el guion en el tablero.
- Montaje sin voz: tarjetas de texto palabra por palabra (Anton blanco, palabra clave en caja dorada, logo sin modificar arriba) renderizadas con Playwright como PNG transparentes y montadas con ffmpeg sobre los clips (~1,6 s por frase, 20 s en total). Subir el MP4 y la portada a Higgsfield (`media_upload`) para la URL pública.
- Declarar `isAiGenerated: true` en Metricool para todo contenido con IA.
- Avatar del dueño (reels de opinión): modelo `intone` 9:16 720p (196 créditos). Foto: elegir de `fotos-dueno.json` (media_id en Higgsfield) según el tema; se puede cambiar el fondo (p. ej. `remove_background` + fondo negro/oro) si encaja mejor. Voz: SIEMPRE la grabación real del dueño (grabador `create_voice`, se usa la grabación, no el clon): las voces clonadas (seed_audio) salieron con acento italiano. Antes de subir cualquier foto, borrar nombres de atletas del tablero.
- Música: el dueño quiere **rock** de fondo (pedido del 28 dic 2026), en tendencia cuando se pueda. Se agrega al programar en Metricool con `instagramData.audioConfiguration` (`audioId` = búsqueda de la canción; elegir algo en tendencia y apto para fitness). En reels con voz: `audioVolume` ~15 y `videoVolume` 100 para que la voz se entienda. Proponer la canción en el tablero para aprobación.

## 5. Renderizar

```bash
node herramientas/render.mjs semanas/AAAA-Snn
```

Revisar una hoja de contacto (cuadrícula 3×2 con recorte 3:4) antes de seguir: damero correcto, textos sin cortes, tildes de títulos que no choquen con la línea de arriba. Las historias salen en `render/<id>.jpg`; si el render avisa que un texto no cabe, acortarlo (o pedirle al dueño un WOD más corto).

## 6. Publicar el tablero para aprobación

```bash
node herramientas/tablero.mjs semanas/AAAA-Snn
```

Publicar `semanas/AAAA-Snn/tablero.html` en la **misma URL** del tablero (Artifact con `url`), con los archivos de `tablero.archivos.json`. Avisar al dueño con el enlace. Hacer commit y push. Si el script dice que una huella no coincide, correr antes `historias.mjs`.

## 7. Programar lo aprobado en Metricool

En la marca The Process (`blogId` 8727817):
- `createScheduledPost` por cada post aprobado, en su `fecha` (zona America/Bogota), `providers: [{network: "instagram"}, {network: "facebook"}]`, `instagramData.type` POST / REEL (o TRIAL_REEL para campañas), `facebookData.type` POST / REEL, `isAiGenerated` cuando aplique, `autoPublish: true`.
- Facebook lleva su propio texto: si el post es TRIAL_REEL o la caption dice "link en la bio", programar Facebook como post aparte con el enlace directo (thefitprocess.com) y máximo 3 hashtags.
- Las imágenes necesitan URL pública: subirlas a Higgsfield (`media_upload`) o a la carpeta de Drive enlazada a Metricool.
- Nunca programar un post sin aprobación en el tablero.

Historias (cada una aprobada con su huella vigente y con fecha futura; revisar la semana del tablero y también las anteriores que tengan historias aprobadas con fecha futura sin `programada`):
- `createScheduledPost` con `providers: [{network: "instagram"}, {network: "facebook"}]`, `instagramData: {type: "STORY"}`, `facebookData: {type: "STORY"}`, sin `text`, `media` con la URL pública de `render/<id>.jpg`, `publicationDate: {dateTime: fecha, timezone: "America/Bogota"}`, `autoPublish: true`. No llevan `isAiGenerated` (son plantilla, sin IA) salvo que usen fondo de Higgsfield.
- Guardar en la historia `"programada": {"id", "uuid", "huella", "fecha"}` y escribir el Estado en la hoja. Commit y push.
- Si una historia programada cambió de huella y se aprobó otra vez: `updateScheduledPost` con la imagen nueva y actualizar `programada`. Si cambió y no se ha vuelto a aprobar, avisar al dueño antes de que salga.
- Si la hora ya pasó cuando llega la aprobación, no se programa a otra hora: avisar al dueño.

## Reglas

- La cuadrícula solo recibe los 6 posts del plan. Lo demás va a Historias.
- Las historias del WOD gratis salen tal cual de la hoja: no inventar ni completar WODs. Un día vacío no lleva historia.
- El logo no se modifica nunca (ver `marca.md`): solo se escala; sobre dorado va con placa negra.
- Unidades de los WODs: todo en libras (lb) salvo las kettlebells, que van en kilos. Wall balls siempre 20/14 lb. Barra en estándares de libras (p. ej. 135/95, 95/65).
- Si las fechas de una semana ya pasaron sin aprobación, se mueve completa a la siguiente semana (lunes a sábado) y se actualizan fechas y cuentas regresivas.
- Información de salud siempre con fuente y aviso educativo.
- No publicar nada en la marca `communitycupbaq`.
- Si algo de `pendientes.json` bloquea, decirlo en el resumen de la semana en lugar de improvisar.
