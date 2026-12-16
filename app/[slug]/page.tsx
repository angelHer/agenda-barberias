import Link from "next/link";
import { ChevronRight, RotateCcw } from "lucide-react";
import { EncabezadoBarberia } from "@/components/cliente/encabezado-barberia";
import { ProgresoPasos } from "@/components/cliente/progreso-pasos";
import { SelectorServicio } from "@/components/cliente/selector-servicio";
import { grupoCliente, tituloGrande } from "@/components/ui/estilos";
import { ultimaVisita } from "@/lib/clientes";
import { barberiaOFallar, horariosBarberia, horariosDe, serviciosActivos } from "@/lib/datos/barberia";
import { haceCuanto } from "@/lib/fechas";
import { estadoApertura } from "@/lib/horario-texto";
import { leerSesion } from "@/lib/sesion-cliente";

export default async function ElegirServicio({ params, searchParams }: PageProps<"/[slug]">) {
  const { slug } = await params;
  const { servicio } = await searchParams;
  const barberia = await barberiaOFallar(slug);
  const [servicios, horarios, sesion] = await Promise.all([
    serviciosActivos(barberia.id),
    horariosDe(barberia.id),
    leerSesion(slug, barberia.id),
  ]);
  const ultima = sesion ? await ultimaVisita(barberia.id, sesion.clienteId) : null;

  return (
    <main className="flex flex-1 flex-col gap-5 px-4 pt-4">
      <EncabezadoBarberia barberia={barberia} estado={estadoApertura(horariosBarberia(horarios), new Date(), barberia.zona_horaria)} />

      <div className="flex flex-col gap-1 px-1">
        <ProgresoPasos paso={1} />
        <h1 className={tituloGrande}>¿Qué te hacemos hoy?</h1>
      </div>

      {ultima && (
        <Link
          href={`/${slug}/reservar/horario?servicio=${ultima.servicioId}&barbero=${ultima.barberoId}`}
          className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3 text-black"
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-acento-suave text-acento">
            <RotateCcw size={20} aria-hidden="true" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col gap-px">
            <span className="text-[17px] font-medium tracking-[-0.01em]">Repetir mi último corte</span>
            <span className="text-sm text-muted">
              {ultima.servicio} · {ultima.barbero} · {haceCuanto(ultima.fecha)}
            </span>
          </span>
          <ChevronRight size={16} strokeWidth={3} className="text-[#C4C4C7]" aria-hidden="true" />
        </Link>
      )}

      {servicios.length === 0 ? (
        <p className={`${grupoCliente} p-4 text-[15px] text-muted`}>
          Esta barbería todavía no tiene servicios para reservar en línea. Llámales para apartar tu lugar.
        </p>
      ) : (
        <SelectorServicio slug={slug} servicios={servicios} inicial={typeof servicio === "string" ? servicio : undefined} />
      )}

      <nav className="flex justify-center gap-4 pb-4 text-[15px] text-acento" aria-label="Más opciones">
        <Link href={`/${slug}/mis-cortes`} className="flex min-h-11 items-center underline-offset-2 hover:underline">
          Ver mis cortes
        </Link>
        <Link href={`/${slug}/privacidad`} className="flex min-h-11 items-center underline-offset-2 hover:underline">
          Aviso de privacidad
        </Link>
      </nav>
    </main>
  );
}
