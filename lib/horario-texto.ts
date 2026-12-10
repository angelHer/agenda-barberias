import { formatInTimeZone } from "date-fns-tz";
import type { Horario } from "@/lib/disponibilidad";
import { horaCorta } from "@/lib/fechas";

const aMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

/** "Abierto hasta 8 pm" · "Abre hoy a las 10 am" · "Cerrado por hoy" · "Cerrado hoy" */
export function estadoApertura(horarios: Horario[], ahora: Date, zona: string): string {
  const dia = Number(formatInTimeZone(ahora, zona, "i")) % 7; // ISO 1..7 → 0 = domingo
  const minuto = aMin(formatInTimeZone(ahora, zona, "HH:mm"));
  const hoy = horarios.filter((h) => h.diaSemana === dia).sort((a, b) => aMin(a.abre) - aMin(b.abre));
  if (hoy.length === 0) return "Cerrado hoy";
  const abierto = hoy.find((h) => minuto >= aMin(h.abre) && minuto < aMin(h.cierra));
  if (abierto) return `Abierto hasta ${horaCorta(abierto.cierra)}`;
  const siguiente = hoy.find((h) => aMin(h.abre) > minuto);
  return siguiente ? `Abre hoy a las ${horaCorta(siguiente.abre)}` : "Cerrado por hoy";
}
