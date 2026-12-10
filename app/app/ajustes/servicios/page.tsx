import { FormularioServicio } from "@/components/ajustes/formulario-servicio";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { soloDueno } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";

export const metadata = { title: "Servicios" };

export default async function Servicios() {
  const ctx = await soloDueno();
  const db = await supabaseServidor();
  const { data } = await db
    .from("servicios")
    .select("id,nombre,duracion_min,precio_centavos,activo,orden")
    .eq("barberia_id", ctx.barberia.id)
    .order("orden");
  const servicios = data ?? [];
  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-6">
      <EncabezadoPanel titulo="Servicios" regresar="/app/ajustes" subtitulo="Los ocultos no aparecen al reservar" />
      {servicios.map((s) => (
        <FormularioServicio key={s.id} servicio={s} orden={s.orden} />
      ))}
      <h2 className="mt-2 font-sans text-xs font-semibold tracking-[0.06em] text-night-muted uppercase">Agregar</h2>
      <FormularioServicio orden={(servicios.at(-1)?.orden ?? 0) + 1} />
    </main>
  );
}
