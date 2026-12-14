# Web oficial — Club Atlético Compañía General

Sitio del club con tienda online. Está hecho con Next.js 16 y Tailwind, se publica en Vercel y usa Google Sheets como panel de administración de la tienda.

```
/            Inicio
/club        Disciplinas, instalaciones y contacto
/historia    Línea de tiempo desde 1922
/socios      Cómo asociarse y beneficios
/tienda      Catálogo (se lee de la planilla)
/tienda/[slug]    Detalle: talles, stock y personalización
/tienda/carrito   Carrito → pedido → seña → WhatsApp
/api/pedido       Valida el pedido y lo reenvía al Apps Script (con clave secreta)
```

## Desarrollo local

```bash
npm install
cp .env.example .env.local   # con USE_MOCK=1 usa un catálogo de ejemplo
npm run dev                  # http://localhost:3000
```

En modo demo los pedidos no se guardan: devuelven un número `DEMO-xxxx` y un alias de prueba.

## Conectar la planilla del club

Seguir [apps-script/README.md](apps-script/README.md). Ahí se crea la planilla, se publica el script y se obtienen `APPS_SCRIPT_URL` y `APPS_SCRIPT_SECRET`. Después, en `.env.local`, sacar `USE_MOCK=1` y cargar esas dos variables.

## Deploy en Vercel

1. Subir esta carpeta a un repositorio de GitHub.
2. En vercel.com: **Add New → Project**, importar el repo (si el repo es la carpeta `cacg`, poner Root Directory = `web`).
3. En **Environment Variables**, cargar `APPS_SCRIPT_URL` y `APPS_SCRIPT_SECRET`. No cargar `USE_MOCK`.
4. Deploy. Para usar un dominio propio: Settings → Domains.

## Cómo funciona el stock

- El pedido entra a la planilla como `PENDIENTE_SEÑA` y **no** descuenta stock.
- El encargado lo pasa a `SEÑADO` cuando recibe la transferencia. Ahí la fórmula de la planilla descuenta las unidades.
- La web toma el cambio en menos de 2 minutos aproximadamente: caché `catalogo` en `next.config.ts` más 60 s de caché en el Apps Script, que se borra al editar la planilla.
- Los pedidos sin seña se cancelan solos a las 24 hs.
- El precio y el stock **siempre** los recalcula el Apps Script. Lo que mande el navegador se ignora.

## Pendiente del club

- El escudo oficial en alta resolución. El de `components/Escudo.tsx` es un SVG provisorio.
- Las fotos de los productos, que se cargan como links de Drive en la planilla.
- Alias, CBU, precios y stock reales.
- Fotos del club para las páginas institucionales.
