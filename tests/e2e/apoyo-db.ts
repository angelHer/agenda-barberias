import { createClient } from "@supabase/supabase-js";

export const BARBERIA_DEMO = "00000000-0000-4000-a000-000000000001";
export const LUIS = "00000000-0000-4000-b000-000000000001";
export const CORTE = "00000000-0000-4000-d000-000000000001";

export function admin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.SUPABASE_SERVICE_ROLE_KEY as string, {
    auth: { persistSession: false },
  });
}

/** Local yyyy-MM-dd in Mexico City, `dias` from today, skipping Mondays (closed). */
export function diaAbierto(dias: number): string {
  for (let extra = 0; extra < 3; extra++) {
    const d = new Date(Date.now() + (dias + extra) * 86_400_000);
    const local = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(d);
    const dow = new Date(`${local}T12:00:00Z`).getUTCDay();
    if (dow !== 1) return local;
  }
  throw new Error("sin día abierto");
}
