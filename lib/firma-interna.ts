import { firmar, firmaValida } from "@/lib/firma";

/** GET requests from n8n carry `?ts=<unix seconds>` signed with the shared secret. */
export const VIGENCIA_FIRMA_GET_S = 300;

export function firmaGetValida(ts: string | null, firma: string | null, secreto: string | undefined, ahora = Date.now()): boolean {
  if (!ts || !/^\d{9,11}$/.test(ts)) return false;
  if (Math.abs(ahora / 1000 - Number(ts)) > VIGENCIA_FIRMA_GET_S) return false;
  return firmaValida(ts, firma, secreto);
}

export function firmarGet(secreto: string, ahora = Date.now()): { ts: string; firma: string } {
  const ts = String(Math.floor(ahora / 1000));
  return { ts, firma: firmar(ts, secreto) };
}
