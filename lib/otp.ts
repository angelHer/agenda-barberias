import "server-only";
import { addMinutes } from "date-fns";
import { clientePorTelefono } from "@/lib/clientes";
import type { Barberia } from "@/lib/datos/tipos";
import { ipCliente, LIMITES, permitir } from "@/lib/rate-limit";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { codigoOtp, hashCodigo, igualesSeguro } from "@/lib/tokens";
import { enviarMensaje } from "@/lib/whatsapp";

const MINUTOS_VIGENCIA = 10;
export const MAX_INTENTOS = 5;

export type ResultadoSolicitud = { ok: true } | { ok: false; error: string };

/**
 * Sends a 6-digit code by WhatsApp. Unknown numbers get the same answer but no message,
 * so the form can't be used to message arbitrary people or to probe who is a client.
 */
export async function solicitarCodigo(barberia: Barberia, telefono: string): Promise<ResultadoSolicitud> {
  const ip = await ipCliente();
  const okTel = await permitir(`otp:tel:${barberia.id}:${telefono}`, LIMITES.otpTel.max, LIMITES.otpTel.ventanaSeg);
  const okIp = await permitir(`otp:ip:${ip}`, LIMITES.otpIp.max, LIMITES.otpIp.ventanaSeg);
  if (!okTel || !okIp) return { ok: false, error: "Ya pediste varios códigos. Espera 15 minutos o usa el link de tu WhatsApp." };

  const cliente = await clientePorTelefono(barberia.id, telefono);
  if (!cliente) return { ok: true };

  const codigo = codigoOtp();
  const { error } = await supabaseAdmin()
    .from("otp_codigos")
    .insert({
      barberia_id: barberia.id,
      telefono_e164: telefono,
      codigo_hash: hashCodigo(codigo, telefono),
      vence_en: addMinutes(new Date(), MINUTOS_VIGENCIA).toISOString(),
    });
  if (error) {
    console.error("[otp]", error.message);
    return { ok: false, error: "No pudimos mandar el código. Intenta de nuevo en un momento." };
  }
  await enviarMensaje(
    {
      tipo: "otp",
      barberia: { nombre: barberia.nombre, slug: barberia.slug, telefono: barberia.telefono },
      cliente: { nombre: cliente.nombre, telefono },
      codigo,
    },
    { barberiaId: barberia.id, clienteId: cliente.id },
  );
  return { ok: true };
}

export type ResultadoVerificacion = { ok: true; clienteId: string } | { ok: false; error: string };

/** Checks the latest unused code for the number: 10 minutes, 5 attempts. */
export async function verificarCodigo(barberia: Barberia, telefono: string, codigo: string): Promise<ResultadoVerificacion> {
  const ip = await ipCliente();
  if (!(await permitir(`verificar:ip:${ip}`, LIMITES.verificarIp.max, LIMITES.verificarIp.ventanaSeg))) {
    return { ok: false, error: "Demasiados intentos. Espera unos minutos." };
  }
  const db = supabaseAdmin();
  const { data: otp } = await db
    .from("otp_codigos")
    .select("id,codigo_hash,vence_en,intentos")
    .eq("barberia_id", barberia.id)
    .eq("telefono_e164", telefono)
    .is("usado_en", null)
    .order("creado_en", { ascending: false })
    .limit(1)
    .maybeSingle();

  const invalido = { ok: false as const, error: "Ese código no es correcto o ya venció. Revisa tu WhatsApp o pide otro." };
  if (!otp || new Date(otp.vence_en) < new Date()) return invalido;
  if (otp.intentos >= MAX_INTENTOS) return { ok: false, error: "Ya usaste los 5 intentos de este código. Pide uno nuevo." };

  await db.from("otp_codigos").update({ intentos: otp.intentos + 1 }).eq("id", otp.id);
  if (!igualesSeguro(otp.codigo_hash, hashCodigo(codigo, telefono))) {
    const restantes = MAX_INTENTOS - otp.intentos - 1;
    return {
      ok: false,
      error: restantes > 0 ? `Ese código no es correcto. Te quedan ${restantes} ${restantes === 1 ? "intento" : "intentos"}.` : "Ya usaste los 5 intentos de este código. Pide uno nuevo.",
    };
  }

  const { data: usado } = await db
    .from("otp_codigos")
    .update({ usado_en: new Date().toISOString() })
    .eq("id", otp.id)
    .is("usado_en", null)
    .select("id");
  const cliente = await clientePorTelefono(barberia.id, telefono);
  if (!usado?.length || !cliente) return invalido;
  return { ok: true, clienteId: cliente.id };
}
