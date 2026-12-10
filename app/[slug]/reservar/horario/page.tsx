import Link from "next/link";
import { redirect } from "next/navigation";
import { Users } from "lucide-react";
import { ProgresoPasos } from "@/components/cliente/progreso-pasos";
import { SelectorHorario, type SlotVista } from "@/components/cliente/selector-horario";
import { Avatar } from "@/components/ui/avatar";
import { etiquetaPaso } from "@/components/ui/estilos";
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
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4">
      <ProgresoPasos paso={2} regresar={regresar} />
      <div className="flex flex-col gap-1">
        <span className={etiquetaPaso}>
          {reprogramarId ? "Cambiar cita" : "Paso 2 de 3"} · {servicio.nombre}
        </span>
        <h1 className="text-[28px] leading-[1.1] font-extrabold">¿Con quién y cuándo?</h1>
      </div>

      <nav aria-label="Barbero" className="-mx-5 overflow-x-auto px-5">
        <ul className="flex gap-2.5">
          {opciones.map((b) => {
            const activo = b.id === barberoId;
            return (
              <li key={b.id} className="min-w-[64px] flex-1">
                <Link
                  href={enlace({ barbero: b.id })}
                  aria-current={activo ? "true" : undefined}
                  className="flex flex-col items-center gap-1.5"
                  scroll={false}
                >
                  {b.id === CUALQUIERA ? (
                    <span
                      className={`flex size-14 items-center justify-center rounded-full ${activo ? "bg-ink text-bone ring-2 ring-ink ring-offset-3 ring-offset-bone" : "bg-[#E8E2D5]"}`}
                    >
                      <Users size={22} aria-hidden="true" />
                    </span>
                  ) : (
                    <Avatar
                      nombre={b.nombre}
                      foto={b.foto_url}
                      tamano={56}
                      className={activo ? "bg-ink text-bone ring-2 ring-ink ring-offset-3 ring-offset-bone" : "bg-[#E8E2D5] text-ink"}
                    />
                  )}
                  <span className="text-[13px] font-medium">{b.nombre}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <nav aria-label="Día" className="-mx-5 overflow-x-auto px-5 pb-1">
        <ul className="flex gap-2">
          {dias.map((d) => {
            const { corto, numero } = partesDia(d.fecha);
            const activo = d.fecha === fecha;
            const clase = `flex h-16 w-[52px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl border-2 ${
              !d.abierto
                ? "border-dashed border-line text-[#8A867E]"
                : activo
                  ? "border-ink bg-ink text-bone"
                  : "border-line bg-surface"
            }`;
            const contenido = (
              <>
                <span className="text-xs font-medium">{corto}</span>
                <span className="font-display text-lg font-extrabold">{numero}</span>
              </>
            );
            return (
              <li key={d.fecha}>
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
