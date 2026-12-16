import Link from "next/link";
import { CalendarDays, Plus, Scissors } from "lucide-react";

const ITEMS = [
  { clave: "reservar", etiqueta: "Reservar", ruta: "", Icono: Plus },
  { clave: "citas", etiqueta: "Mis citas", ruta: "/mis-citas", Icono: CalendarDays },
  { clave: "cortes", etiqueta: "Mis cortes", ruta: "/mis-cortes", Icono: Scissors },
] as const;

export function BarraInferior({ slug, activa }: { slug: string; activa: "reservar" | "citas" | "cortes" }) {
  return (
    <nav
      aria-label="Secciones"
      className="sticky bottom-0 flex h-16 shrink-0 border-t border-[#D1D1D6] bg-[#F9F9F9]/95 pb-2 backdrop-blur"
    >
      {ITEMS.map(({ clave, etiqueta, ruta, Icono }) => {
        const actual = clave === activa;
        return (
          <Link
            key={clave}
            href={`/${slug}${ruta}`}
            aria-current={actual ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-[3px] text-[11px] ${actual ? "font-semibold text-acento" : "font-medium text-[#8A8A8E]"}`}
          >
            <Icono size={24} aria-hidden="true" strokeWidth={1.8} />
            {etiqueta}
          </Link>
        );
      })}
    </nav>
  );
}
