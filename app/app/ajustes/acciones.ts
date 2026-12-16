"use server";

import { revalidatePath } from "next/cache";
import { env } from "@/lib/env";
import { soloDueno } from "@/lib/panel/contexto";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { supabaseServidor } from "@/lib/supabase/server";
import {
  esquemaBarbero,
  esquemaDatosBarberia,
  esquemaEtiquetas,
  esquemaInvitacion,
  esquemaPoliticas,
  esquemaSemana,
  esquemaServicio,
  type DiaSemana,
} from "@/lib/validaciones/ajustes";
import type { EstadoPanel } from "@/lib/validaciones/panel";
import { erroresPorCampo } from "@/lib/validaciones/reserva";

const ERROR = "No pudimos guardar. Intenta de nuevo.";
const listo = (ruta: string): EstadoPanel => {
  revalidatePath(ruta);
  return { ok: true };
};

export async function guardarDatosBarberia(_p: EstadoPanel, datos: FormData): Promise<EstadoPanel> {
  const ctx = await soloDueno();
  const parseo = esquemaDatosBarberia.safeParse({
    nombre: datos.get("nombre"),
    slug: datos.get("slug"),
    direccion: datos.get("direccion") || undefined,
    telefono: datos.get("telefono") || undefined,
    logoUrl: datos.get("logoUrl") || undefined,
    responsable: datos.get("responsable") ?? undefined,
    domicilio: datos.get("domicilio") ?? undefined,
    contacto: datos.get("contacto") ?? undefined,
  });
  if (!parseo.success) return { campos: erroresPorCampo(parseo.error) };
  const e = parseo.data;
  const db = await supabaseServidor();
  const { error } = await db
    .from("barberias")
    .update({
      nombre: e.nombre,
      slug: e.slug,
      direccion: e.direccion ?? null,
      telefono: e.telefono,
      logo_url: e.logoUrl || null,
      privacidad_responsable: e.responsable,
      privacidad_domicilio: e.domicilio,
      privacidad_contacto: e.contacto,
    })
    .eq("id", ctx.barberia.id);
  if (error?.code === "23505") return { campos: { slug: "Ese link ya lo usa otra barbería. Prueba con otro." } };
  if (error) return { error: ERROR };
  return listo("/app/ajustes");
}

export async function guardarServicio(_p: EstadoPanel, datos: FormData): Promise<EstadoPanel> {
  const ctx = await soloDueno();
  const parseo = esquemaServicio.safeParse({
    id: datos.get("id") || undefined,
    nombre: datos.get("nombre"),
    duracionMin: datos.get("duracionMin"),
    precio: datos.get("precio"),
    activo: datos.get("activo") === "on",
    orden: datos.get("orden") ?? 0,
  });
  if (!parseo.success) return { campos: erroresPorCampo(parseo.error) };
  const e = parseo.data;
  const fila = {
    barberia_id: ctx.barberia.id,
    nombre: e.nombre,
    duracion_min: e.duracionMin,
    precio_centavos: Math.round(e.precio * 100),
    activo: e.activo,
    orden: e.orden,
  };
  const db = await supabaseServidor();
  const { error } = e.id
    ? await db.from("servicios").update(fila).eq("id", e.id).eq("barberia_id", ctx.barberia.id)
    : await db.from("servicios").insert(fila);
  if (error) return { error: ERROR };
  return listo("/app/ajustes/servicios");
}

function filasHorario(barberiaId: string, barberoId: string | null, semana: DiaSemana[]) {
  return semana
    .filter((d) => d.abierto)
    .map((d) => ({ barberia_id: barberiaId, barbero_id: barberoId, dia_semana: d.dia, abre: d.abre, cierra: d.cierra }));
}

/** Replaces the weekly hours (barbershop when barberoId is null). */
async function reemplazarHorario(barberiaId: string, barberoId: string | null, semana: DiaSemana[] | null): Promise<boolean> {
  const db = await supabaseServidor();
  let borrar = db.from("horarios").delete().eq("barberia_id", barberiaId);
  borrar = barberoId ? borrar.eq("barbero_id", barberoId) : borrar.is("barbero_id", null);
  const { error } = await borrar;
  if (error) return false;
  const filas = semana ? filasHorario(barberiaId, barberoId, semana) : [];
  if (!filas.length) return true;
  const { error: errorInsert } = await db.from("horarios").insert(filas);
  return !errorInsert;
}

export async function guardarHorarioBarberia(semana: DiaSemana[]): Promise<EstadoPanel> {
  const ctx = await soloDueno();
  const parseo = esquemaSemana.safeParse(semana);
  if (!parseo.success) return { error: parseo.error.issues[0].message };
  if (!(await reemplazarHorario(ctx.barberia.id, null, parseo.data))) return { error: ERROR };
  return listo("/app/ajustes/horario");
}

