import "server-only";
import { addDays, parseISO } from "date-fns";
import { aHorario } from "@/lib/datos/barberia";
import { horarioDelDia, fechaLocal } from "@/lib/disponibilidad";
import { parsearRango, rangoPg } from "@/lib/fechas";
import { limitesDelDia } from "@/lib/reservas";
import { supabaseServidor } from "@/lib/supabase/server";
import type { Barbero, EstadoCita, HorarioFila } from "@/lib/datos/tipos";
import type { ContextoPanel } from "./contexto";
import { construirLineaTiempo, type BloqueoAgenda, type CitaAgenda, type Fila, type Resumen } from "./linea-tiempo";

type Db = Awaited<ReturnType<typeof supabaseServidor>>;

export const TODOS = "todos";

type FilaCita = {
  id: string;
  cliente_id: string;
  barbero_id: string;
  rango: unknown;
  estado: EstadoCita;
  cliente_confirmo_en: string | null;
  cliente: { nombre: string } | null;
  servicio: { nombre: string; duracion_min: number } | null;
  barbero: { nombre: string } | null;
};

export function isoDia(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Which barber the agenda shows: barbers always see their own; owners may pick or see all. */
export function barberoVisible(ctx: ContextoPanel, pedido: string | undefined, barberos: Barbero[]): string {
  if (ctx.rol === "barbero") return ctx.barberoId ?? TODOS;
  if (pedido && (pedido === TODOS || barberos.some((b) => b.id === pedido))) return pedido;
  return TODOS;
}

export async function barberosDelPanel(db: Db, barberiaId: string): Promise<Barbero[]> {
  const { data } = await db
    .from("barberos")
    .select("id,nombre,foto_url,activo,orden")
    .eq("barberia_id", barberiaId)
    .eq("activo", true)
    .order("orden");
  return data ?? [];
}

async function citasEnRango(db: Db, barberiaId: string, inicio: Date, fin: Date, barberoId: string): Promise<CitaAgenda[]> {
  let q = db
    .from("citas")
    .select("id,cliente_id,barbero_id,rango,estado,cliente_confirmo_en, cliente:clientes(nombre), servicio:servicios(nombre,duracion_min), barbero:barberos(nombre)")
    .eq("barberia_id", barberiaId)
    .overlaps("rango", rangoPg(inicio, fin))
    .neq("estado", "cancelada")
    .order("rango");
  if (barberoId !== TODOS) q = q.eq("barbero_id", barberoId);
  const { data } = await q;
  const filas = (data ?? []) as FilaCita[];

  // "Nuevo": no attended appointment before this one.
  const clienteIds = [...new Set(filas.map((f) => f.cliente_id))];
  const previas = new Map<string, Date>();
  if (clienteIds.length) {
    const { data: atendidas } = await db
      .from("citas")
      .select("cliente_id,rango")
      .eq("barberia_id", barberiaId)
      .eq("estado", "atendida")
      .in("cliente_id", clienteIds);
    for (const a of atendidas ?? []) {
      const ini = parsearRango(a.rango as string).inicio;
      const actual = previas.get(a.cliente_id);
      if (!actual || ini < actual) previas.set(a.cliente_id, ini);
    }
  }

  return filas.map((f) => {
    const { inicio: ini, fin: f2 } = parsearRango(f.rango as string);
    const primera = previas.get(f.cliente_id);
    return {
      id: f.id,
      clienteId: f.cliente_id,
      cliente: f.cliente?.nombre ?? "Cliente",
      servicio: f.servicio?.nombre ?? "",
      duracionMin: f.servicio?.duracion_min ?? Math.round((f2.getTime() - ini.getTime()) / 60000),
      barbero: f.barbero?.nombre ?? "",
      barberoId: f.barbero_id,
      inicio: ini,
      fin: f2,
      estado: f.estado,
      nuevo: !primera || primera >= ini,
      confirmo: Boolean(f.cliente_confirmo_en),
    };
  });
}

export type Dia = { fecha: string; filas: Fila[]; resumen: Resumen };

export async function cargarDia(ctx: ContextoPanel, fecha: string, barberoId: string): Promise<Dia> {
  const db = await supabaseServidor();
  const zona = ctx.barberia.zona_horaria;
  const { inicio, fin } = limitesDelDia(fecha, zona);
  const [citas, bloqueosRes, horariosRes] = await Promise.all([
    citasEnRango(db, ctx.barberia.id, inicio, fin, barberoId),
    db.from("bloqueos").select("id,barbero_id,rango,motivo").eq("barberia_id", ctx.barberia.id).overlaps("rango", rangoPg(inicio, fin)),
    db.from("horarios").select("id,barbero_id,dia_semana,abre,cierra").eq("barberia_id", ctx.barberia.id),
  ]);
  const bloqueos: BloqueoAgenda[] = (bloqueosRes.data ?? [])
    .filter((b) => barberoId === TODOS || b.barbero_id === null || b.barbero_id === barberoId)
    .map((b) => ({ id: b.id, motivo: b.motivo, ...parsearRango(b.rango as string) }));
  const horarios = (horariosRes.data ?? []) as HorarioFila[];
  const horario =
    barberoId === TODOS
      ? []
      : horarioDelDia({
          fecha,
          zonaHoraria: zona,
          horariosBarberia: horarios.filter((h) => h.barbero_id === null).map(aHorario),
          horariosBarbero: horarios.filter((h) => h.barbero_id === barberoId).map(aHorario),
        });
  const { filas, resumen } = construirLineaTiempo({ citas, bloqueos, horario, ahora: new Date(), conHuecos: barberoId !== TODOS });
  return { fecha, filas, resumen };
}

export type DiaSemana = { fecha: string; citas: CitaAgenda[] };

export async function cargarSemana(ctx: ContextoPanel, desde: string, barberoId: string): Promise<DiaSemana[]> {
  const db = await supabaseServidor();
  const zona = ctx.barberia.zona_horaria;
  const fechas = Array.from({ length: 7 }, (_, i) => isoDia(addDays(parseISO(desde), i)));
  const inicio = limitesDelDia(fechas[0], zona).inicio;
  const fin = limitesDelDia(fechas[6], zona).fin;
  const citas = await citasEnRango(db, ctx.barberia.id, inicio, fin, barberoId);
  return fechas.map((fecha) => ({ fecha, citas: citas.filter((c) => fechaLocal(c.inicio, zona) === fecha) }));
}
