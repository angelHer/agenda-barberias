import Link from "next/link";
import { ChevronLeft } from "lucide-react";

export function ProgresoPasos({ paso, regresar }: { paso: 1 | 2 | 3; regresar?: string }) {
  return (
    <div className="flex items-center gap-2">
      {regresar && (
        <Link
          href={regresar}
          aria-label="Regresar"
          className="flex size-11 shrink-0 items-center justify-center rounded-xl border-2 border-line"
        >
          <ChevronLeft size={20} aria-hidden="true" />
        </Link>
      )}
      <div
        className={`flex flex-1 gap-1.5 ${regresar ? "pl-2" : ""}`}
        role="progressbar"
        aria-label="Progreso de la reserva"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={paso}
      >
        {[1, 2, 3].map((n) => (
          <div key={n} className={`h-1 flex-1 rounded-sm ${n <= paso ? "bg-ink" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}
