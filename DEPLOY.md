# Deploy de PASTO

Next.js en **Vercel**, base de datos en **Neon** (proyecto `withered-snow-70557255`).

## 1. Vercel

1. Importá el repositorio de GitHub. La raíz del repo ya es la app: **Root Directory = `./`**, framework Next.js, Node 22.
2. Cargá las variables de entorno de la tabla de abajo en **Production** (y en **Preview** si querés probar ramas con otra base).
3. **`DATABASE_URL` tiene que estar disponible también en el build.** Las páginas de la tienda se generan con el catálogo de la base; sin la variable se generan con el catálogo de ejemplo.
4. Deploy. Cada push a `main` publica; cada rama o PR genera una vista previa.

## 2. Variables de entorno

| Variable                                              | Obligatoria          | Para qué                                                                                                                                                     |
| ----------------------------------------------------- | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URL`                                        | Sí                   | Conexión **con pooler** de Neon (host con `-pooler`). La usa la app.                                                                                         |
| `DATABASE_URL_UNPOOLED`                               | Para migrar          | Conexión **directa** de Neon. La usa `drizzle-kit` en tu máquina; no hace falta en Vercel.                                                                   |
| `APP_URL`                                             | Sí                   | URL pública, ej. `https://pasto.vercel.app`.                                                                                                                 |
| `TURNSTILE_SECRET_KEY`                                | **Sí en producción** | Sin ella el servidor rechaza todos los pedidos (a propósito).                                                                                                |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY`                      | Sí en producción     | Clave pública del captcha.                                                                                                                                   |
| `GOOGLE_MAPS_SERVER_KEY`                              | Recomendada          | Autocompletado y distancia por calle (Places y Routes). Sin ella el envío queda "a confirmar".                                                               |
| `AUTH_SECRET`, `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | Fase 7               | Google para clientes (`AUTH_SECRET` no se usa hoy). Redirect URI autorizada: `APP_URL/api/cuenta/google/callback`. El staff usa sesiones propias en la base. |
| `STORAGE_*`                                           | Fase 7               | Fotos de platos (almacenamiento compatible con S3).                                                                                                          |
| `CRON_SECRET`                                         | Fase 5               | Obligatorio: protege `/api/cron/abandoned-orders` (sin cron por ahora: se llama a mano). Sin él la tarea no corre.                                           |

Nunca subas `.env.local`: está en `.gitignore`. Las claves se cargan en Vercel, no en el repo.

## Ramas de Neon

| Rama         | Contenido                                                                        | Se usa en                    |
| ------------ | -------------------------------------------------------------------------------- | ---------------------------- |
| `production` | Solo el esquema. Sin catálogo ni ajustes hasta cargar los datos reales.          | Vercel **Production**        |
| `staging`    | Esquema, catálogo de ejemplo, agenda y un WhatsApp **falso** (`+5490000000000`). | Vercel **Preview** y pruebas |

Las cadenas de conexión de `staging` están en `.env.staging.local` (ignorado por Git). La agenda de ejemplo cubre unas 6 semanas desde la carga; después hay que generar más días (lo hará el backoffice en la Fase 5).

## Fotos de platos (Neon Object Storage)

Cada rama de Neon tiene su bucket público `platos` y su propio endpoint. Las fotos se suben desde el navegador con una URL firmada; en la base queda solo la clave (tabla `product_images`).

| Variable           | `staging`                                                              | `production`                                                           |
| ------------------ | ---------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| `STORAGE_ENDPOINT` | `https://br-gentle-night-b45yt53n.storage.c-6.us-east-2.aws.neon.tech` | `https://br-crimson-pine-b4j4sgz9.storage.c-6.us-east-2.aws.neon.tech` |
| `STORAGE_BUCKET`   | `platos`                                                               | `platos`                                                               |

1. En la consola de Neon (**Settings > Credentials**), parado en cada rama, creá una credencial con `storage:read` y `storage:write`. `STORAGE_ACCESS_KEY_ID` es el `token_id` y `STORAGE_SECRET_ACCESS_KEY` el `s3_secret_access_key`. Una credencial de `production` también escribe en `staging`: no la uses fuera de producción.
2. Cargá las cuatro variables en `.env.local` (staging) y en Vercel (Preview y Production). `STORAGE_ENDPOINT` y `STORAGE_BUCKET` tienen que estar también en el build.
3. Aplicá la migración (`npm run db:migrate`) en cada base **antes** de publicar el código: la tienda lee `product_images`.

El bucket acepta subidas desde cualquier origen (CORS por defecto); la URL firmada es lo que autoriza. Si se cancela después de un guardado fallido puede quedar un archivo sin usar.

## 3. Base de datos (Neon)

Desde tu máquina, con `DATABASE_URL_UNPOOLED` y `DATABASE_URL` en `.env.local`:

```bash
npm run db:migrate
```

Crea las tablas (migraciones de `drizzle/`). Después, los **ajustes** que habilitan la tienda. Sin `pasto_whatsapp` el checkout queda deshabilitado:

```sql
INSERT INTO settings (key, value) VALUES
  ('pasto_whatsapp', '"+549XXXXXXXXXX"'),
  ('store_address', '"Calle 123, Ciudad"'),
  ('store_location', '{"lat": -38.7183, "lng": -62.2663}'),
  ('fudo_url', '"https://..."')
ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value;
```

### Primer usuario del staff

El backoffice (`/admin`) no tiene registro público. El primer administrador se crea por línea de comandos, apuntando a la base que corresponda (la contraseña se pide por pantalla y no se muestra):

```bash
npm run staff:create ana@pasto.com ADMIN "Ana"
```

Para `staging`, anteponé `DATABASE_URL=<cadena de staging>`. Los usuarios de prueba (`admin@pasto.test`…) existen **solo** con `npm run dev:local`.

`npm run db:seed` carga el catálogo, los precios, los tramos de envío y la agenda **de ejemplo**. Sirve para una base de prueba (staging); para producción, cargá los platos y precios reales.

## 4. Antes de abrir al público

- [ ] Platos, precios, tramos de envío y franjas reales cargados.
- [ ] `pasto_whatsapp`, dirección y coordenadas del local en `settings`.
- [ ] Turnstile y Google Maps configurados.
- [ ] Textos legales (`/terminos`, `/privacidad`) reemplazados por los definitivos.
- [ ] Hacer un pedido de prueba de punta a punta y confirmar que llega a WhatsApp.
