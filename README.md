# Agenda para barberías

Reservas desde un link, recordatorios por WhatsApp e historial de cortes con fotos. El cliente reserva sin crear cuenta; el barbero maneja su día desde el celular.

- **Cliente:** `/<slug>` → servicio, barbero y horario → nombre y celular → listo. Puede cancelar o cambiar su cita y, verificando su número con un código, ver sus cortes anteriores.
- **Barbero:** `/app` → agenda del día o la semana en tiempo real, citas manuales, bloqueos, cerrar la cita con fotos y nota, ficha de cada cliente.
- **Dueño:** además, `/app/ajustes` → datos, servicios, horario, barberos e invitaciones, etiquetas y reglas de reserva.

Stack: Next.js 16 (App Router) · TypeScript · Tailwind 4 · Supabase (Postgres, Auth, Storage, Realtime, RLS) · n8n + WhatsApp Cloud API · Vitest · Playwright.

## Requisitos

- Node.js 24 y npm 11
- Docker (para Supabase local)
- Para WhatsApp real: una instancia de n8n y una cuenta de WhatsApp Business Cloud API

## Instalación local

```bash
npm install
npx supabase start          # levanta Postgres, Auth, Storage, Realtime y Mailpit en Docker
npx supabase status -o env  # muestra las llaves locales
cp .env.example .env.local  # llena las variables (ver abajo)
npm run db:reset            # aplica migraciones y carga el demo
npm run dev
```

Abre:

- Cliente: <http://localhost:3000/demo>
- Panel: <http://localhost:3000/login> — `dueno@demo.mx` o `luis@demo.mx`, contraseña `demo1234`
- Mensajes de WhatsApp en modo desarrollo: <http://localhost:3000/dev/mensajes>
- Correos (invitaciones, links de entrada): <http://127.0.0.1:54324> (Mailpit)
- Base de datos: <http://127.0.0.1:54323> (Supabase Studio)

### Variables de entorno de la app

| Variable | Para qué |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL de Supabase (`API_URL` en local) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Llave pública (`ANON_KEY`) |
| `SUPABASE_SERVICE_ROLE_KEY` | Llave de servicio (`SERVICE_ROLE_KEY`). **Solo servidor, nunca en el navegador** |
| `SESSION_SECRET` | Firma de las sesiones de cliente. Mínimo 32 caracteres: `openssl rand -base64 48` |
| `N8N_WEBHOOK_URL` | Base de los webhooks de n8n, p. ej. `https://n8n.tudominio.com/webhook` |
| `N8N_SHARED_SECRET` | Secreto compartido con n8n para la firma `X-Firma`: `openssl rand -hex 24` |
| `WHATSAPP_MODO` | `consola` (imprime los mensajes, no manda nada) o `n8n` |
| `NEXT_PUBLIC_APP_URL` | URL pública de la app, para los links de los mensajes |

### Pruebas

```bash
npm run lint && npm run typecheck
npm test                  # unitarias: disponibilidad, teléfonos, fechas, firmas…
npm run test:integration  # contra Supabase local: RLS y dos reservas al mismo tiempo
npm run test:e2e          # Playwright en un celular emulado (levanta su propio servidor en el puerto 3200)
```

Las pruebas e2e crean datos con nombres únicos, así que se pueden correr varias veces. Para empezar de cero: `npm run db:reset`.

## Supabase

- Las migraciones están en `supabase/migrations` y el demo en `supabase/seed.sql`.
- **Todas las tablas tienen RLS.** Un barbero solo ve datos de su barbería; los clientes no tienen cuenta y nunca leen la base directo: todo pasa por el servidor.
- Buckets de Storage: `cortes` (privado, fotos de cortes, solo con URL firmada de corta duración) y `publico` (logos y fotos de barberos).
- Después de cambiar el esquema: `npm run db:types` regenera `lib/supabase/database.types.ts`.

### Proyecto en la nube

1. Crea un proyecto en <https://supabase.com> (región cercana a México, p. ej. `us-east-1`).
2. Liga el repositorio y sube las migraciones:

   ```bash
   npx supabase login
   npx supabase link --project-ref TU_PROJECT_REF
   npx supabase db push
   ```

   No corras el seed en producción; crea barberías con el script (ver abajo).
