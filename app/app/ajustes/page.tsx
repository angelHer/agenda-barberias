import Link from "next/link";
import { ChevronRight, Clock, Scissors, ShieldCheck, Store, Tags, Users } from "lucide-react";
import { soloDueno } from "@/lib/panel/contexto";

export const metadata = { title: "Ajustes" };

const SECCIONES = [
  { href: "/app/ajustes/datos", titulo: "Datos de la barbería", detalle: "Nombre, link, dirección y logo", Icono: Store },
  { href: "/app/ajustes/servicios", titulo: "Servicios", detalle: "Nombre, duración y precio", Icono: Scissors },
  { href: "/app/ajustes/horario", titulo: "Horario", detalle: "Días y horas de apertura", Icono: Clock },
  { href: "/app/ajustes/barberos", titulo: "Barberos", detalle: "Equipo, horarios e invitaciones", Icono: Users },
  { href: "/app/ajustes/etiquetas", titulo: "Etiquetas rápidas", detalle: "Las que tocas al cerrar una cita", Icono: Tags },
  { href: "/app/ajustes/politicas", titulo: "Reglas de reserva", detalle: "Anticipación, días a futuro y cancelación", Icono: ShieldCheck },
];

export default async function Ajustes() {
  const ctx = await soloDueno();
  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-6">
      <div>
        <h1 className="text-[34px] leading-[1.12] font-bold tracking-[-0.025em]">Ajustes</h1>
        <p className="text-sm text-night-muted">
          Tu link de reservas: <span className="font-semibold text-night-text">/{ctx.barberia.slug}</span>
        </p>
      </div>
      <ul className="flex flex-col overflow-hidden rounded-xl bg-night-card">
        {SECCIONES.map(({ href, titulo, detalle, Icono }) => (
          <li key={href} className="border-b border-night-line last:border-0">
            <Link href={href} className="flex min-h-[64px] items-center gap-3 px-4 py-2">
              <Icono size={20} aria-hidden="true" className="text-acento-noche" />
              <span className="flex flex-1 flex-col">
                <span className="text-[17px] tracking-[-0.01em]">{titulo}</span>
                <span className="text-[13px] text-night-muted">{detalle}</span>
              </span>
              <ChevronRight size={16} strokeWidth={3} aria-hidden="true" className="text-[#5A5A5F]" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
