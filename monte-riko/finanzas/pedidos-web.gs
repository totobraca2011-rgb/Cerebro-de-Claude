/**
 * Monte Riko · Pedidos web (Apps Script de la planilla "Monte Riko · Finanzas").
 * Recibe cada pedido que alguien arma en monteriko.com.ar al apretar "Enviar por WhatsApp"
 * y lo anota en la pestaña "Pedidos web". No guarda nombres ni teléfonos.
 * Se pega en la planilla: Extensiones → Apps Script, y se implementa como "Aplicación web"
 * (ejecutar como: yo; acceso: cualquier persona). Ver monte-riko/finanzas/README.md.
 *
 * Códigos de descuento (diciembre 2026): la pestaña "Códigos" tiene un código distinto por
 * persona. Se instala una vez ejecutando prepararCodigos(). Tampoco guarda datos de nadie.
 */
const HOJA = 'Pedidos web';
const ENCABEZADO = ['Fecha y hora', 'Tipo', 'Detalle', 'Entrega', 'Total ($)', 'Marplatenses', 'Patagónicos', 'Estado', 'Código', 'Descuento ($)'];

function hoja_() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  let h = libro.getSheetByName(HOJA);
  if (!h) {
    h = libro.insertSheet(HOJA);
    h.appendRow(ENCABEZADO);
    h.setFrozenRows(1);
    h.getRange(1, 1, 1, ENCABEZADO.length).setFontWeight('bold').setBackground('#FF6900').setFontColor('#FFFFFF');
    h.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');
    h.getRange('E:E').setNumberFormat('"$"#,##0');
  }
  return h;
}

const texto_ = (v, max) => String(v == null ? '' : v).slice(0, max);
const numero_ = (v, max) => {
  const n = Math.round(Number(v));
  return isFinite(n) && n >= 0 && n <= max ? n : 0;
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const tipo = d.tipo === 'cajas' ? 'Cajas' : d.tipo === 'sueltos' ? 'Sueltos' : '';
    if (!tipo) return ContentService.createTextOutput('ignorado');
    lock.waitLock(10000);
    hoja_().appendRow([
      new Date(), tipo, texto_(d.detalle, 600), texto_(d.entrega, 60),
      numero_(d.total, 5000000), numero_(d.marplatenses, 500), numero_(d.patagonicos, 500), 'Sin confirmar',
      codigoLimpio_(d.codigo), numero_(d.descuento, 5000000) || ''
    ]);
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error');
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}

/* Para probar desde el editor: crea la pestaña si falta. */
function prepararHoja() { hoja_(); }

/* ---------- códigos de descuento ---------- */
const HOJA_CODIGOS = 'Códigos';
const COLUMNAS_CODIGOS = ['Código', 'Entregado', 'Fecha', 'Vence', 'Usado', 'Estado', 'Mensaje para copiar', 'Avisado'];
const CANTIDAD_CODIGOS = 60;
const DIAS_AVISO = 5;                                  // avisa cuando faltan 5 días o menos
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';      // sin 0, O, 1, I ni L, que se confunden
const FORMATO_CODIGO = /^RIKO-[A-Z0-9]{4}$/;

/* "riko 7k4p" y "RIKO-7K4P" son el mismo. Lo que no tiene forma de código queda vacío: así
   nadie puede meter una fórmula ni un texto cualquiera en la planilla */
function codigoLimpio_(v) {
  const s = texto_(v, 40).toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^RIKO/, '');
  const c = 'RIKO-' + s;
  return FORMATO_CODIGO.test(c) ? c : '';
}

const fecha_ = (d) => Utilities.formatDate(d, 'America/Argentina/Buenos_Aires', 'd/M/yyyy');

/* un mes después, al final del día. El 31 de enero vence el 28 de febrero, no el 3 de marzo */
function unMesDespues_(d) {
  const v = new Date(d.getFullYear(), d.getMonth() + 1, d.getDate(), 23, 59, 59);
  return v.getDate() === d.getDate() ? v : new Date(d.getFullYear(), d.getMonth() + 2, 0, 23, 59, 59);
}

/* fila: [Código, Entregado, Fecha, Vence, Usado, ...]. Uno sin entregar no sirve todavía */
function estado_(fila, ahora) {
  if (fila[4] === true) return 'usado';
  if (fila[1] !== true || !(fila[3] instanceof Date)) return 'sin entregar';
  return ahora > fila[3] ? 'vencido' : 'activo';
}

/* la página pregunta: ...exec?codigo=RIKO-7K4P y recibe {"estado":"activo","vence":"24/1/2027"} */
function doGet(e) {
  const responder = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
  try {
    const codigo = codigoLimpio_(e && e.parameter && e.parameter.codigo);
    const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_CODIGOS);
    if (!h) return responder({ estado: 'error' });
    const fila = codigo && h.getLastRow() > 1
      ? h.getRange(2, 1, h.getLastRow() - 1, 5).getValues().find((f) => f[0] === codigo) : null;
    const estado = fila ? estado_(fila, new Date()) : 'sin entregar';
    if (estado === 'sin entregar') return responder({ estado: 'no existe' });
    return responder({ estado, vence: fila[3] instanceof Date ? fecha_(fila[3]) : '' });
  } catch (err) {
    return responder({ estado: 'error' });
  }
}

