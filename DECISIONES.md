# Decisiones tomadas durante la construcción

Cada punto es una decisión que el documento del MVP dejaba abierta. Se eligió la opción más simple que cumple los criterios.

## Plataforma
1. **Next.js 16.5 con `cacheComponents: false`.** La plantilla de Next 16 trae Cache Components activado. Casi todas las páginas dependen de cookies (sesión de barbero o de cliente) o de datos en vivo de la agenda, así que se usa el render dinámico clásico y se evita envolver todo en `<Suspense>`.
2. **`proxy.ts` en lugar de `middleware.ts`.** Next 16 renombró la convención. Solo refresca la sesión de Supabase y protege `/app`.
3. **Supabase CLI como dependencia de desarrollo** (`npx supabase ...`), sin instalación global.

## Datos
4. **Domingo = 0** en `horarios.dia_semana` (igual que `Date.getDay()` de JavaScript).
5. **`bloqueos.barbero_id` admite null** para bloquear toda la barbería (por ejemplo, un día festivo).
6. **Las citas nuevas nacen `confirmada`.** El documento pide recordatorios de "citas confirmadas"; responder "Confirmo" en WhatsApp solo deja registro en `mensajes`. `pendiente` queda reservado para un flujo futuro de aprobación.
7. **"En silla" y "Sigue" se calculan por la hora**, no se guardan. Una cita confirmada cuya hora ya empezó se muestra "En silla"; la siguiente del barbero, "Sigue". El estado `en_curso` existe en el enum pero el MVP no lo exige.
8. **La regla de máximo 2 citas futuras y la reserva viven en la función `reservar_cita`** (bloquea la fila del cliente y deja que la restricción de exclusión resuelva la carrera por el horario).
9. **Rate limiting en Postgres** (`rate_eventos` + `rate_limit_consumir`), sin Redis: suficiente para el volumen de una barbería.
10. **Fotos de placeholder del seed:** `cortes.fotos` guarda rutas `placeholder/...` que la app sirve desde `/public/placeholders`, en vez de subir archivos falsos a Storage.
11. **Bucket público `publico`** para logos y fotos de barberos (no son datos personales de clientes).
12. **Un usuario pertenece a una sola barbería** (`miembros.user_id` único).

## Reserva del cliente
13. **El flujo de 3 pasos guarda su estado en la URL** (`?servicio=&barbero=&inicio=`). Así se puede regresar, compartir o recargar sin perder nada, y no hace falta estado en el servidor.
14. **Horario propio del barbero:** si un barbero tiene filas en `horarios`, solo trabaja los días que aparecen ahí (intersectadas con la barbería). Si no tiene ninguna, sigue el horario de la barbería.
15. **Sin día elegido, el paso 2 salta al primer día abierto con lugares libres** (de noche, "hoy" ya no tiene horarios).
16. **La sesión ligera recuerda las citas reservadas desde ese dispositivo** (`citas` dentro del JWT). Con sesión ligera solo se pueden ver y administrar esas citas; así, quien reserva con un número ajeno no ve las demás citas del dueño real.
17. **"¡Hola de nuevo!" solo devuelve el primer nombre y el número de cortes**, con rate limit por IP, para no exponer datos completos a quien teclea números al azar. El nombre de un cliente existente nunca se sobrescribe desde el formulario público.
18. **Reprogramar es un solo `UPDATE`** del rango y barbero: la restricción de exclusión lo valida de forma atómica, sin cancelar y recrear.
19. **Cancelar o reprogramar en línea respeta `cancelacion_limite_horas`**; dentro de ese plazo se pide llamar a la barbería.
20. **Los magic links se pueden reutilizar hasta que vencen** (7 días): cada mensaje trae uno y el cliente suele tocar mensajes viejos. `usado_en` registra el primer uso.
21. **Rate limit con `RATE_LIMIT=off`** solo fuera de producción, para que las pruebas e2e (que comparten IP) no se bloqueen. Si la base falla al consultar el límite, se permite la acción y se registra el error.
22. **El código OTP se guarda como HMAC con `SESSION_SECRET`**, no como hash simple: con 6 dígitos, un hash sin llave se revierte por fuerza bruta si se filtra la tabla.

## Identidad del cliente
23. **Pedir código para un número que no es cliente responde igual pero no manda nada.** Así el formulario no sirve para mandar WhatsApp a cualquiera ni para averiguar quién es cliente.
24. **Con sesión ligera, la pantalla de verificación manda el código en cuanto abre** (como en el diseño aprobado). Sin sesión, primero pide el número.
25. **Se agregó `/[slug]/mis-citas`** para el botón "Mis citas" de la barra inferior: con sesión verificada muestra todas las citas próximas; con sesión ligera, solo las reservadas desde ese dispositivo.
26. **Solo los códigos de 6 dígitos consumen uno de los 5 intentos**; un código con formato inválido se rechaza antes de tocar la base.

