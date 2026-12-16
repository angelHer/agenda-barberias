import Link from "next/link";
import { redirect } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { BarraInferior } from "@/components/cliente/barra-inferior";
import { btnPrimarioCliente, tituloGrande } from "@/components/ui/estilos";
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
      <main className="flex flex-1 flex-col gap-5 px-4 pt-5 pb-4">
        <h1 className={`${tituloGrande} px-1`}>Mis citas</h1>
        {citas.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-xl bg-surface p-5 text-center">
            <p className="text-[17px] font-semibold">No tienes citas próximas.</p>
            <Link href={`/${slug}`} className={btnPrimarioCliente}>
              Reservar
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col rounded-xl bg-surface pl-4">
            {citas.map((c, i) => (
              <li key={c.id}>
                <Link
                  href={`/${slug}/cita/${c.id}`}
                  className={`flex min-h-[60px] items-center gap-3 py-2.5 pr-4 ${i < citas.length - 1 ? "border-b border-line" : ""}`}
                >
                  <span className="flex flex-1 flex-col gap-px">
                    <span className="text-[17px] tracking-[-0.01em] first-letter:uppercase">
                      {fechaLarga(c.inicio, zona)} · {hora(c.inicio, zona)}
                    </span>
                    <span className="text-sm text-muted">
                      {c.servicio} · con {c.barbero}
                    </span>
                  </span>
                  <ChevronRight size={16} strokeWidth={3} aria-hidden="true" className="text-[#C4C4C7]" />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {!sesion.verificado && (
          <p className="px-4 text-[13px] text-muted">
            ¿Reservaste desde otro celular?{" "}
            <Link href={`/${slug}/verificar?siguiente=/${slug}/mis-citas`} className="text-acento">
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
