# Finanzas de Monte Riko

Pedido de Tomás (13 de noviembre 2026): un agente experto que maneje la plata, sea su "contador maestro", le dé recomendaciones, averigüe precios de insumos y calcule cuánto cuesta y cuánto deja cada alfajor. Lo hacen la skill `finanzas-monte-riko` y el agente `contador`.

**Planilla viva (Google Sheets, carpeta compartida `0000-Monteriko`):** [Monte Riko · Finanzas](https://docs.google.com/spreadsheets/d/1U4cqiBjSsh9I8cMQNUOJ6uUZ0mS3mPS44YYT3aHF-DY/edit). Para escribir en ella hace falta que Tomás conecte Google Sheets en Claude; mientras tanto, Claude puede leerla por Drive.

| Archivo | Qué tiene |
|---|---|
| `costos.md` | Costo y ganancia de cada producto y lo que recomienda el contador |
| `precios-insumos.md` | Precios de cada insumo relevados en noviembre 2026, con fuentes |
| `plan-crecimiento.md` | Plan de crecimiento (noviembre 2026): punto de equilibrio, metas por etapas, estrategia de ventas, tablero semanal y próximos pasos |
| `mercado.md` | Competencia, inflación, gas, envíos, herramientas y preguntas pendientes para Tomás |
| `armar-planilla.py` + `datos-planilla.json` | Arman `planilla-finanzas.xlsx` (plantilla). Precios y receta se cambian en el JSON |
| Reglas (monotributo, menor de edad, alimentos, cuentas) | `.claude/skills/finanzas-monte-riko/references/reglas-argentina.md` |
| Método del contador | `.claude/skills/finanzas-monte-riko/references/metodo.md` |

## Situación (13 de noviembre 2026)
- Ya vende. No anota ventas ni gastos. Cobra casi todo por transferencia o en efectivo.
- Es menor de edad y no está en el monotributo. Cumple 17 a fines de noviembre 2026 (dijo "en una semana" el 14/11/2026): con 16 o 17 ya puede inscribirse a su nombre con autorización de un padre o madre ante escribano.
- Ya conectó Google Sheets en Claude (14/11/2026).
- Tiempo de trabajo (14/11/2026): hace las tandas en 2 días (un día las masas, otro hornea y termina). Todo junto le llevaría 6 horas o más por tanda. Por tanda hace 6 docenas, porque no le alcanzan las herramientas para más: unas 6 horas o más cada tanda, o sea **1 hora por docena** (14/11/2026, cargado en la planilla). Para 12 docenas son dos tandas, el doble de tiempo. Más herramientas (bandejas, moldes, rejillas) le darían más docenas por hora.
- **Ahorros y reservas (22/11/2026, decidido por Tomás):** tiene $579.717 para repartir (no incluye la plata de ventas apartada para reponer, $22.516) en 5 reservas de Mercado Pago: **Reponer insumos 10% ($57.972)**, **Monte Riko 40% ($231.887)**, **Ocio 25% ($144.929)**, **Imprevistos 5% ($28.986)** e **Inversiones 20% ($115.943)**. Sigue siendo 50/30/20: negocio = insumos + Monte Riko, personal = ocio + imprevistos. Reponer insumos es solo para volver a comprar ingredientes y empaque. Ocio es para gustos personales. Cada venta entra primero a Monte Riko.
- **Regla para repartir cada venta (22/11/2026, decidida por Tomás):** primero lo que costó hacer lo vendido va a **Reponer insumos**; la ganancia se reparte **50% Monte Riko, 25% Ocio, 5% Imprevistos y 20% Inversiones**. Por docena ($31.900, costo estimado $14.213 del 15/11/2026): **$14.200 a Reponer insumos**, y de los ~$17.700 de ganancia: $8.850 Monte Riko, $4.420 Ocio, $880 Imprevistos y $3.540 Inversiones. La plata que no viene de ventas (regalos, ahorro aparte) va 10/40/25/5/20 como el reparto inicial. Con la parte de Monte Riko, Claude se cubre con unas 4 docenas por mes. La pestaña Resumen de la planilla calcula este reparto mes por mes. **Cada vez que cambie el costo de la docena, se actualizan estos montos (pedido de Tomás).**
- **Claude (22/11/2026):** USD 20 por mes; Mercado Pago le cobra **$35.321,24** (unos $1.766 por dólar con la comisión). Es gasto fijo del negocio (Servicios, sale de la reserva Monte Riko; cargado en Gastos de la planilla). Está pensando pagarlo con una tarjeta de su mamá para evitar la comisión: comparar el total final de un mes (la tarjeta suma impuestos al dólar); si la usa, le devuelve la plata cada mes desde Monte Riko.
- Su "Panilla de gastos" de febrero 2025 (en `0000-Monteriko`) tenía la receta por docena y su idea de reparto: **50% negocio, 30% personal, 20% ahorro**. La planilla nueva la usa.

## Receta por docena
Masa (planilla 2025): harina 200 g, maicena 50 g, 1 huevo, manteca 100 g, azúcar 100 g, cacao 25 g, miel 25 g, extracto de malta 25 g, naranja 250 g, vainilla 5 ml, bicarbonato de sodio 2,5 g, bicarbonato de amonio 2,5 g, polvo de hornear 3,75 g y un chorrito de ron.
Relleno y baño (Tomás, 13/11/2026): **55 g de dulce de leche y 20 g de chocolate por alfajor**. Patagónico: los mismos 55 g de dulce de leche más unos 10 g de mermelada por alfajor (Tomás, 15/11/2026). La mermelada de frutos rojos la hace Tomás (14/12/2026); la receta todavía no está anotada, y en la planilla su costo sale del precio de una mermelada comprada.
Envoltorio (planilla 2025): unos 2,5 g de papel metalizado, una calcomanía y una etiqueta nutricional por alfajor.

## Resultado (detalle en `costos.md`)
Un marplatense cuesta unos **$1.128** y deja **$1.672** (60%). Una docena cuesta **$14.213** y deja **$17.687** (55%; 15/11/2026). Un patagónico cuesta **$1.175** y deja **$1.825**. Es antes de pagar su tiempo y los gastos fijos.

## Lo legal, en corto (detalle y fuentes en `reglas-argentina.md`; se confirma con un contador)
- **Con 16 o 17 años** puede sacar CUIT y entrar al monotributo a su nombre, con autorización de un padre o madre firmada ante escribano (RG ARCA 5803/2025). Siendo menor no paga jubilación ni obra social: la categoría A le cuesta unos **$15.600 por mes** (ARCA + ARBA, agosto 2026 a enero 2027). Tope de la A: $12.009.410 por año.
- **Con menos de 16** la ley no permite trabajar: el emprendimiento tendría que estar a nombre de un adulto.
- **Alimentos:** el Código Alimentario no habilita vender lo hecho en una cocina de casa sin habilitar. El primer paso barato es el carnet de manipulador de alimentos; después, producir en una cocina habilitada (alquilada por turno o una sala anexa a la casa con entrada propia). Para mandar a otras provincias hacen falta RNE y RNPA. La etiqueta tiene que tener alérgenos y, casi seguro, los octógonos.
- **Cobrar:** existe la Cuenta DNI 13/17 del Banco Provincia, que abre un chico de 13 a 17 años, con tope de ingresos de 3 salarios mínimos por mes. Si cobra en la cuenta de un padre o madre, la plata figura como ingreso de ese adulto.
- **Envíos a otras provincias** pueden meterlo en el Convenio Multilateral de Ingresos Brutos al formalizarse: consultarlo con el contador.

## Pendientes
1. Tomás: si usa el dulce de leche clásico y cómo lo calculaba él (para comparar). Compras: el 15/11/2026 compró dulce de leche al por menor de urgencia (cargado en Gastos; ver `costos.md`). Cuando salga a comprar insumos, avisa y se cargan los precios reales. Los 4 sueltos del 14/11 fueron vendidos en persona (cargado en Ventas). El resto de las preguntas está al final de `mercado.md`.
2. Hecho el 14/11/2026: la planilla de Google tiene la hora por docena; el 15/11/2026, la mermelada de 10 g y la primera compra en Gastos (dulce de leche al por menor, $14.098,50).
3. Quedaron sin datos (la investigación se quedó sin búsquedas): precios de equipos y locales para crecer, habilitación en General Pueyrredon y precios de Gula, Rasta y Lucciano's. Se buscan de a uno cuando haga falta.
4. Revisar que la planilla de Google se vea bien (se subió convertida desde Excel; las cuentas se verificaron antes de subirla).

## Conectores y herramientas (13 de noviembre 2026)
| Herramienta | Opinión |
|---|---|
| Google Sheets (conector oficial) | Sí, el principal. Falta conectarlo (lo hace Tomás con un clic) |
| Google Drive, Trello | Ya conectados |
| WhatsApp Business Tools | Más adelante: cada pedido confirmado podría anotarse solo |
| Mercado Pago (servidor oficial) | No sirve para esto: es para programadores, no lee cobros reales |
| Plugin "Small Business" de Anthropic | No por ahora: pensado para empresas con empleados y programas como QuickBooks o Shopify. Sus ideas (pronóstico de caja, punto de reposición) están en la skill propia |
| QuickBooks, Xero, FreshBooks, Stripe, plugin "Finance" | No: son para otros países o empresas grandes |

**Para gastar pocos créditos:** investigar de a un tema, con pocas búsquedas, y empezar por los tickets de Tomás (`references/fuentes-de-precios.md`).

## Pedidos de la página web (14 de noviembre 2026)
Cuando alguien aprieta "Enviar por WhatsApp" en monteriko.com.ar, la página avisa el pedido a la pestaña **"Pedidos web"** de la planilla: fecha y hora, cajas o sueltos, detalle, entrega, total y cuántos marplatenses y patagónicos. Va sin el nombre ni ningún dato de la persona, y WhatsApp se abre igual.
- Programa: `pedidos-web.gs`, pegado en la planilla (Extensiones → Apps Script, proyecto "Proyecto sin título"), implementado como aplicación web: ejecuta como Tomás, acceso "cualquier usuario". Tomás dio el permiso el 14/11/2026.
- Dirección del programa (está en `pagina-web/assets/main.js`, constante `PLANILLA`): `https://script.google.com/macros/s/AKfycbxN2Wugu1LTiYHFUfxQRsDEm9fHe7P0mxJE2WlIelzwajBtIIWn1EhsPqLV-A01YlA7/exec`. Si se cambia el programa, hay que hacer "Gestionar implementaciones → editar → versión nueva" para que la dirección siga igual.
- Son pedidos **armados**, no ventas: mucha gente arma y no compra. Cuando Tomás confirma y cobra, el contador pasa la fila a Ventas y le pone "Confirmado" en Estado.
- Probado el 14/11/2026 desde la vista previa: la fila llegó bien. La planilla se pasó a hora de Argentina ese día.
- **Estado:** publicado en monteriko.com.ar el 14/11/2026 (Tomás dijo "subilo"); comprobado que el `main.js` publicado tiene la dirección del programa.

## Códigos de descuento (23 de diciembre 2026, pedido de Tomás)
10% en una caja de la próxima compra para quien sube una historia. Un código distinto por persona, sirve una vez y vence al mes. Está en `pedidos-web.gs`, junto con los pedidos. **Estado (23/12/2026): instalado por Tomás y probado contra la planilla de verdad (contesta en 2 o 3 segundos). La página se publicó el mismo día (Tomás: "subilo").** **Pendiente, cuando Tomás esté en la compu:** El mensaje para copiar cambió después de instalarlo (ahora dice "de una caja"): Tomás tiene que volver a pegar `pedidos-web.gs` y guardar, sin implementar de nuevo. RIKO-Y5KH es el código de prueba: no se le da a nadie, y se tilda "Usado" al terminar de probar.

**Instalar (Tomás, una vez, en la compu y en este orden):**
1. Planilla → Extensiones → Apps Script → el archivo de los pedidos web: borrar todo y pegar el `pedidos-web.gs` nuevo. Guardar. No tocar el archivo de Trello, si está.
2. Arriba, elegir `prepararCodigos` → Ejecutar → aceptar los permisos (ver la planilla, mandarse un mail a sí mismo y correr todos los días). Crea la pestaña "Códigos" con 60 códigos.
3. Implementar → Gestionar implementaciones → lápiz → Versión: Nueva versión → Implementar. Así la dirección sigue igual. No crear una implementación nueva.
4. Claude prueba un código real, y recién ahí se publica la página con el "subilo".

**Usarlo (desde el celu):** en "Códigos", tildar "Entregado" en el primero libre. Se completan la fecha, el vencimiento y el mensaje para copiar. Cuando se cobra el pedido, tildar "Usado": no se tilda solo, porque mucha gente arma y no compra.

**Aviso de vencimiento:** cada mañana la planilla le manda un mail a Tomás si hay códigos que vencen en 5 días o menos, con el mensaje listo. Para encontrar al cliente, se busca el código en los mensajes de Instagram. No le escribe sola a nadie y no guarda nombres.

## Tablero de ventas en Trello (17 de noviembre 2026, pedido de Tomás)
[Ventas Monte Riko](https://trello.com/b/jnCBR3lk/ventas-monte-riko), en el mismo espacio que el tablero de Instagram. Listas: **Pedidos nuevos → Para entregar → Entregados** (lo más importante para Tomás), más **Comprar y reponer** y **Fechas para recordar**.
- Cada pedido es una tarjeta, copiada de la "Modelo de pedido": qué, total, pago, entrega y para cuándo (como fecha de vencimiento). Sin nombres completos, teléfonos ni direcciones.
- Cuando Tomás avisa una venta: anotarla en la planilla (pestaña Ventas) y crear o mover su tarjeta a "Entregados". Cuando avisa una compra: anotarla en Gastos y cerrar la tarjeta de "Comprar y reponer" que corresponda.
- Se cargaron las 4 ventas de noviembre (8, 14 y 16/11), la plata para reponer ($22.516), el balde de dulce de leche y las fechas del viaje (26 al 30/11) y del cierre del mes.

### Metas en Trello (22 de noviembre 2026, pedido de Tomás)
Cuatro listas nuevas en el tablero, una por meta del plan de crecimiento (`plan-crecimiento.md`): **Meta 1 · 5 docenas** (gastos al día), **Meta 2 · 10** (herramientas y reponer), **Meta 3 · 16** (formalizarse) y **Meta 4 · 24 a 30** (local o mini fábrica). Cada una tiene arriba una tarjeta 📊 con las docenas vendidas en el mes, las que faltan y el avance, y abajo tarjetas con qué se paga o se hace y cómo llegar.
- Los números salen de la planilla: pestaña Resumen, bloque **"Metas del mes"** (O4:U9), que cuenta las ventas del mes en curso de la pestaña Ventas. Para cambiar una meta, se cambia la columna P de ese bloque.
- **Conexión automática:** `metas-trello.gs` (Apps Script de la planilla) copia esos números a las tarjetas 📊 cada hora. Falta instalarlo (lo hace Tomás una vez): pegar el archivo en Extensiones → Apps Script, cargar `TRELLO_KEY` y `TRELLO_TOKEN` en Propiedades del script (se sacan en trello.com/power-ups/admin; nunca en el Cerebro) y ejecutar `instalar`. Las tarjetas 📊 están fijas en el script por su id: si se borran, hay que cambiar los ids.
- **Mientras tanto, y siempre:** cuando el contador anota una venta, actualiza también las 4 tarjetas 📊.
- La página web llega a Trello pasando por la planilla: el pedido armado entra a "Pedidos web" y cuenta para las metas recién cuando se confirma y se pasa a Ventas.

## Compras del 17 de noviembre 2026 (ticket anotado el 18/11 en Gastos e Insumos)
Total del negocio: **$96.667,52** en efectivo. En el mismo ticket había un pistacho ($8.960) que compró su mamá: no es del negocio y no se anotó.
- **Dulce de leche panadero Vacalín, tarro de 10 kg: $43.963,40 ($4.396/kg).** Según Tomás tiene una consistencia parecida al repostero, y sale 10% menos que el repostero en balde. Idea suya: usarlo para bajar la cantidad del dulce clásico. Quedó como fila nueva en Insumos.
- **Mezcla del relleno (18/11/2026):** Tomás va a poner más panadero que clásico, porque el panadero es un poco menos denso que el repostero. En la Receta quedó como estimado: 2 partes de panadero y 1 de clásico (440 g + 220 g por docena, 55 g por alfajor), en lugar del repostero. El costo casi no cambia contra el repostero en balde: $1.129 el marplatense y $1.176 el patagónico, $1 más cada uno, porque el clásico es más caro. Se ahorra contra comprar suelto como el 15/11: unos $1.900 menos de dulce por docena. Corregir la proporción cuando la pese.
- **Herramientas** ("Equipos y herramientas" en Gastos):
  - 2 planchas de silicona perforadas Telaflex 30x40 a $17.250 cada una ($34.500). Son para hornear tapas: tenía una y se le perdió.
  - 2 tapers redondos de 3,2 L con tapa a $9.102,06 cada uno ($18.204,12), para bañar en chocolate.
- **Chocolate de prueba:** le dieron otro chocolate que cuesta lo mismo que el Alpino que usa, y le pareció más rico y quizás de más calidad. Es solo para probar: si no hace falta, sigue con el Alpino. La marca es **Águila** (dato de Tomás, 17/11/2026).

## Costo de la mermelada casera (14 de diciembre 2026)

Receta en `../proceso.md`: 1 kg de frutos rojos Solimeno (2 bolsas de 500 g), 400 g de azúcar Ledesma y 1 limón.
- Frutos rojos Solimeno: Tomás compró **un pack de 6 kg por unos $63.000** (de memoria, 14/12/2026), o sea unos $10.500 el kilo. Una tanda usa 1 kg: unos $10.500. Un pack alcanza para 6 tandas. (Los precios de internet del 14/12 no sirvieron: las páginas no existían o no mostraban Solimeno.)
- Azúcar: 400 g, unos $580 (a $1.450/kg; supuesto, no relevado para Ledesma).
- Limón: unos $400 (supuesto, no relevado).
- **Total por tanda: unos $11.500.**
- Rinde (estimado, falta confirmarlo con Tomás): alrededor de 1 kg después de cocinar, o sea unos 100 patagónicos a 10 g cada uno. **Unos $115 de mermelada por patagónico**, contra unos $45 con la Emeth en balde de 5 kg.
- La planilla todavía calcula la mermelada como comprada: falta cargar este costo.
- **Dónde conseguir la fruta (revisado el 14/12/2026, páginas abiertas):** en Mercado Libre la bolsa de Solimeno figuraba "no disponible", pero la marca sigue activa: su página (solimenocongelados.com) se actualizó en junio 2026. Bari (bariargentina.com.ar, envío gratis en Mar del Plata desde $45.000) tiene con stock el mix de frutos rojos Solimeno de 500 g a $14.849 (unos $29.700 el kilo) y el mix KingBerry Economix de 1 kg a $13.170. El pack de 6 kg que compró Tomás ($10.500 el kilo) es mucho más barato: conviene volver a buscarlo, o pedirle a Solimeno directo.
