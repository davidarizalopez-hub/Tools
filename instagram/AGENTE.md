# Instrucciones del agente semanal de @theprocess.ts

Este archivo es el procedimiento que sigue Claude cada semana. Una tarea programada ("Semana de contenido The Process") lo ejecuta cada domingo a la 1:32 p. m. (Bogotá) desde el 13 dic 2026; también se puede correr a mano pidiendo "prepara la semana". Otra tarea ("Chequeo nocturno The Process") corre todos los días a las 8:34 p. m. (Bogotá): programa en Metricool lo aprobado que falte y aplica los cambios pedidos (pasos 1 y 7), sin preparar semanas.

Lee antes: `marca.md`, `estrategia.md`, `pendientes.json` y el `plan.json` de la semana anterior (para no repetir temas).

Página de revisión (tablero): https://claude.ai/artifact/DhidvFxiq2ZxihMzQo72AS
Marca de Metricool para publicar: **The Process** (`blogId` 8727817), con Instagram @theprocess.ts y la página de Facebook conectadas el 10 dic 2026. La otra marca, `communitycupbaq` (7262467), es otra cuenta: nunca publicar ahí.

## 0. Preparar

```bash
cd instagram && npm install --no-audit --no-fund
```

Semana nueva = carpeta `semanas/AAAA-Snn` (semana ISO que empieza el lunes siguiente).

## 1. Leer las decisiones de la semana anterior

`ArtifactData list` de la colección `aprobaciones` del tablero. Cada documento: `{semana, slot, estado: "aprobado"|"cambios", nota, postura}`.
- `cambios`: ajustar ese post según `nota`, volver a renderizar y dejarlo otra vez para revisión.
- `aprobado`: pasa al paso 7.
- `postura` (reels de opinión): A, B o C del guion; el video se arma con esa postura.

## 2. Investigar (temas calientes + estudios para mentalidad y disciplina)

- Temas de CrossFit más comentados de la semana: buscar en Morning Chalk Up, The Barbell Spin, BoxRox, games.crossfit.com, Reddit r/crossfit. Elegir 1 para el reel de opinión y proponer 3 posturas.
- Estudios: 2 recientes (PubMed, JISSN, Nutrients, Sports Medicine) para los tips de mentalidad y disciplina. Leer el resumen original; nunca publicar una cifra sacada solo de un buscador. Se cuentan como coach ("lo que dice un estudio", "cómo lo aplico"), no como científico: no usar la palabra "ciencia" en posts, captions ni hashtags.
- Guardar en `semanas/AAAA-Snn/temas.json` con fuentes.

## 3. Escribir el plan

`semanas/AAAA-Snn/plan.json`, 6 posts en el orden de `estrategia.md` (slots, pilares y casillas fijos). Para cada post: slides, caption, 5–7 hashtags, fuentes y `pendiente` si falta algo del dueño. Nunca inventar precios, premios ni WODs: si no están en `pendientes.json` resueltos, dejar marcador `[CONFIRMAR]` y anotarlo en `pendiente`.

WODs: tomarlos de la programación real (cuando el dueño dé acceso). Hasta entonces, marcarlos como ejemplo.

## 4. Imágenes y video (Higgsfield)

- Fondos: `generate_image_batch` con `gpt_image_2_6`, calidad media, 2K; prompts en negro y oro, sin texto ni logos, con espacio vacío donde irá el título. Bajarlos a `fondos/` en JPEG (máx. 1440 px de ancho).
- Reels: clips con MAGI-2 (1080p, 10 s); 2 clips por reel. Tope: **110 créditos por semana**. Cotizar con `estimate_video_cost` antes de generar; si se pasa, preguntar.
- Declarar `isAiGenerated: true` en Metricool para todo contenido con IA.

## 5. Renderizar

```bash
node herramientas/render.mjs semanas/AAAA-Snn
```

Revisar una hoja de contacto (cuadrícula 3×2 con recorte 3:4) antes de seguir: damero correcto, textos sin cortes, tildes de títulos que no choquen con la línea de arriba.

## 6. Publicar el tablero para aprobación

```bash
node herramientas/tablero.mjs semanas/AAAA-Snn
```

Publicar `semanas/AAAA-Snn/tablero.html` en la **misma URL** del tablero (Artifact con `url`), con los archivos de `tablero.archivos.json`. Avisar al dueño con el enlace. Hacer commit y push.

## 7. Programar lo aprobado en Metricool

En la marca The Process (`blogId` 8727817):
- `createScheduledPost` por cada post aprobado, en su `fecha` (zona America/Bogota), `providers: [{network: "instagram"}, {network: "facebook"}]`, `instagramData.type` POST / REEL (o TRIAL_REEL para campañas), `facebookData.type` POST / REEL, `isAiGenerated` cuando aplique, `autoPublish: true`.
- Facebook lleva su propio texto: si el post es TRIAL_REEL o la caption dice "link en la bio", programar Facebook como post aparte con el enlace directo (thefitprocess.com) y máximo 3 hashtags.
- Las imágenes necesitan URL pública: subirlas a Higgsfield (`media_upload`) o a la carpeta de Drive enlazada a Metricool.
- Nunca programar un post sin aprobación en el tablero.

## Reglas

- La cuadrícula solo recibe los 6 posts del plan. Lo demás va a Historias.
- El logo no se modifica nunca (ver `marca.md`): solo se escala; sobre dorado va con placa negra.
- Unidades de los WODs: todo en libras (lb) salvo las kettlebells, que van en kilos. Wall balls siempre 20/14 lb. Barra en estándares de libras (p. ej. 135/95, 95/65).
- Si las fechas de una semana ya pasaron sin aprobación, se mueve completa a la siguiente semana (lunes a sábado) y se actualizan fechas y cuentas regresivas.
- Información de salud siempre con fuente y aviso educativo.
- No publicar nada en la marca `communitycupbaq`.
- Si algo de `pendientes.json` bloquea, decirlo en el resumen de la semana en lugar de improvisar.
