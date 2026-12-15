import Link from "next/link";
import { ChevronLeft } from "lucide-react";

/** iOS-style navigation bar for the booking flow: back link on the left, step counter on the right. */
export function ProgresoPasos({
  paso,
  regresar,
  etiquetaRegresar = "Atrás",
}: {
  paso: 1 | 2 | 3;
  regresar?: string;
  etiquetaRegresar?: string;
}) {
  const contador = (
    <span
        className="text-[13px] font-medium text-muted"
        role="progressbar"
        aria-label="Progreso de la reserva"
        aria-valuemin={1}
        aria-valuemax={3}
        aria-valuenow={paso}
      >
        Paso {paso} de 3
      </span>
  );
  // First step has nothing to go back to: the counter sits above the title, left-aligned.
  if (!regresar) return contador;
  return (
    <div className="flex h-11 items-center justify-between">
      <Link href={regresar} className="-ml-1.5 flex min-h-11 items-center gap-0.5 text-[17px] text-acento">
        <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
        {etiquetaRegresar}
      </Link>
      {contador}
    </div>
  );
}
