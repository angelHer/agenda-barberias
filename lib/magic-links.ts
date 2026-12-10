import "server-only";
import { addDays } from "date-fns";
import { env } from "@/lib/env";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { hashToken, tokenAleatorio } from "@/lib/tokens";

const DIAS_VIGENCIA = 7;

/** Creates a one-tap login link for WhatsApp messages. Only the hash is stored. */
export async function crearMagicLink(p: {
  barberiaId: string;
  slug: string;
  clienteId: string;
  citaId?: string;
}): Promise<string | undefined> {
  const token = tokenAleatorio();
  const { error } = await supabaseAdmin()
    .from("magic_tokens")
    .insert({
      barberia_id: p.barberiaId,
      cliente_id: p.clienteId,
      cita_id: p.citaId ?? null,
      token_hash: hashToken(token),
      vence_en: addDays(new Date(), DIAS_VIGENCIA).toISOString(),
    });
  if (error) {
    console.error("[magic-link]", error.message);
    return undefined;
  }
  return `${env().NEXT_PUBLIC_APP_URL.replace(/\/$/, "")}/${p.slug}/l/${token}`;
}

export type ResultadoMagicLink =
  | { ok: true; clienteId: string; citaId: string | null }
  | { ok: false; motivo: "invalido" | "vencido" };

/**
 * Validates a magic link. Links are reusable until they expire (7 days): every message
 * carries one and clients tap old messages. `usado_en` records the first use.
 */
export async function canjearMagicLink(barberiaId: string, token: string): Promise<ResultadoMagicLink> {
  const db = supabaseAdmin();
  const { data } = await db
    .from("magic_tokens")
    .select("id,cliente_id,cita_id,vence_en,usado_en")
    .eq("barberia_id", barberiaId)
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (!data) return { ok: false, motivo: "invalido" };
  if (new Date(data.vence_en) < new Date()) return { ok: false, motivo: "vencido" };
  if (!data.usado_en) await db.from("magic_tokens").update({ usado_en: new Date().toISOString() }).eq("id", data.id);
  return { ok: true, clienteId: data.cliente_id, citaId: data.cita_id };
}
