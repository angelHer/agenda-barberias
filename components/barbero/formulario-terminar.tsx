"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { guardarCorte } from "@/app/app/acciones";
import { EspacioFoto } from "@/components/barbero/espacio-foto";
import { btnPrimarioBarbero } from "@/components/ui/estilos";

type Props = {
  citaId: string;
  corteId: string;
  rutaBase: string;
  etiquetasRapidas: string[];
  inicial: { estado: "atendida" | "no_asistio"; etiquetas: string[]; nota: string; notaVisible: boolean; fotoFrente?: string; fotoLado?: string; vistaFrente?: string; vistaLado?: string };
};

export function FormularioTerminar(p: Props) {
  const router = useRouter();
  const [estado, setEstado] = useState(p.inicial.estado);
  const [etiquetas, setEtiquetas] = useState<string[]>(p.inicial.etiquetas);
  const [nota, setNota] = useState(p.inicial.nota);
  const [notaVisible, setNotaVisible] = useState(p.inicial.notaVisible);
  const [frente, setFrente] = useState(p.inicial.fotoFrente);
  const [lado, setLado] = useState(p.inicial.fotoLado);
  const [subiendo, setSubiendo] = useState(0);
  const [error, setError] = useState<string>();
  const [guardando, iniciar] = useTransition();

  const alternar = (t: string) => setEtiquetas((a) => (a.includes(t) ? a.filter((x) => x !== t) : [...a, t]));
  const ocupado = (o: boolean) => setSubiendo((n) => n + (o ? 1 : -1));
  const pestana = (activa: boolean) => `flex h-11 flex-1 items-center justify-center rounded-[9px] text-sm font-semibold ${activa ? "bg-night-text text-night" : "text-night-muted"}`;

  const guardar = () =>
    iniciar(async () => {
      const r = await guardarCorte({ citaId: p.citaId, corteId: p.corteId, estado, etiquetas, nota, notaVisible, fotoFrente: frente, fotoLado: lado });
      if (r?.error) {
        setError(r.error);
        return;
      }
      router.push("/app");
    });

  return (
    <div className="flex flex-1 flex-col gap-3.5">
      <div className="flex rounded-xl bg-night-card p-1" role="radiogroup" aria-label="¿Cómo terminó la cita?">
        <button type="button" role="radio" aria-checked={estado === "atendida"} onClick={() => setEstado("atendida")} className={pestana(estado === "atendida")}>
          Atendido
        </button>
        <button type="button" role="radio" aria-checked={estado === "no_asistio"} onClick={() => setEstado("no_asistio")} className={pestana(estado === "no_asistio")}>
          No vino
        </button>
      </div>

      {estado === "atendida" && (
        <>
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[13px] font-semibold text-night-muted">Fotos del corte</legend>
            <div className="flex gap-2">
              <EspacioFoto etiqueta="Frente" ruta={`${p.rutaBase}/frente.jpg`} vistaInicial={p.inicial.vistaFrente} onSubida={setFrente} onOcupado={ocupado} />
              <EspacioFoto etiqueta="Lado" ruta={`${p.rutaBase}/lado.jpg`} vistaInicial={p.inicial.vistaLado} onSubida={setLado} onOcupado={ocupado} />
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[13px] font-semibold text-night-muted">¿Qué le hiciste? Toca para agregar</legend>
            <div className="flex flex-wrap gap-2">
              {p.etiquetasRapidas.map((t) => {
                const activa = etiquetas.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={activa}
                    onClick={() => alternar(t)}
                    className={`h-11 rounded-full border-2 px-4 text-sm font-semibold ${activa ? "border-amber bg-amber text-ink" : "border-night-line-2 text-night-text"}`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-2">
            <label htmlFor="nota" className="text-[13px] font-semibold text-night-muted">
              Nota para la próxima vez
            </label>
            <textarea
              id="nota"
              rows={3}
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              maxLength={1000}
              className="resize-none rounded-xl border-2 border-night-line bg-night-card px-3 py-2.5 text-sm leading-snug text-night-text outline-none focus:border-amber"
            />
            <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={notaVisible} onChange={(e) => setNotaVisible(e.target.checked)} className="size-5 accent-amber" />
              El cliente puede ver esta nota en su historial
            </label>
          </div>
        </>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-night-card px-3 py-2 text-sm font-medium text-amber">
          {error}
        </p>
      )}
      <button type="button" onClick={guardar} disabled={guardando || subiendo > 0} className={`${btnPrimarioBarbero} mt-auto h-14 w-full text-base`}>
        {subiendo > 0 ? "Subiendo foto…" : guardando ? "Guardando…" : "Guardar y siguiente cliente"}
      </button>
    </div>
  );
}
