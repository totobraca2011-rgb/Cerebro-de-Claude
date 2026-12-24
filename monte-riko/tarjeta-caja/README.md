# Tarjeta de la caja (24 de diciembre 2026)

Pedido de Tomás: una tarjeta que se vea sí o sí al abrir la caja, que primero conecte y al final venda. **Estado: a Tomás le gusta (24/12/2026); va con el espacio para que la firme a mano (decidido por él). Lista para imprimir.**

- **Tamaño:** A6 vertical (10,5 x 14,8 cm), doble faz. Va arriba de los alfajores. Entra en las dos cajas según las medidas que dio Tomás (media docena 27 x 18 x 7, docena 20 x 20 x 10; falta confirmar la primera).
- **Frente:** cartel de pare con los colores de la marca, "Pará. Antes de abrir, leé esto." y "Dala vuelta".
- **Dorso:** el texto de Tomás, un espacio libre para que la firme a mano, y el cupón del 10% en una caja con un QR a monteriko.com.ar.
- **Cambio de texto:** "Ahora sí, abrila y disfrutalos" pasó a "Ahora sí, abrí uno y disfrutalo", porque cuando la leen la caja ya está abierta.

| Archivo | Para qué |
|---|---|
| `tarjeta-imprenta.pdf` | Imprenta: 2 páginas, A6 más 3 mm de sobrante por lado, CMYK, letras en curvas y la letra del dorso en negro puro |
| `tarjeta-en-casa-A4.pdf` | Imprimir en casa: 4 por hoja (9,7 x 13,7 cm), doble faz, tamaño real |
| `vista-previa.png` | Cómo se ve cortada |
| `tarjeta.html` + `armar.mjs` | El diseño. Se cambia el HTML, se corre `node armar.mjs` y después `a-imprenta.sh tarjeta-rgb.pdf tarjeta-imprenta.pdf 105 148` |

Naranja en CMYK: 0/72/100/0. Impreso sale un poco más apagado que en la pantalla: pedir una prueba antes de imprimir todas.

## En Drive (24 de diciembre 2026)
Los dos PDF están en la carpeta compartida [packaging](https://drive.google.com/drive/folders/1YD3Vk7M-BcRpR7x-uRiai44PIyISLohC), como `IMPRENTA-tarjeta-caja-A6-v02.pdf` (la v01, en colores de pantalla, está en la papelera) y `tarjeta-caja-para-imprimir-en-casa-v01.pdf`. Ahí también están las calcos redondas (`calcos-frente-48x48` y `58x58`), las de la tabla nutricional (`calcos-tabla-v02` y `v03`) y la etiqueta de cierre (`../etiqueta-caja/`).
