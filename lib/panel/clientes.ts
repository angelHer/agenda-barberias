import "server-only";
import { differenceInCalendarDays, subDays } from "date-fns";
import { parsearRango } from "@/lib/fechas";
import type { supabaseServidor } from "@/lib/supabase/server";

type Db = Awaited<ReturnType<typeof supabaseServidor>>;

export type Indicadores = { visitas: number; cadaDias: number | null; faltas: number; faltas90: number; alertaFaltas: boolean };

/** Average days between attended visits. */
export function promedioEntreVisitas(fechas: Date[]): number | null {
  if (fechas.length < 2) return null;
  const orden = [...fechas].sort((a, b) => a.getTime() - b.getTime());
  let total = 0;
  for (let i = 1; i < orden.length; i++) total += differenceInCalendarDays(orden[i], orden[i - 1]);
  return Math.round(total / (orden.length - 1));
}

/** "3 sem" · "12 días" · "2 meses" */
export function textoFrecuencia(dias: number | null): string {
  if (dias === null) return "—";
  if (dias < 14) return `${dias} ${dias === 1 ? "día" : "días"}`;
  if (dias < 60) return `${Math.round(dias / 7)} sem`;
  return `${Math.round(dias / 30)} meses`;
}

export const UMBRAL_FALTAS = 3;

export async function indicadoresCliente(db: Db, barberiaId: string, clienteId: string, ahora = new Date()): Promise<Indicadores> {
  const { data } = await db
    .from("citas")
    .select("rango,estado")
    .eq("barberia_id", barberiaId)
    .eq("cliente_id", clienteId)
    .in("estado", ["atendida", "no_asistio"]);
  const filas = (data ?? []).map((f) => ({ estado: f.estado, inicio: parsearRango(f.rango as string).inicio }));
  const atendidas = filas.filter((f) => f.estado === "atendida").map((f) => f.inicio);
  const faltas = filas.filter((f) => f.estado === "no_asistio");
  const desde = subDays(ahora, 90);
  const faltas90 = faltas.filter((f) => f.inicio >= desde).length;
  return {
    visitas: atendidas.length,
    cadaDias: promedioEntreVisitas(atendidas),
    faltas: faltas.length,
    faltas90,
    alertaFaltas: faltas90 >= UMBRAL_FALTAS,
  };
}

/** Clients with 3+ no-shows in the last 90 days, for the list badge. */
export async function clientesConFaltas(db: Db, barberiaId: string, ahora = new Date()): Promise<Set<string>> {
  const { data } = await db
    .from("citas")
    .select("cliente_id")
    .eq("barberia_id", barberiaId)
    .eq("estado", "no_asistio")
    .overlaps("rango", `[${subDays(ahora, 90).toISOString()},${ahora.toISOString()}]`);
  const conteo = new Map<string, number>();
  for (const f of data ?? []) conteo.set(f.cliente_id, (conteo.get(f.cliente_id) ?? 0) + 1);
  return new Set([...conteo].filter(([, n]) => n >= UMBRAL_FALTAS).map(([id]) => id));
}
