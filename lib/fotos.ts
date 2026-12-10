import "server-only";
import { supabaseAdmin } from "@/lib/supabase/admin";

export const BUCKET_CORTES = "cortes";
const SEGUNDOS_URL = 10 * 60;

export type FotosCorte = { frente?: string; lado?: string };

/** Storage path: barberia_id/cliente_id/corte_id/{frente|lado}.jpg */
export function rutaFoto(barberiaId: string, clienteId: string, corteId: string, lado: "frente" | "lado"): string {
  return `${barberiaId}/${clienteId}/${corteId}/${lado}.jpg`;
}

export function leerFotos(valor: unknown): FotosCorte {
  if (!valor || typeof valor !== "object") return {};
  const v = valor as Record<string, unknown>;
  return {
    frente: typeof v.frente === "string" ? v.frente : undefined,
    lado: typeof v.lado === "string" ? v.lado : undefined,
  };
}

/**
 * Short-lived signed URLs for private photos. Callers MUST have already scoped the paths
 * to the barbershop (and client). Seed placeholders are served from /public.
 */
export async function urlsFirmadas(rutas: string[]): Promise<Map<string, string>> {
  const resultado = new Map<string, string>();
  const privadas: string[] = [];
  for (const r of rutas) {
    if (r.startsWith("placeholder/")) resultado.set(r, `/placeholders/${r.slice("placeholder/".length)}`);
    else privadas.push(r);
  }
  if (privadas.length) {
    const { data } = await supabaseAdmin().storage.from(BUCKET_CORTES).createSignedUrls(privadas, SEGUNDOS_URL);
    for (const item of data ?? []) if (item.path && item.signedUrl) resultado.set(item.path, item.signedUrl);
  }
  return resultado;
}
