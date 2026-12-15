import Link from "next/link";
import type { CitaDetalle } from "@/lib/citas-cliente";
import { hora } from "@/lib/fechas";
import { formatInTimeZone } from "date-fns-tz";
import { es } from "date-fns/locale";

export function TarjetaProximaCita({ slug, cita, zona }: { slug: string; cita: CitaDetalle; zona: string }) {
  const dia = formatInTimeZone(cita.inicio, zona, "EEE", { locale: es }).replace(".", "").toUpperCase();
  const numero = formatInTimeZone(cita.inicio, zona, "d");
  return (
    <section className="flex flex-col gap-1.5" aria-labelledby="titulo-proxima">
      <h2 id="titulo-proxima" className="seccion font-normal text-muted">
        Próxima cita
      </h2>
      <div className="flex items-center gap-3.5 rounded-xl bg-surface px-4 py-3">
        <Link href={`/${slug}/cita/${cita.id}`} className="flex min-w-0 flex-1 items-center gap-3.5">
          <span className="flex h-[50px] w-12 shrink-0 flex-col items-center overflow-hidden rounded-[10px] bg-surface shadow-[0_0_0_1px_var(--color-line)]">
            <span className="pt-[5px] text-[10px] font-semibold tracking-[0.04em] text-peligro">{dia}</span>
            <span className="text-2xl leading-[1.1]">{numero}</span>
          </span>
          <span className="flex min-w-0 flex-col gap-px">
            <span className="text-[17px] tracking-[-0.01em]">
              {hora(cita.inicio, zona)} · {cita.servicio}
            </span>
            <span className="text-sm text-muted">Con {cita.barbero}</span>
          </span>
        </Link>
        <Link
          href={`/${slug}/reservar/horario?reprogramar=${cita.id}&barbero=${cita.barberoId}`}
          className="flex min-h-11 items-center text-[17px] text-acento"
        >
          Cambiar
        </Link>
      </div>
    </section>
  );
}
