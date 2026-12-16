"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CalendarOff, Settings, Users } from "lucide-react";

export function NavegacionPanel({ esDueno }: { esDueno: boolean }) {
  const ruta = usePathname();
  const items = [
    { href: "/app", etiqueta: "Agenda", Icono: CalendarDays, activo: ruta === "/app" || ruta.startsWith("/app/citas") },
    { href: "/app/clientes", etiqueta: "Clientes", Icono: Users, activo: ruta.startsWith("/app/clientes") },
    { href: "/app/bloqueos", etiqueta: "Bloqueos", Icono: CalendarOff, activo: ruta.startsWith("/app/bloqueos") },
    ...(esDueno ? [{ href: "/app/ajustes", etiqueta: "Ajustes", Icono: Settings, activo: ruta.startsWith("/app/ajustes") }] : []),
  ];
  return (
    <nav
      aria-label="Panel"
      className="sticky bottom-0 z-10 flex h-16 shrink-0 border-t border-[#2C2C2E] bg-[#161616]/95 pb-2 backdrop-blur"
    >
      {items.map(({ href, etiqueta, Icono, activo }) => (
        <Link
          key={href}
          href={href}
          aria-current={activo ? "page" : undefined}
          className={`flex flex-1 flex-col items-center justify-center gap-[3px] text-[11px] ${activo ? "font-semibold text-acento-noche" : "font-medium text-[#8E8E93]"}`}
        >
          <Icono size={24} strokeWidth={1.8} aria-hidden="true" />
          {etiqueta}
        </Link>
      ))}
    </nav>
  );
}