3. En **Authentication → URL Configuration** pon tu dominio como *Site URL* y agrega `https://TU-DOMINIO/auth/callback` en *Redirect URLs*.
4. En **Authentication → Email Templates**, copia el contenido de `supabase/templates/invite.html` en *Invite user* y el de `supabase/templates/magic_link.html` en *Magic Link* (usan `token_hash` para que el link funcione aunque se abra en otro navegador).
5. Configura un SMTP propio en **Authentication → SMTP Settings**; el de Supabase tiene límites muy bajos.
6. En **Database → Publications** verifica que `supabase_realtime` incluya la tabla `citas` (la migración ya lo hace).

## n8n

La app nunca llama a Meta directo: le manda a n8n mensajes firmados y n8n habla con WhatsApp. Así se puede cambiar de proveedor sin tocar la app.

### Importar los flujos

En n8n: **Workflows → Import from File** y elige cada archivo de `n8n/`:

| Archivo | Qué hace |
|---|---|
| `enviar-mensaje.json` | Webhook `POST /webhook/enviar`: valida la firma, elige la plantilla y manda el mensaje. Responde `{ ok, wa_message_id }` |
| `recordatorios.json` | Cada 15 minutos pide a la app las citas de mañana (23–25 h), manda el recordatorio y avisa a la app |
| `entrantes.json` | Webhook de Meta `/webhook/whatsapp`: responde la verificación y, cuando el cliente toca "Confirmo" o "Cancelar", avisa a la app |

Activa (publica) los tres.

### Variables del servidor de n8n

Los flujos leen su configuración de variables de entorno de n8n:

| Variable | Valor |
|---|---|
| `N8N_SHARED_SECRET` | El mismo de la app |
| `N8N_WEBHOOK_URL` | El mismo de la app (el flujo de recordatorios llama a `enviar`) |
| `APP_URL` | URL pública de la app, sin `/` al final |
| `WHATSAPP_TOKEN` | Token permanente de un usuario del sistema de Meta |
| `WHATSAPP_PHONE_NUMBER_ID` | ID del número de WhatsApp |
| `WHATSAPP_VERIFY_TOKEN` | Un texto que tú inventas; el mismo que pondrás en Meta |
| `N8N_BLOCK_ENV_ACCESS_IN_NODE` | `false` (para que los nodos puedan leer las variables anteriores) |

Con Docker, por ejemplo:

```bash
docker run -d --name n8n -p 5678:5678 -v n8n_data:/home/node/.n8n \
  -e N8N_BLOCK_ENV_ACCESS_IN_NODE=false -e N8N_SHARED_SECRET=... -e N8N_WEBHOOK_URL=https://n8n.tudominio.com/webhook \
  -e APP_URL=https://agenda.tudominio.com -e WHATSAPP_TOKEN=... -e WHATSAPP_PHONE_NUMBER_ID=... -e WHATSAPP_VERIFY_TOKEN=... \
  -e WEBHOOK_URL=https://n8n.tudominio.com/ docker.n8n.io/n8nio/n8n
```

### Contrato entre la app y n8n

- **App → n8n:** `POST {N8N_WEBHOOK_URL}/enviar`, header `X-Firma` = HMAC-SHA256 (hex) del cuerpo con `N8N_SHARED_SECRET`. Cuerpo: `{ tipo, barberia, cliente: { nombre, telefono }, cita?, link?, codigo? }`.
- **n8n → app** (misma firma):
  - `GET /api/internal/recordatorios-pendientes?ts=<segundos unix>` — aquí se firma el valor de `ts`; vale 5 minutos.
  - `POST /api/internal/marcar-enviado` — `{ cita_id, ok, wa_message_id?, error? }`
  - `POST /api/internal/respuesta-cliente` — `{ payload: "CONFIRMO:<id>" | "CANCELAR:<id>", telefono, wa_message_id? }`. Responde `{ resultado, respuesta }`; si `respuesta` trae texto, n8n se lo contesta al cliente.

## WhatsApp Cloud API

