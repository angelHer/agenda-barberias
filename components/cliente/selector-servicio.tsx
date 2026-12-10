"use client";

import Link from "next/link";
import { useState } from "react";
import { precio } from "@/lib/fechas";
import type { Servicio } from "@/lib/datos/tipos";
import { btnPrimarioCliente } from "@/components/ui/estilos";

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
      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] font-semibold text-muted">O elige un servicio</legend>
        {servicios.map((s) => {
          const activo = elegido === s.id;
          return (
            <label
              key={s.id}
              className={`flex min-h-[60px] cursor-pointer items-center gap-3 rounded-[14px] border-2 px-4 py-2.5 ${
                activo ? "border-ink bg-surface" : "border-line"
              } has-focus-visible:outline-3 has-focus-visible:outline-amber`}
            >
              <input
                type="radio"
                name="servicio"
                value={s.id}
                checked={activo}
                onChange={() => setElegido(s.id)}
                className="sr-only"
              />
              <span className="flex flex-1 flex-col gap-0.5">
                <span className="text-[15px] font-semibold">{s.nombre}</span>
                <span className="text-[13px] text-muted">
                  {s.duracion_min} min · {precio(s.precio_centavos)}
                </span>
              </span>
              <span
                aria-hidden="true"
                className="flex size-[22px] items-center justify-center rounded-full border-2 border-ink"
              >
                {activo && <span className="size-2.5 rounded-full bg-ink" />}
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className="sticky bottom-0 -mx-5 mt-auto bg-bone px-5 pt-3 pb-6">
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
