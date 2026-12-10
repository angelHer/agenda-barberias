import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { supabaseServidor } from "@/lib/supabase/server";
import { COLUMNAS_BARBERIA, type Barberia } from "@/lib/datos/tipos";

export type ContextoPanel = {
  userId: string;
  email: string;
  rol: "dueno" | "barbero";
  barberoId: string | null;
  barberia: Barberia;
  nombre: string;
};

/** Signed-in member and their barbershop, read through RLS. Redirects when missing. */
export const contextoPanel = cache(async (): Promise<ContextoPanel> => {
  const db = await supabaseServidor();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (!user) redirect("/login");

  const { data: miembro } = await db
    .from("miembros")
    .select("rol,barbero_id, barbero:barberos(nombre), barberia:barberias(" + COLUMNAS_BARBERIA + ")")
    .eq("user_id", user.id)
    .maybeSingle<{ rol: "dueno" | "barbero"; barbero_id: string | null; barbero: { nombre: string } | null; barberia: Barberia | null }>();
  if (!miembro?.barberia) redirect("/login?error=sin-barberia");

  const nombreMeta = typeof user.user_metadata?.nombre === "string" ? user.user_metadata.nombre : null;
  return {
    userId: user.id,
    email: user.email ?? "",
    rol: miembro.rol,
    barberoId: miembro.barbero_id,
    barberia: miembro.barberia,
    nombre: miembro.barbero?.nombre ?? nombreMeta ?? (user.email ?? "").split("@")[0],
  };
});

export async function soloDueno(): Promise<ContextoPanel> {
  const ctx = await contextoPanel();
  if (ctx.rol !== "dueno") redirect("/app");
  return ctx;
}
