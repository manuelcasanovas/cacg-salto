/**
 * Compañía Store — backend en Google Apps Script.
 *
 * Se pega en Extensiones > Apps Script de la planilla del club.
 * Ver apps-script/README.md para la puesta en marcha.
 *
 * Endpoints (Web App):
 *   GET  ?action=productos&secret=XXX   -> catálogo con stock disponible, % de seña y plazo
 *   POST {secret, cliente, items, notas, idempotencia} -> crea un pedido en PENDIENTE_SEÑA
 *   POST {secret, action: 'informarPago', pedidoId, clave} -> el cliente avisa que transfirió:
 *        el pedido pasa a PAGO_INFORMADO y deja de vencer hasta que el encargado lo verifique
 *
 * Estados: PENDIENTE_SEÑA (vence a las Horas_Vencimiento) -> PAGO_INFORMADO (no vence) ->
 * SEÑADO -> ENTREGADO, o CANCELADO. Todos menos CANCELADO reservan stock.
 *
 * Los errores pensados para el comprador (sin stock, datos faltantes...) vuelven con
 * cliente: true; el resto (clave incorrecta, fallas de Google) con cliente: false.
 */

var HOJA_PRODUCTOS = 'Productos';
var HOJA_PEDIDOS = 'Pedidos';
var HOJA_ITEMS = 'Items';
var HOJA_CONFIG = 'Config';

var ESTADOS = ['PENDIENTE_SEÑA', 'PAGO_INFORMADO', 'SEÑADO', 'ENTREGADO', 'CANCELADO'];

var COLS_PRODUCTOS = [
  'SKU', 'Producto', 'Slug', 'Categoría', 'Talle', 'Precio', 'Precio_Socio',
  'Stock_Inicial', 'Vendidas', 'Stock_Disponible', 'A_Pedido', 'Personalizable',
  'Activo', 'Imagen_URL', 'Descripción', 'Orden'
];
var COLS_PEDIDOS = [
  'Pedido_ID', 'Fecha', 'Nombre', 'Teléfono', 'N°_Socio', 'Socio_Verificado',
  'Total', 'Seña', 'Estado', 'Notas', 'Clave_Web', 'Detalle', 'Items'
];
var COLS_ITEMS = [
  'Pedido_ID', 'SKU', 'Producto', 'Talle', 'Personalización', 'Cantidad',
  'Precio_Unit', 'Subtotal', 'Estado'
];

var FILAS_FORMULA = 300; // filas de Productos con fórmulas precargadas

var CACHE_CATALOGO = 'catalogo';
var CACHE_SEG_PEDIDO = 6 * 3600; // cuánto se recuerda un pedido por su clave de idempotencia (máx. de CacheService)
var HORAS_VENCIMIENTO_DEFECTO = 3;

// ---------------------------------------------------------------- HTTP

function doGet(e) {
  try {
    validarSecreto_(e.parameter.secret);
    if (e.parameter.action === 'productos') {
      var catalogo = leerCatalogoCache_();
      return json_({
        ok: true,
        productos: catalogo.productos,
        porcentajeSena: catalogo.porcentajeSena,
        horasVencimiento: catalogo.horasVencimiento
      });
    }
    return json_({ ok: false, error: 'Acción desconocida' });
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    validarSecreto_(body.secret);
    if (body.action === 'informarPago') return json_(informarPago_(body));
    return json_(crearPedido_(body));
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err), cliente: !!err.cliente });
  }
}

// ---------------------------------------------------------------- Pedidos

