import Link from "next/link";
import { CalendarDays, Plus, Scissors } from "lucide-react";

const ITEMS = [
  { clave: "reservar", etiqueta: "Reservar", ruta: "", Icono: Plus },
  { clave: "citas", etiqueta: "Mis citas", ruta: "/mis-citas", Icono: CalendarDays },
  { clave: "cortes", etiqueta: "Mis cortes", ruta: "/mis-cortes", Icono: Scissors },
] as const;

export function BarraInferior({ slug, activa }: { slug: string; activa: "reservar" | "citas" | "cortes" }) {
  return (
    <nav aria-label="Secciones" className="sticky bottom-0 flex h-[68px] shrink-0 border-t border-line bg-[#FBF9F4]">
      {ITEMS.map(({ clave, etiqueta, ruta, Icono }) => {
        const actual = clave === activa;
        return (
          <Link
            key={clave}
            href={`/${slug}${ruta}`}
            aria-current={actual ? "page" : undefined}
            className={`flex flex-1 flex-col items-center justify-center gap-1 text-xs ${actual ? "font-semibold text-ink" : "font-medium text-muted"}`}
          >
            <Icono size={22} aria-hidden="true" strokeWidth={actual ? 2.4 : 2} />
            {etiqueta}
          </Link>
        );
      })}
    </nav>
  );
}
