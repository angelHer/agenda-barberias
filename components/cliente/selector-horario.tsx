"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { reprogramarCita } from "@/app/[slug]/acciones";
import { btnPrimarioCliente, seccionCliente } from "@/components/ui/estilos";
import type { EstadoFormulario } from "@/lib/validaciones/reserva";

export type SlotVista = { inicio: string; etiqueta: string; libre: boolean; resumen: string };

type Props = {
  slug: string;
  servicioId: string;
  barberoId: string;
  nombreBarbero: string;
  diaEtiqueta: string;
  slots: SlotVista[];
  reprogramarId?: string;
};

export function SelectorHorario(p: Props) {
  const router = useRouter();
  const [elegido, setElegido] = useState<string | null>(null);
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(reprogramarCita, undefined);
  const slot = p.slots.find((s) => s.inicio === elegido);

  useEffect(() => {
    if (estado?.refrescar) router.refresh();
  }, [estado, router]);

  const continuar = () => {
    if (!slot) return;
    const q = new URLSearchParams({ servicio: p.servicioId, barbero: p.barberoId, inicio: slot.inicio });
    router.push(`/${p.slug}/reservar/datos?${q}`);
  };

  return (
    <>
      <section className="flex flex-col gap-2" aria-labelledby="titulo-horarios">
        <h2 id="titulo-horarios" className={`${seccionCliente} font-normal`}>
          Disponibles · {p.diaEtiqueta}
        </h2>
        {p.slots.length === 0 ? (
          <p className="rounded-xl bg-surface p-4 text-[15px] text-muted">
            No quedan horarios este día. Prueba con otro día o con otro barbero.
          </p>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Horarios">
              {p.slots.map((s) => {
                const activo = s.inicio === elegido;
                return (
                  <button
                    key={s.inicio}
                    type="button"
                    role="radio"
                    aria-checked={activo}
                    disabled={!s.libre}
                    onClick={() => setElegido(s.inicio)}
                    aria-label={s.libre ? s.etiqueta : `${s.etiqueta}, ocupado`}
                    className={`h-11 rounded-full text-[15px] font-medium ${
                      !s.libre
                        ? "bg-transparent text-soft line-through"
                        : activo
                          ? "bg-ink font-semibold text-white"
                          : "bg-surface text-black"
                    }`}
                  >
                    {s.etiqueta}
                  </button>
                );
              })}
            </div>
            <p className="px-4 text-[13px] text-muted">Los horarios tachados ya están ocupados.</p>
          </>
        )}
      </section>

      <div className="sticky bottom-0 -mx-4 mt-auto md:mt-2 flex flex-col gap-2.5 bg-bone px-4 pt-3 pb-6">
        {estado?.error && (
          <p role="alert" className="rounded-xl bg-surface px-3 py-2 text-sm font-medium text-peligro">
            {estado.error}
          </p>
        )}
        <p className="text-center text-[15px] text-muted" aria-live="polite">
          {slot ? `${p.nombreBarbero} · ${slot.resumen}` : "Elige un horario"}
        </p>
        {p.reprogramarId ? (
          <form action={accion}>
            <input type="hidden" name="slug" value={p.slug} />
            <input type="hidden" name="citaId" value={p.reprogramarId} />
            <input type="hidden" name="barberoId" value={p.barberoId} />
            <input type="hidden" name="inicio" value={slot?.inicio ?? ""} />
            <button type="submit" className={btnPrimarioCliente} disabled={!slot || enviando}>
              {enviando ? "Guardando…" : "Cambiar mi cita"}
            </button>
          </form>
        ) : (
          <button type="button" onClick={continuar} className={btnPrimarioCliente} disabled={!slot}>
            Continuar
          </button>
        )}
      </div>
    </>
  );
}