function crearPedido_(body) {
  var cliente = body.cliente || {};
  var nombre = limpiar_(cliente.nombre, 80);
  var telefono = limpiar_(cliente.telefono, 30);
  var nroSocio = limpiar_(cliente.nroSocio, 20);
  var notas = limpiar_(body.notas, 300);
  var clave = /^[\w-]{8,64}$/.test(String(body.idempotencia || '')) ? 'pedido:' + body.idempotencia : '';
  if (!nombre || !telefono) throw errorCliente_('Faltan nombre o teléfono');
  if (!Array.isArray(body.items) || body.items.length === 0) throw errorCliente_('El carrito está vacío');
  if (body.items.length > 30) throw errorCliente_('Demasiados productos en un pedido');

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) {
    throw errorCliente_('Están entrando muchos pedidos a la vez. Probá de nuevo en un momento.');
  }
  try {
    // Reintento del mismo pedido (por ejemplo, se cortó la conexión antes de la respuesta):
    // se devuelve el pedido ya creado en vez de duplicarlo.
    var cache = CacheService.getScriptCache();
    if (clave) {
      var previo = cache.get(clave);
      if (previo) return JSON.parse(previo);
    }

    var productos = leerProductos_(); // datos frescos, sin caché
    var porSku = {};
    productos.forEach(function (p) { porSku[p.sku] = p; });

    var esSocio = !!nroSocio;
    var lineas = [];
    var pedidoPorSku = {};
    body.items.forEach(function (it) {
      var p = porSku[String(it.sku)];
      if (!p) throw errorCliente_('Producto no disponible: ' + it.sku);
      var cantidad = Math.floor(Number(it.cantidad));
      if (!(cantidad >= 1 && cantidad <= 20)) throw errorCliente_('Cantidad inválida para ' + p.producto);
      pedidoPorSku[p.sku] = (pedidoPorSku[p.sku] || 0) + cantidad;
      if (!p.aPedido && pedidoPorSku[p.sku] > p.stock) {
        throw errorCliente_('Sin stock suficiente de ' + p.producto + ' talle ' + p.talle +
          ' (quedan ' + Math.max(p.stock, 0) + ')');
      }
      var precioUnit = esSocio && p.precioSocio > 0 ? p.precioSocio : p.precio;
      lineas.push({
        sku: p.sku,
        producto: p.producto,
        talle: p.talle,
        personalizacion: p.personalizable ? limpiar_(it.personalizacion, 40) : '',
        cantidad: cantidad,
        precioUnit: precioUnit,
        subtotal: precioUnit * cantidad
      });
    });

    var config = leerConfig_();
    var total = lineas.reduce(function (s, l) { return s + l.subtotal; }, 0);
    var porcentaje = porcentajeSena_(config);
    var sena = Math.ceil(total * porcentaje / 100);
    var pedidoId = siguienteId_();
    var claveWeb = Utilities.getUuid().replace(/-/g, '');
    var ss = libro_();

    var hojaPedidos = ss.getSheetByName(HOJA_PEDIDOS);
    var hojaItems = ss.getSheetByName(HOJA_ITEMS);
    var filaPedido = hojaPedidos.getLastRow() + 1;
    hojaPedidos.appendRow([
      pedidoId, new Date(), nombre, telefono, nroSocio, false, total, sena, 'PENDIENTE_SEÑA', notas, claveWeb
    ].concat(formulasDetalle_(filaPedido, hojaItems.getSheetId())));
    hojaPedidos.getRange(filaPedido, 6).insertCheckboxes();

    var inicio = hojaItems.getLastRow() + 1;
    var filas = lineas.map(function (l, i) {
      var r = inicio + i;
      return [pedidoId, l.sku, l.producto, l.talle, l.personalizacion, l.cantidad, l.precioUnit, l.subtotal,
        '=IFERROR(INDEX(Pedidos!I:I, MATCH(A' + r + ', Pedidos!A:A, 0)), "")'];
    });
    hojaItems.getRange(inicio, 1, filas.length, COLS_ITEMS.length).setValues(filas);

    var respuesta = {
      ok: true,
      pedidoId: pedidoId,
      items: lineas,
      total: total,
      sena: sena,
      porcentajeSena: porcentaje,
      esSocio: esSocio,
      alias: config.Alias || '',
      cbu: config.CBU || '',
      titular: config.Titular || '',
      horasVencimiento: horasVencimiento_(config),
      claveWeb: claveWeb
    };
    if (clave) cache.put(clave, JSON.stringify(respuesta), CACHE_SEG_PEDIDO);
    cache.remove(CACHE_CATALOGO); // el pedido ya reserva stock

    // El aviso va al final: si falla el mail, el pedido ya quedó grabado y recordado.
    try {
      avisarEncargado_(config, pedidoId, nombre, telefono, nroSocio, lineas, total, sena);
    } catch (err) {
      console.error('No se pudo avisar al encargado del pedido ' + pedidoId + ': ' + err);
    }
    return respuesta;
  } finally {
    lock.releaseLock();
  }
}

