# Plantillas de WhatsApp

La app no le habla directo a Meta: manda a n8n un mensaje firmado y el flujo `n8n/enviar-mensaje.json` elige la plantilla. Estas son las 4 plantillas que hay que dar de alta y aprobar en **WhatsApp Manager → Plantillas de mensajes**.

- **Idioma:** Español (México), código `es_MX`.
- **Nombres:** exactamente como aparecen aquí; el flujo los busca por nombre.
- **Botón URL:** usa el tipo *Dinámico* con la base `https://TU-DOMINIO/{{1}}`. El flujo pone en `{{1}}` lo que va después del dominio (por ejemplo `demo/l/Xy7…`).
- Los ejemplos entre paréntesis son los que pide Meta para revisar la plantilla.

## Qué tipo de mensaje usa cada plantilla

| Tipo que manda la app | Plantilla |
|---|---|
| `otp` | `codigo_verificacion` |
| `confirmacion` | `confirmacion_cita` |
| `reprogramacion` | `confirmacion_cita` (confirma la nueva fecha y hora) |
| `recordatorio` | `recordatorio_cita` |
| `cancelacion` | `cita_cancelada` |

## 1. `codigo_verificacion`

- **Categoría:** Autenticación.
- **Texto:** el de Meta para autenticación (no se puede editar): `{{1}} es tu código de verificación. Por tu seguridad, no lo compartas.`
- **Opciones:** activa "Agregar recomendación de seguridad". Vencimiento del código: 10 minutos.
- **Botón:** *Copiar código*, texto `Copiar código`.
- **Variables:** `{{1}}` = código de 6 dígitos (`482913`).

## 2. `confirmacion_cita`

- **Categoría:** Utilidad.
- **Cuerpo:**

  ```
  Hola {{1}}, tu cita en {{2}} quedó confirmada: {{3}} a las {{4}} con {{5}}. Para cambiarla o cancelarla toca el botón.
  ```

- **Variables:** `{{1}}` nombre del cliente (`Carlos`), `{{2}}` barbería (`Barbería Don Memo`), `{{3}}` fecha (`jueves 11 de diciembre`), `{{4}}` hora (`5:30 pm`), `{{5}}` barbero (`Luis`).
- **Botón:** URL dinámica, texto `Ver mi cita`, URL `https://TU-DOMINIO/{{1}}` (ejemplo: `https://TU-DOMINIO/demo/l/abc123`).

## 3. `recordatorio_cita`

- **Categoría:** Utilidad.
- **Cuerpo:**

  ```
  Hola {{1}}, te recordamos tu cita en {{2}} mañana {{3}} a las {{4}} con {{5}}. ¿Nos confirmas?
  ```

- **Variables:** las mismas que `confirmacion_cita`.
- **Botones, en este orden** (el orden importa: el flujo los llena por posición):
  1. Respuesta rápida: `Confirmo`
  2. Respuesta rápida: `Cancelar`
  3. URL dinámica: `Ver mi cita`, URL `https://TU-DOMINIO/{{1}}`
- Al mandar el recordatorio, el flujo pone en cada respuesta rápida un dato oculto (`CONFIRMO:<id de la cita>` y `CANCELAR:<id de la cita>`). Cuando el cliente toca un botón, Meta lo regresa al flujo `entrantes` y la app actualiza la cita:
  - **Confirmo:** la cita queda marcada como confirmada por el cliente (palomita verde en la agenda) y se le contesta "¡Gracias por confirmar! Te esperamos."
  - **Cancelar:** la cita se cancela, el horario se libera y le llega `cita_cancelada`. Si ya pasó el límite de cancelación de la barbería, no se cancela y se le contesta que llame a la barbería.

## 4. `cita_cancelada`

- **Categoría:** Utilidad.
- **Cuerpo:**

  ```
  Hola {{1}}, tu cita en {{2}} del {{3}} a las {{4}} quedó cancelada. Cuando quieras, reserva otra.
  ```

- **Variables:** `{{1}}` nombre (`Carlos`), `{{2}}` barbería, `{{3}}` fecha, `{{4}}` hora.
- **Botón:** URL dinámica, texto `Reservar otra`, URL `https://TU-DOMINIO/{{1}}`. El flujo pone el link de la barbería (ejemplo: `demo`).

## Respuestas de texto libre

Las contestaciones a un botón ("¡Gracias por confirmar!…") se mandan como texto normal, sin plantilla. WhatsApp lo permite porque el cliente acaba de escribir (ventana de atención de 24 horas).

## Modo desarrollo

Con `WHATSAPP_MODO=consola` nada de esto se usa: la app imprime el mensaje en la terminal y en `/dev/mensajes` con el mismo texto que las plantillas.
