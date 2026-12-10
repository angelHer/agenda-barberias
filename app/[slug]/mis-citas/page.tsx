import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { BarraInferior } from "@/components/cliente/barra-inferior";
import { btnPrimarioCliente } from "@/components/ui/estilos";
import { proximasCitas } from "@/lib/citas-cliente";
import { barberiaOFallar } from "@/lib/datos/barberia";
import { fechaLarga, hora } from "@/lib/fechas";
import { leerSesion } from "@/lib/sesion-cliente";

export const metadata = { title: "Mis citas" };

export default async function MisCitas({ params }: PageProps<"/[slug]/mis-citas">) {
  const { slug } = await params;
  const barberia = await barberiaOFallar(slug);
  const sesion = await leerSesion(slug, barberia.id);
  if (!sesion) redirect(`/${slug}/verificar?siguiente=/${slug}/mis-citas`);
  // A light session only sees the appointments booked from this device.
  const citas = (await proximasCitas(barberia.id, sesion.clienteId)).filter(
    (c) => sesion.verificado || sesion.citas.includes(c.id),
  );
  const zona = barberia.zona_horaria;

  return (
    <>
      <main className="flex flex-1 flex-col gap-4 px-5 pt-5 pb-3">
        <h1 className="text-[30px] leading-[1.1] font-extrabold">Mis citas</h1>
        {citas.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-2xl bg-surface p-5 text-center">
            <p className="font-semibold">No tienes citas próximas.</p>
            <Link href={`/${slug}`} className={btnPrimarioCliente}>
              Reservar
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {citas.map((c) => (
              <li key={c.id}>
                <Link href={`/${slug}/cita/${c.id}`} className="flex items-center gap-3 rounded-2xl bg-surface p-4">
                  <span className="flex flex-1 flex-col gap-0.5">
                    <span className="font-semibold first-letter:uppercase">
                      {fechaLarga(c.inicio, zona)} · {hora(c.inicio, zona)}
                    </span>
                    <span className="text-sm text-muted">
                      {c.servicio} con {c.barbero}
                    </span>
                  </span>
                  <ChevronRight size={18} aria-hidden="true" className="text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {!sesion.verificado && (
          <p className="text-sm text-muted">
            ¿Reservaste desde otro celular?{" "}
            <Link href={`/${slug}/verificar?siguiente=/${slug}/mis-citas`} className="font-semibold text-ink underline">
              Verifica tu número
            </Link>{" "}
            para verlas todas.
          </p>
        )}
      </main>
      <BarraInferior slug={slug} activa="citas" />
    </>
  );
}
