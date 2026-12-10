"use client";
import { createBrowserClient } from "@supabase/ssr";

/** Browser client for the barber panel (Realtime, Storage uploads). RLS applies. */
export function supabaseNavegador() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  );
}
