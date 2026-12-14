# Agente de Instagram · @theprocess.ts

Sistema semi-automático para la cuenta de Instagram (y la página de Facebook) de The Process (programación y entrenamiento de CrossFit, thefitprocess.com). El agente investiga, escribe, diseña y deja todo listo; el dueño solo aprueba en el tablero.

**Tablero de revisión:** https://claude.ai/artifact/DhidvFxiq2ZxihMzQo72AS

## Cómo funciona

1. **Investiga** los temas más comentados de CrossFit y estudios recientes.
2. **Escribe** 6 posts por semana con captions y guiones, y arma las historias diarias del WOD gratis desde la hoja de Google del dueño.
3. **Diseña** con las plantillas negro y oro (código, gratis y consistente) e Higgsfield para fotos y video.
4. **Tú apruebas** cada post e historia en el tablero (Aprobar / Pedir cambios).
5. **Publica** en Metricool lo aprobado.

## Archivos

| Ruta | Qué es |
|---|---|
| `AGENTE.md` | Procedimiento semanal paso a paso |
| `estrategia.md` | Cuadrícula tablero, pilares, horarios, campañas y presupuesto |
| `marca.md` + `marca/` | Logo oficial vectorizado (SVG y PNG), foto de perfil, paleta, tipografía, formatos y tono |
| `facebook.md` + `facebook/` | Kit de la página de Facebook: datos, foto de perfil, portada y paso a paso |
| `pendientes.json` | Lo que falta del dueño (se muestra en el tablero) |
| `config.json` | Tablero, marca de Metricool, hoja «WOD gratis · The Process» y horarios de las historias |
| `herramientas/historias.mjs` | Convierte la hoja de WODs gratis en las historias de la semana (`plan.json` → `historias`) |
| `herramientas/destacadas.mjs` | Portadas de las Destacadas de Instagram (`marca/destacadas/`) |
| `herramientas/render.mjs` | Convierte `plan.json` en imágenes JPEG listas para Instagram |
| `herramientas/vectorizar_logo.py` + `marca.mjs` | Vectoriza el logo original y exporta PNG y foto de perfil |
| `herramientas/tablero.mjs` + `tablero.plantilla.html` | Arma la página de revisión de la semana |
| `semanas/AAAA-Snn/` | Plan, investigación, fondos, imágenes y tablero de cada semana |

## Uso

```bash
cd instagram
npm install
node herramientas/historias.mjs semanas/2026-S51 hoja-wods.json hoja-domingos.json
node herramientas/render.mjs semanas/2026-S51
node herramientas/tablero.mjs semanas/2026-S51
```

## Estado (10 dic 2026)

- Semana 2026-S51 (14 – 19 dic) lista para revisión: 6 posts, 15 imágenes, con el logo oficial. Es la semana piloto (antes S49), movida porque sus fechas pasaron sin aprobación.
- Pilares: Voz · Mentalidad y disciplina · Programa.
- Metricool: marca The Process con Instagram @theprocess.ts y Facebook conectados (10 dic).
- Historias del WOD gratis: lunes a sábado 5:00 a. m. y domingo 9:30 p. m., desde la hoja «WOD gratis · The Process». La hoja está creada; falta que el dueño la llene.
- Bloqueos: la página de inicio de thefitprocess.com es una plantilla vacía, faltan los WODs de la hoja y los precios 2027. Ver `pendientes.json`.
