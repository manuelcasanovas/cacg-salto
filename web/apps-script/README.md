# Planilla + Apps Script de Compañía Store

La planilla de Google Sheets es el panel de administración de la tienda. Desde ahí el encargado:

- carga los productos, precios, stock y fotos;
- recibe los pedidos que llegan desde la web;
- cambia el estado de cada pedido.

## 1. Puesta en marcha (una sola vez)

1. Crear una planilla nueva en el Google Drive del club, por ejemplo "Compañía Store".
2. Abrir **Extensiones → Apps Script**, borrar el contenido de `Código.gs` y pegar todo [`Code.gs`](Code.gs). Guardar.
3. Elegir la función **`configurarPlanilla`** en el selector y tocar **Ejecutar**. Google va a pedir permisos (planillas, correo y triggers): aceptarlos con la cuenta del club. La función:
   - crea las pestañas `Productos`, `Pedidos`, `Items` y `Config`, con encabezados, desplegables, colores y fórmulas;
   - crea el trigger que cada 15 minutos cancela los pedidos vencidos sin aviso de seña;
   - genera una **clave secreta**. Para verla: **Ver → Registros** (o "Registro de ejecución"). Copiarla, porque va en Vercel.
4. Completar la pestaña **Config**: alias, CBU, titular, porcentaje de seña, horas de vencimiento (3 por defecto) y el mail del encargado (le llega un aviso por cada pedido).
5. **Implementar → Nueva implementación → Tipo: Aplicación web**:
   - Ejecutar como: **Yo** (la cuenta del club)
   - Quién tiene acceso: **Cualquier usuario**
   - Copiar la URL que termina en `/exec`.

   > La URL es pública, pero sin la clave secreta no devuelve nada ni acepta pedidos. La clave vive solo en Vercel; el navegador del comprador nunca la ve.
6. En Vercel (o en `web/.env.local` para probar en tu compu) cargar:
   ```
   APPS_SCRIPT_URL=https://script.google.com/macros/s/XXXX/exec
   APPS_SCRIPT_SECRET=la-clave-del-paso-3
   ```

> **Si `configurarPlanilla` falla con "Cannot read properties of null (reading 'getSheetByName')":** el script quedó como proyecto independiente, sin vincular a la planilla. Pasa si se lo crea desde script.google.com en vez de hacerlo desde Extensiones. Se arregla en **Configuración del proyecto → Propiedades de la secuencia de comandos**: agregar `SPREADSHEET_ID` con el ID de la planilla, que es la parte de su URL entre `/d/` y `/edit`. Después volver a ejecutar `configurarPlanilla`.

> Cada vez que se modifique `Code.gs` hay que ir a **Implementar → Administrar implementaciones → editar → Versión: nueva**. Si no, la web sigue usando la versión vieja.
>
> **Actualización de diciembre 2026:** si la planilla ya estaba funcionando, pegar el `Code.gs` nuevo y publicar una versión nueva. Con eso la web muestra en el carrito el porcentaje de seña de la pestaña Config (antes mostraba siempre 50%) y un pedido que se reenvía por un corte de conexión ya no se graba dos veces. No hace falta volver a ejecutar `configurarPlanilla`.
>
> **Columnas Detalle e Items en Pedidos:** después de pegar el `Code.gs` nuevo y publicar la versión, ejecutar **una vez** `configurarPlanilla`. Agrega las dos columnas al final de Pedidos y las completa también en los pedidos viejos. Se puede volver a ejecutar sin riesgo: no borra pedidos, productos ni la Config, y no cambia la clave secreta.

## 2. Pestaña Productos (una fila por producto **y talle**)

| SKU | Producto | Slug | Categoría | Talle | Precio | Precio_Socio | Stock_Inicial | Vendidas | Stock_Disponible | A_Pedido | Personalizable | Activo | Imagen_URL | Descripción | Orden |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| CAM26-S | Camiseta Titular 2026 | camiseta-titular-2026 | Camisetas | S | 45000 | 40500 | 5 | *(auto)* | *(auto)* | ☐ | ☑ | ☑ | link de Drive | Nueva armadura… | 1 |
| CAM26-M | Camiseta Titular 2026 | camiseta-titular-2026 | Camisetas | M | 45000 | 40500 | 8 | *(auto)* | *(auto)* | ☐ | ☑ | ☑ | | | 1 |
| GORRA-U | Gorra Oficial | gorra-oficial | Accesorios | Único | 18000 | 16200 | 10 | *(auto)* | *(auto)* | ☐ | ☐ | ☑ | link de Drive | | 3 |

