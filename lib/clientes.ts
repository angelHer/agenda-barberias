import "server-only";
import { parsearRango } from "@/lib/fechas";
import { VERSION_AVISO_PRIVACIDAD } from "@/lib/privacidad";
import { supabaseAdmin } from "@/lib/supabase/admin";

export type ClienteBasico = { id: string; nombre: string; telefono_e164: string };

export async function clientePorTelefono(barberiaId: string, telefono: string): Promise<ClienteBasico | null> {
  const { data } = await supabaseAdmin()
    .from("clientes")
    .select("id,nombre,telefono_e164")
    .eq("barberia_id", barberiaId)
    .eq("telefono_e164", telefono)
    .maybeSingle();
  return data;
}

export async function clientePorId(barberiaId: string, clienteId: string): Promise<ClienteBasico | null> {
  const { data } = await supabaseAdmin()
    .from("clientes")
    .select("id,nombre,telefono_e164")
    .eq("barberia_id", barberiaId)
    .eq("id", clienteId)
    .maybeSingle();
  return data;
}

/**
 * Finds the client by (barbershop, phone) or creates it, recording WhatsApp consent.
 * An existing client's name is never overwritten from the public form: someone typing
 * another person's number must not be able to rename them.
 */
export async function obtenerOCrearCliente(barberiaId: string, telefono: string, nombre: string): Promise<ClienteBasico> {
  const db = supabaseAdmin();
  const consentimiento = { consentimiento_wa_en: new Date().toISOString(), consentimiento_version: VERSION_AVISO_PRIVACIDAD };
  const existente = await clientePorTelefono(barberiaId, telefono);
  if (existente) {
    await db.from("clientes").update(consentimiento).eq("id", existente.id).eq("barberia_id", barberiaId);
    return existente;
  }
  const { data, error } = await db
    .from("clientes")
    .insert({ barberia_id: barberiaId, telefono_e164: telefono, nombre, ...consentimiento })
    .select("id,nombre,telefono_e164")
    .single();
  if (error?.code === "23505") {
    const otro = await clientePorTelefono(barberiaId, telefono);
    if (otro) return otro;
  }
  if (error || !data) throw new Error(error?.message ?? "No se pudo crear el cliente");
  return data;
}

export async function contarCortes(barberiaId: string, clienteId: string): Promise<number> {
  const { count } = await supabaseAdmin()
    .from("cortes")
    .select("id", { count: "exact", head: true })
    .eq("barberia_id", barberiaId)
    .eq("cliente_id", clienteId);
  return count ?? 0;
}

export type UltimaVisita = { servicioId: string; servicio: string; barberoId: string; barbero: string; fecha: Date };

/** Last attended visit, only if its service and barber are still active (for "Repetir mi último corte"). */
export async function ultimaVisita(barberiaId: string, clienteId: string): Promise<UltimaVisita | null> {
  const { data } = await supabaseAdmin()
    .from("citas")
    .select("rango, servicio:servicios(id,nombre,activo), barbero:barberos(id,nombre,activo)")
    .eq("barberia_id", barberiaId)
    .eq("cliente_id", clienteId)
    .eq("estado", "atendida")
    .order("rango", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!data?.servicio?.activo || !data.barbero?.activo) return null;
  return {
    servicioId: data.servicio.id,
    servicio: data.servicio.nombre,
    barberoId: data.barbero.id,
    barbero: data.barbero.nombre,
    fecha: parsearRango(data.rango as string).inicio,
  };
}
