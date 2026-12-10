import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

let cliente: SupabaseClient | null = null;

/**
 * Service-role client. Bypasses RLS: every query MUST filter by barberia_id
 * (and cliente_id for client-facing reads). Never import from client components.
 */
export function supabaseAdmin(): SupabaseClient {
  if (!cliente) {
    const e = env();
    cliente = createClient(e.NEXT_PUBLIC_SUPABASE_URL, e.SUPABASE_SERVICE_ROLE_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }
  return cliente;
}