- **SKU:** código único de cada talle (por ejemplo `CAM26-M`). No cambiarlo después de que haya pedidos con ese código.
- **Slug:** el mismo para todos los talles de un producto. Es la dirección en la web: `/tienda/camiseta-titular-2026`. Va en minúsculas, sin espacios ni acentos.
- **Precio_Socio:** si queda vacío, el socio paga el precio normal.
- **Vendidas** y **Stock_Disponible** son fórmulas: **no se editan**. Descuentan todos los pedidos menos los `CANCELADO`: una prenda queda reservada desde que entra el pedido.
- **A_Pedido ☑:** para prendas que se fabrican por tanda. Nunca se agotan.
- **Personalizable ☑:** el comprador puede pedir nombre y número.
- **Activo ☐:** oculta el producto de la web sin borrarlo.
- **Imagen_URL:** en Drive, clic derecho sobre la foto → Compartir → "Cualquier persona con el enlace" → Copiar enlace, y pegarlo acá. La web lo convierte sola. Se pueden poner varias fotos separadas por coma. Alcanza con cargarlas en la primera fila de cada producto.
- **Colores:** el stock negativo se pinta en **rojo** (se pidió de más, por ejemplo porque se bajó el `Stock_Inicial`: revisar). Cuando quedan 2 o menos, en **amarillo**. Las prendas `A_Pedido` no se pintan.
- **Reponer stock:** sumar las unidades nuevas al `Stock_Inicial`.

## 3. Pestaña Pedidos: el día a día del encargado

Cada pedido de la web entra como una fila nueva en **PENDIENTE_SEÑA** (amarillo), con un número `CACG-0001`, y ya reserva las prendas. El comprador tiene **3 horas** (`Horas_Vencimiento` en Config) para transferir y tocar **"Ya transferí la seña"** en la web. También manda el comprobante por WhatsApp con ese número.

1. Si el comprador avisa a tiempo, el pedido pasa solo a **PAGO_INFORMADO** (naranja) y llega un mail al encargado. Desde ahí **ya no vence**: espera a que el encargado revise la cuenta, aunque sea días después (por ejemplo, un pedido del domingo se revisa el lunes).
2. Llegó la transferencia: cambiar **Estado** a **SEÑADO** (verde). Si no llegó, a **CANCELADO**, y las prendas vuelven a la venta.
3. Si puso número de socio, comprobar que esté al día y tildar **Socio_Verificado**. Si no está al día, cobrarle la diferencia al precio normal.
4. Cuando retira la prenda: **ENTREGADO** (azul).
5. Si en 3 horas no avisó el pago, el sistema lo pasa solo a **CANCELADO** (rojo). Si después aparece el comprobante, se puede reactivar pasándolo a **PAGO_INFORMADO** o **SEÑADO** (no a PENDIENTE_SEÑA, porque se volvería a cancelar), siempre que quede stock.

La columna **Clave_Web** está oculta: es la clave con la que solo el navegador que hizo el pedido puede avisar el pago. No se toca.

Para saber qué compró cada uno no hace falta ir a otra pestaña: la columna **Detalle** muestra todo el pedido en una celda, por ejemplo `2x Camiseta Titular 2026 (L) [PRUEBA 10] | 1x Gorra Oficial` (entre corchetes, el nombre y número pedidos para estampar). La columna **Items** tiene un enlace "Ver ítems" que salta directo a la primera fila de ese pedido en la pestaña Items.

La pestaña **Items** tiene una fila por prenda y copia sola el estado del pedido. No hace falta tocarla; si se corrige algo ahí (un talle, una cantidad), el Detalle de Pedidos se actualiza solo.

## 4. Cuánto tardan los cambios en verse en la web

Los precios, fotos, stock y productos nuevos aparecen en la web en menos de 2 minutos aproximadamente. Los pedidos nuevos llegan a la planilla al instante.
