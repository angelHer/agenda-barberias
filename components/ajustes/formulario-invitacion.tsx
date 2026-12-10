"use client";

import { useActionState, useEffect, useRef } from "react";
import { invitarBarbero } from "@/app/app/ajustes/acciones";
import { Aviso, Campo } from "@/components/ajustes/campo";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";
import type { EstadoPanel } from "@/lib/validaciones/panel";

export function FormularioInvitacion({ barberos }: { barberos: { id: string; nombre: string }[] }) {
  const [estado, accion, enviando] = useActionState<EstadoPanel, FormData>(invitarBarbero, undefined);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (estado?.ok) form.current?.reset();
  }, [estado]);
  const c = estado?.campos ?? {};
  if (!barberos.length) return <p className="rounded-2xl bg-night-card p-4 text-sm text-night-muted">Todos tus barberos ya tienen cuenta.</p>;
  return (
    <form ref={form} action={accion} className="flex flex-col gap-3 rounded-2xl bg-night-card p-4">
      <Campo id="inv-barbero" etiqueta="Barbero" error={c.barberoId}>
        <select id="inv-barbero" name="barberoId" className={inputBarbero}>
          {barberos.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nombre}
            </option>
          ))}
        </select>
      </Campo>
      <Campo id="inv-email" etiqueta="Su correo" error={c.email}>
        <input id="inv-email" name="email" type="email" autoComplete="off" autoCapitalize="none" className={inputBarbero} />
      </Campo>
      {estado?.ok ? (
        <p role="status" className="text-sm text-[#9FD8B0]">
          Listo, le mandamos la invitación a su correo.
        </p>
      ) : (
        <Aviso estado={estado} />
      )}
      <button type="submit" disabled={enviando} className={btnPrimarioBarbero}>
        {enviando ? "Enviando…" : "Mandar invitación"}
      </button>
    </form>
  );
}
