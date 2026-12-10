import "server-only";
import { addMinutes, differenceInMinutes } from "date-fns";
import { elegirBarbero, fechaLocal } from "@/lib/disponibilidad";
import { fechaLarga, hora } from "@/lib/fechas";
import { crearMagicLink } from "@/lib/magic-links";
import type { PayloadMensaje, TipoMensaje } from "@/lib/mensajes-texto";
import { CUALQUIERA, consultarSlots } from "@/lib/reservas";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { enviarMensaje } from "@/lib/whatsapp";
import type { CitaDetalle } from "./citas-cliente";
import type { Barberia, Servicio } from "./datos/tipos";

export const MENSAJES_ERROR = {
  ocupado: "Ese horario se acaba de ocupar, elige otro.",
  limite: "Ya tienes 2 citas próximas en esta barbería. Cancela o reprograma una para apartar otra.",
  servicio: "Ese servicio ya no está disponible. Elige otro.",
  generico: "Algo salió mal al apartar tu lugar. Intenta de nuevo en un momento.",
  limiteCancelar: (horas: number) =>
    `Ya no se puede cambiar en línea: faltan menos de ${horas} ${horas === 1 ? "hora" : "horas"}. Llama a la barbería.`,
} as const;

export type ResultadoReserva = { ok: true; citaId: string; barberoId: string } | { ok: false; error: string; refrescar?: boolean };

const esExclusion = (e: { code?: string } | null) => e?.code === "23P01";

/** Free barbers at exactly `inicio`, ordered by who should get the booking first. */
async function candidatos(barberia: Barberia, servicio: Servicio, barberoId: string, inicio: Date, excluirCitaId?: string) {
  const fecha = fechaLocal(inicio, barberia.zona_horaria);
  const { slots, citasPorBarbero } = await consultarSlots({ barberia, servicio, barberoId, fecha, excluirCitaId });
  const slot = slots.find((s) => s.inicio.getTime() === inicio.getTime());
  if (!slot || slot.barberos.length === 0) return [];
  if (barberoId !== CUALQUIERA) return slot.barberos;
  const orden: string[] = [];
  const restantes = [...slot.barberos];
  while (restantes.length) {
    const elegido = elegirBarbero(restantes, citasPorBarbero) as string;
    orden.push(elegido);
    restantes.splice(restantes.indexOf(elegido), 1);
  }
  return orden;
}

/**
 * Revalidates availability on the server and books inside `reservar_cita` (one transaction).
 * The exclusion constraint settles races: the loser gets "Ese horario se acaba de ocupar".
 */
export async function reservar(p: {
  barberia: Barberia;
  servicio: Servicio;
  barberoId: string;
  inicio: Date;
  clienteId: string;
}): Promise<ResultadoReserva> {
  const lista = await candidatos(p.barberia, p.servicio, p.barberoId, p.inicio);
  if (lista.length === 0) return { ok: false, error: MENSAJES_ERROR.ocupado, refrescar: true };
  const fin = addMinutes(p.inicio, p.servicio.duracion_min);

  for (const barberoId of lista) {
    const { data, error } = await supabaseAdmin().rpc("reservar_cita", {
      p_barberia_id: p.barberia.id,
      p_cliente_id: p.clienteId,
      p_barbero_id: barberoId,
      p_servicio_id: p.servicio.id,
      p_inicio: p.inicio.toISOString(),
      p_fin: fin.toISOString(),
      p_precio_centavos: p.servicio.precio_centavos,
      p_origen: "web",
    });
    if (!error && data) return { ok: true, citaId: data, barberoId };
    if (error?.message.includes("LIMITE_CITAS")) return { ok: false, error: MENSAJES_ERROR.limite };
    if (!esExclusion(error)) {
      console.error("[reservar]", error?.message);
      return { ok: false, error: MENSAJES_ERROR.generico };
    }
  }
  return { ok: false, error: MENSAJES_ERROR.ocupado, refrescar: true };
}

/** Hours-before-start policy for client-side cancel/reschedule. */
export function dentroDeLimite(barberia: Barberia, inicio: Date, ahora: Date = new Date()): boolean {
  return differenceInMinutes(inicio, ahora) >= barberia.cancelacion_limite_horas * 60;
}

export async function cancelar(barberia: Barberia, cita: CitaDetalle, por: "cliente" | "barberia"): Promise<boolean> {
  const { data, error } = await supabaseAdmin()
    .from("citas")
    .update({ estado: "cancelada", cancelada_en: new Date().toISOString(), cancelada_por: por })
    .eq("barberia_id", barberia.id)
    .eq("id", cita.id)
    .in("estado", ["pendiente", "confirmada"])
    .select("id");
  if (error) console.error("[cancelar]", error.message);
  return !error && (data?.length ?? 0) > 0;
}

export async function reprogramar(p: {
  barberia: Barberia;
  servicio: Servicio;
  cita: CitaDetalle;
  barberoId: string;
  inicio: Date;
}): Promise<ResultadoReserva> {
  const lista = await candidatos(p.barberia, p.servicio, p.barberoId, p.inicio, p.cita.id);
  if (lista.length === 0) return { ok: false, error: MENSAJES_ERROR.ocupado, refrescar: true };
  const fin = addMinutes(p.inicio, p.servicio.duracion_min);
  for (const barberoId of lista) {
    // A single UPDATE: the exclusion constraint checks the new range atomically.
    const { data, error } = await supabaseAdmin()
      .from("citas")
      .update({
        barbero_id: barberoId,
        rango: `[${p.inicio.toISOString()},${fin.toISOString()})`,
        recordatorio_enviado_en: null,
      })
      .eq("barberia_id", p.barberia.id)
      .eq("id", p.cita.id)
      .in("estado", ["pendiente", "confirmada"])
      .select("id");
    if (!error && data?.length) return { ok: true, citaId: p.cita.id, barberoId };
    if (!error) return { ok: false, error: MENSAJES_ERROR.generico };
    if (!esExclusion(error)) {
      console.error("[reprogramar]", error.message);
      return { ok: false, error: MENSAJES_ERROR.generico };
    }
  }
  return { ok: false, error: MENSAJES_ERROR.ocupado, refrescar: true };
}

/** Builds and sends an appointment message with a fresh magic link. */
/** Builds the message for an appointment, with a fresh magic link to manage it. */
export async function payloadCita(tipo: TipoMensaje, barberia: Barberia, cita: CitaDetalle): Promise<PayloadMensaje> {
  const link = await crearMagicLink({ barberiaId: barberia.id, slug: barberia.slug, clienteId: cita.clienteId, citaId: cita.id });
  return {
    tipo,
    barberia: { nombre: barberia.nombre, slug: barberia.slug, telefono: barberia.telefono },
    cliente: { nombre: cita.cliente, telefono: cita.telefono },
    cita: {
      id: cita.id,
      fecha: fechaLarga(cita.inicio, barberia.zona_horaria),
      hora: hora(cita.inicio, barberia.zona_horaria),
      barbero: cita.barbero,
      servicio: cita.servicio,
    },
    link,
  };
}

export async function notificarCita(tipo: TipoMensaje, barberia: Barberia, cita: CitaDetalle): Promise<PayloadMensaje> {
  const payload = await payloadCita(tipo, barberia, cita);
  await enviarMensaje(payload, { barberiaId: barberia.id, clienteId: cita.clienteId, citaId: cita.id });
  return payload;
}
