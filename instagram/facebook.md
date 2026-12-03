# Página de Facebook · The Process

Meta no permite crear páginas por API: la página se crea desde la cuenta personal de Facebook del dueño (unos 3 minutos). Este kit deja todo listo para copiar y subir. Una vez creada y conectada en Metricool, el agente publica cada post aprobado en Instagram y Facebook a la vez.

## Para qué sirve

- Mismo contenido, más alcance, sin trabajo extra.
- Es la base para pautar en Meta (campañas de captación) y para que @theprocess.ts funcione como cuenta comercial vinculada a una página.

## Datos para crearla

| Campo | Valor sugerido |
|---|---|
| Nombre | **The Process** (alternativa: *The Fit Process*, igual que la web) |
| Nombre de usuario | `theprocess.ts` (igual que Instagram); si está ocupado: `thefitprocess` |
| Categoría | Entrenador personal. Añade "Gimnasio/centro de fitness" solo si tienes sede física |
| Bio | Programación y entrenamiento funcional con mentalidad y disciplina. Train hard, enjoy the process. |
| Sitio web | thefitprocess.com (cuando la portada de la web esté lista; antes, mejor no) |
| Botón de acción | Enviar mensaje (o WhatsApp si tienes número de negocio) |
| Foto de perfil | `facebook/perfil.jpg` (tu isotipo sobre negro, 1080 × 1080; Facebook la recorta en círculo). Es la misma que `marca/perfil.jpg`, úsala también en Instagram |
| Portada | `facebook/portada.jpg` (1640 × 624; el texto queda dentro de la franja que se ve en celular) |

**Ojo con la marca "CrossFit":** es marca registrada y CrossFit LLC limita su uso en nombres y descripciones de servicios a los afiliados oficiales. Por eso el nombre y la bio no la usan. Si eres afiliado, se puede agregar.

## Paso a paso

1. En Facebook (app o web) con tu cuenta personal: **Menú → Páginas → Crear nueva página** (o facebook.com/pages/create).
2. Escribe nombre, categoría y bio de la tabla → **Crear página**.
3. Sube la foto de perfil y la portada de esta carpeta.
4. Completa contacto: correo y WhatsApp. Ubicación solo si atiendes en un box físico.
5. Agrega el botón **Enviar mensaje**.
6. En la configuración de la página, crea el nombre de usuario.
7. **Vincula Instagram:** en la configuración de la página, *Cuentas vinculadas → Instagram*, conecta @theprocess.ts (tiene que ser cuenta profesional: Empresa o Creador).
8. **Metricool:** crea la marca "The Process" y conecta ahí Instagram y Facebook. Avisa al agente.

Recomendado: crea un portafolio comercial en Meta Business Suite y agrega la página. Es lo que se necesita para pautar después.

No actives la publicación automática de Instagram a Facebook de Meta: Metricool ya publica en las dos y saldría duplicado.

## Cómo cambia el contenido en Facebook

| | Instagram | Facebook |
|---|---|---|
| Caption | "Link en la bio" | El enlace va directo en el texto (es clicable) |
| Hashtags | 5–7 | Máximo 3 |
| Carrusel | Carrusel | Publicación con varias fotos |
| Reel | Reel (o Trial Reel en campañas) | Reel de Facebook con la misma portada |

Para regenerar las imágenes: `node herramientas/marca.mjs && node herramientas/facebook.mjs` (usa tu logo de `marca/` y `facebook/fondo-portada.jpg`, generado con Higgsfield).
