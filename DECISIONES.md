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
