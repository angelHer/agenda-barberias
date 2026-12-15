import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

const NOMBRES: Record<string, string> = { "/app": "Agenda", "/app/ajustes": "Ajustes", "/app/clientes": "Clientes" };

/** iOS-style navigation bar: back link with the parent's name, centered inline title. */
export function EncabezadoPanel({
  titulo,
  regresar = "/app",
  etiquetaRegresar,
  subtitulo,
}: {
  /** Omit when the screen shows its own large heading (e.g. the client profile). */
  titulo?: string;
  regresar?: string;
  etiquetaRegresar?: string;
  subtitulo?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="grid h-11 grid-cols-[1fr_auto_1fr] items-center gap-2">
        <Link href={regresar} className="-ml-1.5 flex min-h-11 items-center gap-0.5 text-[17px] text-acento-noche">
          <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
          <span className="truncate">{etiquetaRegresar ?? NOMBRES[regresar] ?? "Atrás"}</span>
        </Link>
        {titulo ? <h1 className="truncate text-center text-[17px] font-semibold tracking-normal">{titulo}</h1> : <span />}
        <span />
      </div>
      {subtitulo && <div className="truncate text-center text-[13px] text-night-muted">{subtitulo}</div>}
    </div>
  );
}
