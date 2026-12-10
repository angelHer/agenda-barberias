# agenda-barberia-mvp
Objective: build the MVP described in `PROMPT-agenda-barberias.md` (Next.js 16 + Supabase + n8n). Branch: main (new repo, commits per phase).
Delivery: single local repo, commits per phase. Tests: Vitest (unit), Playwright (e2e).

## Specs
- S1: Fase 1 base — "✅ `npm run dev` levanta; `supabase db reset` aplica migraciones y seed sin errores; una prueba confirma que un barbero de otra barbería no puede leer datos ajenos."
- S2: Fase 2 reserva — "✅ Un cliente nuevo reserva en menos de 30 segundos desde el celular. Dos reservas simultáneas al mismo horario: solo una gana. Las pruebas de disponibilidad pasan (horarios, bloqueos, traslapes, duración, "Cualquiera", días cerrados)."
- S3: Fase 3 identidad — "✅ Sin sesión verificada no se ve ninguna foto ni nota. El magic link vencido o reutilizado fuera de plazo muestra un mensaje claro y ofrece pedir código."
- S4: Fase 4 panel — "✅ El barbero cierra una cita con 2 fotos y nota en menos de 1 minuto desde el celular. Una cita creada por un cliente aparece en la agenda abierta sin recargar."
- S5: Fase 5 ajustes — "✅ Cambiar el horario o la duración de un servicio se refleja de inmediato en los horarios disponibles."
- S6: Fase 6 WhatsApp — "✅ Con `WHATSAPP_MODO=n8n` llegan la confirmación, el recordatorio y el OTP; tocar "Cancelar" en WhatsApp libera el horario."
- S7: Fase 7 pulido — "✅ Lighthouse móvil ≥ 90 en rendimiento y accesibilidad en las páginas del cliente. Las pruebas pasan en CI."
- Full detail: every section of `PROMPT-agenda-barberias.md` (read it whole). Visual reference: `docs/diseno/*.dc.html`.

## Tasks
- T1 (S1) Fase 1 base — inline — done (6ec190f area; RLS test 4/4)
- T2 (S2) Fase 2 reserva — inline — done (unit 43, integration 7, e2e 6)
- T3 (S3) Fase 3 identidad — inline — done (e2e identidad 5/5)
- T4 (S4) Fase 4 panel — inline — done (e2e panel 7/7; cierre con 2 fotos ~3 s)
- T5 (S5) Fase 5 ajustes — inline — done (e2e ajustes 4/4, invitación con link real)
- T6 (S6) Fase 6 WhatsApp/n8n — inline — done in code (e2e internos 3/3; flujos importados y probados en n8n 3.5.5 con firma real); entrega real pendiente de credenciales de Meta (externo)
- T7 (S7) Fase 7 pulido/entrega — inline — done (Lighthouse móvil cliente: rendimiento 90–99, accesibilidad 100; e2e estados 3/3; CI escrito, no ejecutado en GitHub)

## Log
- L1 (2026-12-09): "genera el proyecto descrito en @PROMPT-agenda-barberias.md tambien ya tienes cargado el artifact del diseño, si necesitas algo dime"
- L2: Next.js 16.5.1 scaffolded; `cacheComponents` disabled (see DECISIONES.md). Supabase CLI 3.5 local via docker.