## Panel del barbero
27. **Login con contraseña o magic link** de Supabase Auth (`shouldCreateUser: false`: solo entran cuentas existentes o invitadas).
28. **Un barbero ve solo su agenda; el dueño ve "Todos" o filtra por barbero.** En la vista combinada no se calculan huecos libres (cada barbero tiene su horario).
29. **Etiqueta extra "Por cerrar"** para citas cuya hora ya pasó y que nadie marcó como Atendido o No vino; tocarla abre "Terminar cita".
30. **"Nuevo"** = el cliente no tiene ninguna cita atendida antes de esa cita.
31. **Realtime refresca la página del servidor** (`router.refresh()`) cuando cambia una cita de la barbería, y un reloj de 60 s mueve las etiquetas "En silla" y "Sigue". El canal se suscribe hasta que la sesión del barbero está cargada (como `anon` la revisión de RLS falla).
32. **Las fotos se suben desde el celular directo a Storage** (bucket privado `cortes`, políticas por barbería) en cuanto se toman, ya comprimidas; al guardar solo viaja la ruta. El `corte_id` se genera antes de subir para armar la ruta `barberia/cliente/corte/{frente|lado}.jpg`.
33. **La nota del corte es visible para el cliente por defecto**, con una casilla para ocultarla.
34. **Cita manual sin validar horario de la barbería**: el barbero decide (puede atender fuera de horario). Solo se valida que no se traslape con otra cita del mismo barbero. "Ahora" redondea a los 5 minutos anteriores.
35. **Bloqueos:** el barbero solo bloquea su propio horario; el dueño puede bloquear a cualquier barbero o a toda la barbería.

## Ajustes del dueño
36. **Solo el dueño entra a Ajustes** (la pestaña ni aparece para barberos; las páginas y las acciones vuelven a validar el rol, y RLS solo deja escribir al dueño).
37. **Horario propio del barbero = semana completa.** Si un barbero tiene horario propio, los días sin horas son días libres para él, y sus horas se cruzan con las de la barbería (nunca puede atender fuera del horario de la barbería por reserva en línea).
38. **Guardar un horario reemplaza la semana** (borra e inserta). No es atómico; si falla a la mitad se muestra el error y basta con guardar de nuevo. Se prefirió a una función SQL por simplicidad.
39. **Logo y fotos de barberos en el bucket público `publico`**, comprimidas en el celular a 512 px, con nombre aleatorio (sin caché vieja al cambiarlas).
40. **Invitar barbero:** el dueño primero crea al barbero y luego le manda la invitación a su correo (`inviteUserByEmail` desde el servidor). La cuenta se liga a ese barbero; si no se puede ligar, se borra la cuenta recién creada. Las plantillas de correo usan `token_hash` para que el link funcione aunque se abra en otro navegador o celular.
41. **Cambiar el link (slug)** se permite con aviso: el link anterior deja de funcionar.
42. **No se borran servicios ni barberos**, se ocultan (casilla "Visible"/"Activo") para no romper el historial.

## WhatsApp y n8n
43. **Firma de los GET internos:** un GET no tiene cuerpo, así que n8n manda `?ts=<segundos unix>` y `X-Firma` = HMAC del `ts`. La app rechaza firmas de más de 5 minutos (evita que una firma filtrada sirva para siempre). Los POST firman el cuerpo exacto, como pide la especificación.
44. **n8n valida la firma recalculando `JSON.stringify(body)`.** La app manda `JSON.stringify(payload)` sin espacios, así que el texto coincide. Se usa el nodo *Crypto* de n8n (no hace falta habilitar módulos de Node en los nodos Code).
45. **`recordatorios-pendientes` regresa el mensaje ya armado** (con un magic link nuevo por cita), y n8n lo manda a su propio webhook `enviar` para no duplicar la lógica de plantillas.
46. **Los botones del recordatorio llevan el id de la cita** (`CONFIRMO:<id>` / `CANCELAR:<id>`). La app solo acepta la respuesta si el celular que contesta es el del cliente de esa cita (compara los últimos 10 dígitos porque WhatsApp a veces manda el "521" heredado).
47. **"Confirmo" no cambia el estado** (la cita ya está confirmada): guarda `cliente_confirmo_en` y la agenda muestra una palomita verde. **"Cancelar" respeta el límite de cancelación**; si ya pasó, no cancela y se le contesta al cliente que llame a la barbería.
48. **Reprogramación usa la plantilla `confirmacion_cita`** (la especificación no pide una plantilla aparte). El texto de consola es el mismo para que el modo desarrollo refleje producción.
49. **Configuración de n8n por variables de entorno** (`$env`), con `N8N_BLOCK_ENV_ACCESS_IN_NODE=false`. Se eligió por ser más fácil de importar y desplegar que crear credenciales a mano.
50. **El webhook de Meta no valida `X-Hub-Signature-256`** todavía (n8n no expone el cuerpo crudo sin configuración extra). El riesgo es bajo: para cancelar hay que conocer el id de la cita y el celular del cliente. Queda en pendientes.

## Pulido y entrega
51. **Un manifest por barbería** (`/<slug>/manifest.webmanifest`): el cliente que "agrega a la pantalla de inicio" abre directo su barbería. El panel tiene el suyo con inicio en `/app`. No hay soporte offline (la especificación no lo pide); sin conexión aparece un aviso fijo.
52. **Íconos generados por script** (`scripts/generar-iconos.mjs`, con sharp) a partir del ícono de tijeras, para poder regenerarlos con otra marca.
53. **El script `nueva-barberia` copia servicios, horario y etiquetas del demo** y crea al dueño también como barbero (en barberías chicas el dueño corta). Si algo falla, borra lo creado.
54. **CI en GitHub Actions** con Supabase local en Docker: lint, tipos, unitarias, integración y e2e.
55. **Cada barbería es la responsable de los datos en su aviso de privacidad; el operador de la app es encargado.** El responsable, domicilio y contacto ARCO se guardan en `barberias` (columnas `privacidad_*`), se editan en Ajustes → Datos y se pueden pasar al script `nueva-barberia`. Mientras falte alguno, el aviso muestra que está incompleto en lugar de placeholders. El aviso ahora también explica las fotos, el plazo de conservación y el papel del encargado (versión `2026-12`).
