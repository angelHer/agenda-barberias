"use client";

import { useState, useTransition } from "react";
import { guardarHorarioBarberia } from "@/app/app/ajustes/acciones";
import { Aviso } from "@/components/ajustes/campo";
import { EditorSemana } from "@/components/ajustes/editor-semana";
import { btnPrimarioBarbero } from "@/components/ui/estilos";
import type { DiaSemana } from "@/lib/validaciones/ajustes";
import type { EstadoPanel } from "@/lib/validaciones/panel";

export function FormularioHorario({ inicial }: { inicial: DiaSemana[] }) {
  const [semana, setSemana] = useState(inicial);
  const [estado, setEstado] = useState<EstadoPanel>();
  const [guardando, iniciar] = useTransition();
  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-2xl bg-night-card px-4">
        <EditorSemana semana={semana} onCambio={setSemana} prefijo="barberia" />
      </div>
      <Aviso estado={estado} />
      <button type="button" disabled={guardando} onClick={() => iniciar(async () => setEstado(await guardarHorarioBarberia(semana)))} className={btnPrimarioBarbero}>
        {guardando ? "Guardando…" : "Guardar horario"}
      </button>
    </div>
  );
}
