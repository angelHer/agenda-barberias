import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export const URL_SUPABASE = process.env.NEXT_PUBLIC_SUPABASE_URL as string;
const ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string;
const SERVICE = process.env.SUPABASE_SERVICE_ROLE_KEY as string;

export function admin(): SupabaseClient {
  return createClient(URL_SUPABASE, SERVICE, { auth: { persistSession: false } });
}

export function anonimo(): SupabaseClient {
  return createClient(URL_SUPABASE, ANON, { auth: { persistSession: false } });
}

export async function comoUsuario(email: string, password: string): Promise<SupabaseClient> {
  const cliente = anonimo();
  const { error } = await cliente.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return cliente;
}

export const BARBERIA_DEMO = "00000000-0000-4000-a000-000000000001";
