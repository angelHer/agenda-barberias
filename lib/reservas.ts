import "server-only";
import { addDays, parseISO } from "date-fns";
import { fromZonedTime } from "date-fns-tz";
import {
  calcularDisponibilidad,
  type BarberoAgenda,
  type Intervalo,
  type Slot,
} from "@/lib/disponibilidad";
import { parsearRango, rangoPg } from "@/lib/fechas";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { barberosActivos, horariosBarberia, horariosBarbero, horariosDe } from "./datos/barberia";
import type { Barberia, Barbero, Servicio } from "./datos/tipos";

export const CUALQUIERA = "cualquiera";

export function limitesDelDia(fecha: string, zona: string): { inicio: Date; fin: Date } {
  const inicio = fromZonedTime(`${fecha}T00:00:00`, zona);
  const fin = fromZonedTime(`${isoDia(addDays(parseISO(fecha), 1))}T00:00:00`, zona);
  return { inicio, fin };
}

function isoDia(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

type Ocupacion = { porBarbero: Map<string, Intervalo[]>; citasPorBarbero: Record<string, number> };

/** Active appointments and blocks that touch the day, grouped by barber. */
export async function ocupacionDelDia(
  barberiaId: string,
  fecha: string,
  zona: string,
  barberoIds: string[],
  excluirCitaId?: string,
): Promise<Ocupacion> {
  const { inicio, fin } = limitesDelDia(fecha, zona);
  const rango = rangoPg(inicio, fin);
  const db = supabaseAdmin();
  const [citas, bloqueos] = await Promise.all([
    db
      .from("citas")
      .select("id,barbero_id,rango")
      .eq("barberia_id", barberiaId)
      .in("barbero_id", barberoIds)
      .not("estado", "in", "(cancelada,no_asistio)")
      .overlaps("rango", rango),
    db.from("bloqueos").select("barbero_id,rango").eq("barberia_id", barberiaId).overlaps("rango", rango),
  ]);

  const porBarbero = new Map<string, Intervalo[]>(barberoIds.map((id) => [id, []]));
  const citasPorBarbero: Record<string, number> = {};
  for (const c of (citas.data ?? []) as { id: string; barbero_id: string; rango: string }[]) {
    if (c.id === excluirCitaId) continue;
    porBarbero.get(c.barbero_id)?.push(parsearRango(c.rango));
    citasPorBarbero[c.barbero_id] = (citasPorBarbero[c.barbero_id] ?? 0) + 1;
  }
  for (const b of (bloqueos.data ?? []) as { barbero_id: string | null; rango: string }[]) {
    const intervalo = parsearRango(b.rango);
    if (b.barbero_id === null) for (const lista of porBarbero.values()) lista.push(intervalo);
    else porBarbero.get(b.barbero_id)?.push(intervalo);
  }
  return { porBarbero, citasPorBarbero };
}

export type ConsultaSlots = {
  barberia: Barberia;
  servicio: Servicio;
  barberoId: string; // a barber id or CUALQUIERA
  fecha: string;
  ahora?: Date;
  excluirCitaId?: string;
};

export type ResultadoSlots = { slots: Slot[]; barberos: Barbero[]; citasPorBarbero: Record<string, number> };

export async function consultarSlots(c: ConsultaSlots): Promise<ResultadoSlots> {
  const [todos, horarios] = await Promise.all([barberosActivos(c.barberia.id), horariosDe(c.barberia.id)]);
  const barberos = c.barberoId === CUALQUIERA ? todos : todos.filter((b) => b.id === c.barberoId);
  if (barberos.length === 0) return { slots: [], barberos, citasPorBarbero: {} };

  const ocupacion = await ocupacionDelDia(
    c.barberia.id,
    c.fecha,
    c.barberia.zona_horaria,
    barberos.map((b) => b.id),
    c.excluirCitaId,
  );
  const agenda: BarberoAgenda[] = barberos.map((b) => ({
    id: b.id,
    horarios: horariosBarbero(horarios, b.id),
    ocupados: ocupacion.porBarbero.get(b.id) ?? [],
  }));
  const slots = calcularDisponibilidad({
    fecha: c.fecha,
    zonaHoraria: c.barberia.zona_horaria,
    duracionMin: c.servicio.duracion_min,
    ahora: c.ahora ?? new Date(),
    anticipacionMinMinutos: c.barberia.anticipacion_min_minutos,
    ventanaMaxDias: c.barberia.ventana_max_dias,
    horariosBarberia: horariosBarberia(horarios),
    barberos: agenda,
  });
  return { slots, barberos, citasPorBarbero: ocupacion.citasPorBarbero };
}
