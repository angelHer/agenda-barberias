"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { env } from "@/lib/env";
import { supabaseServidor } from "@/lib/supabase/server";

export type EstadoLogin = { error?: string; enviado?: boolean } | undefined;

const esquema = z.object({
  email: z.email("Escribe un correo válido."),
  password: z.string().optional(),
  modo: z.enum(["password", "magic"]),
  siguiente: z.string().optional(),
});

const destino = (s?: string) => (s && s.startsWith("/app") && !s.startsWith("//") ? s : "/app");

export async function entrar(_previo: EstadoLogin, datos: FormData): Promise<EstadoLogin> {
  const parseo = esquema.safeParse({
    email: String(datos.get("email") ?? "").trim().toLowerCase(),
    password: datos.get("password") ?? undefined,
    modo: datos.get("modo"),
    siguiente: datos.get("siguiente") ?? undefined,
  });
  if (!parseo.success) return { error: parseo.error.issues[0].message };
  const { email, password, modo, siguiente } = parseo.data;
  const db = await supabaseServidor();

  if (modo === "magic") {
    const { error } = await db.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,
        emailRedirectTo: `${env().NEXT_PUBLIC_APP_URL}/auth/callback?siguiente=${encodeURIComponent(destino(siguiente))}`,
      },
    });
    // Same answer whether or not the account exists.
    if (error && error.status !== 400 && error.code !== "otp_disabled") console.error("[login]", error.message);
    return { enviado: true };
  }

  if (!password) return { error: "Escribe tu contraseña." };
  const { error } = await db.auth.signInWithPassword({ email, password });
  if (error) return { error: "Correo o contraseña incorrectos." };
  redirect(destino(siguiente));
}

export async function salir(): Promise<void> {
  const db = await supabaseServidor();
  await db.auth.signOut();
  redirect("/login");
}
