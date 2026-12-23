# Página web de Monte Riko

Landing de Monte Riko, alfajores artesanales de Mar del Plata hechos por Tomás Bracamonte.

- **Código:** `monte-riko/pagina-web/` de este Cerebro (desde octubre 2026; el repo `totobraca2011-rgb/Monte-Riko` se borró el 29 de octubre de 2026 y esta es la única copia). No hay build: HTML, CSS y JS planos, todas las rutas relativas.
- **Publicada:** https://monteriko.com.ar (también responde con www). Tomás la subió a su propio hosting, con dominio y SSL (octubre 2026). Ya no se publica desde GitHub Pages.
- **Vista previa para Tomás:** artifact "Monte Riko · Alfajor artesanal de Mar del Plata", https://claude.ai/artifact/W6b4VNqNgafUvDrnu1A5HB. Mostrarle cada cambio ahí: publicar `pagina-web/index.html` con `assets/` en esa misma URL.
- **Hosting:** 2dweb (una unidad de Malta Agencia), plan "hosting plus", panel Ferozo (https://ferozo.host). Activado el 19/02/2026; **se renueva el 10/02/2027** (si vence, a los 7 días suspenden el servicio). FTP en `c2782037.ferozo.com`, puerto 21. Soporte: soporte@2dweb.com.ar. El usuario y la contraseña NO van acá: están como secretos en GitHub.
- **Publicar (desde octubre 2026):** `.github/workflows/publicar-web.yml` sube solo `monte-riko/pagina-web/` al hosting cuando se sube algo a la rama `publicar-web`. **Regla: solo se publica cuando Tomás dice "subilo" en esa sesión** después de ver el cambio en la vista previa; recién ahí `git push origin main:publicar-web`. Los cambios de siempre van a `main` y nunca se publican solos. Si una publicación sale mal, se vuelve a publicar la versión anterior. Antes de subir, marca `styles.css` y `main.js` en el `index.html` que se sube con `?v=` y un pedazo de su hash, porque el hosting los deja 7 días en la caché del navegador y quien ya había entrado veía la página rota (29 de octubre de 2026). En el repo, `index.html` no lleva esa marca. Sube con `lftp` por FTP con TLS: sube lo nuevo o cambiado y no borra nada del servidor. FTP-Deploy-Action no sirve con Ferozo, porque cortaba la conexión (ECONNRESET). Los secretos `FTP_SERVIDOR`, `FTP_USUARIO` y `FTP_CONTRASENA` los corrigió Tomás el 29 de octubre de 2026; en GitHub se ven vacíos, pero están guardados. Primera publicación automática que salió bien: 29 de octubre de 2026 (armador en cajas y sueltos, docena a $31.900).
- **Para subirla a mano (si falla lo automático):** cuando la pida, zip con `index.html`, `.nojekyll` y `assets/` de `pagina-web/` (nada más del Cerebro).

## Antes de tocar nada
Leé `monte-riko/brief.md`: productos, precios, cómo se compra, historia, frases de marca e identidad. Si un pedido lo contradice, preguntá; no inventes.

## Estructura
- `index.html`, `assets/styles.css`, `assets/main.js`: el sitio. `main.js` tiene el armador de pedidos, que genera el mensaje para wa.me/5492236188694.
- `assets/img/`: fotos optimizadas en AVIF, WebP y JPG, en anchos 480, 800, 1200 y el original. Si agregás una foto, generá las tres variantes y usá `<picture>` con `srcset`, `sizes`, `width` y `height`. Los originales están en `monte-riko/fotos-originales/`.
- `assets/logo/`: los SVG oficiales tal cual vienen, sin redibujar (originales en `monte-riko/logo/`).

## Reglas de marca (fijas)
- El logo es siempre el SVG oficial. Nunca se escribe "MONTE RIKO" en otra fuente para hacer de logo.
- Títulos en Rubik Mono One, textos en Montserrat (Google Fonts).
- Colores: naranja #FF6900, negro #222221, arena #EBD9C6, más los neutros del packaging (dorado y kraft).
- El naranja nunca va como texto chico sobre fondo claro, porque no llega a 4,5:1.
- Rubik Mono One es monoespaciada: los puntos y comas van en `<span class="p">` y los títulos llevan word-spacing negativo, así los precios no se leen "$2 . 800".
- No va el chocolate blanco. No va ninguna foto de Tomás en la web. El interior del marplatense no se simula: usar solo las fotos reales de `fotos-proceso/`.
- No se inventan reseñas, cifras, clientes, premios ni ingredientes.

## Gustos de Tomás en la página (se aplican siempre, sin que los vuelva a pedir)
Cada corrección suya se suma acá. Los generales están en `yo/perfil.md`, "Su estilo".
- **Avisos** (entregas, fechas, promos): todo en negrita, arriba de la página y también donde se elige la entrega (23/12/2026).
- **Promos y códigos:** en un bloque que resalte sobre el naranja, como el cupón, no en un link chico (23/12/2026).
- **Descuentos:** en una sola caja por pedido, la primera, nunca en los sueltos, y que se aclare en el texto (23/12/2026).
- **Lo que se escribe se comprueba solo y al toque,** con la respuesta al lado del campo. A WhatsApp llega solo lo ya resuelto (23/12/2026).
- **Toda promo explica en una línea, a simple vista, cómo se consigue** (23/12/2026).
- **Lo que hace comprar más** (como "Sumar otra caja") va grande, de ancho completo y con un signo +, **sin textito abajo**: el botón solo tiene que alcanzar (Tomás lo sacó el 23/12/2026). Él mismo no lo veía cuando era un botón con borde (23/12/2026).
- **Campos:** con el nombre justo, sin aclaraciones como "(opcional)" (23/12/2026).

## Cómo se trabaja el diseño
Con el kit de diseño, que está en este Cerebro (ver `diseno/README.md`):
1. El agente `constructor-ui` hace los cambios.
2. `auditor-visual` y `auditor-tecnico` revisan en paralelo.
3. Se corrige y se repite hasta que los dos aprueben. Tomás autorizó que estas vueltas se hagan solas.
- Si una recomendación de los auditores deshace algo que él pidió, preguntarle antes de aplicarla.
- Taste-skill: correr `inspect.mjs` con `--allow mono`. Playwright: `NODE_PATH=$(npm root -g)` y `chromium.launch({ args: ['--no-sandbox'] })`.

## Decisiones tomadas (octubre 2026)
- **Burbujas flotantes** abajo a la derecha: WhatsApp (arriba) y "volver arriba" (en la esquina), círculos negros con borde arena. WhatsApp se esconde en el armador y en el pie, donde ya hay WhatsApp; la flecha aparece pasado el hero y se esconde sobre "Pedir ahora". Para no chocar con ellas, los stickers ($2.800, $3.000, "3 partes", corona) se movieron a la izquierda de sus fotos según el ancho.
- **Logo de la barra**: versión oficial con solo el nombre (`monteriko-color.svg`, sin "alfajor artesanal"), 184–190px en celular, 232px en tablet y 312px en escritorio, con margen negativo para alinear la M con el título.
- **Hero**: el párrafo dice solo "Alfajores artesanales hechos en una casa de Mar del Plata, por una sola persona." (sin precios).
- **Animaciones**: disco del hero que crece apenas con el scroll (quieto en celular) y foto con parallax suave; stickers que "se pegan" con rebote; circulitos de precios que aparecen de a uno; salto del total del armador; persiana al abrir las fotos solo en hero, alfajores, playa e historia; acordeón de "Cómo te llega" animado en celular, con el título que sube si el panel no entra. Todo respeta `prefers-reduced-motion` y queda visible sin JS y al imprimir.
- **Armador de pedidos en dos** (29 de octubre de 2026, pedido de Tomás): dentro del cuadrado naranja hay dos bloques separados por una raya negra, "Cajas" (`#pedido-cajas`) y "Sueltos" (`#pedido-sueltos`). Cada uno tiene su entrega, su total, su vista previa y su botón de WhatsApp, y manda solo su parte. Las cajas tienen envío en Mar del Plata, envío al resto del país o retiro; los sueltos solo envío en Mar del Plata o retiro. El total es sin envío ("Total sin envío" + "El envío se arregla por WhatsApp."); con retiro dice "Total" a secas. El nombre es un solo campo, arriba, que entra en los dos mensajes.
- **Descartado** (Tomás aceptó lo que recomendó el auditor visual): el brillo dorado (no se leía como papel), la persiana en todas las fotos y el movimiento continuo de la foto de la playa.
- **Pedidos a la planilla (14/11/2026)**: al tocar "Enviar por WhatsApp", `main.js` manda el pedido armado (qué eligió, entrega y total; sin nombre ni datos personales) a la planilla de finanzas con `sendBeacon`. Detalle en `monte-riko/finanzas/README.md`.
- **Legales**: la página no guarda datos personales (los pedidos armados van a la planilla sin nombre), no tiene cookies, analítica ni píxel, y no hay claves en el código. Por eso no van banner de cookies, botón de borrar datos ni registro de base de datos. Las tipografías son de licencia OFL y las fotos son de Tomás. Si se agrega Google Analytics, el píxel de Meta o un formulario que guarde datos, ahí sí hacen falta política de privacidad y banner.

## Navidad 2026 (armado el 23 de noviembre 2026, falta que Tomás lo vea y diga "subilo")
- Aviso arriba ("Caja navideña: pedila hasta el 19 de diciembre"), sección `#navidad` después del hero (panel negro atado con cinta y moño dorados, foto real de la caja, precios de siempre, "Ayer no había, mañana no habrá.") y opción "Caja navideña" en el armador de cajas, que suma una línea al mensaje de WhatsApp y "Navideña: " adelante del detalle en la planilla.
- Todo lo navideño se esconde solo desde el 20/12/2026 00:00 hora de Argentina (constante `FIN_NAVIDAD` en el `<head>` de `index.html`). Sin JS queda visible. Después de la temporada se puede borrar el código.
- **13 de diciembre 2026 (pedido de Tomás):** la portada se viste igual que la sección de Navidad (negro, nieve, guirnalda, cinta dorada y moño) y el sello con pinchos se cambió por el botón dorado "Caja navideña" (se arrepintió del sello). La portada de siempre vuelve sola el 21/12 (pedidos hasta el 20/12). **Publicado el 13 de diciembre 2026** (Tomás: "publicalo"), junto con el Marplatense partido. El mismo día, la casilla del armador y el mensaje de WhatsApp pasaron de "cinta dorada y galletitas de regalo" a "caja especial y galletitas de regalo", para que diga lo mismo que la sección.
- Revisado por `auditor-visual` y `auditor-tecnico` (3 vueltas, los dos aprobaron).
- Cuando haya fotos reales de la caja decorada o de las galletitas, reemplazar la foto de la caja con cuatro alfajores.
- Datos en `navidad-2026.md`.
- **3 de diciembre 2026 (pedido de Tomás):** sello naranja con pinchos que dice "Navidad" en la portada, al lado de "Armar mi pedido" (`.sello`, lleva a `#navidad`, también con `data-navidad`), y fondo navideño en la caja: guirnalda de pino con luces que titilan, ramitas bajo el moño, copitos de fondo y estrellitas y destellos detrás de la foto. Los dibujos están en `assets/navidad/` (SVG hechos por código) y se pueden borrar después de la temporada. Lo aprobaron `auditor-visual` y `auditor-tecnico` en 3 vueltas. Referencias de otras marcas: `diseno/ejemplos-navidad/`. Falta que Tomás lo vea y diga "subilo".

- **Comprobado el 23/12/2026:** Tomás creía que la versión navideña no se había publicado, porque él veía la página de siempre. Sí se publicó: el servidor tiene desde el 13/12 a las 23:52 el `index.html` con la Navidad, y al abrir la página en vivo con la fecha del 16/12 aparece vestida de Navidad. Desde el 21/12 se esconde sola. Lo más probable es que su navegador le mostrara una copia vieja guardada (el servidor no manda ninguna indicación de caché para el HTML); no se pudo confirmar.
- **Para que no se repita:** después de cada publicación, Claude abre monteriko.com.ar y comprueba el cambio, y le pide a Tomás que lo mire en una ventana de incógnito. Falta sumar al hosting la indicación de que el navegador pida siempre la versión nueva (necesita "subilo").

## Código de descuento (23 de diciembre 2026, falta el "subilo")
- **Lugar:** adentro del cuadrito de la Caja 1, como lo pidió Tomás (23/12/2026). Si se borra la Caja 1, pasa solo a la que queda primera. Siempre a la vista dice cómo se consigue un código: subir una historia y etiquetar.
- **Vale para una sola caja, la primera del pedido** (Tomás, 23/12/2026): con 2 medias docenas descuenta una; con docena y media o 2 docenas, solo la primera.
- En Cajas, un cupón arena con borde cortado y un disco "10%" (Tomás pidió que se viera más, 23/12/2026). Plegado: "¿Tenés un código?". Apenas el código está completo, la página le pregunta sola a la planilla y contesta ahí mismo: válido (baja el 10% de una caja), usado, vencido o no existe. No hay botón de aplicar. Si pega el mensaje entero, saca el código de adentro. Mientras se comprueba no deja mandar el pedido, así no sale sin el descuento. Al mensaje de WhatsApp solo llega un código ya comprobado (pedido de Tomás, 23/12/2026: "a confirmar" confundía). Si la planilla no contesta, avisa y ofrece "Reintentar". No pide datos personales. El descuento es solo para las cajas (Tomás lo confirmó el 23/12/2026): los sueltos no cambian.
- Antes de publicarlo hay que instalar el programa de la planilla (`finanzas/README.md`, "Códigos de descuento").
- Aprobado por `auditor-visual` y `auditor-tecnico`. De paso se arregló que el armador se salía del cuadro naranja en pantallas de menos de 350 px. La vista previa usa códigos de prueba (RIKO-7K4P válido, RIKO-USAD usado, RIKO-VENC vencido), porque ahí no se puede hablar con la planilla: son solo de esa copia y no están en `main.js`.
- El campo del nombre dice "Tu nombre", sin "(opcional)" (Tomás, desde la vista previa, 23/12/2026). Sigue sin ser obligatorio.
- **Mail y teléfono de los que entran:** Tomás lo propuso (23/12/2026). Claude recomienda no pedirlos en la página: quien pide ya escribe por WhatsApp, y ahí queda el contacto. Falta que Tomás decida.

## Aviso de próximas entregas (23 de diciembre 2026, falta el "subilo")
Por el viaje a Brasil: franja negra arriba y una línea en cajas y en sueltos, "Próximas entregas: del 13 al 16 de enero". Se esconde sola el 11/1/2027 a las 00:00, cuando cierran los pedidos de esa tanda (`FIN_ENTREGAS` en el `<head>`). Para otra tanda, cambiar la fecha y los tres textos (`data-entregas`).

## Carpeta `redes/` (23 de noviembre 2026)
`pagina-web/redes/` guarda las placas y videos que Metricool tiene que programar, porque necesita cada archivo en un link público (por ejemplo `https://monteriko.com.ar/redes/jue-26-1.jpg`). Ninguna parte de la página la enlaza: no cambia nada a la vista. Se publica con el resto de la página, así que también necesita el "subilo" de Tomás. Los videos van comprimidos (unos 15 MB). Cuando ya salieron, se pueden borrar del repo; el FTP no los borra del servidor.

## Pendiente
- Política de privacidad y términos y condiciones: Tomás no los pidió todavía. Para los términos faltan nombre o razón social, CUIT, email, formas de pago y qué pasa con cancelaciones o reclamos.
- Data Fiscal de ARCA y botón de arrepentimiento: Tomás tiene que consultarlo con un contador; si corresponde, el QR va al pie.
- Opcionales que marcaron los auditores: ocultar las burbujas y no partir stickers de sus fotos al imprimir (`@media print`).
- Probar en Safari de iPhone el acordeón de "Cómo te llega".
- Tomás tiene que revisar los textos que escribió el constructor.
- **Fotos del interior** (14 de noviembre 2026, pedido de Tomás): en "Los alfajores", el Marplatense muestra el alfajor partido con las mitades apiladas (`assets/img/alfajor-mitades-*`, recorte cuadrado de `fotos-originales/alfajor-partido-mitades.jpg`). En "La anatomía del alfajor" va el alfajor partido y abierto (`assets/img/alfajor-abierto-*`, recorte 4:5 de `fotos-originales/alfajor-partido-abierto.jpg`), porque se ven las tres partes. Salieron la mano con el papel dorado (`mano-alfajor-frente`) y la mano con el árbol (`mano-alfajor-arbol`); sus archivos siguen en `assets/img/`. Se probaron y no le gustaron: el alfajor recién bañado y los bañados en fila. Son cuadros de video, un poco blandos; si Tomás saca fotos nuevas del alfajor partido (modo foto, a 30-40 cm, luz de ventana), conviene cambiarlas. Publicado en monteriko.com.ar el 14/11/2026 (Tomás dijo "subilo"); comprobado que las fotos cargan.
