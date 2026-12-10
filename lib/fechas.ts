import { differenceInCalendarDays, formatDistanceStrict, parseISO } from "date-fns";
import { es } from "date-fns/locale";
import { formatInTimeZone, toZonedTime } from "date-fns-tz";

export const ZONA_DEFAULT = "America/Mexico_City";

const DIAS_CORTOS = ["Dom", "Lun", "Mar", "Mié", "Jue", "Vie", "Sáb"];
const DIAS_LARGOS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

/** "5:30 pm" */
export function hora(fecha: Date, zona: string): string {
  const z = toZonedTime(fecha, zona);
  const h = z.getHours();
  const m = String(z.getMinutes()).padStart(2, "0");
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${m} ${h < 12 ? "am" : "pm"}`;
}

/** "8 pm" / "7:30 pm" from "20:00" */
export function horaCorta(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}${m ? `:${String(m).padStart(2, "0")}` : ""} ${h < 12 ? "am" : "pm"}`;
}

/** "Jue 10" */
export function diaCorto(fecha: Date, zona: string): string {
  const z = toZonedTime(fecha, zona);
  return `${DIAS_CORTOS[z.getDay()]} ${z.getDate()}`;
}

/** "jueves 10" */
export function diaLargo(fecha: Date, zona: string): string {
  const z = toZonedTime(fecha, zona);
  return `${DIAS_LARGOS[z.getDay()]} ${z.getDate()}`;
}

/** "Jue 10 · 5:30 pm" */
export function fechaHoraCorta(fecha: Date, zona: string): string {
  return `${diaCorto(fecha, zona)} · ${hora(fecha, zona)}`;
}

/** "jueves 10 de dic" */
export function fechaLarga(fecha: Date, zona: string): string {
  const z = toZonedTime(fecha, zona);
  return `${DIAS_LARGOS[z.getDay()]} ${z.getDate()} de ${MESES[z.getMonth()]}`;
}

/** "12 mar 2026" */
export function fechaCompleta(fecha: Date, zona: string): string {
  return formatInTimeZone(fecha, zona, "d MMM yyyy", { locale: es }).replace(".", "");
}

/** Day-strip label parts from a yyyy-MM-dd local date. */
export function partesDia(fecha: string): { corto: string; numero: number } {
  const d = parseISO(fecha);
  return { corto: DIAS_CORTOS[d.getDay()], numero: d.getDate() };
}

/** "hace 3 semanas" */
export function haceCuanto(fecha: Date, ahora: Date = new Date()): string {
  const dias = differenceInCalendarDays(ahora, fecha);
  if (dias <= 0) return "hoy";
  if (dias === 1) return "ayer";
  if (dias < 7) return `hace ${dias} días`;
  if (dias < 30) {
    const semanas = Math.round(dias / 7);
    return semanas === 1 ? "hace 1 semana" : `hace ${semanas} semanas`;
  }
  return `hace ${formatDistanceStrict(fecha, ahora, { locale: es, roundingMethod: "round" })}`;
}

/** "$180" from centavos */
export function precio(centavos: number): string {
  const pesos = centavos / 100;
  return `$${pesos.toLocaleString("es-MX", { minimumFractionDigits: pesos % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
}

/** Parse a Postgres tstzrange like ["2026-12-10 17:30:00+00","2026-12-10 18:15:00+00") */
export function parsearRango(rango: string): { inicio: Date; fin: Date } {
  const [a, b] = rango.slice(1, -1).split(",").map(aIso);
  return { inicio: new Date(a), fin: new Date(b) };
}

function aIso(valor: string): string {
  return valor
    .replace(/"/g, "")
    .trim()
    .replace(" ", "T")
    .replace(/([+-]\d{2})$/, "$1:00");
}

/** Serialize to a half-open tstzrange literal. */
export function rangoPg(inicio: Date, fin: Date): string {
  return `[${inicio.toISOString()},${fin.toISOString()})`;
}
