import { FormularioDatos } from "@/components/ajustes/formulario-datos";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { soloDueno } from "@/lib/panel/contexto";

export const metadata = { title: "Datos de la barbería" };

export default async function Datos() {
  const { barberia } = await soloDueno();
  return (
    <main className="flex flex-1 flex-col gap-5 px-4 pt-4 pb-6">
      <EncabezadoPanel titulo="Datos de la barbería" regresar="/app/ajustes" />
      <FormularioDatos barberia={barberia} />
    </main>
  );
}
