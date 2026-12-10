"use client";

import { useActionState } from "react";
import { guardarPoliticas } from "@/app/app/ajustes/acciones";
import { Aviso, Campo } from "@/components/ajustes/campo";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";
import type { EstadoPanel } from "@/lib/validaciones/panel";

export function FormularioPoliticas({ anticipacion, ventana, cancelacion }: { anticipacion: number; ventana: number; cancelacion: number }) {
  const [estado, accion, guardando] = useActionState<EstadoPanel, FormData>(guardarPoliticas, undefined);
  const c = estado?.campos ?? {};
  return (
    <form action={accion} className="flex flex-col gap-4">
      <Campo id="anticipacion" etiqueta="Anticipación mínima (minutos)" error={c.anticipacion} ayuda="Ej. 60: nadie puede reservar para dentro de menos de una hora.">
        <input id="anticipacion" name="anticipacion" type="number" inputMode="numeric" min={0} defaultValue={anticipacion} className={inputBarbero} />
      </Campo>
      <Campo id="ventana" etiqueta="Días a futuro para reservar" error={c.ventana} ayuda="Entre 1 y 60 días.">
        <input id="ventana" name="ventana" type="number" inputMode="numeric" min={1} max={60} defaultValue={ventana} className={inputBarbero} />
      </Campo>
      <Campo id="cancelacion" etiqueta="Cancelar o cambiar hasta (horas antes)" error={c.cancelacion} ayuda="Después de eso, el cliente tiene que llamarte.">
        <input id="cancelacion" name="cancelacion" type="number" inputMode="numeric" min={0} max={72} defaultValue={cancelacion} className={inputBarbero} />
      </Campo>
      <Aviso estado={estado} />
      <button type="submit" disabled={guardando} className={btnPrimarioBarbero}>
        {guardando ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
