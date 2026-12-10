# Prompt: construir el MVP "Agenda para barberías"

## Tu rol

Eres un ingeniero full-stack senior. Vas a construir desde cero, de punta a punta, el MVP de una web app para que las barberías gestionen su agenda y el historial de cortes de sus clientes. El producto se va a presentar a barberos reales en México: tiene que funcionar de verdad, verse profesional y ser muy fácil de usar desde el celular.

Trabaja por fases (sección "Plan de trabajo"). Al inicio de cada fase escribe en pocas líneas qué vas a hacer; al terminarla, verifica los criterios de aceptación de esa fase antes de seguir. Si algo de este documento es ambiguo, elige la opción más simple que cumpla los criterios, anótala en `DECISIONES.md` y continúa; no te detengas a preguntar salvo que la decisión sea irreversible.

Todo el texto visible para el usuario va en **español de México**, con tuteo y tono cercano.

---

## 1. Qué es el producto

- **Cliente de la barbería:** reserva una cita desde un link (sin crear cuenta ni descargar nada), recibe confirmación y recordatorio por WhatsApp, y puede ver su historial de cortes con fotos y notas.
- **Barbero:** ve su agenda del día, registra citas de clientes que llegan sin cita, marca cada cita como atendida o "no vino", y guarda fotos y notas del corte. Consulta la ficha e historial de cada cliente.
- **Dueño de la barbería:** además de lo anterior, configura servicios, horarios y barberos.

La identidad del cliente es su **número de celular**. WhatsApp sirve para comprobar que el número es suyo.

### Dentro del MVP
Reservar, reprogramar y cancelar; confirmación y recordatorio por WhatsApp; verificación del cliente por código o link de WhatsApp; historial de cortes con fotos; agenda del barbero (día y semana); citas manuales; bloqueos de horario; cerrar cita con fotos, etiquetas y nota; ficha del cliente; configuración básica de la barbería; arquitectura multi-barbería (multi-tenant) desde el día uno.

### Fuera del MVP (no lo construyas)
Pagos o anticipos, programa de lealtad, inventario, comisiones, reportes financieros, bot conversacional con IA, varias sucursales por barbería, reseñas, app nativa, panel de super-admin.

---

## 2. Stack obligatorio

- **Next.js** (última versión estable, App Router) con **TypeScript** estricto.
- **Tailwind CSS** para estilos. Componentes propios; puedes usar primitivas accesibles sin estilo (por ejemplo Radix) si lo necesitas.
- **Supabase**: Postgres, Auth (solo para barberos), Storage (fotos), RLS en todas las tablas.
- **n8n** para la mensajería: envíos por **WhatsApp Business Cloud API** y tareas programadas (recordatorios).
- **PWA**: manifest e íconos para que barbero y cliente puedan "agregar a la pantalla de inicio". No hace falta soporte offline.
- Validación con **Zod**; fechas con **date-fns** y **date-fns-tz**; tokens y sesiones firmados con **jose**.
- Pruebas: **Vitest** para lógica pura y **Playwright** para los flujos críticos.
- Zona horaria del negocio: **America/Mexico_City**. Guarda todo en UTC (`timestamptz`) y muestra en la zona de la barbería.

Usa Server Components y Server Actions o Route Handlers. Nunca expongas la `service_role` key al navegador.

---

## 3. Diseño visual (respétalo)

Tenemos un diseño aprobado. Reprodúcelo con estos lineamientos:

**Dos ambientes**
- **Cliente:** claro y cálido.
- **Barbero:** modo oscuro (se usa dentro de la barbería, entre corte y corte).