export async function guardarBarbero(entrada: {
  id?: string;
  nombre: string;
  activo: boolean;
  orden: number;
  fotoUrl?: string;
  horarioPropio: boolean;
  semana?: DiaSemana[];
}): Promise<EstadoPanel> {
  const ctx = await soloDueno();
  const parseo = esquemaBarbero.safeParse(entrada);
  if (!parseo.success) return { campos: erroresPorCampo(parseo.error), error: parseo.error.issues[0].message };
  const e = parseo.data;
  const db = await supabaseServidor();
  const fila = { barberia_id: ctx.barberia.id, nombre: e.nombre, activo: e.activo, orden: e.orden, foto_url: e.fotoUrl || null };
  const { data, error } = e.id
    ? await db.from("barberos").update(fila).eq("id", e.id).eq("barberia_id", ctx.barberia.id).select("id").single()
    : await db.from("barberos").insert(fila).select("id").single();
  if (error || !data) return { error: ERROR };
  if (!(await reemplazarHorario(ctx.barberia.id, data.id, e.horarioPropio ? (e.semana ?? null) : null))) return { error: ERROR };
  return listo("/app/ajustes/barberos");
}

export async function guardarEtiquetas(lista: string[]): Promise<EstadoPanel> {
  const ctx = await soloDueno();
  const parseo = esquemaEtiquetas.safeParse(lista.filter((t) => t.trim()));
  if (!parseo.success) return { error: "Revisa las etiquetas (máximo 40 letras cada una)." };
  const db = await supabaseServidor();
  const { error } = await db.from("etiquetas_rapidas").delete().eq("barberia_id", ctx.barberia.id);
  if (error) return { error: ERROR };
  if (parseo.data.length) {
    const { error: e2 } = await db
      .from("etiquetas_rapidas")
      .insert(parseo.data.map((texto, i) => ({ barberia_id: ctx.barberia.id, texto, orden: i + 1 })));
    if (e2) return { error: ERROR };
  }
  return listo("/app/ajustes/etiquetas");
}

export async function guardarPoliticas(_p: EstadoPanel, datos: FormData): Promise<EstadoPanel> {
  const ctx = await soloDueno();
  const parseo = esquemaPoliticas.safeParse({
    anticipacion: datos.get("anticipacion"),
    ventana: datos.get("ventana"),
    cancelacion: datos.get("cancelacion"),
  });
  if (!parseo.success) return { campos: erroresPorCampo(parseo.error) };
  const db = await supabaseServidor();
  const { error } = await db
    .from("barberias")
    .update({
      anticipacion_min_minutos: parseo.data.anticipacion,
      ventana_max_dias: parseo.data.ventana,
      cancelacion_limite_horas: parseo.data.cancelacion,
    })
    .eq("id", ctx.barberia.id);
  if (error) return { error: ERROR };
  return listo("/app/ajustes/politicas");
}

/**
 * Invites a barber by email (Supabase Auth admin API, server only) and links the new
 * account to a barber profile of this barbershop.
 */
export async function invitarBarbero(_p: EstadoPanel, datos: FormData): Promise<EstadoPanel> {
  const ctx = await soloDueno();
  const parseo = esquemaInvitacion.safeParse({
    email: String(datos.get("email") ?? "").trim().toLowerCase(),
    barberoId: datos.get("barberoId"),
  });
  if (!parseo.success) return { campos: erroresPorCampo(parseo.error) };
  const { email, barberoId } = parseo.data;
  const db = await supabaseServidor();
  const { data: barbero } = await db.from("barberos").select("id").eq("barberia_id", ctx.barberia.id).eq("id", barberoId).maybeSingle();
  if (!barbero) return { campos: { barberoId: "Ese barbero no existe." } };

  const admin = supabaseAdmin();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    redirectTo: `${env().NEXT_PUBLIC_APP_URL}/auth/callback?siguiente=/app`,
    data: { nombre: email.split("@")[0] },
  });
  if (error || !data.user) {
    const existe = error?.code === "email_exists" || /already/i.test(error?.message ?? "");
    return { error: existe ? "Ese correo ya tiene una cuenta. Usa otro correo." : "No pudimos mandar la invitación. Intenta de nuevo." };
  }
  const { error: errorMiembro } = await db
    .from("miembros")
    .insert({ barberia_id: ctx.barberia.id, user_id: data.user.id, rol: "barbero", barbero_id: barbero.id, email });
  if (errorMiembro) {
    await admin.auth.admin.deleteUser(data.user.id);
    return { error: "No pudimos ligar la cuenta a tu barbería. Intenta de nuevo." };
  }
  return listo("/app/ajustes/barberos");
}
