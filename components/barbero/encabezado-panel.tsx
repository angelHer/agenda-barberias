import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";

export function EncabezadoPanel({ titulo, regresar = "/app", subtitulo }: { titulo: string; regresar?: string; subtitulo?: ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <Link href={regresar} aria-label="Regresar" className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-night-card">
        <ChevronLeft size={20} aria-hidden="true" />
      </Link>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h1 className="text-2xl leading-tight font-extrabold">{titulo}</h1>
        {subtitulo && <div className="truncate text-[13px] text-night-muted">{subtitulo}</div>}
      </div>
    </div>
  );
}
