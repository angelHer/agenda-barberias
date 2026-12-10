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
    <nav aria-label="Panel" className="sticky bottom-0 z-10 flex h-[68px] shrink-0 border-t border-night-line bg-ink">
      {items.map(({ href, etiqueta, Icono, activo }) => (
        <Link
          key={href}
          href={href}
          aria-current={activo ? "page" : undefined}
          className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs ${activo ? "font-semibold text-amber" : "font-medium text-night-muted"}`}
        >
          <Icono size={22} aria-hidden="true" />
          {etiqueta}
        </Link>
      ))}
    </nav>
  );
}
