import Link from "next/link";
import { formatInTimeZone } from "date-fns-tz";
import { CheckCheck } from "lucide-react";
import { hora, horaCorta } from "@/lib/fechas";
import type { Etiqueta, Fila } from "@/lib/panel/linea-tiempo";

const ESTILO_ETIQUETA: Record<Exclude<Etiqueta, "">, string> = {
  Atendido: "bg-[#22352A] text-[#9FD8B0]",
  "En silla": "bg-amber text-ink",
  Sigue: "bg-night-line text-night-text",
  Nuevo: "bg-[#22303F] text-[#A9CBF2]",
  "No vino": "bg-[#3A2622] text-[#F2B8A8]",
  "Por cerrar": "bg-night-line text-amber",
};

const tarjeta = "flex min-h-[60px] flex-1 items-center gap-2.5 rounded-[14px] px-3.5 py-2.5";

export function FilaAgenda({ fila, zona, barberoId }: { fila: Fila; zona: string; barberoId: string }) {
  const etiquetaHora = formatInTimeZone(fila.inicio, zona, "h:mm");
  return (
    <li className="flex items-stretch gap-3">
      <time
        dateTime={fila.inicio.toISOString()}
        aria-label={hora(fila.inicio, zona)}
        className="w-12 shrink-0 pt-3.5 text-right text-[13px] font-semibold text-night-muted"
      >
        {etiquetaHora}
      </time>
      {fila.tipo === "cita" && <TarjetaCita fila={fila} />}
      {fila.tipo === "libre" && (
        <Link
          href={`/app/citas/nueva?inicio=${encodeURIComponent(fila.inicio.toISOString())}${barberoId !== "todos" ? `&barbero=${barberoId}` : ""}`}
          className={`${tarjeta} border-2 border-dashed border-night-line-2`}
        >
          <span className="flex-1 text-sm text-night-muted">Libre · {fila.minutos} min</span>
          <span className="text-[13px] font-semibold text-amber">+ Agendar</span>
        </Link>
      )}
      {fila.tipo === "bloqueo" && (
        <div className={`${tarjeta} rayado bg-[#1A1C21]`}>
          <span className="flex-1 text-sm text-night-muted">
            {fila.motivo} · hasta las {horaCorta(formatInTimeZone(fila.fin, zona, "HH:mm"))}
          </span>
          <span className="rounded-lg bg-night-line px-2 py-1 text-xs font-semibold">Bloqueado</span>
        </div>
      )}
    </li>
  );
}

function TarjetaCita({ fila }: { fila: Extract<Fila, { tipo: "cita" }> }) {
  const { cita, etiqueta, enCurso, destino } = fila;
  const cerrada = cita.estado === "atendida" || cita.estado === "no_asistio";
  const href = destino === "terminar" ? `/app/citas/${cita.id}/terminar` : `/app/clientes/${cita.clienteId}`;
  return (
    <Link
      href={href}
      className={`${tarjeta} ${enCurso ? "border-2 border-amber bg-[#2B2418]" : cerrada ? "bg-[#181A1F] opacity-80" : "bg-night-card"}`}
    >
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="flex items-center gap-1.5 truncate text-[15px] font-semibold">
          {cita.cliente}
          {cita.confirmo && !cerrada && (
            <CheckCheck size={15} className="shrink-0 text-[#9FD8B0]" aria-label="Confirmó por WhatsApp" role="img" />
          )}
        </span>
        <span className="truncate text-[13px] text-night-muted">
          {cita.servicio} · {cita.duracionMin} min{cita.barbero ? ` · ${cita.barbero}` : ""}
        </span>
      </span>
      {etiqueta && (
        <span className={`rounded-lg px-2 py-1 text-xs font-semibold whitespace-nowrap ${ESTILO_ETIQUETA[etiqueta]}`}>{etiqueta}</span>
      )}
    </Link>
  );
}
