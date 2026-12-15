import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { CheckCheck } from "lucide-react";
import { hora, horaCorta } from "@/lib/fechas";
import type { Etiqueta, Fila } from "@/lib/panel/linea-tiempo";

/** Status shown as colored text at the end of the row, as in the iOS-style agenda. */
const ESTILO_ETIQUETA: Record<Exclude<Etiqueta, "">, string> = {
  Atendido: "font-semibold text-exito-noche",
  "En silla": "font-semibold text-acento-noche",
  Sigue: "text-night-muted",
  Nuevo: "font-semibold text-aviso-noche",
  "No vino": "font-semibold text-peligro-noche",
  "Por cerrar": "font-semibold text-aviso-noche",
};

/** Row body: the separator starts after the time column and disappears on the last row. */
const cuerpo =
  "flex min-w-0 flex-1 items-center gap-2.5 border-b border-night-line py-2 pr-4 group-last:border-b-0";

export function FilaAgenda({ fila, zona, barberoId }: { fila: Fila; zona: string; barberoId: string }) {
  const etiquetaHora = formatInTimeZone(fila.inicio, zona, "h:mm");
  const enCurso = fila.tipo === "cita" && fila.enCurso;
  const hueco = fila.tipo !== "cita";
  const tiempo = (
    <time
      dateTime={fila.inicio.toISOString()}
      aria-label={hora(fila.inicio, zona)}
      className={`w-[52px] shrink-0 text-[15px] tabular-nums ${hueco ? "pt-3.5" : "pt-3"} ${enCurso ? "font-semibold text-acento-noche" : "text-night-muted"}`}
    >
      {etiquetaHora}
    </time>
  );
  return (
    <li className="group">
      {fila.tipo === "cita" && <TarjetaCita fila={fila} tiempo={tiempo} />}
      {fila.tipo === "libre" && (
        <Link
          href={`/app/citas/nueva?inicio=${encodeURIComponent(fila.inicio.toISOString())}${barberoId !== "todos" ? `&barbero=${barberoId}` : ""}`}
          className="flex items-stretch pl-4"
        >
          {tiempo}
          <span className={`${cuerpo} min-h-12`}>
            <span className="flex-1 text-[15px] text-night-muted">Libre · {fila.minutos} min</span>
            <span className="text-sm font-semibold text-acento-noche">Agendar</span>
          </span>
        </Link>
      )}
      {fila.tipo === "bloqueo" && (
        <div className="flex items-stretch pl-4">
          {tiempo}
          <span className={`${cuerpo} min-h-12`}>
            <span className="flex-1 text-[15px] text-night-muted">
              {fila.motivo} · hasta las {horaCorta(formatInTimeZone(fila.fin, zona, "HH:mm"))}
            </span>
            <span className="text-sm font-semibold text-[#8E8E93]">Bloqueado</span>
          </span>
        </div>
      )}
    </li>
  );
}

function TarjetaCita({ fila, tiempo }: { fila: Extract<Fila, { tipo: "cita" }>; tiempo: React.ReactNode }) {
  const { cita, etiqueta, enCurso, destino } = fila;
  const cerrada = cita.estado === "atendida" || cita.estado === "no_asistio";
  const href = destino === "terminar" ? `/app/citas/${cita.id}/terminar` : `/app/clientes/${cita.clienteId}`;
  return (
    <Link
      href={href}
      className={`flex items-stretch pl-4 ${enCurso ? "bg-acento-noche/16" : ""} ${cerrada ? "opacity-60" : ""}`}
    >
      {tiempo}
      <span className={`${cuerpo} min-h-[62px]`}>
        <span className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="flex items-center gap-1.5 truncate text-[17px] tracking-[-0.01em] text-white">
            {cita.cliente}
            {cita.confirmo && !cerrada && (
              <CheckCheck size={15} className="shrink-0 text-exito-noche" aria-label="Confirmó por WhatsApp" role="img" />
            )}
          </span>
          <span className="truncate text-sm text-night-muted">
            {cita.servicio} · {cita.duracionMin} min{cita.barbero ? ` · ${cita.barbero}` : ""}
          </span>
        </span>
        {etiqueta && <span className={`text-sm whitespace-nowrap ${ESTILO_ETIQUETA[etiqueta]}`}>{etiqueta}</span>}
      </span>
    </Link>
  );
}
