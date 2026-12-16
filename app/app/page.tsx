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
import { segmentoActivo, segmentoBarbero, segmentoOpcion, tituloGrande } from "@/components/ui/estilos";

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
  const dia = diaLargo(mediodia, zona).replace(/^./, (c) => c.toUpperCase());
  const pestana = (activa: boolean) => `${segmentoOpcion} ${activa ? segmentoActivo : ""}`;
  const flecha = "flex size-8 shrink-0 items-center justify-center rounded-full bg-night-card text-acento-noche";

  return (
    <main className="flex flex-1 flex-col">
      <AgendaEnVivo barberiaId={ctx.barberia.id} />
      <div className="flex shrink-0 flex-col gap-4 px-4 pt-5 pb-3">
        <div className="flex items-end justify-between gap-3 px-1">
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-medium text-night-muted">
              Hola, {ctx.nombre}
              {fecha === hoy ? ` · ${dia}` : ""}
            </span>
            <h1 className={tituloGrande} aria-label={fecha === hoy ? `Hoy, ${diaLargo(mediodia, zona)}` : undefined}>
              {fecha === hoy ? "Hoy" : dia}
            </h1>
          </div>
          <Link
            href={`/app/citas/nueva?fecha=${fecha}${barberoId !== TODOS ? `&barbero=${barberoId}` : ""}`}
            aria-label="Nueva cita"
            className="flex size-11 shrink-0 items-center justify-center rounded-full bg-night-card text-acento-noche"
          >
            <Plus size={22} strokeWidth={2.4} aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <Link href={enlace({ fecha: mover(vista === "semana" ? -7 : -1) })} aria-label="Anterior" className={flecha}>
            <ChevronLeft size={18} strokeWidth={2.6} aria-hidden="true" />
          </Link>
          <div className={`${segmentoBarbero} flex-1`} role="tablist" aria-label="Vista">
            <Link href={enlace({ vista: "dia" })} role="tab" aria-selected={vista === "dia"} className={pestana(vista === "dia")}>
              Día
            </Link>
            <Link href={enlace({ vista: "semana" })} role="tab" aria-selected={vista === "semana"} className={pestana(vista === "semana")}>
              Semana
            </Link>
          </div>
          <Link href={enlace({ fecha: mover(vista === "semana" ? 7 : 1) })} aria-label="Siguiente" className={flecha}>
            <ChevronRight size={18} strokeWidth={2.6} aria-hidden="true" />
          </Link>
        </div>
        {fecha !== hoy && (
          <Link href={enlace({ fecha: hoy })} className="-mt-1 self-start px-1 text-[15px] text-acento-noche">
            Volver a hoy
          </Link>
        )}

        {ctx.rol === "dueno" && barberos.length > 1 && (
          <nav aria-label="Filtrar por barbero" className="sin-barra -mx-4 overflow-x-auto px-4">
            <ul className="flex gap-2 md:flex-wrap">
              {[{ id: TODOS, nombre: "Todos" }, ...barberos].map((b) => (
                <li key={b.id}>
                  <Link
                    href={enlace({ barbero: b.id })}
                    aria-current={b.id === barberoId ? "true" : undefined}
                    className={`flex h-[34px] items-center rounded-full px-3 text-sm font-medium whitespace-nowrap ${
                      b.id === barberoId ? "bg-white text-black" : "bg-night-line-2 text-[#EBEBF0]"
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
      <div className="mx-4 mb-3 flex divide-x divide-night-line rounded-xl bg-night-card py-3">
        {contadores.map((c) => (
          <div key={c.etiqueta} className="flex flex-1 flex-col items-center gap-0.5">
            <span className="text-[22px] font-semibold">{c.valor}</span>
            <span className="text-[13px] text-night-muted">{c.etiqueta}</span>
          </div>
        ))}
      </div>
      {filas.length === 0 ? (
        <p className="mx-4 rounded-xl bg-night-card p-5 text-center text-[15px] text-night-muted">
          No hay citas ni horario para este día{barberoId === TODOS ? "" : " con este barbero"}.
        </p>
      ) : (
        <ol className="mx-4 mt-1 mb-4 flex flex-col overflow-hidden rounded-xl bg-night-card" aria-label="Agenda del día">
          {filas.map((f, i) => (
            <FilaAgenda key={`${f.tipo}-${f.inicio.toISOString()}-${f.tipo === "cita" ? f.cita.id : i}`} fila={f} zona={zona} barberoId={barberoId} />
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
    <div className="overflow-x-auto px-4 pb-4">
      <ol className="flex gap-2" aria-label="Agenda de la semana">
        {dias.map((d) => {
          const { corto, numero } = partesDia(d.fecha);
          return (
            <li key={d.fecha} className={`flex w-[150px] shrink-0 flex-col gap-2 rounded-xl bg-night-card p-2.5 ${d.fecha === hoy ? "ring-2 ring-acento-noche" : ""}`}>
              <Link href={`/app?vista=dia&fecha=${d.fecha}&barbero=${barberoId}`} className="flex items-baseline justify-between">
                <span className={`font-semibold ${d.fecha === hoy ? "text-acento-noche" : ""}`}>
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
                      <Link href={`/app/clientes/${c.clienteId}`} className="flex flex-col rounded-lg bg-night-line-2 px-2 py-1.5 text-[13px]">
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
