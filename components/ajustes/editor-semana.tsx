"use client";

import type { DiaSemana } from "@/lib/validaciones/ajustes";

import { NOMBRES_DIA } from "@/lib/semana";
/** Monday-first display order. */
const ORDEN = [1, 2, 3, 4, 5, 6, 0];

export function EditorSemana({ semana, onCambio, prefijo }: { semana: DiaSemana[]; onCambio: (s: DiaSemana[]) => void; prefijo: string }) {
  const cambiar = (dia: number, cambio: Partial<DiaSemana>) => onCambio(semana.map((d) => (d.dia === dia ? { ...d, ...cambio } : d)));
  return (
    <ul className="flex flex-col divide-y divide-night-line">
      {ORDEN.map((dia) => {
        const d = semana[dia];
        const nombre = NOMBRES_DIA[dia];
        return (
          <li key={dia} className="flex min-h-14 flex-wrap items-center gap-x-2 gap-y-1 py-1.5">
            <label className="flex w-32 shrink-0 cursor-pointer items-center gap-2.5">
              <input type="checkbox" checked={d.abierto} onChange={(e) => cambiar(dia, { abierto: e.target.checked })} className="size-5 accent-acento-noche" />
              <span className="font-semibold">{nombre}</span>
            </label>
            {d.abierto ? (
              <span className="flex min-w-[208px] flex-1 items-center gap-1.5">
                <input
                  type="time"
                  step={900}
                  aria-label={`${nombre}: abre`}
                  id={`${prefijo}-${dia}-abre`}
                  value={d.abre}
                  onChange={(e) => cambiar(dia, { abre: e.target.value })}
                  className="h-11 min-w-0 flex-1 rounded-lg border-2 border-night-line-2 bg-night px-2 text-sm"
                />
                <span className="text-night-muted">a</span>
                <input
                  type="time"
                  step={900}
                  aria-label={`${nombre}: cierra`}
                  value={d.cierra}
                  onChange={(e) => cambiar(dia, { cierra: e.target.value })}
                  className="h-11 min-w-0 flex-1 rounded-lg border-2 border-night-line-2 bg-night px-2 text-sm"
                />
              </span>
            ) : (
              <span className="text-sm text-night-muted">Cerrado</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