**Colores**
| Token | Valor | Uso |
|---|---|---|
| `bone` | `#F4F1EA` | Fondo cliente |
| `ink` | `#16181D` | Texto principal cliente, botones primarios cliente |
| `muted` | `#5C5A55` | Texto secundario cliente |
| `line` | `#DDD6C8` | Bordes cliente |
| `surface` | `#FFFFFF` | Tarjetas cliente |
| `rust` | `#9E3F1C` | Acciones destructivas o "Cambiar" (cliente) |
| `night` | `#121418` | Fondo barbero |
| `night-card` | `#1E2128` | Tarjetas barbero |
| `night-line` | `#2A2E36` / `#3A3F48` | Bordes barbero |
| `night-text` | `#F2EFE8` | Texto barbero |
| `night-muted` | `#A19D95` | Texto secundario barbero |
| `amber` | `#E9A55B` | Acento: botón primario del barbero, cita "En silla", destacados (siempre con texto `#16181D` encima) |
| `wa-bg` / `wa-text` | `#E3EDE4` / `#2F6B45` | Avisos relacionados con WhatsApp |

**Tipografía:** encabezados en **Archivo** (600/800); textos en **Inter** (400/500/600), desde Google Fonts con `next/font`.

**Reglas:** mobile-first (diseñado a 390 px de ancho; en escritorio, contenido centrado con ancho máximo de ~480 px para cliente y layout de 2 columnas opcional para barbero). Áreas táctiles de al menos 44 px. Bordes redondeados de 12–16 px. Íconos de trazo (por ejemplo lucide-react), sin emojis. Contraste AA. Botones reales (`<button>`, `<a>`), inputs con `<label>`.

---

## 4. Pantallas y rutas

### Cliente (público), bajo `/[slug]` (el slug identifica a la barbería)

1. **`/[slug]` · Elegir servicio (paso 1 de 3).** Encabezado con logo, nombre, dirección y "Abierto hasta X". Barra de progreso de 3 pasos. Título "¿Qué te hacemos hoy?". Si hay sesión de cliente con historial: tarjeta oscura "Repetir mi último corte" (servicio · barbero · hace cuánto) que precarga servicio y barbero. Lista de servicios seleccionables (nombre, duración, precio). Botón fijo abajo "Elegir horario".
2. **`/[slug]/reservar/horario` · Barbero y horario (paso 2).** Avatares de barberos (incluye "Cualquiera"). Tira de los próximos 14 días (días cerrados deshabilitados). Cuadrícula de horarios disponibles en 3 columnas; los ocupados se ven tachados y deshabilitados. Resumen "Tu cita: Luis · Jue 10 · 5:30 pm". Botón "Continuar".
3. **`/[slug]/reservar/datos` · Tus datos (paso 3).** Tarjeta con el resumen de la cita y link "Cambiar". Campo de celular con prefijo +52 (10 dígitos), campo de nombre. Si el número ya existe en esa barbería, mostrar "¡Hola de nuevo, {nombre}!" y autollenar el nombre. Casilla obligatoria "Acepto recibir mensajes de la barbería por WhatsApp y el aviso de privacidad". Botón "Confirmar cita".
4. **`/[slug]/cita/[id]` · Cita confirmada.** Ícono de check, "Listo, {nombre}. Tu lugar está apartado.", detalle (servicio, barbero, fecha, hora, precio "pagas en la barbería"), vista previa del mensaje de WhatsApp, botones "Reprogramar", "Ver mis cortes" y "Cancelar cita". Esta misma pantalla sirve para administrar la cita cuando el cliente entra desde el link de WhatsApp.
5. **`/[slug]/verificar` · Verifica tu número.** "Confirma que eres tú", número enmascarado (771 ••• 0123), 6 casillas para el código (autoavance, pegado, `autocomplete="one-time-code"`), contador "Reenviar en 0:60", aviso "Más rápido: toca el link de cualquier mensaje que te mandó la barbería por WhatsApp". Si el cliente no tiene sesión, primero pedir el número.
6. **`/[slug]/mis-cortes` · Mis cortes** (requiere sesión verificada). Tarjeta "Próxima cita" con link "Cambiar". Historial: foto, servicio, fecha, barbero, nota visible para el cliente. Botón "Reservar lo mismo otra vez". Barra inferior: Reservar / Mis citas / Mis cortes.

### Barbero (privado), bajo `/app`

