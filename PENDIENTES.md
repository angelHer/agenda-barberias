# Pendientes conocidos e ideas después del MVP

## Antes de un cliente real

- **Probar WhatsApp con credenciales reales de Meta.** Los flujos de n8n se importaron y probaron en n8n 3.5.5 (firma, plantillas, errores y verificación del webhook), pero sin token ni plantillas aprobadas no se ha visto llegar un mensaje real.
- **Revisar el aviso de privacidad con un abogado:** cada barbería ya llena su responsable, domicilio y contacto en Ajustes → Datos, pero falta confirmar el texto contra la ley vigente (reformada en 2025), incluido el plazo de 20 días hábiles para ARCO y si las fotos de la cara cuentan como dato sensible.
- **Validar `X-Hub-Signature-256` en el webhook de Meta** (flujo `entrantes`). Hoy el riesgo es bajo porque la app exige que el celular coincida con la cita, pero conviene cerrarlo.
- **SMTP propio en Supabase** para invitaciones y links de entrada.
- **Rate limiting en la base:** la tabla `rate_eventos` crece sin límite; falta un job (pg_cron) que borre eventos viejos, igual que `otp_codigos` y `magic_tokens` vencidos.
- **Monitoreo:** errores del servidor y mensajes fallidos (`mensajes.estado = 'error'`) no avisan a nadie todavía.

## Limitaciones conocidas

- Guardar un horario semanal borra e inserta en dos pasos (no atómico). Si falla a la mitad, basta con guardar de nuevo.
- No se pueden borrar servicios ni barberos, solo ocultarlos.
- Los barberos invitados entran por link; si quieren contraseña, hoy no hay pantalla para ponerla.
- La vista "Todos" del dueño no muestra huecos libres (cada barbero tiene su horario).
- Una sola zona horaria por barbería (la columna existe, pero no hay selector en Ajustes).
- El modo consola guarda los mensajes en memoria del proceso: se pierden al reiniciar y no funciona con varias instancias.

## Ideas

- Lista de espera: avisar por WhatsApp cuando se libera un horario.
- Recordatorio para volver ("ya van 3 semanas desde tu último corte") usando el promedio de visitas de la ficha.
- Pagos o anticipo para clientes con faltas.
- Reportes del dueño: ingresos, ocupación por barbero, clientes nuevos vs. recurrentes.
- Varias sucursales por dueño.
- Fotos del corte compartibles con el cliente desde el panel.
- Soporte offline para el panel (cola de cierres de cita sin señal).
