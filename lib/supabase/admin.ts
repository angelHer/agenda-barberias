import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";
import type { Database } from "./database.types";

export type Admin = SupabaseClient<Database>;
let cliente: Admin | null = null;

/**
 * Service-role client. Bypasses RLS: every query MUST filter by barberia_id
 * (and cliente_id for client-facing reads). Never import from client components.
 */
export function supabaseAdmin(): Admin {
  if (!cliente) {
    const e = env();
    cliente = createClient<Database>(e.NEXT_PUBLIC_SUPABASE_URL, e.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cliente;
}
