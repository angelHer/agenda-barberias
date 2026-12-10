import { formatInTimeZone } from "date-fns-tz";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { FormularioCitaManual } from "@/components/barbero/formulario-cita-manual";
import { fechaLocal } from "@/lib/disponibilidad";
import { barberosDelPanel } from "@/lib/panel/agenda";
import { contextoPanel } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";

export const metadata = { title: "Nueva cita" };

const texto = (v: string | string[] | undefined) => (typeof v === "string" ? v : undefined);

export default async function NuevaCita({ searchParams }: PageProps<"/app/citas/nueva">) {
  const sp = await searchParams;
  const ctx = await contextoPanel();
  const db = await supabaseServidor();
  const zona = ctx.barberia.zona_horaria;
  const [barberos, serviciosRes, clienteRes] = await Promise.all([
    barberosDelPanel(db, ctx.barberia.id),
    db.from("servicios").select("id,nombre,duracion_min").eq("barberia_id", ctx.barberia.id).eq("activo", true).order("orden"),
    texto(sp.cliente)
      ? db.from("clientes").select("id,nombre,telefono_e164").eq("barberia_id", ctx.barberia.id).eq("id", texto(sp.cliente) as string).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);

  const inicio = texto(sp.inicio) ? new Date(texto(sp.inicio) as string) : null;
  const valido = inicio && !Number.isNaN(inicio.getTime());
  const barberoInicial = texto(sp.barbero) ?? ctx.barberoId ?? undefined;
  const cliente = clienteRes.data;
  const hoy = fechaLocal(new Date(), zona);
  const fechaInicial = valido ? fechaLocal(inicio, zona) : (texto(sp.fecha) ?? hoy);

  return (
    <main className="flex flex-1 flex-col gap-5 px-5 pt-4 pb-6">
      <EncabezadoPanel titulo="Nueva cita" />
      <FormularioCitaManual
        servicios={serviciosRes.data ?? []}
        barberos={barberos}
        barberoInicial={barberos.some((b) => b.id === barberoInicial) ? barberoInicial : undefined}
        fechaInicial={fechaInicial}
        ahoraInicial={!valido && fechaInicial === hoy}
        horaInicial={valido ? formatInTimeZone(inicio, zona, "HH:mm") : undefined}
        clienteInicial={cliente ? { id: cliente.id, nombre: cliente.nombre, telefono: cliente.telefono_e164 } : undefined}
      />
    </main>
  );
}
