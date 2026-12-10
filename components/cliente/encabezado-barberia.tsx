import Image from "next/image";
import { Scissors } from "lucide-react";
import type { Barberia } from "@/lib/datos/tipos";

export function EncabezadoBarberia({ barberia, estado }: { barberia: Barberia; estado: string }) {
  return (
    <header className="flex items-center gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-ink text-bone">
        {barberia.logo_url ? (
          <Image src={barberia.logo_url} alt="" width={44} height={44} className="size-11 object-cover" />
        ) : (
          <Scissors size={22} aria-hidden="true" />
        )}
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="truncate font-display text-[17px] font-extrabold">{barberia.nombre}</span>
        <span className="truncate text-[13px] text-muted">
          {[barberia.direccion, estado].filter(Boolean).join(" · ")}
        </span>
      </div>
    </header>
  );
}
