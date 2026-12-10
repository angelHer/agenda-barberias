import Link from "next/link";
import { addDays, parseISO } from "date-fns";
import { formatInTimeZone } from "date-fns-tz";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { AgendaEnVivo } from "@/components/barbero/agenda-en-vivo";
import { FilaAgenda } from "@/components/barbero/fila-agenda";
import { fechaLocal } from "@/lib/disponibilidad";
import { diaLargo, partesDia } from "@/lib/fechas";
import { barberoVisible, barberosDelPanel, cargarDia, cargarSemana, isoDia, TODOS } from "@/lib/panel/agenda";
import { contextoPanel } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";

export const metadata = { title: "Agenda" };

const texto = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function Agenda({ searchParams }: PageProps<"/app">) {
  const sp = await searchParams;
  const ctx = await contextoPanel();
  const zona = ctx.barberia.zona_horaria;
  const hoy = fechaLocal(new Date(), zona);
  const fecha = /^\d{4}-\d{2}-\d{2}$/.test(texto(sp.fecha) ?? "") ? (texto(sp.fecha) as string) : hoy;
  const vista = texto(sp.vista) === "semana" ? "semana" : "dia";
  const barberos = await barberosDelPanel(await supabaseServidor(), ctx.barberia.id);
  const barberoId = barberoVisible(ctx, texto(sp.barbero), barberos);

  const enlace = (cambios: Record<string, string>) => {
    const q = new URLSearchParams({ vista, fecha, barbero: barberoId, ...cambios });
    return `/app?${q}`;
  };
  const mover = (dias: number) => isoDia(addDays(parseISO(fecha), dias));
  const mediodia = new Date(`${fecha}T18:00:00Z`);
  const titulo = fecha === hoy ? `Hoy, ${diaLargo(mediodia, zona)}` : diaLargo(mediodia, zona).replace(/^./, (c) => c.toUpperCase());
  const pestana = (activa: boolean) =>
    `flex h-9 flex-1 items-center justify-center rounded-[9px] text-sm font-semibold ${activa ? "bg-night-text text-night" : "text-night-muted"}`;

  return (
    <main className="flex flex-1 flex-col">
      <AgendaEnVivo barberiaId={ctx.barberia.id} />
      <div className="flex shrink-0 flex-col gap-3.5 px-5 pt-5 pb-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] text-night-muted">Hola, {ctx.nombre}</span>
            <div className="flex items-center gap-1">
              <h1 className="text-[28px] leading-[1.1] font-extrabold">{titulo}</h1>
            </div>
          </div>
          <Link
            href={`/app/citas/nueva?fecha=${fecha}${barberoId !== TODOS ? `&barbero=${barberoId}` : ""}`}
            className="flex h-11 shrink-0 items-center gap-1.5 rounded-xl bg-amber px-3.5 text-sm font-semibold text-ink"
          >
            <Plus size={18} aria-hidden="true" /> Cita
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link href={enlace({ fecha: mover(vista === "semana" ? -7 : -1) })} aria-label="Anterior" className="flex size-11 items-center justify-center rounded-xl bg-night-card">
            <ChevronLeft size={20} aria-hidden="true" />
          </Link>
          <div className="flex flex-1 rounded-xl bg-night-card p-1" role="tablist" aria-label="Vista">
            <Link href={enlace({ vista: "dia" })} role="tab" aria-selected={vista === "dia"} className={pestana(vista === "dia")}>
              Día
            </Link>
            <Link href={enlace({ vista: "semana" })} role="tab" aria-selected={vista === "semana"} className={pestana(vista === "semana")}>
              Semana
            </Link>
          </div>
          <Link href={enlace({ fecha: mover(vista === "semana" ? 7 : 1) })} aria-label="Siguiente" className="flex size-11 items-center justify-center rounded-xl bg-night-card">
            <ChevronRight size={20} aria-hidden="true" />
          </Link>
        </div>
        {fecha !== hoy && (
          <Link href={enlace({ fecha: hoy })} className="-mt-1 self-start text-sm font-semibold text-amber">
            Volver a hoy
          </Link>
        )}

        {ctx.rol === "dueno" && barberos.length > 1 && (
          <nav aria-label="Filtrar por barbero" className="-mx-5 overflow-x-auto px-5">
            <ul className="flex gap-2">
              {[{ id: TODOS, nombre: "Todos" }, ...barberos].map((b) => (
                <li key={b.id}>
                  <Link
                    href={enlace({ barbero: b.id })}
                    aria-current={b.id === barberoId ? "true" : undefined}
                    className={`flex h-11 items-center rounded-full border-2 px-4 text-sm font-semibold whitespace-nowrap ${
                      b.id === barberoId ? "border-amber bg-amber text-ink" : "border-night-line-2 text-night-text"
                    }`}
                  >
                    {b.nombre}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      {vista === "dia" ? <VistaDia fecha={fecha} barberoId={barberoId} zona={zona} /> : <VistaSemana fecha={fecha} barberoId={barberoId} zona={zona} />}
    </main>
  );
}

async function VistaDia({ fecha, barberoId, zona }: { fecha: string; barberoId: string; zona: string }) {
  const ctx = await contextoPanel();
  const { filas, resumen } = await cargarDia(ctx, fecha, barberoId);
  const contadores = [
    { valor: resumen.citas, etiqueta: resumen.citas === 1 ? "cita" : "citas" },
    { valor: resumen.huecos, etiqueta: resumen.huecos === 1 ? "hueco libre" : "huecos libres" },
    { valor: resumen.nuevos, etiqueta: resumen.nuevos === 1 ? "cliente nuevo" : "clientes nuevos" },
  ];
  return (
    <>
      <div className="flex gap-2 px-5 pb-3">
        {contadores.map((c) => (
          <div key={c.etiqueta} className="flex flex-1 flex-col gap-0.5 rounded-xl bg-night-card px-3 py-2.5">
            <span className="font-display text-xl font-extrabold">{c.valor}</span>
            <span className="text-xs text-night-muted">{c.etiqueta}</span>
          </div>
        ))}
      </div>
      {filas.length === 0 ? (
        <p className="mx-5 rounded-2xl bg-night-card p-5 text-center text-night-muted">
          No hay citas ni horario para este día{barberoId === TODOS ? "" : " con este barbero"}.
        </p>
      ) : (
        <ol className="flex flex-col gap-2 px-5 pt-1 pb-4" aria-label="Agenda del día">
          {filas.map((f) => (
            <FilaAgenda key={`${f.tipo}-${f.inicio.toISOString()}-${f.tipo === "cita" ? f.cita.id : ""}`} fila={f} zona={zona} barberoId={barberoId} />
          ))}
        </ol>
      )}
    </>
  );
}

async function VistaSemana({ fecha, barberoId, zona }: { fecha: string; barberoId: string; zona: string }) {
  const ctx = await contextoPanel();
  const dias = await cargarSemana(ctx, fecha, barberoId);
  const hoy = fechaLocal(new Date(), zona);
  return (
    <div className="overflow-x-auto px-5 pb-4">
      <ol className="flex gap-2" aria-label="Agenda de la semana">
        {dias.map((d) => {
          const { corto, numero } = partesDia(d.fecha);
          return (
            <li key={d.fecha} className={`flex w-[150px] shrink-0 flex-col gap-2 rounded-2xl p-2.5 ${d.fecha === hoy ? "border-2 border-amber bg-night-card" : "bg-night-card"}`}>
              <Link href={`/app?vista=dia&fecha=${d.fecha}&barbero=${barberoId}`} className="flex items-baseline justify-between">
                <span className="font-semibold">
                  {corto} {numero}
                </span>
                <span className="text-xs text-night-muted">
                  {d.citas.length} {d.citas.length === 1 ? "cita" : "citas"}
                </span>
              </Link>
              {d.citas.length === 0 ? (
                <span className="text-xs text-night-muted">Sin citas</span>
              ) : (
                <ul className="flex flex-col gap-1.5">
                  {d.citas.map((c) => (
                    <li key={c.id}>
                      <Link href={`/app/clientes/${c.clienteId}`} className="flex flex-col rounded-lg bg-night px-2 py-1.5 text-xs">
                        <span className="font-semibold">{formatInTimeZone(c.inicio, zona, "h:mm aaa").replace("AM", "am").replace("PM", "pm")}</span>
                        <span className="truncate text-night-muted">{c.cliente}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
