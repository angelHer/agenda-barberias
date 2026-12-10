"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { supabaseNavegador } from "@/lib/supabase/browser";

/**
 * Keeps the agenda fresh without reloading: Realtime changes on `citas` trigger a soft
 * server refresh, and a minute timer moves the "En silla"/"Sigue" labels along.
 */
export function AgendaEnVivo({ barberiaId }: { barberiaId: string }) {
  const router = useRouter();
  const pendiente = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const supabase = supabaseNavegador();
    let canal: ReturnType<typeof supabase.channel> | null = null;
    let activo = true;
    const refrescar = () => {
      if (pendiente.current) clearTimeout(pendiente.current);
      pendiente.current = setTimeout(() => router.refresh(), 300);
    };
    // Subscribe only after the barber's session is loaded: as `anon` the RLS check fails.
    void supabase.auth.getSession().then(({ data }) => {
      if (!activo || !data.session) return;
      void supabase.realtime.setAuth(data.session.access_token);
      canal = supabase
        .channel(`agenda-${barberiaId}`)
        .on("postgres_changes", { event: "*", schema: "public", table: "citas", filter: `barberia_id=eq.${barberiaId}` }, refrescar)
        .subscribe();
    });
    const reloj = setInterval(() => router.refresh(), 60_000);
    return () => {
      activo = false;
      clearInterval(reloj);
      if (pendiente.current) clearTimeout(pendiente.current);
      if (canal) void supabase.removeChannel(canal);
    };
  }, [barberiaId, router]);

  return null;
}
