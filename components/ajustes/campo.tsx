import type { ReactNode } from "react";

export function Campo({ id, etiqueta, error, ayuda, children }: { id: string; etiqueta: string; error?: string; ayuda?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[13px] font-semibold text-night-muted">
        {etiqueta}
      </label>
      {children}
      {ayuda && !error && <span className="text-xs text-night-muted">{ayuda}</span>}
      {error && <span className="text-xs text-peligro-noche">{error}</span>}
    </div>
  );
}

export function Aviso({ estado }: { estado: { error?: string; ok?: boolean } | undefined }) {
  if (estado?.error)
    return (
      <p role="alert" className="text-sm text-peligro-noche">
        {estado.error}
      </p>
    );
  if (estado?.ok)
    return (
      <p role="status" className="text-sm text-[#9FD8B0]">
        Cambios guardados.
      </p>
    );
  return null;
}
