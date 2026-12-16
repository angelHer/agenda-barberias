"use client";

import { useActionState, useState } from "react";
import { entrar, type EstadoLogin } from "./acciones";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";

export function FormularioLogin({ siguiente }: { siguiente?: string }) {
  const [modo, setModo] = useState<"password" | "magic">("password");
  const [estado, accion, enviando] = useActionState<EstadoLogin, FormData>(entrar, undefined);

  if (estado?.enviado) {
    return (
      <p role="status" className="rounded-xl bg-night-card p-4 text-night-text">
        Si tu correo está registrado, te llegó un link para entrar. Ábrelo desde este mismo celular.
      </p>
    );
  }

  return (
    <form action={accion} className="flex flex-col gap-4">
      <input type="hidden" name="modo" value={modo} />
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-semibold text-night-muted">
          Correo
        </label>
        <input id="email" name="email" type="email" autoComplete="email" required className={inputBarbero} />
      </div>
      {modo === "password" && (
        <div className="flex flex-col gap-2">
          <label htmlFor="password" className="text-sm font-semibold text-night-muted">
            Contraseña
          </label>
          <input id="password" name="password" type="password" autoComplete="current-password" required className={inputBarbero} />
        </div>
      )}
      {estado?.error && (
        <p role="alert" className="text-sm font-medium text-peligro-noche">
          {estado.error}
        </p>
      )}
      <button type="submit" className={`${btnPrimarioBarbero} h-14 w-full`} disabled={enviando}>
        {enviando ? "Entrando…" : modo === "password" ? "Entrar" : "Mandarme un link"}
      </button>
      <button
        type="button"
        onClick={() => setModo(modo === "password" ? "magic" : "password")}
        className="min-h-11 text-sm font-semibold text-night-muted underline"
      >
        {modo === "password" ? "Prefiero entrar con un link a mi correo" : "Entrar con contraseña"}
      </button>
    </form>
  );
}
