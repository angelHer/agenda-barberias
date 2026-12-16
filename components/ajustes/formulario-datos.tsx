"use client";

import { useActionState, useState } from "react";
import { guardarDatosBarberia } from "@/app/app/ajustes/acciones";
import { Aviso, Campo } from "@/components/ajustes/campo";
import { SubirImagen } from "@/components/ajustes/subir-imagen";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";
import type { EstadoPanel } from "@/lib/validaciones/panel";

type Datos = {
  id: string;
  nombre: string;
  slug: string;
  direccion: string | null;
  telefono: string | null;
  logo_url: string | null;
  privacidad_responsable: string | null;
  privacidad_domicilio: string | null;
  privacidad_contacto: string | null;
};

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
      <fieldset className="flex flex-col gap-4">
        <legend className="mb-1 text-[15px] font-semibold">Aviso de privacidad</legend>
        <p className="-mt-2 text-xs text-night-muted">Tu barbería es la responsable de los datos de tus clientes. Estos datos aparecen en tu aviso de privacidad.</p>
        <Campo id="responsable" etiqueta="Responsable de los datos" error={c.responsable} ayuda="Tu nombre completo o la razón social de tu negocio.">
          <input id="responsable" name="responsable" defaultValue={barberia.privacidad_responsable ?? ""} className={inputBarbero} />
        </Campo>
        <Campo id="domicilio" etiqueta="Domicilio para el aviso" error={c.domicilio}>
          <input id="domicilio" name="domicilio" defaultValue={barberia.privacidad_domicilio ?? ""} className={inputBarbero} />
        </Campo>
        <Campo id="contacto" etiqueta="Contacto para derechos ARCO" error={c.contacto} ayuda="Correo o teléfono donde tus clientes pueden pedir sus datos.">
          <input id="contacto" name="contacto" defaultValue={barberia.privacidad_contacto ?? ""} className={inputBarbero} />
        </Campo>
      </fieldset>
      <Aviso estado={estado} />
      <button type="submit" disabled={guardando} className={btnPrimarioBarbero}>
        {guardando ? "Guardando…" : "Guardar"}
      </button>
    </form>
  );
}
