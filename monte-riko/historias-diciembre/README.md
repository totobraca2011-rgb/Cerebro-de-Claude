# Historias de Navidad (13 de diciembre 2026)

Cinco placas de 1080x1920 en el estilo de luces doradas que Tomás eligió el 24/11. Las sube él desde la app (no van a Metricool). **Todavía no las aprobó.**

| Placa | Texto | Sticker sugerido |
|---|---|---|
| `navidad-1.jpg` | ¿Ya sabés qué vas a regalar? | Ninguno, o caja de preguntas |
| `navidad-2.jpg` | Para el que está lejos | Ninguno |
| `navidad-3.jpg` | Para el que está al lado | Ninguno |
| `navidad-4.jpg` | Una caja para regalar | Cuenta regresiva al domingo 20 |
| `navidad-5.jpg` | ¿A quién se la vas a regalar? | Enlace a monteriko.com.ar |

- Las que llevan sticker (4 y 5) dejan libre la parte de abajo para ponerlo grande.
- Fecha de cierre: domingo 20 de diciembre (Tomás, 13/12/2026; antes sábado 19), igual que la página.
- **Pedido de Tomás (13/12):** que conecten: contar para quién es el regalo, no con qué viene. Sin ponerse melancólico.
- Falta una foto real de la caja decorada (cinta y galletitas).
- Se rearman con `node armar.mjs` (en la compu de Tomás, con Edge y FFmpeg). Usa la plantilla `../historias-noviembre/nube/navidad-luces.html`.

## Jueves 17 y sábado 19 (armadas el 14 de diciembre 2026, aprobadas por Tomás)

Se rearman con `node armar.mjs jueves` y `node armar.mjs sabado`.

- `reel-portada.jpg`: portada del reel "Así pedís tu caja navideña" (jueves 17, 18:00). Es el video `editor-de-ia/terminados/2026-12-13-como-pedir-navidad-v7.mp4` subido como reel, no solo en historias, para que llegue a gente que no sigue la cuenta. El texto queda en el centro para que se lea en la grilla.
- Sábado 19, historias:

| Placa | Texto | Sticker sugerido |
|---|---|---|
| `sabado-1.jpg` | Quedan 2 días | Cuenta regresiva al domingo 20, abajo |
| `sabado-2.jpg` | ¿Todavía no tenés el regalo? | Encuesta "¿Ya lo tenés? Sí / Todavía no" |
| `sabado-3.jpg` | Pedila hasta mañana | Enlace a monteriko.com.ar |

## Miércoles 16, jueves 17 y viernes 18 (armadas el 15 de diciembre 2026, falta que Tomás las apruebe)

Tomás pidió historias todos los días hasta el domingo. Tres por día, para subir a las 12:00 desde la app. Mismo estilo que las del sábado. Se rearman con `node armar.mjs miercoles-historias`, `jueves-historias` y `viernes-historias` (desde esta fecha `armar.mjs` también corre en la nube, con el Chromium de Playwright).

| Placa | Texto | Sticker sugerido |
|---|---|---|
| `miercoles-1.jpg` | ¿Ya le escribiste a Papá Noel? Nosotros sí. A las 18 la ves en el feed. | Ninguno |
| `miercoles-2.jpg` | ¿Qué le vas a pedir? | Encuesta "La de 6 / La de 12", abajo |
| `miercoles-3.jpg` | La caja navideña, hasta el domingo 20 | Enlace a monteriko.com.ar, abajo |
| `jueves-1.jpg` | Pedir te lleva un minuto. A las 18 te mostramos cómo. | Ninguno |
| `jueves-2.jpg` | ¿Marplatense o patagónico? | Encuesta "Marplatense / Patagónico", abajo, sobre lo gris |
| `jueves-3.jpg` | Armala en monteriko.com.ar | Enlace a monteriko.com.ar, abajo |
| `viernes-1.jpg` | Así se arma tu caja. A las 18, en el feed. | Ninguno |
| `viernes-2.jpg` | ¿Para quién es tu caja? | Caja de preguntas, abajo |
| `viernes-3.jpg` | Quedan 3 días | Cuenta regresiva al domingo 20 y enlace, sobre el mar |

- A la noche de cada día, compartir la publicación del feed con un comentario (no pelada): miércoles "Mandásela a quien te tiene que hacer el regalo 👀"; jueves "Así de fácil"; viernes "Ya están saliendo".
- `viernes-1` anuncia el reel de Tomás armando las cajas: si no llega a grabarlo, cambiar la segunda línea o no subirla.
- Las respuestas de la caja de preguntas del viernes sirven para las historias del sábado y domingo (contar para quién es el regalo, como pidió Tomás el 13/12).

## Navidad, 25 de diciembre 2026
- `feliz-navidad.jpg`: "FELIZ NAVIDAD. De parte de Monte Riko. Que la mesa esté llena." Sin sticker. Se rearma con `node armar.mjs navidad`.
