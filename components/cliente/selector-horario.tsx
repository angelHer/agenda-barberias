"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { reprogramarCita } from "@/app/[slug]/acciones";
import { btnPrimarioCliente } from "@/components/ui/estilos";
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
        <h2 id="titulo-horarios" className="font-sans text-[13px] font-semibold text-muted">
          Horarios disponibles · {p.diaEtiqueta}
        </h2>
        {p.slots.length === 0 ? (
          <p className="rounded-2xl bg-surface p-4 text-sm text-muted">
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
                    className={`h-11 rounded-[10px] border-2 text-sm font-semibold ${
                      !s.libre
                        ? "border-[#E8E2D5] text-[#8A867E] line-through"
                        : activo
                          ? "border-ink bg-ink text-bone"
                          : "border-line bg-surface text-ink"
                    }`}
                  >
                    {s.etiqueta}
                  </button>
                );
              })}
            </div>
            <p className="text-xs text-muted">Los horarios tachados ya están ocupados.</p>
          </>
        )}
      </section>

      <div className="sticky bottom-0 -mx-5 mt-auto flex flex-col gap-2.5 bg-bone px-5 pt-3 pb-6">
        {estado?.error && (
          <p role="alert" className="rounded-xl bg-surface px-3 py-2 text-sm font-medium text-rust">
            {estado.error}
          </p>
        )}
        <div className="flex justify-between text-sm" aria-live="polite">
          <span className="text-muted">Tu cita</span>
          <span className="font-semibold">{slot ? `${p.nombreBarbero} · ${slot.resumen}` : "Elige un horario"}</span>
        </div>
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
