import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { BarraInferior } from "@/components/cliente/barra-inferior";
import { TarjetaProximaCita } from "@/components/cliente/tarjeta-proxima-cita";
import { btnPrimarioCliente } from "@/components/ui/estilos";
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
      <main className="flex flex-1 flex-col gap-3.5 px-5 pt-5 pb-3">
        <div className="flex items-end justify-between">
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] text-muted">{cliente.nombre}</span>
            <h1 className="text-[30px] leading-[1.1] font-extrabold">Mis cortes</h1>
          </div>
          <span className="text-[13px] text-muted">
            {visitas} {visitas === 1 ? "visita" : "visitas"}
          </span>
        </div>

        {citas[0] && <TarjetaProximaCita slug={slug} cita={citas[0]} zona={zona} />}

        <h2 className="mt-1 font-sans text-xs font-semibold tracking-[0.06em] text-muted uppercase">Historial</h2>

        {cortes.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-2xl bg-surface p-5 text-center">
            <p className="font-semibold">Aún no tienes cortes registrados.</p>
            <p className="text-sm text-muted">Cuando tu barbero guarde tu corte, aquí verás las fotos y lo que te hicieron.</p>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {cortes.map((c) => (
              <li key={c.id} className="flex gap-3 rounded-2xl bg-surface p-3">
                {c.fotoFrente ? (
                  <Image
                    src={c.fotoFrente}
                    alt={`Foto de tu ${c.servicio.toLowerCase()} del ${fechaCompleta(c.fecha, zona)}`}
                    width={76}
                    height={76}
                    unoptimized
                    className="size-[76px] shrink-0 rounded-xl bg-[#E8E2D5] object-cover"
                  />
                ) : (
                  <span className="flex size-[76px] shrink-0 items-center justify-center rounded-xl bg-[#E8E2D5] text-center text-[11px] text-muted">
                    Sin foto
                  </span>
                )}
                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex justify-between gap-2">
                    <span className="text-[15px] font-semibold">{c.etiquetas[0] ?? c.servicio}</span>
                    <span className="shrink-0 text-xs text-muted">{fechaCompleta(c.fecha, zona)}</span>
                  </div>
                  <span className="text-[13px] text-muted">
                    {c.servicio} · con {c.barbero}
                  </span>
                  {c.nota && <p className="text-[13px] leading-snug">{c.nota}</p>}
                </div>
              </li>
            ))}
          </ul>
        )}

        {ultimo && (
          <Link
            href={`/${slug}/reservar/horario?servicio=${ultimo.servicioId}&barbero=${ultimo.barberoId}`}
            className={`${btnPrimarioCliente} mt-1 h-13 text-[15px]`}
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
