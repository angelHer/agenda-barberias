"use server";

import { addMinutes } from "date-fns";
import { fromZonedTime } from "date-fns-tz";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { citaPorId } from "@/lib/citas-cliente";
import { fechaLocal } from "@/lib/disponibilidad";
import { rangoPg } from "@/lib/fechas";
import { contextoPanel } from "@/lib/panel/contexto";
import { VERSION_AVISO_PRIVACIDAD } from "@/lib/privacidad";
import { notificarCita } from "@/lib/servicio-reserva";
import { supabaseServidor } from "@/lib/supabase/server";
import { normalizarTelefono } from "@/lib/telefono";
import { erroresPorCampo } from "@/lib/validaciones/reserva";
import { esquemaBloqueo, esquemaCitaManual, esquemaCorte, type EstadoPanel } from "@/lib/validaciones/panel";

export type ClienteEncontrado = { id: string; nombre: string; telefono: string };

/** Search by name or phone (RLS keeps it inside the member's barbershop). */
export async function buscarClientes(consulta: string): Promise<ClienteEncontrado[]> {
  const ctx = await contextoPanel();
  const limpio = consulta.replace(/[^\p{L}\p{N} ]/gu, "").trim();
  if (limpio.length < 2) return [];
  const digitos = limpio.replace(/\D/g, "");
  const db = await supabaseServidor();
  const filtro = digitos.length >= 3 ? `telefono_e164.ilike.%${digitos}%` : `nombre.ilike.%${limpio}%`;
  const { data } = await db
    .from("clientes")
    .select("id,nombre,telefono_e164")
    .eq("barberia_id", ctx.barberia.id)
    .or(filtro)
    .order("nombre")
    .limit(8);
  return (data ?? []).map((c) => ({ id: c.id, nombre: c.nombre, telefono: c.telefono_e164 }));
}

function redondearAbajo(fecha: Date, minutos: number): Date {
  const paso = minutos * 60_000;
  return new Date(Math.floor(fecha.getTime() / paso) * paso);
}

export async function crearCitaManual(_previo: EstadoPanel, datos: FormData): Promise<EstadoPanel> {
  const ctx = await contextoPanel();
  const parseo = esquemaCitaManual.safeParse({
    clienteId: datos.get("clienteId") || undefined,
    nuevoNombre: datos.get("nuevoNombre") || undefined,
    nuevoTelefono: datos.get("nuevoTelefono") || undefined,
    servicioId: datos.get("servicioId"),
    barberoId: datos.get("barberoId"),
    ahora: datos.get("ahora") === "on",
    fecha: datos.get("fecha") || undefined,
    hora: datos.get("hora") || undefined,
    enviarWa: datos.get("enviarWa") === "on",
  });
  if (!parseo.success) return { campos: erroresPorCampo(parseo.error) };
  const e = parseo.data;
  const db = await supabaseServidor();
  const zona = ctx.barberia.zona_horaria;

  const { data: servicio } = await db
    .from("servicios")
    .select("id,duracion_min,precio_centavos")
    .eq("barberia_id", ctx.barberia.id)
    .eq("id", e.servicioId)
    .maybeSingle();
  if (!servicio) return { error: "Ese servicio no existe." };

  let clienteId = e.clienteId;
  if (!clienteId) {
    const telefono = normalizarTelefono(e.nuevoTelefono ?? "") as string;
    const { data: nuevo, error } = await db
      .from("clientes")
      .insert({
        barberia_id: ctx.barberia.id,
        nombre: e.nuevoNombre as string,
        telefono_e164: telefono,
        ...(e.enviarWa ? { consentimiento_wa_en: new Date().toISOString(), consentimiento_version: VERSION_AVISO_PRIVACIDAD } : {}),
      })
      .select("id")
      .single();
    if (error?.code === "23505") {
      const { data: existente } = await db
        .from("clientes")
        .select("id")
        .eq("barberia_id", ctx.barberia.id)
        .eq("telefono_e164", telefono)
        .single();
      clienteId = existente?.id;
    } else clienteId = nuevo?.id;
    if (!clienteId) return { error: "No pudimos guardar al cliente. Intenta de nuevo." };
  }

  const inicio = e.ahora ? redondearAbajo(new Date(), 5) : fromZonedTime(`${e.fecha}T${e.hora}:00`, zona);
  const fin = addMinutes(inicio, servicio.duracion_min);
  const { data: cita, error } = await db
    .from("citas")
    .insert({
      barberia_id: ctx.barberia.id,
      cliente_id: clienteId,
      barbero_id: e.barberoId,
      servicio_id: servicio.id,
      rango: rangoPg(inicio, fin),
      estado: "confirmada",
      origen: "manual",
      precio_centavos: servicio.precio_centavos,
    })
    .select("id")
    .single();
  if (error?.code === "23P01") return { error: "Ese barbero ya tiene una cita en ese horario. Elige otra hora." };
  if (error || !cita) return { error: "No pudimos guardar la cita. Intenta de nuevo." };

  if (e.enviarWa) {
    const detalle = await citaPorId(ctx.barberia.id, cita.id);
    if (detalle) await notificarCita("confirmacion", ctx.barberia, detalle);
  }
  revalidatePath("/app");
  redirect(`/app?fecha=${fechaLocal(inicio, zona)}&barbero=${e.barberoId}`);
}