/**
 * El cliente avisa desde la web que ya transfirió la seña. Solo puede hacerlo quien tiene
 * la Clave_Web que se le devolvió al crear el pedido (el navegador que lo hizo).
 */
function informarPago_(body) {
  var pedidoId = String(body.pedidoId || '');
  var claveWeb = String(body.clave || '');
  if (!/^CACG-\d{4,}$/.test(pedidoId) || !/^\w{16,64}$/.test(claveWeb)) throw errorCliente_('Pedido inválido');

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw errorCliente_('El sistema está ocupado. Probá de nuevo en un momento.');
  try {
    var hoja = libro_().getSheetByName(HOJA_PEDIDOS);
    var datos = hoja.getDataRange().getValues();
    for (var i = 1; i < datos.length; i++) {
      if (datos[i][0] !== pedidoId) continue;
      if (String(datos[i][10]) !== claveWeb) throw errorCliente_('Pedido inválido');
      var estado = datos[i][8];
      if (estado === 'CANCELADO') {
        throw errorCliente_('El pedido ' + pedidoId + ' venció porque no se avisó la transferencia a tiempo. ' +
          'Si ya transferiste, escribinos por WhatsApp con el comprobante y lo reactivamos si queda stock.');
      }
      if (estado === 'PENDIENTE_SEÑA') {
        hoja.getRange(i + 1, 9).setValue('PAGO_INFORMADO');
        var nota = datos[i][9] ? datos[i][9] + ' · ' : '';
        hoja.getRange(i + 1, 10).setValue(nota + 'Pago informado por la web el ' +
          Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM HH:mm'));
        estado = 'PAGO_INFORMADO';
        try {
          avisarPagoInformado_(leerConfig_(), pedidoId, datos[i][2], datos[i][7]);
        } catch (e) {
          console.error('No se pudo avisar el pago del pedido ' + pedidoId + ': ' + e);
        }
      }
      return { ok: true, pedidoId: pedidoId, estado: estado };
    }
    throw errorCliente_('No encontramos el pedido ' + pedidoId);
  } finally {
    lock.releaseLock();
  }
}

function siguienteId_() {
  var props = PropertiesService.getScriptProperties();
  var n = Number(props.getProperty('ULTIMO_PEDIDO') || '0') + 1;
  props.setProperty('ULTIMO_PEDIDO', String(n));
  return 'CACG-' + ('0000' + n).slice(-4);
}

/**
 * Fórmulas de las columnas Detalle e Items de la fila r de Pedidos.
 * Detalle: "2x Camiseta Titular 2026 (L) [PRUEBA 10] | 1x Gorra Oficial", leído de Items,
 * así que si se corrige un ítem a mano el detalle se actualiza solo.
 * Items: enlace que salta a la primera fila del pedido en la pestaña Items.
 */
function formulasDetalle_(r, gidItems) {
  var detalle =
    '=IFERROR(ARRAYFORMULA(TEXTJOIN(" | ", TRUE, FILTER(' +
      'Items!F$2:F & "x " & Items!C$2:C' +
      ' & IF((Items!D$2:D = "") + (Items!D$2:D = "Único"), "", " (" & Items!D$2:D & ")")' +
      ' & IF(Items!E$2:E = "", "", " [" & Items!E$2:E & "]"),' +
    ' Items!A$2:A = A' + r + '))), "")';
  var enlace =
    '=IFERROR(HYPERLINK("#gid=' + gidItems + '&range=A" & MATCH(A' + r + ', Items!A:A, 0), "Ver ítems"), "")';
  return [detalle, enlace];
}

function avisarEncargado_(config, id, nombre, telefono, socio, lineas, total, sena) {
  if (!config.Email_Encargado) return;
  var detalle = lineas.map(function (l) {
    return '• ' + l.cantidad + 'x ' + l.producto + ' (' + l.talle + ')' +
      (l.personalizacion ? ' — ' + l.personalizacion : '') + ': $' + l.subtotal;
  }).join('\n');
  MailApp.sendEmail(
    config.Email_Encargado,
    'Nuevo pedido ' + id + ' — Compañía Store',
    'Cliente: ' + nombre + '\nTeléfono: ' + telefono + '\nN° socio: ' + (socio || '-') +
    '\n\n' + detalle + '\n\nTotal: $' + total + '\nSeña: $' + sena +
    '\n\nEstado: PENDIENTE_SEÑA. Si en ' + horasVencimiento_(config) + ' hs el cliente no avisa ' +
    'que transfirió, se cancela solo. Cuando verifiques la seña, cambialo a SEÑADO en la planilla.'
  );
}

function avisarPagoInformado_(config, id, nombre, sena) {
  if (!config.Email_Encargado) return;
  MailApp.sendEmail(
    config.Email_Encargado,
    'Pago informado ' + id + ' — Compañía Store',
    nombre + ' avisó desde la web que transfirió la seña de $' + sena + ' del pedido ' + id + '.\n\n' +
    'El pedido quedó en PAGO_INFORMADO: ya no vence solo y mantiene el stock reservado. ' +
    'Cuando verifiques la transferencia, pasalo a SEÑADO; si la plata no llegó, a CANCELADO.'
  );
}

// ---------------------------------------------------------------- Lectura

function leerCatalogoCache_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get(CACHE_CATALOGO);
  if (hit) return JSON.parse(hit);
  var config = leerConfig_();
  var catalogo = {
    productos: leerProductos_(),
    porcentajeSena: porcentajeSena_(config),
    horasVencimiento: horasVencimiento_(config)
  };
  cache.put(CACHE_CATALOGO, JSON.stringify(catalogo), 60);
  return catalogo;
}

