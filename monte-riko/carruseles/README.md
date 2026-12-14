# Carruseles

## Regla: todos los carruseles van en estilo VOX (Tomás, 4 de noviembre 2026)
Tomás vio el carrusel "Cómo pedir tu caja" rehecho en este estilo y le encantó. Pidió usarlo en **todos** los carruseles de Monte Riko. El modelo que hay que copiar es `como-pedir/diapositivas.html` y sus PNG. La referencia original es el carrusel de @soyfranramos, anotado en `../instagram-referentes.md`.

### Cómo se arma
- **Medida:** 1080x1350, entre 6 y 10 imágenes. Un `<section>` por imagen en un solo HTML. Se abre con `?s=1`, `?s=2`, etc., y se saca una captura con Chrome headless (`--window-size=1080,1350 --virtual-time-budget=6000 --screenshot=...`). Antes de entregarlas, mirá las imágenes una por una.
- **Fondos:** alternar negro con cuadriculado finito y arena con cuadriculado. El cierre va en naranja.
- **Colores:** naranja `#FF6900`, negro y arena `#EBD9C5`. Las tarjetas y los recortes van en papel `#F4EADF`. Un solo color de acento: el naranja.
- **Letras:**
  - Títulos en Rubik Mono One, en mayúsculas.
  - Textos en Montserrat.
  - Rótulos chicos en Space Mono.
  - Remates escritos a mano en Caveat.
- **Arriba de cada imagen:** el contador ("02 / 06") a la izquierda y el tema de la imagen a la derecha ("LOS SABORES"), en Space Mono.
- **Abajo:** "@monteriko.oficial" a la izquierda. A la derecha va "Deslizá →" en la portada y "→" en las demás. En la última no va nada.
- **Recursos:**
  - Resaltador naranja detrás de la palabra clave del título. En el fondo naranja va negro, con la letra clara.
  - Círculo hecho a mano alrededor del gancho de la portada.
  - Fotos de la marca recortadas en papel, un poco giradas, con sombra y cinta.
  - Flechas hechas a mano que señalan la foto.
  - Listas numeradas (01, 02…) con líneas finas.
  - Tarjetas de papel para comparar opciones.
  - En el cierre, la foto va dentro de una ventana de navegador con "monteriko.com.ar".
- **Lo que se tomó de las otras referencias:** una sola idea por imagen, con título corto y poco texto (@nicofastt), y las listas numeradas con líneas (@ramiro.cubria).
- **Logo:** siempre el SVG oficial de `../logo/`, sin redibujar. Para que la marca se vea, el carrusel lleva una imagen con el logo grande sobre papel, sin el link: el link grande va en el cierre (pedido de Tomás, noviembre 2026).
- **Fotos:** las de `../pagina-web/assets/img/` (tamaños 800 o 1200). No repetir una misma foto en un carrusel.

## Carruseles armados
| Carpeta | Qué es | Estado |
|---|---|---|
| `como-pedir/` | Cómo pedir tu caja: precios, cajas, envío, los 3 pasos, la marca y el cierre (7 imágenes) | Rehecho en estilo VOX el 4 de noviembre 2026, para publicar el jueves 5. Ese mismo día, a pedido de Tomás, se sumó la imagen 6 "Buscá la corona", con el logo grande (casi no aparecía, solo en las etiquetas). El link de la página va solo en el cierre ("Disfrutalo hoy"), que pasó a ser la 7 y lo tiene más grande (Tomás, 5 de noviembre 2026). Tomás la aprobó y la subió a Drive el 5 de noviembre 2026 (`0000-Monteriko/redes/Carruseles para publicar/Como pedir`, de 1.png a 7.png); la de 6 imágenes ya no está. La publica él el 5 de noviembre |
| `navidad-regalo/` | "Deslizá para abrir el regalo": papel negro que se rompe y deja ver los alfajores dorados, y cierre con la caja navideña (5 imágenes). Excepción al estilo VOX, aprobada por Tomás solo para Navidad | Armado el 14 de diciembre 2026, para subir el 14 o el 15. Descripción en su `README.md` |
| `navidad-guia-regalos/` | Guía de regalos: una caja para cada persona, con fotos reales y precios (7 imágenes). Excepción al estilo VOX por Navidad | Armado el 14 de diciembre 2026. Aprobado, va el martes 15 |
| `navidad-carta-papa-noel/` | Carta a Papá Noel escrita a mano que pide una caja de Monte Riko, para mandársela a quien te hace el regalo (7 imágenes). Excepción al estilo VOX por Navidad | Armado el 14 de diciembre 2026. Aprobado, va el miércoles 16 |
| `navidad-ultimo-dia/` | Placa para el feed "Hoy es el último día" (una imagen). Estilo de Navidad | Armada el 14 de diciembre 2026, para el domingo 20 |
