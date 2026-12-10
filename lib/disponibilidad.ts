import { addDays, addMinutes, differenceInCalendarDays, getDay, parseISO } from "date-fns";
import { formatInTimeZone, fromZonedTime } from "date-fns-tz";

export type Horario = { diaSemana: number; abre: string; cierra: string };
export type Intervalo = { inicio: Date; fin: Date };
export type BarberoAgenda = {
  id: string;
  /** The barber's own weekly hours. Empty = follows the barbershop's hours. */
  horarios: Horario[];
  /** Active appointments and blocks (including barbershop-wide blocks). */
  ocupados: Intervalo[];
};

export type EntradaDisponibilidad = {
  /** Local calendar day, yyyy-MM-dd, in the barbershop's time zone. */
  fecha: string;
  zonaHoraria: string;
  duracionMin: number;
  ahora: Date;
  anticipacionMinMinutos: number;
  ventanaMaxDias: number;
  horariosBarberia: Horario[];
  /** One barber, or every active barber for "Cualquiera". */
  barberos: BarberoAgenda[];
  pasoMin?: number;
};

/** A start time. `barberos` lists who is free; empty means taken (shown struck through). */
export type Slot = { inicio: Date; barberos: string[] };

type Rango = [number, number]; // minutes from local midnight

const aMinutos = (hhmm: string): number => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

const diaSemana = (fecha: string): number => getDay(parseISO(fecha));

function rangosDelDia(horarios: Horario[], dia: number): Rango[] {
  return horarios
    .filter((h) => h.diaSemana === dia)
    .map((h): Rango => [aMinutos(h.abre), aMinutos(h.cierra)])
    .sort((a, b) => a[0] - b[0]);
}

function intersectar(a: Rango[], b: Rango[]): Rango[] {
  const resultado: Rango[] = [];
  for (const [ai, af] of a) {
    for (const [bi, bf] of b) {
      const inicio = Math.max(ai, bi);
      const fin = Math.min(af, bf);
      if (fin > inicio) resultado.push([inicio, fin]);
    }
  }
  return resultado;
}

function horarioEfectivo(barbero: BarberoAgenda, barberia: Rango[], dia: number): Rango[] {
  if (barbero.horarios.length === 0) return barberia;
  return intersectar(barberia, rangosDelDia(barbero.horarios, dia));
}

const traslapa = (a: Intervalo, b: Intervalo) => a.inicio < b.fin && b.inicio < a.fin;
const dentro = (minuto: number, duracion: number, rangos: Rango[]) =>
  rangos.some(([i, f]) => minuto >= i && minuto + duracion <= f);

function aHora(minutos: number): string {
  const h = String(Math.floor(minutos / 60)).padStart(2, "0");
  const m = String(minutos % 60).padStart(2, "0");
  return `${h}:${m}`;
}

export function fechaLocal(fecha: Date, zonaHoraria: string): string {
  return formatInTimeZone(fecha, zonaHoraria, "yyyy-MM-dd");
}

function dentroDeVentana(fecha: string, ahora: Date, zonaHoraria: string, ventanaMaxDias: number): boolean {
  const dias = differenceInCalendarDays(parseISO(fecha), parseISO(fechaLocal(ahora, zonaHoraria)));
  return dias >= 0 && dias < ventanaMaxDias;
}

/**
 * Start times for a service on one day: barbershop ∩ barber hours, minus blocks and
 * active appointments, every 15 minutes where the whole service fits, honoring the
 * minimum notice and the booking window.
 */
export function calcularDisponibilidad(e: EntradaDisponibilidad): Slot[] {
  if (!dentroDeVentana(e.fecha, e.ahora, e.zonaHoraria, e.ventanaMaxDias)) return [];
  const dia = diaSemana(e.fecha);
  const barberia = rangosDelDia(e.horariosBarberia, dia);
  if (barberia.length === 0) return [];

  const paso = e.pasoMin ?? 15;
  const minimo = addMinutes(e.ahora, e.anticipacionMinMinutos);
  const efectivos = e.barberos.map((b) => ({ barbero: b, rangos: horarioEfectivo(b, barberia, dia) }));
  const slots: Slot[] = [];

  for (const [abre, cierra] of barberia) {
    const primero = Math.ceil(abre / paso) * paso;
    for (let minuto = primero; minuto + e.duracionMin <= cierra; minuto += paso) {
      const inicio = fromZonedTime(`${e.fecha}T${aHora(minuto)}:00`, e.zonaHoraria);
      if (inicio < minimo) continue;
      const cita: Intervalo = { inicio, fin: addMinutes(inicio, e.duracionMin) };
      const libres = efectivos
        .filter(({ barbero, rangos }) => dentro(minuto, e.duracionMin, rangos) && !barbero.ocupados.some((o) => traslapa(o, cita)))
        .map(({ barbero }) => barbero.id);
      slots.push({ inicio, barberos: libres });
    }
  }
  return slots;
}

/** "Cualquiera": the free barber with the fewest appointments that day; ties keep the given order. */
export function elegirBarbero(libres: string[], citasDelDia: Record<string, number>): string | null {
  let elegido: string | null = null;
  let menor = Number.POSITIVE_INFINITY;
  for (const id of libres) {
    const conteo = citasDelDia[id] ?? 0;
    if (conteo < menor) {
      menor = conteo;
      elegido = id;
    }
  }
  return elegido;
}

export type DiaReservable = { fecha: string; abierto: boolean };

/** The day strip: the next days inside the booking window, closed days disabled. */
export function diasReservables(e: {
  ahora: Date;
  zonaHoraria: string;
  ventanaMaxDias: number;
  horariosBarberia: Horario[];
}): DiaReservable[] {
  // parseISO yields local midnight; only calendar arithmetic happens here, so the host zone is irrelevant.
  const hoy = parseISO(fechaLocal(e.ahora, e.zonaHoraria));
  return Array.from({ length: e.ventanaMaxDias }, (_, i) => {
    const dia = addDays(hoy, i);
    return { fecha: isoLocal(dia), abierto: rangosDelDia(e.horariosBarberia, getDay(dia)).length > 0 };
  });
}

function isoLocal(dia: Date): string {
  const y = dia.getFullYear();
  const m = String(dia.getMonth() + 1).padStart(2, "0");
  const d = String(dia.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Working hours of one barber on a local date, as absolute instants (for the agenda). */
export function horarioDelDia(e: {
  fecha: string;
  zonaHoraria: string;
  horariosBarberia: Horario[];
  horariosBarbero: Horario[];
}): [Date, Date][] {
  const dia = diaSemana(e.fecha);
  const barberia = rangosDelDia(e.horariosBarberia, dia);
  const rangos = e.horariosBarbero.length ? intersectar(barberia, rangosDelDia(e.horariosBarbero, dia)) : barberia;
  return rangos.map(([i, f]): [Date, Date] => [
    fromZonedTime(`${e.fecha}T${aHora(i)}:00`, e.zonaHoraria),
    fromZonedTime(`${e.fecha}T${aHora(f)}:00`, e.zonaHoraria),
  ]);
}
