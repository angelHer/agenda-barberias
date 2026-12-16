import Link from "next/link";
import { AlertTriangle, ChevronRight, Search } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { inputBarbero } from "@/components/ui/estilos";
import { clientesConFaltas } from "@/lib/panel/clientes";
import { contextoPanel } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";
import { formatearTelefono } from "@/lib/telefono";

export const metadata = { title: "Clientes" };

export default async function Clientes({ searchParams }: PageProps<"/app/clientes">) {
  const sp = await searchParams;
  const ctx = await contextoPanel();
  const db = await supabaseServidor();
  const consulta = typeof sp.q === "string" ? sp.q.replace(/[^\p{L}\p{N} ]/gu, "").trim() : "";
  const digitos = consulta.replace(/\D/g, "");

  let q = db.from("clientes").select("id,nombre,telefono_e164").eq("barberia_id", ctx.barberia.id).order("nombre").limit(100);
  if (consulta.length >= 2) q = digitos.length >= 3 ? q.ilike("telefono_e164", `%${digitos}%`) : q.ilike("nombre", `%${consulta}%`);
  const [{ data }, alertas] = await Promise.all([q, clientesConFaltas(db, ctx.barberia.id)]);
  const clientes = data ?? [];

  return (
    <main className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-6">
      <h1 className="text-[34px] leading-[1.12] font-bold tracking-[-0.025em]">Clientes</h1>
      <form role="search" className="relative">
        <Search size={18} aria-hidden="true" className="absolute top-1/2 left-3 -translate-y-1/2 text-night-muted" />
        <input
          type="search"
          name="q"
          defaultValue={consulta}
          aria-label="Buscar por nombre o celular"
          placeholder="Buscar por nombre o celular"
          className={`${inputBarbero} pl-10`}
        />
      </form>
      {clientes.length === 0 ? (
        <p className="rounded-xl bg-night-card p-5 text-center text-night-muted">
          {consulta ? "No encontramos clientes con esa búsqueda." : "Aún no tienes clientes. Aparecen aquí en cuanto reservan."}
        </p>
      ) : (
        <ul className="flex flex-col overflow-hidden rounded-xl bg-night-card">
          {clientes.map((c) => (
            <li key={c.id} className="border-b border-night-line last:border-0">
              <Link href={`/app/clientes/${c.id}`} className="flex min-h-[60px] items-center gap-3 px-3.5 py-2">
                <Avatar nombre={c.nombre} tamano={40} className="bg-[#3A3A3C] text-white" />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-[17px] tracking-[-0.01em]">{c.nombre}</span>
                  <span className="text-[13px] text-night-muted">{formatearTelefono(c.telefono_e164)}</span>
                </span>
                {alertas.has(c.id) && (
                  <span className="flex items-center gap-1 rounded-lg bg-peligro-noche/20 px-2 py-1 text-xs font-semibold text-peligro-noche">
                    <AlertTriangle size={12} aria-hidden="true" /> Faltas
                  </span>
                )}
                <ChevronRight size={16} strokeWidth={3} aria-hidden="true" className="text-[#5A5A5F]" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