function porcentajeSena_(config) {
  var n = Number(config.Porcentaje_Seña);
  return n > 0 && n <= 100 ? n : 50;
}

function horasVencimiento_(config) {
  var n = Number(config.Horas_Vencimiento);
  return n > 0 ? n : HORAS_VENCIMIENTO_DEFECTO;
}

function leerProductos_() {
  var hoja = libro_().getSheetByName(HOJA_PRODUCTOS);
  var datos = hoja.getDataRange().getValues();
  var head = datos.shift();
  var c = {};
  head.forEach(function (h, i) { c[String(h).trim()] = i; });

  return datos
    .filter(function (r) { return r[c.SKU] && r[c.Slug] && r[c.Activo] === true; })
    .map(function (r) {
      return {
        sku: String(r[c.SKU]).trim(),
        producto: String(r[c.Producto]).trim(),
        slug: String(r[c.Slug]).trim(),
        categoria: String(r[c['Categoría']] || 'General').trim(),
        talle: String(r[c.Talle] || 'Único').trim(),
        precio: Number(r[c.Precio]) || 0,
        precioSocio: Number(r[c.Precio_Socio]) || 0,
        stock: Number(r[c.Stock_Disponible]) || 0,
        aPedido: r[c.A_Pedido] === true,
        personalizable: r[c.Personalizable] === true,
        imagenUrl: String(r[c.Imagen_URL] || '').trim(),
        descripcion: String(r[c['Descripción']] || '').trim(),
        orden: Number(r[c.Orden]) || 999
      };
    });
}

function leerConfig_() {
  var hoja = libro_().getSheetByName(HOJA_CONFIG);
  var out = {};
  hoja.getDataRange().getValues().forEach(function (r) {
    if (r[0]) out[String(r[0]).trim()] = r[1];
  });
  return out;
}

// ---------------------------------------------------------------- Triggers

/**
 * Trigger por tiempo (cada 15 min): cancela los pedidos en PENDIENTE_SEÑA vencidos.
 * Los PAGO_INFORMADO no se tocan: los decide el encargado.
 */
