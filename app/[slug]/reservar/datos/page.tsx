import Link from "next/link";
import { redirect } from "next/navigation";
import { FormularioDatos } from "@/components/cliente/formulario-datos";
import { ProgresoPasos } from "@/components/cliente/progreso-pasos";
import { tituloGrande } from "@/components/ui/estilos";
import { clientePorId } from "@/lib/clientes";
import { barberiaOFallar, barberosActivos, serviciosActivos } from "@/lib/datos/barberia";
import { fechaLarga, hora } from "@/lib/fechas";
import { CUALQUIERA } from "@/lib/reservas";
import { leerSesion } from "@/lib/sesion-cliente";

export const metadata = { title: "Tus datos" };

const texto = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function TusDatos({ params, searchParams }: PageProps<"/[slug]/reservar/datos">) {
  const { slug } = await params;
  const sp = await searchParams;
  const barberia = await barberiaOFallar(slug);
  const [servicios, barberos, sesion] = await Promise.all([
    serviciosActivos(barberia.id),
    barberosActivos(barberia.id),
    leerSesion(slug, barberia.id),
  ]);
  const servicio = servicios.find((s) => s.id === texto(sp.servicio));
  const barberoId = texto(sp.barbero) ?? CUALQUIERA;
  const inicioTexto = texto(sp.inicio);
  const inicio = inicioTexto ? new Date(inicioTexto) : null;
  if (!servicio || !inicio || Number.isNaN(inicio.getTime())) redirect(`/${slug}`);

  const barbero = barberos.find((b) => b.id === barberoId);
  const cliente = sesion ? await clientePorId(barberia.id, sesion.clienteId) : null;
  const horarioUrl = `/${slug}/reservar/horario?servicio=${servicio.id}&barbero=${barberoId}`;
  const zona = barberia.zona_horaria;

  return (
    <main className="flex flex-1 flex-col gap-[18px] px-4 pt-2">
      <ProgresoPasos paso={3} regresar={horarioUrl} etiquetaRegresar="Horario" />
      <h1 className={`${tituloGrande} px-1`}>¿A nombre de quién?</h1>

      <div className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3">
        <div className="flex min-w-0 flex-1 flex-col gap-px">
          <span className="text-[17px] tracking-[-0.01em]">
            {servicio.nombre} · {barbero?.nombre ?? "Cualquier barbero"}
          </span>
          <span className="text-sm text-muted first-letter:uppercase">
            {fechaLarga(inicio, zona)} · {hora(inicio, zona)} · {servicio.duracion_min} min
          </span>
        </div>
        <Link href={horarioUrl} className="flex min-h-11 items-center text-[17px] text-acento">
          Cambiar
        </Link>
      </div>

      <FormularioDatos
        slug={slug}
        servicioId={servicio.id}
        barberoId={barberoId}
        inicio={inicio.toISOString()}
        regresarHorario={horarioUrl}
        telefonoInicial={cliente?.telefono_e164.replace(/^\+52/, "")}
        nombreInicial={cliente?.nombre}
      />
    </main>
  );
}
