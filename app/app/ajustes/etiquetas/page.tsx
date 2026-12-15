import { FormularioEtiquetas } from "@/components/ajustes/formulario-etiquetas";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { soloDueno } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";

export const metadata = { title: "Etiquetas rápidas" };

export default async function Etiquetas() {
  const ctx = await soloDueno();
  const db = await supabaseServidor();
  const { data } = await db.from("etiquetas_rapidas").select("texto").eq("barberia_id", ctx.barberia.id).order("orden");
  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-4 pb-6">
      <EncabezadoPanel titulo="Etiquetas rápidas" regresar="/app/ajustes" subtitulo="Aparecen al terminar una cita" />
      <FormularioEtiquetas inicial={(data ?? []).map((e) => e.texto)} />
    </main>
  );
}