1. En <https://developers.facebook.com> crea una app de tipo **Business** y agrega el producto **WhatsApp**.
2. En **WhatsApp → Configuración de la API** registra el número de la barbería y copia el **Phone number ID** (`WHATSAPP_PHONE_NUMBER_ID`).
3. En **Business Settings → Usuarios del sistema** crea un usuario del sistema, asígnale la app y genera un **token permanente** con los permisos `whatsapp_business_messaging` y `whatsapp_business_management` (`WHATSAPP_TOKEN`).
4. Da de alta y espera la aprobación de las 4 plantillas descritas en [`docs/plantillas-whatsapp.md`](docs/plantillas-whatsapp.md) (idioma `es_MX`).
5. En **WhatsApp → Configuración → Webhook**:
   - URL de devolución de llamada: `https://n8n.tudominio.com/webhook/whatsapp`
   - Token de verificación: el mismo `WHATSAPP_VERIFY_TOKEN`
   - Suscríbete al campo **messages**.
6. En la app cambia `WHATSAPP_MODO=n8n` y reinicia.

Prueba: reserva una cita con tu celular → llega la confirmación. Pide un código en "Ver mis cortes" → llega el OTP. Para probar el recordatorio sin esperar un día, crea una cita para mañana a esta misma hora; el siguiente ciclo de 15 minutos la manda. Toca "Cancelar" → la cita se cancela y el horario queda libre.

## Despliegue (Vercel + Supabase + n8n)

1. **Supabase:** sigue "Proyecto en la nube" arriba.
2. **n8n:** n8n Cloud o tu propio servidor (Docker, Railway, Render…). Importa los flujos y pon sus variables.
3. **Vercel:**
   - Importa el repositorio (framework Next.js; build `npm run build`).
   - Agrega las variables de entorno de la app con los valores de producción (`WHATSAPP_MODO=n8n`, `NEXT_PUBLIC_APP_URL=https://tu-dominio`).
   - Conecta tu dominio y vuelve a poner ese dominio en Supabase (Site URL y Redirect URLs) y en las plantillas de WhatsApp (botón URL).
4. Crea la primera barbería con el script apuntando a producción (abajo).

`/dev/mensajes` no existe en producción.

## Crear una barbería nueva (para un demo)

```bash
npm run nueva-barberia -- --nombre "Barbería Don Memo" --slug don-memo --email memo@correo.mx
# opcionales: --barbero "Memo"  --password "algo-seguro"
# aviso de privacidad: --responsable "Guillermo Ruiz"  --domicilio "Calle 5 #10, Pachuca"  --contacto "memo@correo.mx"
```

Crea la barbería con horario de martes a domingo de 10:00 a 20:00, los 5 servicios del demo, las etiquetas rápidas, un barbero y la cuenta del dueño (con contraseña generada si no das una). Al final imprime el link para clientes y los datos de entrada. Usa las variables de `.env.local`; para producción, exporta antes `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` y `NEXT_PUBLIC_APP_URL` del proyecto real.

Después, desde **Ajustes**, el dueño sube su logo, ajusta precios y horario e invita a sus barberos por correo.

Cada barbería es la **responsable** de los datos de sus clientes y aparece con su nombre, domicilio y contacto en `/<slug>/privacidad`. Si no se pasan esos datos al script, este avisa al final y el dueño los llena en **Ajustes → Datos**; mientras falten, el aviso muestra que está incompleto.

## Estructura

```
app/
  [slug]/            páginas del cliente (reserva, cita, verificar, mis cortes, privacidad)
  app/               panel del barbero y ajustes del dueño
  api/internal/      endpoints para n8n
  login, auth/       entrada del barbero
  dev/mensajes       visor de mensajes (solo desarrollo)
components/          cliente/, barbero/, ajustes/, ui/
lib/                 lógica de negocio: disponibilidad, reservas, OTP, sesiones, WhatsApp, validaciones
supabase/            migraciones, seed y plantillas de correo
n8n/                 flujos importables
scripts/             nueva-barberia, generar-iconos
tests/               unit/, integration/, e2e/
docs/                plantillas de WhatsApp y diseño de referencia
```

Las decisiones que no venían en la especificación están en [`DECISIONES.md`](DECISIONES.md). Lo que falta está en [`PENDIENTES.md`](PENDIENTES.md).