function cancelarVencidos() {
  var config = leerConfig_();
  var horas = horasVencimiento_(config);
  var limite = Date.now() - horas * 3600 * 1000;
  var hoja = libro_().getSheetByName(HOJA_PEDIDOS);
  var datos = hoja.getDataRange().getValues();
  for (var i = 1; i < datos.length; i++) {
    var fecha = datos[i][1];
    if (datos[i][8] === 'PENDIENTE_SEÑA' && fecha instanceof Date && fecha.getTime() < limite) {
      hoja.getRange(i + 1, 9).setValue('CANCELADO');
      var nota = datos[i][9] ? datos[i][9] + ' · ' : '';
      hoja.getRange(i + 1, 10).setValue(nota + 'Cancelado automático: no avisó la seña en ' + horas + ' hs');
    }
  }
  CacheService.getScriptCache().remove(CACHE_CATALOGO);
}

/** Trigger simple: al editar la planilla, el catálogo se refresca en la web. */
function onEdit() {
  CacheService.getScriptCache().remove(CACHE_CATALOGO);
}

// ---------------------------------------------------------------- Setup

/**
 * Ejecutar UNA vez desde el editor: crea las pestañas, encabezados,
 * desplegables, colores, fórmulas de stock y el trigger de vencimiento.
 */
function configurarPlanilla() {
  var ss = libro_();

  var prod = hoja_(ss, HOJA_PRODUCTOS, COLS_PRODUCTOS);
  var n = FILAS_FORMULA;
  // Fórmula relativa a la fila 2: setFormula la ajusta sola en cada fila del rango.
  // Vendidas = unidades en pedidos de cualquier estado menos CANCELADO (el pedido reserva).
  prod.getRange(2, 9, n, 1).setFormula(
    '=IF(A2="","",SUMIFS(Items!F:F,Items!B:B,A2)' +
    '-SUMIFS(Items!F:F,Items!B:B,A2,Items!I:I,"CANCELADO"))'
  );
  prod.getRange(2, 10, n, 1).setFormula('=IF(A2="","",H2-I2)');
  prod.getRange(2, 11, n, 3).insertCheckboxes(); // A_Pedido, Personalizable, Activo
  prod.getRange(2, 6, n, 2).setNumberFormat('$ #,##0');
  prod.getRange(1, 9, 1, 2).setBackground('#d9ead3').setNote('Columna calculada: no editar');
  prod.getRange(1, 9).setNote('Columna calculada: unidades en pedidos no cancelados (reservadas o vendidas)');
  prod.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND($J2<>"",$J2<0,$K2=FALSE)')
      .setBackground('#f4c7c3').setFontColor('#a50e0e')
      .setRanges([prod.getRange(2, 1, n, COLS_PRODUCTOS.length)]).build(),
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND($J2<>"",$J2>=0,$J2<=2,$K2=FALSE)')
      .setBackground('#fce8b2')
      .setRanges([prod.getRange(2, 10, n, 1)]).build()
  ]);

  var ped = hoja_(ss, HOJA_PEDIDOS, COLS_PEDIDOS);
  var estado = ped.getRange('I2:I');
  estado.setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build()
  );
  ped.getRange('B2:B').setNumberFormat('dd/MM/yyyy HH:mm');
  ped.getRange('G2:H').setNumberFormat('$ #,##0');
  var colores = {
    'PENDIENTE_SEÑA': '#fff2cc', 'PAGO_INFORMADO': '#fce5cd', 'SEÑADO': '#d9ead3',
    'ENTREGADO': '#cfe2f3', 'CANCELADO': '#f4cccc'
  };
  ped.setConditionalFormatRules(Object.keys(colores).map(function (k) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=$I2="' + k + '"')
      .setBackground(colores[k])
      .setRanges([ped.getRange('A2:M')]).build();
  }));
  ped.getRange(1, 11).setNote('Clave para que solo el navegador que hizo el pedido pueda avisar el pago: no editar');
  ped.hideColumns(11);
  ped.getRange('L2:L').setWrap(true);
  ped.setColumnWidth(12, 360);
  ped.getRange(1, 12, 1, 2).setNote('Se completa solo desde Items: no editar');

  var items = hoja_(ss, HOJA_ITEMS, COLS_ITEMS);

  // Pedidos que ya existían antes de agregar Detalle e Items: se les cargan las fórmulas.
  var ultimaPed = ped.getLastRow();
  if (ultimaPed >= 2) {
    var ids = ped.getRange(2, 1, ultimaPed - 1, 1).getValues();
    var gid = items.getSheetId();
    ped.getRange(2, 12, ids.length, 2).setFormulas(ids.map(function (fila, i) {
      return fila[0] ? formulasDetalle_(i + 2, gid) : ['', ''];
    }));
    // Una versión anterior ponía Detalle en la columna K, que ahora es Clave_Web: se limpia.
    var colK = ped.getRange(2, 11, ids.length, 1);
    colK.getFormulas().forEach(function (f, i) {
      if (/TEXTJOIN/i.test(f[0])) colK.getCell(i + 1, 1).clearContent();
    });
  }
  items.getRange('G2:H').setNumberFormat('$ #,##0');
  items.getRange(1, 9).setNote('Se copia sola desde Pedidos: no editar');

  var cfg = ss.getSheetByName(HOJA_CONFIG) || ss.insertSheet(HOJA_CONFIG);
  if (cfg.getLastRow() === 0) {
    cfg.getRange(1, 1, 7, 2).setValues([
      ['Clave', 'Valor'],
      ['Alias', 'COMPLETAR.ALIAS.CLUB'],
      ['CBU', ''],
      ['Titular', 'Club Atlético Compañía General'],
      ['Porcentaje_Seña', 50],
      ['Horas_Vencimiento', HORAS_VENCIMIENTO_DEFECTO],
      ['Email_Encargado', '']
    ]);
    cfg.getRange('A1:B1').setFontWeight('bold');
    cfg.setColumnWidth(1, 180);
    cfg.setColumnWidth(2, 280);
  }

  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'cancelarVencidos') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('cancelarVencidos').timeBased().everyMinutes(15).create();

  // En un proyecto independiente onEdit no corre solo: se instala como trigger.
  if (!SpreadsheetApp.getActive()) {
    ScriptApp.getProjectTriggers().forEach(function (t) {
      if (t.getHandlerFunction() === 'onEdit') ScriptApp.deleteTrigger(t);
    });
    ScriptApp.newTrigger('onEdit').forSpreadsheet(ss).onEdit().create();
  }

  if (!PropertiesService.getScriptProperties().getProperty('SECRET')) {
    var secreto = Utilities.getUuid().replace(/-/g, '');
    PropertiesService.getScriptProperties().setProperty('SECRET', secreto);
    Logger.log('SECRET generado (copialo a Vercel como APPS_SCRIPT_SECRET): ' + secreto);
  }
}

