"use client";

import { useActionState, useState } from "react";
import { cancelarCita } from "@/app/[slug]/acciones";
import { btnTextoRust } from "@/components/ui/estilos";
import type { EstadoFormulario } from "@/lib/validaciones/reserva";

export function CancelarCita({ slug, citaId }: { slug: string; citaId: string }) {
  const [confirmando, setConfirmando] = useState(false);
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(cancelarCita, undefined);

  if (!confirmando) {
    return (
      <button type="button" className={btnTextoRust} onClick={() => setConfirmando(true)}>
        Cancelar cita
      </button>
    );
  }
  return (
    <form action={accion} className="flex flex-col gap-2 rounded-2xl border-2 border-line p-3">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="citaId" value={citaId} />
      <p className="text-sm font-medium">¿Seguro que quieres cancelar? Tu horario queda libre para alguien más.</p>
      {estado?.error && (
        <p role="alert" className="text-sm font-medium text-rust">
          {estado.error}
        </p>
      )}
      <div className="flex gap-2">
        <button type="button" onClick={() => setConfirmando(false)} className="h-11 flex-1 rounded-xl border-2 border-line text-sm font-semibold">
          No, mantener
        </button>
        <button type="submit" disabled={enviando} className="h-11 flex-1 rounded-xl bg-rust text-sm font-semibold text-white disabled:opacity-60">
          {enviando ? "Cancelando…" : "Sí, cancelar"}
        </button>
      </div>
    </form>
  );
}
