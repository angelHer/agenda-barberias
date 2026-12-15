import Link from "next/link";
import { ChevronLeft, LockKeyhole } from "lucide-react";
import { VerificarNumero } from "@/components/cliente/verificar-numero";
import { clientePorId } from "@/lib/clientes";
import { barberiaOFallar } from "@/lib/datos/barberia";
import { leerSesion } from "@/lib/sesion-cliente";

export const metadata = { title: "Verifica tu número" };

const AVISOS: Record<string, string> = {
  vencido: "Ese link ya venció (duran 7 días). Pide un código y entras en segundos.",
  invalido: "Ese link no es válido. Pide un código para entrar.",
};

export default async function Verificar({ params, searchParams }: PageProps<"/[slug]/verificar">) {
  const { slug } = await params;
  const sp = await searchParams;
  const barberia = await barberiaOFallar(slug);
  const sesion = await leerSesion(slug, barberia.id);
  const cliente = sesion ? await clientePorId(barberia.id, sesion.clienteId) : null;
  const motivo = typeof sp.motivo === "string" ? AVISOS[sp.motivo] : undefined;
  const siguiente = typeof sp.siguiente === "string" ? sp.siguiente : undefined;

  return (
    <main className="flex flex-1 flex-col gap-[22px] px-4 pt-2 pb-6">
      <div className="flex h-11 items-center">
        <Link href={`/${slug}`} className="-ml-1.5 flex min-h-11 items-center gap-0.5 text-[17px] text-acento">
          <ChevronLeft size={24} strokeWidth={2.6} aria-hidden="true" />
          Inicio
        </Link>
      </div>
      <div className="flex flex-col items-center gap-3.5 px-2 pt-2 text-center">
        <span className="flex size-[60px] items-center justify-center rounded-full bg-acento-suave text-acento">
          <LockKeyhole size={28} aria-hidden="true" />
        </span>
        <h1 className="text-[28px] leading-[1.15] font-bold">Confirma que eres tú</h1>
        <p className="text-[15px] leading-[1.45] text-muted">
          Tu historial tiene fotos y notas, por eso lo protegemos.
          {!cliente && " Escribe tu número y te mandamos un código por WhatsApp."}
        </p>
      </div>
      {motivo && (
        <p role="status" className="rounded-xl bg-surface px-4 py-3 text-[15px] text-peligro">
          {motivo}
        </p>
      )}
      <VerificarNumero slug={slug} telefonoSesion={cliente?.telefono_e164} siguiente={siguiente} />
    </main>
  );
}