function hoja_(ss, nombre, columnas) {
  var h = ss.getSheetByName(nombre) || ss.insertSheet(nombre);
  h.getRange(1, 1, 1, columnas.length).setValues([columnas])
    .setFontWeight('bold').setBackground('#123a2c').setFontColor('#ffffff');
  h.setFrozenRows(1);
  return h;
}

// ---------------------------------------------------------------- Util

/**
 * La planilla del script. Si el script está vinculado (Extensiones > Apps Script)
 * es la planilla activa; si es un proyecto independiente, se abre por el ID
 * guardado en la propiedad SPREADSHEET_ID (Configuración del proyecto).
 */
function libro_() {
  var ss = SpreadsheetApp.getActive();
  if (ss) return ss;
  var id = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
  if (!id) throw new Error('Falta la propiedad SPREADSHEET_ID (el script no está vinculado a la planilla)');
  return SpreadsheetApp.openById(id);
}

function validarSecreto_(secret) {
  var esperado = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!esperado || secret !== esperado) throw new Error('No autorizado');
}

/** Recorta texto y evita que algo como "=HYPERLINK(...)" se interprete como fórmula. */
function limpiar_(v, max) {
  var s = String(v == null ? '' : v).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

/** Error con un mensaje pensado para mostrarle al comprador. */
function errorCliente_(mensaje) {
  var err = new Error(mensaje);
  err.cliente = true;
  return err;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
