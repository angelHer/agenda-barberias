import "server-only";
import { parsearRango } from "@/lib/fechas";
import { supabaseAdmin } from "@/lib/supabase/admin";
import type { EstadoCita } from "./datos/tipos";

export type CitaDetalle = {
  id: string;
  clienteId: string;
  cliente: string;
  telefono: string;
  servicioId: string;
  servicio: string;
  duracionMin: number;
  barberoId: string;
  barbero: string;
  inicio: Date;
  fin: Date;
  estado: EstadoCita;
  precioCentavos: number;
};

export const SELECT_CITA =
  "id,cliente_id,barbero_id,servicio_id,rango,estado,precio_centavos, cliente:clientes(nombre,telefono_e164), servicio:servicios(nombre,duracion_min), barbero:barberos(nombre)";

export type FilaCita = {
  id: string;
  cliente_id: string;
  barbero_id: string;
  servicio_id: string;
  rango: unknown;
  estado: EstadoCita;
  precio_centavos: number;
  cliente: { nombre: string; telefono_e164: string } | null;
  servicio: { nombre: string; duracion_min: number } | null;
  barbero: { nombre: string } | null;
};

export function aDetalle(f: FilaCita): CitaDetalle {
  const { inicio, fin } = parsearRango(f.rango as string);
  return {
    id: f.id,
    clienteId: f.cliente_id,
    cliente: f.cliente?.nombre ?? "",
    telefono: f.cliente?.telefono_e164 ?? "",
    servicioId: f.servicio_id,
    servicio: f.servicio?.nombre ?? "",
    duracionMin: f.servicio?.duracion_min ?? 0,
    barberoId: f.barbero_id,
    barbero: f.barbero?.nombre ?? "",
    inicio,
    fin,
    estado: f.estado,
    precioCentavos: f.precio_centavos,
  };
}

/** Appointment by id, always scoped to the barbershop. */
export async function citaPorId(barberiaId: string, citaId: string): Promise<CitaDetalle | null> {
  const { data } = await supabaseAdmin()
    .from("citas")
    .select(SELECT_CITA)
    .eq("barberia_id", barberiaId)
    .eq("id", citaId)
    .maybeSingle();
  return data ? aDetalle(data as FilaCita) : null;
}

/** Upcoming active appointments of one client (scoped by barbershop and client). */
export async function proximasCitas(barberiaId: string, clienteId: string): Promise<CitaDetalle[]> {
  const { data } = await supabaseAdmin()
    .from("citas")
    .select(SELECT_CITA)
    .eq("barberia_id", barberiaId)
    .eq("cliente_id", clienteId)
    .in("estado", ["pendiente", "confirmada", "en_curso"])
    .order("rango");
  return ((data ?? []) as FilaCita[]).map(aDetalle).filter((c) => c.fin > new Date());
}