7. **`/login`**: correo + magic link de Supabase Auth (o contraseña). Un usuario puede pertenecer a una barbería.
8. **`/app` · Agenda del día.** Saludo, "Hoy, jueves 10", botón ámbar "+ Cita", selector Día/Semana, 3 contadores (citas, huecos libres, clientes nuevos). Línea de tiempo con: citas (nombre, servicio, duración, etiqueta de estado: Atendido, En silla, Sigue, Nuevo, No vino), huecos libres punteados con "+ Agendar", bloqueos rayados ("Comida · hasta las 2:00"). La cita en curso va resaltada con borde ámbar. Tocar una cita abre "Terminar cita" (si ya empezó) o la ficha del cliente. Vista Semana: columnas por día con conteo y lista compacta. El dueño puede filtrar por barbero. Se actualiza en tiempo real (Supabase Realtime) cuando entra o se cancela una cita.
9. **`/app/citas/nueva` · Cita manual** (hoja inferior o página): buscar cliente por nombre o celular, o crear uno (nombre + celular); servicio, barbero, fecha y hora (permitir "Ahora" para quien llega sin cita). Opción de enviar o no confirmación por WhatsApp.
10. **`/app/bloqueos`**: bloquear rangos de horario (comida, día libre) por barbero.
11. **`/app/citas/[id]/terminar` · Terminar cita.** Encabezado con cliente · servicio · hora (link a la ficha). Selector Atendido / No vino. Tarjeta "La vez pasada" con la nota y etiquetas del último corte. Dos espacios de foto (Frente, Lado) que abren la cámara del celular (`capture="environment"`), con compresión en el cliente antes de subir (máx. ~1600 px, JPEG ~0.8). Etiquetas rápidas configurables (Degradado bajo, Degradado medio, Máquina #1, Máquina #2, Tijera arriba, Barba perfilada, Sin navaja). Nota de texto. Botón ámbar "Guardar y siguiente cliente" que regresa a la agenda.
12. **`/app/clientes` y `/app/clientes/[id]` · Ficha del cliente.** Lista con búsqueda. Ficha: iniciales, nombre, teléfono, "cliente desde"; botones WhatsApp (abre `https://wa.me/52…`) y Agendar; 3 indicadores (visitas, cada cuánto regresa en promedio, faltas); tarjeta "Siempre recuerda" (nota fija editable); historial de cortes con fotos.
13. **`/app/ajustes`** (solo dueño): datos de la barbería (nombre, slug, dirección, teléfono, logo); servicios (nombre, duración, precio, activo, orden); horario semanal de la barbería; barberos (nombre, foto, horario propio, activo, invitar por correo); etiquetas rápidas; políticas (anticipación mínima, ventana máxima de reserva, horas límite para cancelar).

---

## 5. Identidad y seguridad

### Barberos
Supabase Auth. Tabla `miembros` liga `auth.users.id` con `barberia_id` y `rol` (`dueno` | `barbero`). Toda la data del panel se lee con el cliente de Supabase del usuario, protegida por **RLS**.

### Clientes (sin cuenta de Supabase Auth)
Implementa sesiones propias. El cliente nunca toca Supabase directo: todas sus lecturas y escrituras pasan por Server Actions o Route Handlers que usan la service role y **filtran siempre por `barberia_id` y `cliente_id` de la sesión**.

1. **Reservar no requiere verificación.** Al confirmar se busca o crea el cliente por `(barberia_id, telefono_e164)` y se crea la cita. Se guarda una cookie httpOnly **"sesión ligera"** (JWT firmado, 180 días) con `cliente_id`, `barberia_id` y `verificado: false`. Solo sirve para autollenar datos y mostrar "Repetir mi último corte" (servicio y barbero, sin fotos ni notas).
2. **Verificación por código:** se genera un OTP de 6 dígitos, se guarda **hasheado** con vencimiento de 10 minutos y máximo 5 intentos; se envía por WhatsApp con plantilla de autenticación vía n8n. Límite: 3 envíos por número cada 15 minutos. Al validarlo, la cookie pasa a `verificado: true` (30 días).
3. **Magic link en cada mensaje:** los mensajes de WhatsApp incluyen un link `/[slug]/l/[token]`. El token es aleatorio (32 bytes), se guarda hasheado, ligado a `cliente_id` y opcionalmente a `cita_id`, vence en 7 días. Abrirlo crea sesión verificada y redirige a la cita o a "Mis cortes".
4. Alguien que reserva con un número ajeno solo provoca que el dueño real reciba la confirmación y pueda cancelar.

### Reglas antiabuso
Máximo 2 citas futuras activas por cliente por barbería. Rate limit por IP y por teléfono en reservar, enviar OTP y verificar. Si un cliente acumula 3 "No vino" en 90 días, el dueño lo ve marcado en la ficha (no lo bloquees automáticamente).

### Fotos
Bucket privado `cortes`. Ruta `barberia_id/cliente_id/corte_id/{frente|lado}.jpg`. Se sirven con **URLs firmadas** de corta duración. Los barberos solo acceden a fotos de su barbería (políticas de Storage); el cliente, a las suyas vía servidor.

### Privacidad
Página `/[slug]/privacidad` con un aviso de privacidad base (LFPDPPP) con campos `[RESPONSABLE]`, `[DOMICILIO]`, `[CONTACTO]` para que la barbería lo complete. Guarda fecha y versión del consentimiento por cliente.

---

## 6. Modelo de datos (Postgres / Supabase)

Crea migraciones SQL versionadas en `supabase/migrations`. Mínimo:

- `barberias` (id, nombre, slug único, direccion, telefono, logo_url, zona_horaria default 'America/Mexico_City', anticipacion_min_minutos, ventana_max_dias, cancelacion_limite_horas, creado_en)
- `miembros` (id, barberia_id, user_id → auth.users, rol, barbero_id nullable)
- `barberos` (id, barberia_id, nombre, foto_url, activo, orden)
- `servicios` (id, barberia_id, nombre, duracion_min, precio_centavos, activo, orden)
- `horarios` (id, barberia_id, barbero_id nullable, dia_semana 0–6, abre time, cierra time). Si `barbero_id` es null es el horario de la barbería; el del barbero lo restringe.
- `bloqueos` (id, barberia_id, barbero_id, rango tstzrange, motivo)
- `clientes` (id, barberia_id, nombre, telefono_e164, nota_fija, consentimiento_wa_en, consentimiento_version, creado_en; **único (barberia_id, telefono_e164)**)
- `citas` (id, barberia_id, cliente_id, barbero_id, servicio_id, rango tstzrange, estado enum `pendiente|confirmada|en_curso|atendida|no_asistio|cancelada`, origen enum `web|manual`, precio_centavos, recordatorio_enviado_en, creado_en, cancelada_en, cancelada_por)
  - **Restricción de exclusión** (extensión `btree_gist`) para que un barbero no tenga dos citas activas traslapadas: `EXCLUDE USING gist (barbero_id WITH =, rango WITH &&) WHERE (estado NOT IN ('cancelada','no_asistio'))`.
- `cortes` (id, barberia_id, cita_id único, cliente_id, barbero_id, etiquetas text[], nota, nota_visible_cliente bool default true, fotos jsonb, creado_en)
- `etiquetas_rapidas` (id, barberia_id, texto, orden)
- `otp_codigos` (id, barberia_id, telefono_e164, codigo_hash, vence_en, intentos, usado_en)
- `magic_tokens` (id, barberia_id, cliente_id, cita_id nullable, token_hash, vence_en, usado_en)
- `mensajes` (id, barberia_id, cliente_id, cita_id, tipo, estado, wa_message_id, error, creado_en): bitácora de envíos

**RLS:** activada en todas las tablas. Los miembros solo ven y modifican filas de su `barberia_id`; las tablas de configuración solo las edita el `dueno`. Las tablas `otp_codigos`, `magic_tokens` y `mensajes` no son accesibles desde el cliente (solo service role). Agrega índices por `(barberia_id, barbero_id, rango)` y `(barberia_id, telefono_e164)`.

---

## 7. Disponibilidad

Función pura y probada (`lib/disponibilidad.ts`) que, dado barbería, barbero (o "cualquiera"), servicio y día, devuelve los horarios de inicio disponibles:

1. Intersección del horario de la barbería y el del barbero para ese día de la semana.
2. Resta bloqueos y citas activas.
3. Genera inicios cada 15 minutos donde quepa completa la duración del servicio.
4. Respeta anticipación mínima y ventana máxima.
5. Con "Cualquiera": une los horarios de todos los barberos activos y, al confirmar, asigna al barbero libre con menos citas ese día.

Al confirmar la reserva, revalida en el servidor dentro de una transacción; si la restricción de exclusión falla, devuelve "Ese horario se acaba de ocupar, elige otro" y refresca los horarios.

---

## 8. WhatsApp y n8n

La app **no** llama directo a la API de Meta: delega en n8n mediante webhooks firmados. Así el cliente final puede cambiar de proveedor sin tocar la app.

**De la app a n8n:** `POST {N8N_WEBHOOK_URL}/enviar` con header `X-Firma` (HMAC-SHA256 del cuerpo con `N8N_SHARED_SECRET`) y cuerpo `{ tipo, barberia, cliente: {nombre, telefono}, cita?, link?, codigo? }`. Tipos: `confirmacion`, `recordatorio`, `cancelacion`, `reprogramacion`, `otp`.

**De n8n a la app:** endpoints `app/api/internal/*` protegidos con la misma firma:
- `GET /api/internal/recordatorios-pendientes`: citas confirmadas que empiezan en 23–25 horas sin recordatorio enviado.
- `POST /api/internal/marcar-enviado`: registra en `mensajes` y en `citas.recordatorio_enviado_en`.
- `POST /api/internal/respuesta-cliente`: cuando el cliente toca un botón de la plantilla (`CONFIRMO` o `CANCELAR`), actualiza el estado de la cita.

**Flujos de n8n**, entregados como JSON importable en `/n8n`:
1. `enviar-mensaje`: webhook → validar firma → elegir plantilla → WhatsApp Cloud API → responder resultado.
2. `recordatorios`: cron cada 15 minutos → pedir pendientes → enviar → marcar.
3. `entrantes`: webhook de Meta (incluye la verificación del endpoint) → si es respuesta de botón, llamar `respuesta-cliente`.

**Plantillas** (documenta el texto exacto y la categoría para aprobarlas en Meta, en `docs/plantillas-whatsapp.md`):
- `codigo_verificacion` (autenticación): código de 6 dígitos.
- `confirmacion_cita` (utilidad): barbería, fecha, hora, barbero; botón URL con el magic link.
- `recordatorio_cita` (utilidad): botones de respuesta rápida "Confirmo" y "Cancelar", más botón URL.
- `cita_cancelada` (utilidad).

**Modo desarrollo:** si `WHATSAPP_MODO=consola`, la app no llama a n8n e imprime el mensaje (con link y código) en consola y en una página `/dev/mensajes`, solo disponible fuera de producción. Todo el flujo debe poder probarse sin WhatsApp real.

---

## 9. Estructura sugerida

```
app/
  [slug]/            páginas del cliente
  app/               panel del barbero
  login/
  api/internal/      endpoints para n8n
  dev/mensajes/      solo desarrollo
components/          ui/, cliente/, barbero/
lib/
  supabase/          clientes server/browser/admin
  disponibilidad.ts
  telefono.ts        normalizar a E.164 (+52)
  sesion-cliente.ts  JWT con jose
  whatsapp.ts        llamada firmada a n8n o modo consola
  validaciones/      esquemas Zod
supabase/
  migrations/
  seed.sql
n8n/                 flujos JSON
docs/
tests/               unit + e2e
```

---

## 10. Datos de ejemplo (seed)

Una barbería "Barbería Demo" (slug `demo`), horario mar–dom 10:00–20:00 (lunes cerrado); barberos Luis, Toño y Memo; servicios: Corte de cabello 40 min, Degradado (fade) 45 min, Arreglo de barba 30 min, Corte + barba 60 min, Corte infantil 30 min, con precios de ejemplo; 15 clientes con historial (varios cortes con notas y etiquetas; fotos de placeholder); citas para hoy y los próximos días en distintos estados; un usuario dueño `dueno@demo.mx` y uno barbero `luis@demo.mx`. Incluye un script para crear rápido una barbería nueva con su dueño (`npm run nueva-barberia -- --nombre "..." --slug ... --email ...`), porque el demo se personaliza para cada barbero al que se le presenta.

---

## 11. Variables de entorno

Documenta en `.env.example`: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `SESSION_SECRET`, `N8N_WEBHOOK_URL`, `N8N_SHARED_SECRET`, `WHATSAPP_MODO` (`consola` | `n8n`), `NEXT_PUBLIC_APP_URL`.

---

## 12. Plan de trabajo y criterios de aceptación

**Fase 1: base.** Proyecto, Tailwind con los tokens del punto 3, fuentes, layout cliente y barbero, Supabase local, migraciones, RLS y seed.
✅ `npm run dev` levanta; `supabase db reset` aplica migraciones y seed sin errores; una prueba confirma que un barbero de otra barbería no puede leer datos ajenos.

**Fase 2: reserva del cliente.** Pantallas 1 a 4, disponibilidad, creación de cliente o cita, sesión ligera, cancelar y reprogramar, mensajes en modo consola.
✅ Un cliente nuevo reserva en menos de 30 segundos desde el celular. Dos reservas simultáneas al mismo horario: solo una gana. Las pruebas de disponibilidad pasan (horarios, bloqueos, traslapes, duración, "Cualquiera", días cerrados).

**Fase 3: identidad del cliente.** OTP, magic links, pantallas 5 y 6, límites de intentos.
✅ Sin sesión verificada no se ve ninguna foto ni nota. El magic link vencido o reutilizado fuera de plazo muestra un mensaje claro y ofrece pedir código.

**Fase 4: panel del barbero.** Login, agenda día y semana con Realtime, cita manual, bloqueos, terminar cita con fotos, ficha del cliente.
✅ El barbero cierra una cita con 2 fotos y nota en menos de 1 minuto desde el celular. Una cita creada por un cliente aparece en la agenda abierta sin recargar.

**Fase 5: ajustes del dueño.** Pantalla 13 completa, invitación de barberos.
✅ Cambiar el horario o la duración de un servicio se refleja de inmediato en los horarios disponibles.

**Fase 6: WhatsApp real.** Integración con n8n, flujos JSON, plantillas documentadas, respuestas por botón.
✅ Con `WHATSAPP_MODO=n8n` llegan la confirmación, el recordatorio y el OTP; tocar "Cancelar" en WhatsApp libera el horario.

**Fase 7: pulido y entrega.** PWA, estados vacíos y de error, carga con skeletons, accesibilidad, pruebas e2e de los 3 flujos críticos (reservar, verificar y ver historial, terminar cita), README.
✅ Lighthouse móvil ≥ 90 en rendimiento y accesibilidad en las páginas del cliente. Las pruebas pasan en CI.

---

## 13. Entregables

1. Repositorio funcionando con todo lo anterior.
2. `README.md` en español: requisitos, instalación local, Supabase, n8n (importar flujos), configuración de WhatsApp Cloud API, despliegue (Vercel + Supabase + n8n) y cómo crear una barbería nueva para un demo.
3. `DECISIONES.md` con cada decisión que tomaste por tu cuenta.
4. `docs/plantillas-whatsapp.md`.
5. Lista final de pendientes conocidos o ideas para después del MVP.

## Reglas generales

- Nada de texto de relleno ni datos inventados en la interfaz de producción (el seed sí puede tener datos de ejemplo).
- Maneja todos los estados: cargando, vacío ("Aún no tienes cortes registrados"), error y sin conexión.
- Los mensajes de error son humanos y dicen qué hacer ("Ese horario se acaba de ocupar, elige otro").
- Código limpio y tipado, sin `any`, con funciones pequeñas; la lógica de negocio fuera de los componentes.
- Commits pequeños y descriptivos por fase.
