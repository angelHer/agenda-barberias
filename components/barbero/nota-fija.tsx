"use client";

import { useActionState, useState } from "react";
import { Pencil } from "lucide-react";
import { actualizarNotaFija } from "@/app/app/acciones";
import type { EstadoPanel } from "@/lib/validaciones/panel";

export function NotaFija({ clienteId, nota }: { clienteId: string; nota: string | null }) {
  const [editando, setEditando] = useState(false);
  const [estado, accion, guardando] = useActionState<EstadoPanel, FormData>(async (previo, datos) => {
    const r = await actualizarNotaFija(previo, datos);
    if (r?.ok) setEditando(false);
    return r;
  }, undefined);

  return (
    <section className="flex flex-col gap-1.5" aria-labelledby="titulo-nota-fija">
      <div className="flex items-center justify-between">
        <h2 id="titulo-nota-fija" className="seccion font-normal text-night-muted">
          Siempre recuerda
        </h2>
        {!editando && (
          <button type="button" onClick={() => setEditando(true)} aria-label="Editar nota" className="-my-2 flex size-11 items-center justify-center text-acento-noche">
            <Pencil size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {editando ? (
        <form action={accion} className="flex flex-col gap-2 rounded-xl bg-night-card p-3">
          <input type="hidden" name="clienteId" value={clienteId} />
          <label htmlFor="nota-fija" className="sr-only">
            Nota fija del cliente
          </label>
          <textarea
            id="nota-fija"
            name="nota"
            rows={3}
            defaultValue={nota ?? ""}
            maxLength={500}
            className="resize-none rounded-lg border-2 border-night-line-2 bg-night-line-2 px-3 py-2 text-[17px] text-white outline-none focus:border-acento-noche"
          />
          {estado?.error && <span className="text-xs text-peligro-noche">{estado.error}</span>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditando(false)} className="h-11 flex-1 rounded-full bg-night-line-2 text-[15px] font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="h-11 flex-1 rounded-full bg-white text-[15px] font-semibold text-black">
              {guardando ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      ) : (
        <p className="rounded-xl bg-night-card px-4 py-3 text-[17px] leading-[1.35]">{nota || "Sin nota todavía. Toca el lápiz para agregar algo que no se debe olvidar."}</p>
      )}
    </section>
  );
}
