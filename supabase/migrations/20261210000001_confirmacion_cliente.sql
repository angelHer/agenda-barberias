-- The client tapped "Confirmo" on the WhatsApp reminder.
alter table public.citas add column cliente_confirmo_en timestamptz;

-- Reminder lookup: confirmed appointments starting soon without a reminder.
create index citas_recordatorio_idx on public.citas (lower(rango)) where estado = 'confirmada' and recordatorio_enviado_en is null;
