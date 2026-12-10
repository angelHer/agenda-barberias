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
    <div className="flex flex-col gap-1 rounded-xl bg-[#2B2418] px-3.5 py-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-amber">Siempre recuerda</span>
        {!editando && (
          <button type="button" onClick={() => setEditando(true)} aria-label="Editar nota" className="-my-2 flex size-11 items-center justify-center text-amber">
            <Pencil size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {editando ? (
        <form action={accion} className="flex flex-col gap-2">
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
            className="resize-none rounded-lg border-2 border-night-line-2 bg-night px-3 py-2 text-sm text-night-text outline-none focus:border-amber"
          />
          {estado?.error && <span className="text-xs text-amber">{estado.error}</span>}
          <div className="flex gap-2">
            <button type="button" onClick={() => setEditando(false)} className="h-11 flex-1 rounded-lg border-2 border-night-line-2 text-sm font-semibold">
              Cancelar
            </button>
            <button type="submit" disabled={guardando} className="h-11 flex-1 rounded-lg bg-amber text-sm font-semibold text-ink">
              {guardando ? "Guardando…" : "Guardar"}
            </button>
          </div>
        </form>
      ) : (
        <p className="text-sm leading-snug">{nota || "Sin nota todavía. Toca el lápiz para agregar algo que no se debe olvidar."}</p>
      )}
    </div>
  );
}
