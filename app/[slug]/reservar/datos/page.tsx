import Link from "next/link";
import { redirect } from "next/navigation";
import { FormularioDatos } from "@/components/cliente/formulario-datos";
import { ProgresoPasos } from "@/components/cliente/progreso-pasos";
import { etiquetaPaso } from "@/components/ui/estilos";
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
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4">
      <ProgresoPasos paso={3} regresar={horarioUrl} />
      <div className="flex flex-col gap-1">
        <span className={etiquetaPaso}>Paso 3 de 3 · Tus datos</span>
        <h1 className="text-[28px] leading-[1.1] font-extrabold">¿A nombre de quién?</h1>
      </div>

      <div className="flex items-center gap-3 rounded-[14px] bg-surface px-3.5 py-3">
        <div className="flex flex-1 flex-col gap-0.5">
          <span className="text-sm font-semibold">
            {servicio.nombre} · {barbero?.nombre ?? "Cualquier barbero"}
          </span>
          <span className="text-[13px] text-muted first-letter:uppercase">
            {fechaLarga(inicio, zona)} · {hora(inicio, zona)} · {servicio.duracion_min} min
          </span>
        </div>
        <Link href={horarioUrl} className="flex min-h-11 items-center text-[13px] font-semibold text-rust">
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
