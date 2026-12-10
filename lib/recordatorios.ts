import "server-only";
import { COLUMNAS_BARBERIA, type Barberia } from "@/lib/datos/tipos";
import { aDetalle, SELECT_CITA, type FilaCita } from "@/lib/citas-cliente";
import { textoMensaje, type PayloadMensaje } from "@/lib/mensajes-texto";
import { payloadCita } from "@/lib/servicio-reserva";
import { ventanaRecordatorio } from "@/lib/respuesta-whatsapp";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type Recordatorio = { cita_id: string; barberia_id: string; cliente_id: string; payload: PayloadMensaje; texto: string };

/** Confirmed appointments starting in 23–25 h without a reminder, across all barbershops. */
export async function recordatoriosPendientes(ahora = new Date(), limite = 100): Promise<Recordatorio[]> {
  const { desde, hasta } = ventanaRecordatorio(ahora);
  const { data, error } = await supabaseAdmin()
    .from("citas")
    .select(`${SELECT_CITA}, barberia_id, barberia:barberias(${COLUMNAS_BARBERIA})`)
    .eq("estado", "confirmada")
    .is("recordatorio_enviado_en", null)
    .overlaps("rango", `[${desde.toISOString()},${hasta.toISOString()})`)
    .limit(limite);
  if (error) throw new Error(error.message);
  const filas = (data ?? []) as unknown as (FilaCita & { barberia_id: string; barberia: Barberia | null })[];
  const lista: Recordatorio[] = [];
  for (const f of filas) {
    const cita = aDetalle(f);
    // overlaps() also returns appointments that started just before the window.
    if (!f.barberia || cita.inicio < desde) continue;
    const payload = await payloadCita("recordatorio", f.barberia, cita);
    lista.push({ cita_id: f.id, barberia_id: f.barberia_id, cliente_id: f.cliente_id, payload, texto: textoMensaje(payload) });
  }
  return lista;
}
