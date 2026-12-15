import { redirect } from "next/navigation";
import { Scissors } from "lucide-react";
import { supabaseServidor } from "@/lib/supabase/server";
import { FormularioLogin } from "./formulario-login";

export const metadata = { title: "Entrar" };

const ERRORES: Record<string, string> = {
  link: "Ese link ya no sirve. Pide uno nuevo o entra con tu contraseña.",
  "sin-barberia": "Tu cuenta no está ligada a ninguna barbería. Pídele al dueño que te invite.",
};

export default async function Login({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const db = await supabaseServidor();
  const {
    data: { user },
  } = await db.auth.getUser();
  if (user && sp.error !== "sin-barberia") redirect("/app");
  const error = typeof sp.error === "string" ? ERRORES[sp.error] : undefined;

  return (
    <main className="tema-barbero flex min-h-dvh flex-col">
      <div className="mx-auto flex w-full max-w-[420px] flex-1 flex-col justify-center gap-6 px-5 py-10">
        <span className="flex size-14 items-center justify-center rounded-full bg-night-card text-acento-noche">
          <Scissors size={26} aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-1">
          <h1 className="text-[34px] leading-[1.12] font-bold tracking-[-0.025em]">Entra a tu agenda</h1>
          <p className="text-night-muted">Solo para barberos y dueños de la barbería.</p>
        </div>
        {error && (
          <p role="alert" className="rounded-xl bg-night-card px-4 py-3 text-sm text-peligro-noche">
            {error}
          </p>
        )}
        <FormularioLogin siguiente={typeof sp.siguiente === "string" ? sp.siguiente : undefined} />
      </div>
    </main>
  );
}
