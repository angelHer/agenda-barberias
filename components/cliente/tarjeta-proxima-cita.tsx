import Link from "next/link";
import type { CitaDetalle } from "@/lib/citas-cliente";
import { hora } from "@/lib/fechas";
import { formatInTimeZone } from "date-fns-tz";
import { es } from "date-fns/locale";

export function TarjetaProximaCita({ slug, cita, zona }: { slug: string; cita: CitaDetalle; zona: string }) {
  const dia = formatInTimeZone(cita.inicio, zona, "EEE", { locale: es }).replace(".", "").toUpperCase();
  const numero = formatInTimeZone(cita.inicio, zona, "d");
  return (
    <div className="flex items-center gap-3 rounded-2xl bg-ink px-4 py-3.5 text-bone">
      <Link href={`/${slug}/cita/${cita.id}`} className="flex flex-1 items-center gap-3">
        <span className="flex size-12 shrink-0 flex-col items-center justify-center rounded-xl bg-amber text-ink">
          <span className="text-[11px] font-semibold">{dia}</span>
          <span className="font-display text-lg leading-none font-extrabold">{numero}</span>
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="text-xs text-soft">Próxima cita</span>
          <span className="text-[15px] font-semibold">
            {hora(cita.inicio, zona)} · {cita.servicio} con {cita.barbero}
          </span>
        </span>
      </Link>
      <Link
        href={`/${slug}/reservar/horario?reprogramar=${cita.id}&barbero=${cita.barberoId}`}
        className="flex min-h-11 items-center text-[13px] font-semibold text-amber"
      >
        Cambiar
      </Link>
    </div>
  );
}
