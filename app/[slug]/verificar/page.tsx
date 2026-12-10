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
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-6">
      <Link href={`/${slug}`} aria-label="Regresar" className="flex size-11 items-center justify-center rounded-xl border-2 border-line">
        <ChevronLeft size={20} aria-hidden="true" />
      </Link>
      <span className="mt-2 flex size-14 items-center justify-center rounded-2xl bg-ink text-amber">
        <LockKeyhole size={26} aria-hidden="true" />
      </span>
      <div className="flex flex-col gap-2">
        <h1 className="text-[28px] leading-[1.1] font-extrabold">Confirma que eres tú</h1>
        <p className="text-[15px] leading-relaxed text-muted">
          Tu historial tiene fotos y notas, por eso lo protegemos.
          {!cliente && " Escribe tu número y te mandamos un código por WhatsApp."}
        </p>
      </div>
      {motivo && (
        <p role="status" className="rounded-[14px] border-2 border-rust/30 bg-surface px-4 py-3 text-sm font-medium text-rust">
          {motivo}
        </p>
      )}
      <VerificarNumero slug={slug} telefonoSesion={cliente?.telefono_e164} siguiente={siguiente} />
    </main>
  );
}
