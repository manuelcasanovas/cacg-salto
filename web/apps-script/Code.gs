/**
 * Compañía Store — backend en Google Apps Script.
 *
 * Se pega en Extensiones > Apps Script de la planilla del club.
 * Ver apps-script/README.md para la puesta en marcha.
 *
 * Endpoints (Web App):
 *   GET  ?action=productos&secret=XXX   -> catálogo con stock disponible
 *   POST {secret, cliente, items, notas} -> crea un pedido en PENDIENTE_SEÑA
 */

var HOJA_PRODUCTOS = 'Productos';
var HOJA_PEDIDOS = 'Pedidos';
var HOJA_ITEMS = 'Items';
var HOJA_CONFIG = 'Config';

var ESTADOS = ['PENDIENTE_SEÑA', 'SEÑADO', 'ENTREGADO', 'CANCELADO'];

var COLS_PRODUCTOS = [
  'SKU', 'Producto', 'Slug', 'Categoría', 'Talle', 'Precio', 'Precio_Socio',
  'Stock_Inicial', 'Vendidas', 'Stock_Disponible', 'A_Pedido', 'Personalizable',
  'Activo', 'Imagen_URL', 'Descripción', 'Orden'
];
var COLS_PEDIDOS = [
  'Pedido_ID', 'Fecha', 'Nombre', 'Teléfono', 'N°_Socio', 'Socio_Verificado',
  'Total', 'Seña', 'Estado', 'Notas'
];
var COLS_ITEMS = [
  'Pedido_ID', 'SKU', 'Producto', 'Talle', 'Personalización', 'Cantidad',
  'Precio_Unit', 'Subtotal', 'Estado'
];

var FILAS_FORMULA = 300; // filas de Productos con fórmulas precargadas

// ---------------------------------------------------------------- HTTP

