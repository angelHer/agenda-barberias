import Image from "next/image";
import { Scissors } from "lucide-react";
import type { Barberia } from "@/lib/datos/tipos";

export function EncabezadoBarberia({ barberia, estado }: { barberia: Barberia; estado: string }) {
  return (
    <header className="flex items-center gap-2.5 px-1">
      <div className="flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-ink text-white">
        {barberia.logo_url ? (
          <Image src={barberia.logo_url} alt="" width={36} height={36} className="size-9 object-cover" />
        ) : (
          <Scissors size={18} strokeWidth={1.8} aria-hidden="true" />
        )}
      </div>
      <div className="flex min-w-0 flex-col">
        <span className="truncate text-[15px] font-semibold tracking-[-0.01em]">{barberia.nombre}</span>
        <span className="truncate text-[13px] text-muted">
          {[barberia.direccion, estado].filter(Boolean).join(" · ")}
        </span>
      </div>
    </header>
  );
}
