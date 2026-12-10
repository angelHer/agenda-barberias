import "server-only";
import { headers } from "next/headers";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function ipCliente(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "desconocida";
}

/** true if the action is allowed (and records it). Fails open only if the DB call itself errors. */
export async function permitir(clave: string, max: number, ventanaSeg: number): Promise<boolean> {
  // E2E runs share one IP; they may switch limits off, never in production.
  if (process.env.RATE_LIMIT === "off" && process.env.NODE_ENV !== "production") return true;
  const { data, error } = await supabaseAdmin().rpc("rate_limit_consumir", {
    p_clave: clave,
    p_max: max,
    p_ventana_seg: ventanaSeg,
  });
  if (error) {
    console.error("[rate-limit]", error.message);
    return true;
  }
  return data === true;
}

export const LIMITES = {
  reservarIp: { max: 10, ventanaSeg: 60 * 60 },
  reservarTel: { max: 5, ventanaSeg: 60 * 60 },
  buscarTelIp: { max: 30, ventanaSeg: 15 * 60 },
  otpTel: { max: 3, ventanaSeg: 15 * 60 },
  otpIp: { max: 10, ventanaSeg: 15 * 60 },
  verificarIp: { max: 20, ventanaSeg: 15 * 60 },
} as const;