function doGet(e) {
  try {
    validarSecreto_(e.parameter.secret);
    if (e.parameter.action === 'productos') {
      return json_({ ok: true, productos: leerProductosCache_() });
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
    return json_(crearPedido_(body));
  } catch (err) {
    return json_({ ok: false, error: String(err.message || err) });
  }
}

// ---------------------------------------------------------------- Pedidos

function crearPedido_(body) {
  var cliente = body.cliente || {};
  var nombre = limpiar_(cliente.nombre, 80);
  var telefono = limpiar_(cliente.telefono, 30);
  var nroSocio = limpiar_(cliente.nroSocio, 20);
  var notas = limpiar_(body.notas, 300);
  if (!nombre || !telefono) throw new Error('Faltan nombre o teléfono');
  if (!Array.isArray(body.items) || body.items.length === 0) throw new Error('El carrito está vacío');
  if (body.items.length > 30) throw new Error('Demasiados productos en un pedido');

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var productos = leerProductos_(); // datos frescos, sin caché
    var porSku = {};
    productos.forEach(function (p) { porSku[p.sku] = p; });

    var esSocio = !!nroSocio;
    var lineas = [];
    var pedidoPorSku = {};
    body.items.forEach(function (it) {
      var p = porSku[String(it.sku)];
      if (!p) throw new Error('Producto no disponible: ' + it.sku);
      var cantidad = Math.floor(Number(it.cantidad));
      if (!(cantidad >= 1 && cantidad <= 20)) throw new Error('Cantidad inválida para ' + p.producto);
      pedidoPorSku[p.sku] = (pedidoPorSku[p.sku] || 0) + cantidad;
      if (!p.aPedido && pedidoPorSku[p.sku] > p.stock) {
        throw new Error('Sin stock suficiente de ' + p.producto + ' talle ' + p.talle +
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
    var porcentaje = Number(config.Porcentaje_Seña) || 50;
    var sena = Math.ceil(total * porcentaje / 100);
    var pedidoId = siguienteId_();
    var ss = SpreadsheetApp.getActive();

    var hojaPedidos = ss.getSheetByName(HOJA_PEDIDOS);
    hojaPedidos.appendRow([
      pedidoId, new Date(), nombre, telefono, nroSocio, false, total, sena, 'PENDIENTE_SEÑA', notas
    ]);
    hojaPedidos.getRange(hojaPedidos.getLastRow(), 6).insertCheckboxes();

    var hojaItems = ss.getSheetByName(HOJA_ITEMS);
    var inicio = hojaItems.getLastRow() + 1;
    var filas = lineas.map(function (l, i) {
      var r = inicio + i;
      return [pedidoId, l.sku, l.producto, l.talle, l.personalizacion, l.cantidad, l.precioUnit, l.subtotal,
        '=IFERROR(INDEX(Pedidos!I:I, MATCH(A' + r + ', Pedidos!A:A, 0)), "")'];
    });
    hojaItems.getRange(inicio, 1, filas.length, COLS_ITEMS.length).setValues(filas);

    avisarEncargado_(config, pedidoId, nombre, telefono, nroSocio, lineas, total, sena);

    return {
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
      horasVencimiento: Number(config.Horas_Vencimiento) || 24
    };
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
    '\n\nEstado: PENDIENTE_SEÑA. Cuando llegue el comprobante, cambialo a SEÑADO en la planilla.'
  );
}

// ---------------------------------------------------------------- Lectura

function leerProductosCache_() {
  var cache = CacheService.getScriptCache();
  var hit = cache.get('productos');
  if (hit) return JSON.parse(hit);
  var productos = leerProductos_();
  cache.put('productos', JSON.stringify(productos), 60);
  return productos;
}

function leerProductos_() {
  var hoja = SpreadsheetApp.getActive().getSheetByName(HOJA_PRODUCTOS);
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
  var hoja = SpreadsheetApp.getActive().getSheetByName(HOJA_CONFIG);
  var out = {};
  hoja.getDataRange().getValues().forEach(function (r) {
    if (r[0]) out[String(r[0]).trim()] = r[1];
  });
  return out;
}

// ---------------------------------------------------------------- Triggers

/** Trigger por tiempo (cada hora): cancela pedidos sin seña vencidos. */
function cancelarVencidos() {
  var config = leerConfig_();
  var horas = Number(config.Horas_Vencimiento) || 24;
  var limite = Date.now() - horas * 3600 * 1000;
  var hoja = SpreadsheetApp.getActive().getSheetByName(HOJA_PEDIDOS);
  var datos = hoja.getDataRange().getValues();
  for (var i = 1; i < datos.length; i++) {
    var fecha = datos[i][1];
    if (datos[i][8] === 'PENDIENTE_SEÑA' && fecha instanceof Date && fecha.getTime() < limite) {
      hoja.getRange(i + 1, 9).setValue('CANCELADO');
      var nota = datos[i][9] ? datos[i][9] + ' · ' : '';
      hoja.getRange(i + 1, 10).setValue(nota + 'Cancelado automático: sin seña en ' + horas + ' hs');
    }
  }
  CacheService.getScriptCache().remove('productos');
}

/** Trigger simple: al editar la planilla, el catálogo se refresca en la web. */
function onEdit() {
  CacheService.getScriptCache().remove('productos');
}

// ---------------------------------------------------------------- Setup

/**
 * Ejecutar UNA vez desde el editor: crea las pestañas, encabezados,
 * desplegables, colores, fórmulas de stock y el trigger horario.
 */
function configurarPlanilla() {
  var ss = SpreadsheetApp.getActive();

  var prod = hoja_(ss, HOJA_PRODUCTOS, COLS_PRODUCTOS);
  var n = FILAS_FORMULA;
  prod.getRange(2, 9, n, 1).setFormulaR1C1(
    '=IF(RC1="","",SUMIFS(Items!C6:C6,Items!C2:C2,RC1,Items!C9:C9,"SEÑADO")' +
    '+SUMIFS(Items!C6:C6,Items!C2:C2,RC1,Items!C9:C9,"ENTREGADO"))'
  );
  prod.getRange(2, 10, n, 1).setFormulaR1C1('=IF(RC1="","",RC8-RC9)');
  prod.getRange(2, 11, n, 3).insertCheckboxes(); // A_Pedido, Personalizable, Activo
  prod.getRange(2, 6, n, 2).setNumberFormat('$ #,##0');
  prod.getRange(1, 9, 1, 2).setBackground('#d9ead3').setNote('Columna calculada: no editar');
  prod.setConditionalFormatRules([
    SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=AND($J2<>"",$J2<0)')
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
  var colores = { 'PENDIENTE_SEÑA': '#fff2cc', 'SEÑADO': '#d9ead3', 'ENTREGADO': '#cfe2f3', 'CANCELADO': '#f4cccc' };
  ped.setConditionalFormatRules(Object.keys(colores).map(function (k) {
    return SpreadsheetApp.newConditionalFormatRule()
      .whenFormulaSatisfied('=$I2="' + k + '"')
      .setBackground(colores[k])
      .setRanges([ped.getRange('A2:J')]).build();
  }));

  var items = hoja_(ss, HOJA_ITEMS, COLS_ITEMS);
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
      ['Horas_Vencimiento', 24],
      ['Email_Encargado', '']
    ]);
    cfg.getRange('A1:B1').setFontWeight('bold');
    cfg.setColumnWidth(1, 180);
    cfg.setColumnWidth(2, 280);
  }

  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === 'cancelarVencidos') ScriptApp.deleteTrigger(t);
  });
  ScriptApp.newTrigger('cancelarVencidos').timeBased().everyHours(1).create();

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

function validarSecreto_(secret) {
  var esperado = PropertiesService.getScriptProperties().getProperty('SECRET');
  if (!esperado || secret !== esperado) throw new Error('No autorizado');
}

/** Recorta texto y evita que algo como "=HYPERLINK(...)" se interprete como fórmula. */
function limpiar_(v, max) {
  var s = String(v == null ? '' : v).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
