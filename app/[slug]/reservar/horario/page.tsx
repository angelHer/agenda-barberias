import Link from "next/link";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import { ProgresoPasos } from "@/components/cliente/progreso-pasos";
import { SelectorHorario, type SlotVista } from "@/components/cliente/selector-horario";
import { Avatar } from "@/components/ui/avatar";
import { etiquetaPaso, seccionCliente, tituloGrande } from "@/components/ui/estilos";
import { citaPorId } from "@/lib/citas-cliente";
import { barberiaOFallar, barberosActivos, horariosBarberia, horariosDe, serviciosActivos } from "@/lib/datos/barberia";
import { diasReservables } from "@/lib/disponibilidad";
import { diaCorto, fechaHoraCorta, hora, partesDia } from "@/lib/fechas";
import { CUALQUIERA, consultarSlots } from "@/lib/reservas";
import { leerSesion, puedeAdministrarCita } from "@/lib/sesion-cliente";

export const metadata = { title: "Elige horario" };

const texto = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function ElegirHorario({ params, searchParams }: PageProps<"/[slug]/reservar/horario">) {
  const { slug } = await params;
  const sp = await searchParams;
  const barberia = await barberiaOFallar(slug);
  const reprogramarId = texto(sp.reprogramar);

  let servicioId = texto(sp.servicio);
  if (reprogramarId) {
    const [cita, sesion] = await Promise.all([citaPorId(barberia.id, reprogramarId), leerSesion(slug, barberia.id)]);
    if (!cita || !puedeAdministrarCita(sesion, { id: cita.id, cliente_id: cita.clienteId })) redirect(`/${slug}/verificar`);
    servicioId = cita.servicioId;
  }

  const [servicios, barberos, horarios] = await Promise.all([
    serviciosActivos(barberia.id),
    barberosActivos(barberia.id),
    horariosDe(barberia.id),
  ]);
  const servicio = servicios.find((s) => s.id === servicioId);
  if (!servicio) redirect(`/${slug}`);

  const barberoId = barberos.some((b) => b.id === texto(sp.barbero)) ? (texto(sp.barbero) as string) : CUALQUIERA;
  const dias = diasReservables({
    ahora: new Date(),
    zonaHoraria: barberia.zona_horaria,
    ventanaMaxDias: Math.min(14, barberia.ventana_max_dias),
    horariosBarberia: horariosBarberia(horarios),
  });
  const consulta = (f: string) => consultarSlots({ barberia, servicio, barberoId, fecha: f, excluirCitaId: reprogramarId });
  const pedida = dias.find((d) => d.fecha === texto(sp.fecha) && d.abierto)?.fecha;
  let fecha = pedida;
  let slots: Awaited<ReturnType<typeof consulta>>["slots"] = [];
  if (pedida) {
    slots = (await consulta(pedida)).slots;
  } else {
    // No day chosen: jump to the first open day that still has a free slot (late at night, today is full).
    for (const d of dias.filter((x) => x.abierto).slice(0, 4)) {
      fecha ??= d.fecha;
      const r = await consulta(d.fecha);
      if (r.slots.some((x) => x.barberos.length > 0)) {
        fecha = d.fecha;
        slots = r.slots;
        break;
      }
    }
  }

  const zona = barberia.zona_horaria;
  const vista: SlotVista[] = slots.map((s) => ({
    inicio: s.inicio.toISOString(),
    etiqueta: hora(s.inicio, zona),
    libre: s.barberos.length > 0,
    resumen: fechaHoraCorta(s.inicio, zona),
  }));

  const base = new URLSearchParams({ servicio: servicio.id });
  if (reprogramarId) base.set("reprogramar", reprogramarId);
  const enlace = (cambios: Record<string, string>) => {
    const q = new URLSearchParams(base);
    q.set("barbero", barberoId);
    if (fecha) q.set("fecha", fecha);
    for (const [k, v] of Object.entries(cambios)) q.set(k, v);
    return `/${slug}/reservar/horario?${q}`;
  };
  const opciones = [{ id: CUALQUIERA, nombre: "Cualquiera", foto_url: null }, ...barberos];
  const nombreBarbero = barberos.find((b) => b.id === barberoId)?.nombre ?? "Cualquiera";
  const regresar = reprogramarId ? `/${slug}/cita/${reprogramarId}` : `/${slug}?servicio=${servicio.id}`;

  return (
    <main className="flex flex-1 flex-col gap-[18px] px-4 pt-2">
      <ProgresoPasos paso={2} regresar={regresar} etiquetaRegresar={reprogramarId ? "Mi cita" : "Servicio"} />
      <div className="flex flex-col gap-1 px-1">
        {reprogramarId && <span className={etiquetaPaso}>Cambiar cita · {servicio.nombre}</span>}
        <h1 className={tituloGrande}>¿Con quién y cuándo?</h1>
      </div>

      <nav aria-labelledby="titulo-barbero" className="flex flex-col gap-2">
        <span id="titulo-barbero" className={seccionCliente}>
          Barbero
        </span>
        <ul className="sin-barra flex gap-2 overflow-x-auto md:flex-wrap md:overflow-visible rounded-xl bg-surface px-2 py-3.5">
          {opciones.map((b) => {
            const activo = b.id === barberoId;
            const anillo = activo
              ? "bg-ink text-white ring-2 ring-acento ring-offset-2 ring-offset-surface"
              : "bg-line text-[#3A3A3C]";
            return (
              <li key={b.id} className="w-[76px] shrink-0 grow md:grow-0">
                <Link
                  href={enlace({ barbero: b.id })}
                  aria-current={activo ? "true" : undefined}
                  className="flex flex-col items-center gap-1.5"
                  scroll={false}
                >
                  {b.id === CUALQUIERA ? (
                    <span className={`flex size-[52px] items-center justify-center rounded-full ${anillo}`}>
                      <Users size={22} aria-hidden="true" />
                    </span>
                  ) : (
                    <Avatar nombre={b.nombre} foto={b.foto_url} tamano={52} className={anillo} />
                  )}
                  <span className={`max-w-full truncate text-[13px] ${activo ? "font-semibold text-black" : "text-muted"}`}>{b.nombre}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav aria-labelledby="titulo-dia" className="flex flex-col gap-2">
        <span id="titulo-dia" className={seccionCliente}>
          Día
        </span>
        <ul className="sin-barra flex gap-1 overflow-x-auto md:flex-wrap md:gap-y-3 md:overflow-visible rounded-xl bg-surface px-1.5 py-2.5">
          {dias.map((d) => {
            const { corto, numero } = partesDia(d.fecha);
            const activo = d.fecha === fecha;
            const contenido = (
              <>
                <span className={`text-[11px] font-semibold tracking-[0.02em] uppercase ${d.abierto ? "text-muted" : "text-soft"}`}>
                  {corto}
                </span>
                <span
                  className={`flex size-10 items-center justify-center rounded-full text-[19px] ${
                    !d.abierto ? "text-soft line-through" : activo ? "bg-acento font-semibold text-white" : "text-black"
                  }`}
                >
                  {numero}
                </span>
              </>
            );
            const clase = "flex w-12 shrink-0 flex-col items-center gap-1";
            return (
              <li key={d.fecha} className="flex-1 md:flex-none">
                {d.abierto ? (
                  <Link href={enlace({ fecha: d.fecha })} aria-current={activo ? "date" : undefined} className={clase} scroll={false}>
                    {contenido}
                  </Link>
                ) : (
                  <span className={clase} aria-label={`${corto} ${numero}, cerrado`}>
                    {contenido}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      <SelectorHorario
        key={`${barberoId}-${fecha}`}
        slug={slug}
        servicioId={servicio.id}
        barberoId={barberoId}
        nombreBarbero={nombreBarbero}
        diaEtiqueta={fecha ? diaCorto(new Date(`${fecha}T12:00:00Z`), "UTC") : "sin días abiertos"}
        slots={vista}
        reprogramarId={reprogramarId}
      />
    </main>
  );
}
