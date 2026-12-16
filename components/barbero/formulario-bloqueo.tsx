"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { crearBloqueo } from "@/app/app/acciones";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";
import type { EstadoPanel } from "@/lib/validaciones/panel";

const etiqueta = "text-[13px] font-semibold text-night-muted";

export function FormularioBloqueo({ barberos, fechaInicial, puedeElegir }: { barberos: { id: string; nombre: string }[]; fechaInicial: string; puedeElegir: boolean }) {
  const [estado, accion, enviando] = useActionState<EstadoPanel, FormData>(crearBloqueo, undefined);
  const [todoElDia, setTodoElDia] = useState(false);
  const formulario = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (estado?.ok) formulario.current?.reset();
  }, [estado]);

  const campos = estado?.campos ?? {};
  return (
    <form ref={formulario} action={accion} className="flex flex-col gap-3 rounded-xl border border-night-line bg-night-card p-4">
      <h2 className="text-lg font-semibold">Nuevo bloqueo</h2>
      {puedeElegir && (
        <div className="flex flex-col gap-1.5">
          <label htmlFor="barberoId" className={etiqueta}>
            ¿A quién?
          </label>
          <select id="barberoId" name="barberoId" className={inputBarbero}>
            {barberos.map((b) => (
              <option key={b.id} value={b.id}>
                {b.nombre}
              </option>
            ))}
            <option value="todos">Toda la barbería</option>
          </select>
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="motivo" className={etiqueta}>
          Motivo
        </label>
        <input id="motivo" name="motivo" list="motivos" placeholder="Comida, día libre…" className={inputBarbero} />
        <datalist id="motivos">
          <option value="Comida" />
          <option value="Día libre" />
          <option value="Vacaciones" />
          <option value="Cita médica" />
        </datalist>
        {campos.motivo && <span className="text-xs text-peligro-noche">{campos.motivo}</span>}
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor="fecha-bloqueo" className={etiqueta}>
          Día
        </label>
        <input id="fecha-bloqueo" name="fecha" type="date" defaultValue={fechaInicial} className={inputBarbero} />
      </div>
      <label className="flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" name="todoElDia" checked={todoElDia} onChange={(e) => setTodoElDia(e.target.checked)} className="size-5 accent-acento-noche" />
        <span className="font-semibold">Todo el día</span>
      </label>
      {!todoElDia && (
        <div className="flex gap-2">
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="desde" className={etiqueta}>
              Desde
            </label>
            <input id="desde" name="desde" type="time" step={900} defaultValue="14:00" className={inputBarbero} />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="hasta" className={etiqueta}>
              Hasta
            </label>
            <input id="hasta" name="hasta" type="time" step={900} defaultValue="15:00" className={inputBarbero} />
          </div>
        </div>
      )}
      {campos.hasta && <span className="text-xs text-peligro-noche">{campos.hasta}</span>}
      {estado?.error && (
        <p role="alert" className="text-sm text-peligro-noche">
          {estado.error}
        </p>
      )}
      {estado?.ok && (
        <p role="status" className="text-sm text-[#9FD8B0]">
          Listo, quedó bloqueado.
        </p>
      )}
      <button type="submit" className={`${btnPrimarioBarbero} w-full`} disabled={enviando}>
        {enviando ? "Guardando…" : "Bloquear horario"}
      </button>
    </form>
  );
}
