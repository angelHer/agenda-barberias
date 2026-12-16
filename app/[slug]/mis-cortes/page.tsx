import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { BarraInferior } from "@/components/cliente/barra-inferior";
import { TarjetaProximaCita } from "@/components/cliente/tarjeta-proxima-cita";
import { btnSecundarioCliente, seccionCliente, tituloGrande } from "@/components/ui/estilos";
import { iniciales } from "@/components/ui/avatar";
import { proximasCitas } from "@/lib/citas-cliente";
import { clientePorId } from "@/lib/clientes";
import { barberiaOFallar } from "@/lib/datos/barberia";
import { fechaCompleta } from "@/lib/fechas";
import { contarVisitas, historialCortes } from "@/lib/historial";
import { leerSesion } from "@/lib/sesion-cliente";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const metadata = { title: "Mis cortes" };

export default async function MisCortes({ params }: PageProps<"/[slug]/mis-cortes">) {
  const { slug } = await params;
  const barberia = await barberiaOFallar(slug);
  const sesion = await leerSesion(slug, barberia.id);
  // Photos and notes only with a verified session.
  if (!sesion?.verificado) redirect(`/${slug}/verificar?siguiente=/${slug}/mis-cortes`);

  const [cliente, cortes, visitas, citas] = await Promise.all([
    clientePorId(barberia.id, sesion.clienteId),
    historialCortes(supabaseAdmin(), barberia.id, sesion.clienteId, { paraCliente: true }),
    contarVisitas(barberia.id, sesion.clienteId),
    proximasCitas(barberia.id, sesion.clienteId),
  ]);
  if (!cliente) redirect(`/${slug}/verificar`);
  const ultimo = cortes.find((c) => c.servicioId);
  const zona = barberia.zona_horaria;

  return (
    <>
      <main className="flex flex-1 flex-col gap-5 px-4 pt-5 pb-4">
        <div className="flex items-end justify-between px-1">
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-medium text-muted">
              {cliente.nombre} · {visitas} {visitas === 1 ? "visita" : "visitas"}
            </span>
            <h1 className={tituloGrande}>Mis cortes</h1>
          </div>
          <span
            aria-hidden="true"
            className="flex size-9 items-center justify-center rounded-full bg-[#D1D1D6] text-sm font-semibold text-[#3A3A3C]"
          >
            {iniciales(cliente.nombre)}
          </span>
        </div>

        {citas[0] && <TarjetaProximaCita slug={slug} cita={citas[0]} zona={zona} />}

        <section className="flex flex-col gap-1.5" aria-labelledby="titulo-historial">
        <h2 id="titulo-historial" className={`${seccionCliente} font-normal`}>
          Historial
        </h2>

        {cortes.length === 0 ? (
          <div className="flex flex-col gap-1 rounded-xl bg-surface p-5 text-center">
            <p className="text-[17px] font-semibold">Aún no tienes cortes registrados.</p>
            <p className="text-[15px] text-muted">Cuando tu barbero guarde tu corte, aquí verás las fotos y lo que te hicieron.</p>
          </div>
        ) : (
          <ul className="flex flex-col rounded-xl bg-surface pl-4">
            {cortes.map((c, i) => (
              <li key={c.id} className={`flex gap-3 py-3 pr-4 ${i < cortes.length - 1 ? "border-b border-line" : ""}`}>
                {c.fotoFrente ? (
                  <Image
                    src={c.fotoFrente}
                    alt={`Foto de tu ${c.servicio.toLowerCase()} del ${fechaCompleta(c.fecha, zona)}`}
                    width={64}
                    height={64}
                    unoptimized
                    className="size-16 shrink-0 rounded-[10px] bg-line object-cover"
                  />
                ) : (
                  <span className="flex size-16 shrink-0 items-center justify-center rounded-[10px] bg-line text-center text-[11px] text-muted">
                    Sin foto
                  </span>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex justify-between gap-2">
                    <span className="text-[17px] font-semibold tracking-[-0.01em]">{c.etiquetas[0] ?? c.servicio}</span>
                    <span className="shrink-0 text-sm text-muted">{fechaCompleta(c.fecha, zona)}</span>
                  </div>
                  <span className="text-sm text-muted">
                    {c.servicio} · con {c.barbero}
                  </span>
                  {c.nota && <p className="text-[15px] leading-[1.35] text-[#3A3A3C]">{c.nota}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}
        </section>

        {ultimo && (
          <Link
            href={`/${slug}/reservar/horario?servicio=${ultimo.servicioId}&barbero=${ultimo.barberoId}`}
            className={btnSecundarioCliente}
          >
            <RotateCcw size={18} aria-hidden="true" />
            Reservar lo mismo otra vez
          </Link>
        )}
      </main>
      <BarraInferior slug={slug} activa="cortes" />
    </>
  );
}
