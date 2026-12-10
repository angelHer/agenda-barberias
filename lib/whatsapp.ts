import "server-only";
import { env } from "@/lib/env";
import { firmar } from "@/lib/firma";
import { textoMensaje, type PayloadMensaje } from "@/lib/mensajes-texto";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type MensajeDev = { id: string; creadoEn: string; payload: PayloadMensaje; texto: string };
type Resultado = { ok: boolean; waMessageId?: string; error?: string };

const almacen = globalThis as typeof globalThis & { __mensajesDev?: MensajeDev[] };

/** Messages captured in console mode (dev only, in-memory). */
export function mensajesDev(): MensajeDev[] {
  return almacen.__mensajesDev ?? [];
}

function guardarDev(payload: PayloadMensaje): void {
  const texto = textoMensaje(payload);
  const lista = (almacen.__mensajesDev ??= []);
  lista.unshift({ id: crypto.randomUUID(), creadoEn: new Date().toISOString(), payload, texto });
  lista.splice(50);
  console.info(`\n[whatsapp:consola] ${payload.tipo} → ${payload.cliente.telefono}\n${texto}\n`);
}

async function enviarAN8n(payload: PayloadMensaje): Promise<Resultado> {
  const { N8N_WEBHOOK_URL, N8N_SHARED_SECRET } = env();
  if (!N8N_WEBHOOK_URL || !N8N_SHARED_SECRET) return { ok: false, error: "n8n no está configurado" };
  const cuerpo = JSON.stringify(payload);
  try {
    const r = await fetch(`${N8N_WEBHOOK_URL.replace(/\/$/, "")}/enviar`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Firma": firmar(cuerpo, N8N_SHARED_SECRET) },
      body: cuerpo,
      signal: AbortSignal.timeout(10_000),
    });
    const datos = (await r.json().catch(() => ({}))) as { ok?: boolean; wa_message_id?: string; error?: string };
    if (!r.ok || datos.ok === false) return { ok: false, error: datos.error ?? `n8n respondió ${r.status}` };
    return { ok: true, waMessageId: datos.wa_message_id };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Error de red" };
  }
}

/**
 * Sends a WhatsApp message through n8n (or prints it in console mode) and logs it in `mensajes`.
 * Never throws: a failed message must not break a booking.
 */
export async function enviarMensaje(
  payload: PayloadMensaje,
  ref: { barberiaId: string; clienteId?: string; citaId?: string },
): Promise<Resultado> {
  let resultado: Resultado;
  if (env().WHATSAPP_MODO === "consola") {
    guardarDev(payload);
    resultado = { ok: true };
  } else {
    resultado = await enviarAN8n(payload);
  }
  const { error } = await supabaseAdmin()
    .from("mensajes")
    .insert({
      barberia_id: ref.barberiaId,
      cliente_id: ref.clienteId ?? null,
      cita_id: ref.citaId ?? null,
      tipo: payload.tipo,
      estado: env().WHATSAPP_MODO === "consola" ? "consola" : resultado.ok ? "enviado" : "error",
      wa_message_id: resultado.waMessageId ?? null,
      error: resultado.error ?? null,
    });
  if (error) console.error("[whatsapp] no se pudo registrar el mensaje", error.message);
  if (!resultado.ok) console.error("[whatsapp] envío fallido", resultado.error);
  return resultado;
}
