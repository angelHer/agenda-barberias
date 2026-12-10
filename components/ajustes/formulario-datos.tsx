"use client";

import { useActionState, useState } from "react";
import { guardarDatosBarberia } from "@/app/app/ajustes/acciones";
import { Aviso, Campo } from "@/components/ajustes/campo";
import { SubirImagen } from "@/components/ajustes/subir-imagen";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";
import type { EstadoPanel } from "@/lib/validaciones/panel";

type Datos = { id: string; nombre: string; slug: string; direccion: string | null; telefono: string | null; logo_url: string | null };

export function FormularioDatos({ barberia }: { barberia: Datos }) {
  const [estado, accion, guardando] = useActionState<EstadoPanel, FormData>(guardarDatosBarberia, undefined);
  const [logo, setLogo] = useState(barberia.logo_url ?? "");
  const c = estado?.campos ?? {};
  return (
    <form action={accion} className="flex flex-col gap-4">
      <SubirImagen etiqueta="Logo" carpeta={barberia.id} url={logo} onCambio={setLogo} />
      <input type="hidden" name="logoUrl" value={logo} />
      <Campo id="nombre" etiqueta="Nombre" error={c.nombre}>
        <input id="nombre" name="nombre" defaultValue={barberia.nombre} className={inputBarbero} />
      </Campo>
      <Campo id="slug" etiqueta="Link de reservas" error={c.slug} ayuda="Si lo cambias, el link anterior deja de funcionar.">
        <input id="slug" name="slug" defaultValue={barberia.slug} autoCapitalize="none" className={inputBarbero} />
      </Campo>
      <Campo id="direccion" etiqueta="Dirección" error={c.direccion}>
        <input id="direccion" name="direccion" defaultValue={barberia.direccion ?? ""} className={inputBarbero} />
      </Campo>
      <Campo id="telefono" etiqueta="Teléfono" error={c.telefono}>
        <input id="telefono" name="telefono" type="tel" inputMode="tel" defaultValue={barberia.telefono?.replace(/^\+52/, "") ?? ""} className={inputBarbero} />
      </Campo>
      <Aviso estado={estado} />
      <button type="submit" disabled={guardando} className={btnPrimarioBarbero}>
        {guardando ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
