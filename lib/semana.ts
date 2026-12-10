import type { DiaSemana } from "@/lib/validaciones/ajustes";

export const NOMBRES_DIA = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

/** Builds the 7-day editor state (0 = Sunday) from stored schedule rows. */
export function semanaDesde(filas: { dia_semana: number; abre: string; cierra: string }[]): DiaSemana[] {
  return Array.from({ length: 7 }, (_, dia) => {
    const f = filas.find((x) => x.dia_semana === dia);
    return { dia, abierto: Boolean(f), abre: f?.abre.slice(0, 5) ?? "10:00", cierra: f?.cierra.slice(0, 5) ?? "20:00" };
  });
}
