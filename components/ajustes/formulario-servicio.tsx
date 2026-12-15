"use client";

import { useActionState, useEffect, useRef } from "react";
import { guardarServicio } from "@/app/app/ajustes/acciones";
import { Aviso } from "@/components/ajustes/campo";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";
import type { EstadoPanel } from "@/lib/validaciones/panel";

type Servicio = { id: string; nombre: string; duracion_min: number; precio_centavos: number; activo: boolean; orden: number };

export function FormularioServicio({ servicio, orden }: { servicio?: Servicio; orden: number }) {
  const [estado, accion, guardando] = useActionState<EstadoPanel, FormData>(guardarServicio, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok && !servicio) form.current?.reset();
  }, [estado, servicio]);
  const c = estado?.campos ?? {};
  const pre = servicio?.id ?? "nuevo";
  return (
    <form ref={form} action={accion} aria-label={servicio ? `Servicio ${servicio.nombre}` : "Nuevo servicio"} className="flex flex-col gap-2.5 rounded-xl bg-night-card p-4">
      {servicio && <input type="hidden" name="id" value={servicio.id} />}
      <input type="hidden" name="orden" value={servicio?.orden ?? orden} />
      <label htmlFor={`${pre}-nombre`} className="sr-only">
        Nombre del servicio
      </label>
      <input id={`${pre}-nombre`} name="nombre" defaultValue={servicio?.nombre} placeholder="Nombre del servicio" className={inputBarbero} />
      {c.nombre && <span className="text-xs text-peligro-noche">{c.nombre}</span>}
      <div className="flex gap-2">
        <label className="flex flex-1 flex-col gap-1 text-[13px] font-semibold text-night-muted">
          Minutos
          <input name="duracionMin" type="number" inputMode="numeric" min={5} step={5} defaultValue={servicio?.duracion_min ?? 30} className={inputBarbero} />
        </label>
        <label className="flex flex-1 flex-col gap-1 text-[13px] font-semibold text-night-muted">
          Precio ($)
          <input name="precio" type="number" inputMode="decimal" min={0} step={1} defaultValue={servicio ? servicio.precio_centavos / 100 : ""} className={inputBarbero} />
        </label>
      </div>
      {(c.duracionMin || c.precio) && <span className="text-xs text-peligro-noche">{c.duracionMin ?? c.precio}</span>}
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" name="activo" defaultChecked={servicio?.activo ?? true} className="size-5 accent-acento-noche" />
        Visible para reservar
      </label>
      <Aviso estado={estado} />
      <button type="submit" disabled={guardando} className={btnPrimarioBarbero}>
        {guardando ? "Guardando…" : servicio ? "Guardar" : "Agregar servicio"}
      </button>
    </form>
  );
}
