import { createHmac, timingSafeEqual } from "node:crypto";

/** HMAC-SHA256 hex of the raw body, sent as X-Firma between the app and n8n. */
export function firmar(cuerpo: string, secreto: string): string {
  return createHmac("sha256", secreto).update(cuerpo).digest("hex");
}

export function firmaValida(cuerpo: string, firma: string | null, secreto: string | undefined): boolean {
  if (!firma || !secreto) return false;
  const esperada = Buffer.from(firmar(cuerpo, secreto));
  const recibida = Buffer.from(firma.trim().toLowerCase());
  return esperada.length === recibida.length && timingSafeEqual(esperada, recibida);
}
