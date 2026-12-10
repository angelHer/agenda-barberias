import { semanaDesde } from "@/lib/semana";
import { FormularioHorario } from "@/components/ajustes/formulario-horario";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { soloDueno } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";

export const metadata = { title: "Horario" };

export default async function Horario() {
  const ctx = await soloDueno();
  const db = await supabaseServidor();
  const { data } = await db.from("horarios").select("dia_semana,abre,cierra").eq("barberia_id", ctx.barberia.id).is("barbero_id", null);
  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-6">
      <EncabezadoPanel titulo="Horario" regresar="/app/ajustes" subtitulo="Los clientes solo ven horarios dentro de estas horas" />
      <FormularioHorario inicial={semanaDesde(data ?? [])} />
    </main>
  );
}
