"use client";

import Link from "next/link";
import { useState } from "react";
import { Check } from "lucide-react";
import { precio } from "@/lib/fechas";
import type { Servicio } from "@/lib/datos/tipos";
import { btnPrimarioCliente, grupoCliente, seccionCliente } from "@/components/ui/estilos";

export function SelectorServicio({
  slug,
  servicios,
  inicial,
  extraParams = "",
}: {
  slug: string;
  servicios: Servicio[];
  inicial?: string;
  extraParams?: string;
}) {
  const [elegido, setElegido] = useState(inicial ?? servicios[0]?.id ?? "");

  return (
    <>
      <fieldset className="flex flex-col gap-1.5">
        <legend className={`${seccionCliente} mb-1.5`}>Servicios</legend>
        <div className={grupoCliente}>
          {servicios.map((s, i) => {
            const activo = elegido === s.id;
            return (
              <label
                key={s.id}
                className="flex cursor-pointer items-stretch pl-4 has-focus-visible:bg-acento-suave"
              >
                <input
                  type="radio"
                  name="servicio"
                  value={s.id}
                  checked={activo}
                  onChange={() => setElegido(s.id)}
                  className="sr-only"
                />
                <span
                  className={`flex min-h-[60px] flex-1 items-center gap-3 py-2.5 pr-4 ${
                    i < servicios.length - 1 ? "border-b border-line" : ""
                  }`}
                >
                  <span className="flex flex-1 flex-col gap-px">
                    <span className="text-[17px] tracking-[-0.01em] text-black">{s.nombre}</span>
                    <span className="text-sm text-muted">
                      {s.duracion_min} min · {precio(s.precio_centavos)}
                    </span>
                  </span>
                  {activo && <Check size={20} strokeWidth={2.6} className="text-acento" aria-hidden="true" />}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="sticky bottom-0 -mx-4 mt-auto md:mt-2 bg-bone px-4 pt-3 pb-6">
        <Link
          href={`/${slug}/reservar/horario?servicio=${elegido}${extraParams}`}
          className={btnPrimarioCliente}
          aria-disabled={!elegido}
        >
          Elegir horario
        </Link>
      </div>
    </>
  );
}
