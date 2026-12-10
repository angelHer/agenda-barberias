import "server-only";
import { notFound } from "next/navigation";
import { cache } from "react";
import type { Horario } from "@/lib/disponibilidad";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { COLUMNAS_BARBERIA, type Barberia, type Barbero, type HorarioFila, type Servicio } from "./tipos";

/** Public barbershop data by slug (service role; returns only non-sensitive columns). */
export const barberiaPorSlug = cache(async (slug: string): Promise<Barberia | null> => {
  const { data } = await supabaseAdmin().from("barberias").select(COLUMNAS_BARBERIA).eq("slug", slug).maybeSingle();
  return (data as Barberia | null) ?? null;
});

/** For pages under /[slug]: layouts and pages render in parallel, so each must 404 on its own. */
export async function barberiaOFallar(slug: string): Promise<Barberia> {
  const barberia = await barberiaPorSlug(slug);
  if (!barberia) notFound();
  return barberia;
}

export const serviciosActivos = cache(async (barberiaId: string): Promise<Servicio[]> => {
  const { data } = await supabaseAdmin()
    .from("servicios")
    .select("id,nombre,duracion_min,precio_centavos,activo,orden")
    .eq("barberia_id", barberiaId)
    .eq("activo", true)
    .order("orden");
  return (data as Servicio[] | null) ?? [];
});

export const barberosActivos = cache(async (barberiaId: string): Promise<Barbero[]> => {
  const { data } = await supabaseAdmin()
    .from("barberos")
    .select("id,nombre,foto_url,activo,orden")
    .eq("barberia_id", barberiaId)
    .eq("activo", true)
    .order("orden");
  return (data as Barbero[] | null) ?? [];
});

export const horariosDe = cache(async (barberiaId: string): Promise<HorarioFila[]> => {
  const { data } = await supabaseAdmin()
    .from("horarios")
    .select("id,barbero_id,dia_semana,abre,cierra")
    .eq("barberia_id", barberiaId)
    .order("dia_semana")
    .order("abre");
  return (data as HorarioFila[] | null) ?? [];
});

export function aHorario(fila: HorarioFila): Horario {
  return { diaSemana: fila.dia_semana, abre: fila.abre.slice(0, 5), cierra: fila.cierra.slice(0, 5) };
}

export function horariosBarberia(filas: HorarioFila[]): Horario[] {
  return filas.filter((f) => f.barbero_id === null).map(aHorario);
}

export function horariosBarbero(filas: HorarioFila[], barberoId: string): Horario[] {
  return filas.filter((f) => f.barbero_id === barberoId).map(aHorario);
}
