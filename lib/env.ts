import "server-only";
import { z } from "zod";

const esquema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  SESSION_SECRET: z.string().min(32, "SESSION_SECRET debe tener al menos 32 caracteres"),
  N8N_WEBHOOK_URL: z.url().optional(),
  N8N_SHARED_SECRET: z.string().min(16).optional(),
  WHATSAPP_MODO: z.enum(["consola", "n8n"]).default("consola"),
  NEXT_PUBLIC_APP_URL: z.url().default("http://localhost:3000"),
});

export type Env = z.infer<typeof esquema>;

let cache: Env | null = null;

/** Validated server environment. Throws a readable error on misconfiguration. */
export function env(): Env {
  if (!cache) {
    const resultado = esquema.safeParse(process.env);
    if (!resultado.success) {
      throw new Error(`Variables de entorno inválidas: ${z.prettifyError(resultado.error)}`);
    }
    cache = resultado.data;
  }
  return cache;
}

export const esProduccion = process.env.NODE_ENV === "production";