/* al tildar "Entregado" se completan solos la fecha, el vencimiento y el mensaje. Anda también
   desde la app de Planillas del celu */
function onEdit(e) {
  const h = e && e.range && e.range.getSheet();
  if (!h || h.getName() !== HOJA_CODIGOS) return;
  const desde = Math.max(2, e.range.getRow());
  /* el vencimiento se recalcula solo si se tocó "Entregado" o "Fecha": uno cambiado a mano queda */
  const recalcular = e.range.getColumn() <= 3 && e.range.getLastColumn() >= 2;
  for (let r = desde; r <= e.range.getLastRow(); r++) actualizarFila_(h, r, recalcular);
}

function actualizarFila_(h, r, recalcular) {
  const f = h.getRange(r, 1, 1, 8).getValues()[0];
  if (!f[0]) return;
  if (f[1] === true) {
    if (!(f[2] instanceof Date)) f[2] = new Date();
    if (recalcular || !(f[3] instanceof Date)) f[3] = unMesDespues_(f[2]);
    f[6] = '¡Gracias por la historia! Este es tu código: ' + f[0] + '. Entrá a monteriko.com.ar, armá tu caja, tocá "¿Tenés un código?" y escribilo: te descuenta el 10% de una caja. Sirve una sola vez, hasta el ' + fecha_(f[3]) + '.';
  } else {
    f[2] = ''; f[3] = ''; f[6] = ''; f[7] = '';
  }
  h.getRange(r, 3, 1, 2).setValues([[f[2], f[3]]]);
  h.getRange(r, 6, 1, 3).setValues([[estado_(f, new Date()), f[6], f[7]]]);
}

/* todas las mañanas: pone al día los estados y, si hay códigos por vencer, le manda UN mail a
   Tomás con el mensaje listo. No le escribe a ningún cliente */
function revisarCodigos() {
  const h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(HOJA_CODIGOS);
  if (!h || h.getLastRow() < 2) return;
  const ahora = new Date();
  const filas = h.getRange(2, 1, h.getLastRow() - 1, 8).getValues();
  const porVencer = [];
  filas.forEach((f, i) => {
    if (!f[0]) return;
    const estado = estado_(f, ahora);
    if (f[5] !== estado) h.getRange(i + 2, 6).setValue(estado);
    if (estado === 'activo' && !f[7] && (f[3] - ahora) / 86400000 <= DIAS_AVISO) porVencer.push({ fila: i + 2, codigo: f[0], vence: fecha_(f[3]) });
  });
  if (!porVencer.length) return;
  MailApp.sendEmail(Session.getEffectiveUser().getEmail(),
    'Monte Riko: ' + porVencer.length + (porVencer.length === 1 ? ' código por vencer' : ' códigos por vencer'),
    'Buscá cada código en los mensajes de Instagram para encontrar al cliente y copiale esto:\n\n' +
    porVencer.map((c) => '¡Hola! Tu código ' + c.codigo + ' vence el ' + c.vence + '. Si querés usar el 10% de una caja, armá tu caja en monteriko.com.ar 🙌').join('\n\n'));
  porVencer.forEach((c) => h.getRange(c.fila, 8).setValue(ahora));
}

/* se ejecuta una vez desde el editor. Si se vuelve a ejecutar, no borra nada: solo completa
   hasta 60 códigos sin entregar */
function prepararCodigos() {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const pedidos = hoja_();
  pedidos.getRange(1, 1, 1, ENCABEZADO.length).setValues([ENCABEZADO]).setFontWeight('bold').setBackground('#FF6900').setFontColor('#FFFFFF');
  pedidos.getRange('J:J').setNumberFormat('"$"#,##0');

  let h = libro.getSheetByName(HOJA_CODIGOS);
  if (!h) {
    h = libro.insertSheet(HOJA_CODIGOS);
    h.getRange(1, 1, 1, COLUMNAS_CODIGOS.length).setValues([COLUMNAS_CODIGOS]).setFontWeight('bold').setBackground('#FF6900').setFontColor('#FFFFFF');
    h.setFrozenRows(1);
    h.setColumnWidth(7, 520);
  }
  const filas = h.getLastRow() > 1 ? h.getRange(2, 1, h.getLastRow() - 1, 2).getValues() : [];
  const hay = new Set(filas.map((f) => f[0]));
  let faltan = CANTIDAD_CODIGOS - filas.filter((f) => f[0] && f[1] !== true).length;
  const nuevos = [];
  while (faltan > 0) {
    let c = 'RIKO-';
    for (let i = 0; i < 4; i++) c += LETRAS.charAt(Math.floor(Math.random() * LETRAS.length));
    if (hay.has(c)) continue;
    hay.add(c); nuevos.push([c, false, '', '', false, 'sin entregar', '', '']); faltan--;
  }
  if (nuevos.length) {
    const r = h.getLastRow() + 1;
    h.getRange(r, 1, nuevos.length, 8).setValues(nuevos);
    h.getRange(r, 2, nuevos.length, 1).insertCheckboxes();
    h.getRange(r, 5, nuevos.length, 1).insertCheckboxes();
    h.getRange(r, 3, nuevos.length, 2).setNumberFormat('dd/mm/yyyy');
    h.getRange(r, 8, nuevos.length, 1).setNumberFormat('dd/mm/yyyy');
  }
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'revisarCodigos').forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisarCodigos').timeBased().everyDays(1).atHour(9).create();
}
