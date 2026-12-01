# Video de taekwondo (1 de diciembre 2026)

Video de Tomás compitiendo, ya editado, con una canción de fondo. Pidió: subtítulos con la letra de la canción, con cambio de tipografías como en el video donde habla él, **transparentes**, y sacar las marcas de agua.

## Archivos
- Crudo (comprimido por Tomás, 540x960, 60 s, con marcas de agua): `editor-de-ia/crudos/taekwondo/taekwondo-comprimido-540p.mp4`. El original pesa 44 MB en Drive (carpeta TOMÁS), pero la conexión de Drive solo baja archivos de hasta 10 MB: por eso lo comprimió y lo subió al chat.
- Borrador v6 (el vigente): `editor-de-ia/borradores/2026-12-01-taekwondo-v6.mp4`. Igual que la v5 pero con el comienzo de las tres primeras oraciones corregido: "Si se desmayan…", "si se desfigura…", "si mi sangre se torna…" (antes decía "y"), pedido de Tomás el 1/12/2026. Las otras palabras de la letra siguen sin confirmar.
- Borrador v5: `editor-de-ia/borradores/2026-12-01-taekwondo-v5.mp4`. Igual que la v4 con las letras más chicas (tamaño máximo 170 en vez de 280, `subs5.py`), pedido de Tomás el 1/12/2026. Sigue pendiente la letra exacta.
- Borrador v4: `editor-de-ia/borradores/2026-12-01-taekwondo-v4.mp4` (42 MB). Igual que la v3 pero **todo en una sola tipografía, solo cursiva** (Playfair Display), pedido de Tomás el 1/12/2026 (`subs4.py`). Tomás avisó que **hay errores en la letra**: falta que pase la letra exacta (canción/artista); no se encontró en la web. Todavía no lo aprobó Tomás.
- Borrador v3: `2026-12-01-taekwondo-v3.mp4` (tres tipografías). La pauta de "se quedan hasta terminar la oración" de la v3 sigue en la v4. Tomás pidió (1/12/2026) que las palabras caigan justo cuando se dicen y que **se queden en pantalla hasta que termine la oración (o hasta que no entren más) y recién ahí desaparezcan**: eso es la v3.
- Borrador v2: `2026-12-01-taekwondo-v2.mp4` (las palabras desaparecían de a 3).
- Borrador v1: `2026-12-01-taekwondo-v1.mp4`. Tomás pidió (1/12/2026) que los subtítulos no aparezcan "tan explosivos" y que sean bien grandes por toda la pantalla: eso es la v2.
- Código y tiempos: `monte-riko/reels/taekwondo/` (`words.json` tiene cada palabra de la letra con su segundo).

## Marcas de agua que tenía
- **TikTok** (logo + `@tomas_.braca_`): de 0 a 3,5 s está a la izquierda, al medio; de 3,6 s al final, abajo a la derecha. Se sacó cuadro por cuadro rellenando con el fondo de alrededor (OpenCV `inpaint`). Quedan restos muy leves en el piso.
- **clideo.com** (de un editor online): fija, abajo a la derecha. No se rellena: se recorta. Desde los 22 s el video trae barras negras arriba (37 px) y abajo (19 px), por eso se recorta la imagen entera a 492x874 (se pierde un 10 % de borde y se acerca un poco) antes de subirla a 1080x1920.

## La letra
La canción es en castellano (rap). Se pasó a texto con Whisper small y un modelo de castellano de NeMo, y se juntaron los dos. **Dudas que Tomás tiene que revisar** (los dos modelos no coincidían o sonaba raro): "hago sonar al viento" (Whisper dijo "hago sudar"), "color cobarde frío", "hasta mis hazañas se asombran". Si Tomás sabe la letra exacta, se corrige en `align.py` (lista `LYR`) y se vuelve a armar con `subs.py`. Los tiempos de cada palabra son aproximados (±0,3 s).

## Subtítulos
- **v3 (vigente):** cada oración de la canción es una "pantalla" (máximo 6 palabras; las oraciones más largas se parten en dos). Las palabras van apareciendo con un fundido suave a medida que se cantan, **se quedan todas** hasta que arranca la siguiente pantalla (o 1,6 s después de la última palabra) y ahí se van. La tipografía cambia en cada pantalla. Tiempos: ahora salen de una alineación forzada con el modelo de castellano (`fa.py` + `fa2.py`, archivo `words_fa.json`), mucho más justa que la primera (±0,1 s). Código: `subs3.py`; para cambiar cuántas palabras entran por pantalla, `MAXW`.
- v2: letras enormes en el centro de toda la pantalla (cada bloque ajusta el tamaño a su palabra más larga), bloques de hasta 3 palabras, y cada palabra entra con un fundido suave en vez del salto de tamaño de la v1. Código: `subs2.py`.
- v1: palabra por palabra, en bloques de 3 o 4 palabras, abajo y chicos, con salto de tamaño. Cada bloque cambia de tipografía: Montserrat ExtraBold (mayúsculas), Playfair Display cursiva (minúsculas) y Rubik Mono One (mayúsculas), las mismas del reel "Quién está detrás".
- **Transparentes** = letras blancas al 60 % de opacidad, sin borde negro y con una sombra suave. Si Tomás los quería más o menos transparentes, se cambia `ALPHA` en `subs.py` (00 opaco, FF invisible; hoy 66).

## Cómo se hizo en la nube (se borra cada sesión)
1. Marcas: `masks.py` y `clean.py` (necesitan `pip install opencv-python-headless numpy`).
2. Letra con tiempos: `huggingface.co` está bloqueado en la nube, así que Whisper de faster-whisper no baja. Se usó **sherpa-onnx** (`pip install sherpa-onnx soundfile`) con modelos bajados de GitHub: `github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/sherpa-onnx-whisper-small.tar.bz2` y `...sherpa-onnx-nemo-fast-conformer-ctc-es-1424.tar.bz2` (este da el segundo de cada palabra). Scripts: `seg.py`, `nemo.py`, `align.py`.
3. Subtítulos: `subs.py` arma `sub.ass`; FFmpeg lo quema con `ass=sub.ass:fontsdir=...`. Las tipografías salen de `npm pack @fontsource/<nombre>` y se pasan de `.woff` a `.ttf` con fonttools.

## Portada (1 de diciembre 2026)
`editor-de-ia/borradores/2026-12-01-taekwondo-portada-v1.png` (1080x1920): cuadro de la patada a los 24 s con el título "Mi regreso" en Playfair cursiva, dentro de la zona que se ve en la cuadrícula de Instagram. También se armó una descripción con tres opciones (la que más se recomendó empieza con "Caí con todo el peso…").
