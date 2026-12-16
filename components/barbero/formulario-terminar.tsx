"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import { guardarCorte } from "@/app/app/acciones";
import { EspacioFoto } from "@/components/barbero/espacio-foto";
import { btnPrimarioBarbero, seccionBarbero, segmentoActivo, segmentoBarbero, segmentoOpcion } from "@/components/ui/estilos";

type Props = {
  citaId: string;
  corteId: string;
  rutaBase: string;
  etiquetasRapidas: string[];
  /** "La vez pasada" block, shown between the status switch and the photos. */
  anterior?: ReactNode;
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
  const pestana = (activa: boolean) => `${segmentoOpcion} ${activa ? segmentoActivo : ""}`;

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
      <div className={segmentoBarbero} role="radiogroup" aria-label="¿Cómo terminó la cita?">
        <button type="button" role="radio" aria-checked={estado === "atendida"} onClick={() => setEstado("atendida")} className={pestana(estado === "atendida")}>
          Atendido
        </button>
        <button type="button" role="radio" aria-checked={estado === "no_asistio"} onClick={() => setEstado("no_asistio")} className={pestana(estado === "no_asistio")}>
          No vino
        </button>
      </div>

      {p.anterior}

      {estado === "atendida" && (
        <>
          <fieldset className="flex flex-col gap-1.5">
            <legend className={`${seccionBarbero} mb-1.5`}>Fotos</legend>
            <div className="flex gap-2">
              <EspacioFoto etiqueta="Frente" ruta={`${p.rutaBase}/frente.jpg`} vistaInicial={p.inicial.vistaFrente} onSubida={setFrente} onOcupado={ocupado} />
              <EspacioFoto etiqueta="Lado" ruta={`${p.rutaBase}/lado.jpg`} vistaInicial={p.inicial.vistaLado} onSubida={setLado} onOcupado={ocupado} />
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-1.5">
            <legend className={`${seccionBarbero} mb-1.5`}>Etiquetas</legend>
            <div className="flex flex-wrap gap-2">
              {p.etiquetasRapidas.map((t) => {
                const activa = etiquetas.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={activa}
                    onClick={() => alternar(t)}
                    className={`h-[34px] rounded-full px-3 text-sm font-medium ${activa ? "bg-white text-black" : "bg-night-line-2 text-[#EBEBF0]"}`}
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="nota" className={seccionBarbero}>
              Nota para la próxima vez
            </label>
            <textarea
              id="nota"
              rows={3}
              value={nota}
              onChange={(e) => setNota(e.target.value)}
              maxLength={1000}
              className="resize-none rounded-xl border-2 border-night-card bg-night-card px-4 py-3 text-[17px] leading-[1.35] text-white outline-none focus:border-acento-noche"
            />
            <label className="flex min-h-11 cursor-pointer items-center gap-3 px-4 text-[15px] text-night-muted">
              <input type="checkbox" checked={notaVisible} onChange={(e) => setNotaVisible(e.target.checked)} className="size-5 accent-acento-noche" />
              El cliente puede ver esta nota en su historial
            </label>
          </div>
        </>
      )}

      {error && (
        <p role="alert" className="rounded-xl bg-night-card px-4 py-3 text-[15px] text-peligro-noche">
          {error}
        </p>
      )}
      <button type="button" onClick={guardar} disabled={guardando || subiendo > 0} className={`${btnPrimarioBarbero} mt-auto md:mt-2 w-full`}>
        {subiendo > 0 ? "Subiendo foto…" : guardando ? "Guardando…" : "Guardar y siguiente cliente"}
      </button>
    </div>
  );
}