export async function crearBloqueo(_previo: EstadoPanel, datos: FormData): Promise<EstadoPanel> {
  const ctx = await contextoPanel();
  const parseo = esquemaBloqueo.safeParse({
    barberoId: ctx.rol === "barbero" ? ctx.barberoId : datos.get("barberoId"),
    fecha: datos.get("fecha"),
    todoElDia: datos.get("todoElDia") === "on",
    desde: datos.get("desde") || undefined,
    hasta: datos.get("hasta") || undefined,
    motivo: datos.get("motivo") ?? "",
  });
  if (!parseo.success) return { campos: erroresPorCampo(parseo.error) };
  const e = parseo.data;
  const zona = ctx.barberia.zona_horaria;
  const inicio = fromZonedTime(`${e.fecha}T${e.todoElDia ? "00:00" : e.desde}:00`, zona);
  const fin = e.todoElDia ? addMinutes(inicio, 24 * 60) : fromZonedTime(`${e.fecha}T${e.hasta}:00`, zona);
  const db = await supabaseServidor();
  const { error } = await db.from("bloqueos").insert({
    barberia_id: ctx.barberia.id,
    barbero_id: e.barberoId === "todos" ? null : e.barberoId,
    rango: rangoPg(inicio, fin),
    motivo: e.motivo,
  });
  if (error) return { error: "No pudimos guardar el bloqueo. Intenta de nuevo." };
  revalidatePath("/app/bloqueos");
  return { ok: true };
}

export async function eliminarBloqueo(datos: FormData): Promise<void> {
  const ctx = await contextoPanel();
  const id = String(datos.get("id") ?? "");
  const db = await supabaseServidor();
  let q = db.from("bloqueos").delete().eq("barberia_id", ctx.barberia.id).eq("id", id);
  if (ctx.rol === "barbero" && ctx.barberoId) q = q.eq("barbero_id", ctx.barberoId);
  await q;
  revalidatePath("/app/bloqueos");
}

export async function guardarCorte(datos: {
  citaId: string;
  corteId: string;
  estado: "atendida" | "no_asistio";
  etiquetas: string[];
  nota: string;
  notaVisible: boolean;
  fotoFrente?: string;
  fotoLado?: string;
}): Promise<EstadoPanel> {
  const ctx = await contextoPanel();
  const parseo = esquemaCorte.safeParse(datos);
  if (!parseo.success) return { error: "Revisa los datos del corte." };
  const e = parseo.data;
  const db = await supabaseServidor();
  const { data: cita } = await db
    .from("citas")
    .select("id,cliente_id,barbero_id,estado")
    .eq("barberia_id", ctx.barberia.id)
    .eq("id", e.citaId)
    .maybeSingle();
  if (!cita) return { error: "No encontramos esa cita." };
  if (cita.estado === "cancelada") return { error: "Esta cita fue cancelada." };

  const prefijo = `${ctx.barberia.id}/${cita.cliente_id}/${e.corteId}/`;
  const fotos: Record<string, string> = {};
  for (const [lado, ruta] of [["frente", e.fotoFrente], ["lado", e.fotoLado]] as const) {
    if (!ruta) continue;
    if (!ruta.startsWith(prefijo) && !ruta.startsWith("placeholder/")) return { error: "La foto no corresponde a esta cita." };
    fotos[lado] = ruta;
  }

  const { error: errorCita } = await db.from("citas").update({ estado: e.estado }).eq("id", cita.id).eq("barberia_id", ctx.barberia.id);
  if (errorCita) {
    return {
      error: errorCita.code === "23P01" ? "Hay otra cita activa en ese horario. Revisa la agenda." : "No pudimos guardar. Intenta de nuevo.",
    };
  }

  if (e.estado === "atendida") {
    const { error } = await db.from("cortes").upsert(
      {
        id: e.corteId,
        barberia_id: ctx.barberia.id,
        cita_id: cita.id,
        cliente_id: cita.cliente_id,
        barbero_id: cita.barbero_id,
        etiquetas: e.etiquetas,
        nota: e.nota || null,
        nota_visible_cliente: e.notaVisible,
        fotos,
      },
      { onConflict: "cita_id" },
    );
    if (error) return { error: "Se marcó como atendida, pero no pudimos guardar las fotos y la nota. Intenta de nuevo." };
  } else {
    await db.from("cortes").delete().eq("cita_id", cita.id).eq("barberia_id", ctx.barberia.id);
  }
  revalidatePath("/app");
  return { ok: true };
}

export async function actualizarNotaFija(_previo: EstadoPanel, datos: FormData): Promise<EstadoPanel> {
  const ctx = await contextoPanel();
  const clienteId = String(datos.get("clienteId") ?? "");
  const nota = String(datos.get("nota") ?? "").trim().slice(0, 500);
  const db = await supabaseServidor();
  const { error } = await db
    .from("clientes")
    .update({ nota_fija: nota || null })
    .eq("barberia_id", ctx.barberia.id)
    .eq("id", clienteId);
  if (error) return { error: "No pudimos guardar la nota." };
  revalidatePath(`/app/clientes/${clienteId}`);
  return { ok: true };
}
