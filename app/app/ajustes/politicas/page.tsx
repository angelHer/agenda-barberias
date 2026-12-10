import { FormularioPoliticas } from "@/components/ajustes/formulario-politicas";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { soloDueno } from "@/lib/panel/contexto";

export const metadata = { title: "Reglas de reserva" };

export default async function Politicas() {
  const { barberia } = await soloDueno();
  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-6">
      <EncabezadoPanel titulo="Reglas de reserva" regresar="/app/ajustes" />
      <FormularioPoliticas anticipacion={barberia.anticipacion_min_minutos} ventana={barberia.ventana_max_dias} cancelacion={barberia.cancelacion_limite_horas} />
    </main>
  );
}
