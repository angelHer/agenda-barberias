"use client";

import { useState, useTransition } from "react";
import { X } from "lucide-react";
import { guardarEtiquetas } from "@/app/app/ajustes/acciones";
import { Aviso } from "@/components/ajustes/campo";
import { btnPrimarioBarbero, btnSecundarioBarbero, inputBarbero } from "@/components/ui/estilos";
import type { EstadoPanel } from "@/lib/validaciones/panel";

export function FormularioEtiquetas({ inicial }: { inicial: string[] }) {
  const [lista, setLista] = useState(inicial);
  const [nueva, setNueva] = useState("");
  const [estado, setEstado] = useState<EstadoPanel>();
  const [guardando, iniciar] = useTransition();
  const agregar = () => {
    const t = nueva.trim();
    if (t && !lista.includes(t)) setLista([...lista, t]);
    setNueva("");
  };
  return (
    <div className="flex flex-col gap-4">
      <ul className="flex flex-wrap gap-2" aria-label="Etiquetas">
        {lista.map((t) => (
          <li key={t} className="flex h-11 items-center gap-1 rounded-full border-2 border-night-line-2 pr-1 pl-4 text-sm font-semibold">
            {t}
            <button type="button" aria-label={`Quitar ${t}`} onClick={() => setLista(lista.filter((x) => x !== t))} className="flex size-9 items-center justify-center text-night-muted">
              <X size={16} aria-hidden="true" />
            </button>
          </li>
        ))}
        {lista.length === 0 && <li className="text-sm text-night-muted">Sin etiquetas. Agrega las que más usas.</li>}
      </ul>
      <div className="flex gap-2">
        <label htmlFor="nueva-etiqueta" className="sr-only">
          Nueva etiqueta
        </label>
        <input
          id="nueva-etiqueta"
          value={nueva}
          maxLength={40}
          onChange={(e) => setNueva(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              agregar();
            }
          }}
          placeholder="Ej. Degradado medio"
          className={inputBarbero}
        />
        <button type="button" onClick={agregar} className={btnSecundarioBarbero}>
          Agregar
        </button>
      </div>
      <Aviso estado={estado} />
      <button type="button" disabled={guardando} onClick={() => iniciar(async () => setEstado(await guardarEtiquetas(lista)))} className={btnPrimarioBarbero}>
        {guardando ? "Guardando…" : "Guardar etiquetas"}
      </button>
    </div>
  );
}
