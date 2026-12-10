import "server-only";
import { leerFotos, urlsFirmadas, type ClienteDb } from "@/lib/fotos";
import { parsearRango } from "@/lib/fechas";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type CorteHistorial = {
  id: string;
  fecha: Date;
  servicio: string;
  servicioId: string | null;
  barbero: string;
  barberoId: string;
  etiquetas: string[];
  nota: string | null;
  fotoFrente?: string;
  fotoLado?: string;
};

/**
 * A client's cut history with signed photo URLs. `paraCliente` hides notes the barber
 * marked as private. Always scoped by barbershop and client.
 */
export async function historialCortes(
  db: ClienteDb,
  barberiaId: string,
  clienteId: string,
  opciones: { paraCliente: boolean; limite?: number },
): Promise<CorteHistorial[]> {
  const { data } = await db
    .from("cortes")
    .select(
      "id,etiquetas,nota,nota_visible_cliente,fotos,creado_en,barbero_id, barbero:barberos(nombre), cita:citas(rango,servicio_id, servicio:servicios(nombre))",
    )
    .eq("barberia_id", barberiaId)
    .eq("cliente_id", clienteId)
    .order("creado_en", { ascending: false })
    .limit(opciones.limite ?? 50);

  const filas = data ?? [];
  const rutas = filas.flatMap((f) => {
    const fotos = leerFotos(f.fotos);
    return [fotos.frente, fotos.lado].filter((r): r is string => Boolean(r));
  });
  const urls = await urlsFirmadas(db, rutas);

  return filas.map((f) => {
    const fotos = leerFotos(f.fotos);
    const fecha = f.cita?.rango ? parsearRango(f.cita.rango as string).inicio : new Date(f.creado_en);
    return {
      id: f.id,
      fecha,
      servicio: f.cita?.servicio?.nombre ?? "Corte",
      servicioId: f.cita?.servicio_id ?? null,
      barbero: f.barbero?.nombre ?? "",
      barberoId: f.barbero_id,
      etiquetas: f.etiquetas,
      nota: opciones.paraCliente && !f.nota_visible_cliente ? null : f.nota,
      fotoFrente: fotos.frente ? urls.get(fotos.frente) : undefined,
      fotoLado: fotos.lado ? urls.get(fotos.lado) : undefined,
    };
  });
}

export async function contarVisitas(barberiaId: string, clienteId: string): Promise<number> {
  const { count } = await supabaseAdmin()
    .from("citas")
    .select("id", { count: "exact", head: true })
    .eq("barberia_id", barberiaId)
    .eq("cliente_id", clienteId)
    .eq("estado", "atendida");
  return count ?? 0;
}
