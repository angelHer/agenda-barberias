import type { EstadoCita } from "@/lib/datos/tipos";

export type CitaAgenda = {
  id: string;
  clienteId: string;
  cliente: string;
  servicio: string;
  duracionMin: number;
  barbero: string;
  barberoId: string;
  inicio: Date;
  fin: Date;
  estado: EstadoCita;
  /** First visit: the client has no attended appointment before this one. */
  nuevo: boolean;
  /** Tapped "Confirmo" on the WhatsApp reminder. */
  confirmo?: boolean;
};

export type BloqueoAgenda = { id: string; inicio: Date; fin: Date; motivo: string };

export type Etiqueta = "Atendido" | "En silla" | "Sigue" | "Nuevo" | "No vino" | "Por cerrar" | "";

export type Fila =
  | { tipo: "cita"; inicio: Date; cita: CitaAgenda; etiqueta: Etiqueta; enCurso: boolean; destino: "terminar" | "ficha" }
  | { tipo: "libre"; inicio: Date; fin: Date; minutos: number }
  | { tipo: "bloqueo"; inicio: Date; fin: Date; motivo: string };

export type Resumen = { citas: number; huecos: number; nuevos: number };

const ACTIVOS: EstadoCita[] = ["pendiente", "confirmada", "en_curso"];
const MIN = 60_000;

function etiquetaDe(c: CitaAgenda, ahora: Date, siguienteId: string | undefined): { etiqueta: Etiqueta; enCurso: boolean } {
  if (c.estado === "atendida") return { etiqueta: "Atendido", enCurso: false };
  if (c.estado === "no_asistio") return { etiqueta: "No vino", enCurso: false };
  if (c.inicio <= ahora && ahora < c.fin) return { etiqueta: "En silla", enCurso: true };
  if (c.fin <= ahora) return { etiqueta: "Por cerrar", enCurso: false };
  if (c.id === siguienteId) return { etiqueta: "Sigue", enCurso: false };
  return { etiqueta: c.nuevo ? "Nuevo" : "", enCurso: false };
}

function redondearArriba(fecha: Date, pasoMin: number): Date {
  const paso = pasoMin * MIN;
  return new Date(Math.ceil(fecha.getTime() / paso) * paso);
}

/** Free gaps inside working hours, minus appointments and blocks, from now on. */
function huecos(
  horario: [Date, Date][],
  ocupados: { inicio: Date; fin: Date }[],
  ahora: Date,
  minimoMin: number,
): { inicio: Date; fin: Date }[] {
  const desde = redondearArriba(ahora, 15);
  const orden = [...ocupados].sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
  const resultado: { inicio: Date; fin: Date }[] = [];
  for (const [abre, cierra] of horario) {
    let cursor = abre > desde ? abre : desde;
    for (const o of orden) {
      if (o.fin <= cursor || o.inicio >= cierra) continue;
      if (o.inicio > cursor) resultado.push({ inicio: cursor, fin: o.inicio < cierra ? o.inicio : cierra });
      if (o.fin > cursor) cursor = o.fin;
    }
    if (cursor < cierra) resultado.push({ inicio: cursor, fin: cierra });
  }
  return resultado.filter((h) => (h.fin.getTime() - h.inicio.getTime()) / MIN >= minimoMin);
}

/**
 * Builds the day timeline for the agenda. With `conHuecos` (a single barber) it also
 * shows free gaps; the combined owner view lists appointments and blocks only.
 */
export function construirLineaTiempo(e: {
  citas: CitaAgenda[];
  bloqueos: BloqueoAgenda[];
  horario: [Date, Date][];
  ahora: Date;
  conHuecos: boolean;
  huecoMinimoMin?: number;
}): { filas: Fila[]; resumen: Resumen } {
  const visibles = e.citas.filter((c) => c.estado !== "cancelada");
  const siguiente = visibles
    .filter((c) => ACTIVOS.includes(c.estado) && c.inicio > e.ahora)
    .sort((a, b) => a.inicio.getTime() - b.inicio.getTime())[0];

  const filas: Fila[] = visibles.map((cita) => {
    const { etiqueta, enCurso } = etiquetaDe(cita, e.ahora, siguiente?.id);
    const empezo = cita.inicio <= e.ahora && ACTIVOS.includes(cita.estado);
    return { tipo: "cita", inicio: cita.inicio, cita, etiqueta, enCurso, destino: empezo ? "terminar" : "ficha" };
  });
  for (const b of e.bloqueos) filas.push({ tipo: "bloqueo", inicio: b.inicio, fin: b.fin, motivo: b.motivo });

  let libres: { inicio: Date; fin: Date }[] = [];
  if (e.conHuecos) {
    const ocupados = [...visibles.filter((c) => c.estado !== "no_asistio"), ...e.bloqueos];
    libres = huecos(e.horario, ocupados, e.ahora, e.huecoMinimoMin ?? 30);
    for (const h of libres) {
      filas.push({ tipo: "libre", inicio: h.inicio, fin: h.fin, minutos: Math.round((h.fin.getTime() - h.inicio.getTime()) / MIN) });
    }
  }
  filas.sort((a, b) => a.inicio.getTime() - b.inicio.getTime());
  return {
    filas,
    resumen: { citas: visibles.length, huecos: libres.length, nuevos: visibles.filter((c) => c.nuevo).length },
  };
}
