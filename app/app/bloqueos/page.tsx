import { formatInTimeZone } from "date-fns-tz";
import { Trash2 } from "lucide-react";
import { eliminarBloqueo } from "@/app/app/acciones";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { FormularioBloqueo } from "@/components/barbero/formulario-bloqueo";
import { fechaLocal } from "@/lib/disponibilidad";
import { fechaLarga, hora, parsearRango } from "@/lib/fechas";
import { barberosDelPanel } from "@/lib/panel/agenda";
import { contextoPanel } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";

export const metadata = { title: "Bloqueos" };

export default async function Bloqueos() {
  const ctx = await contextoPanel();
  const db = await supabaseServidor();
  const zona = ctx.barberia.zona_horaria;
  const ahora = new Date().toISOString();
  const [barberos, { data }] = await Promise.all([
    barberosDelPanel(db, ctx.barberia.id),
    db
      .from("bloqueos")
      .select("id,barbero_id,rango,motivo, barbero:barberos(nombre)")
      .eq("barberia_id", ctx.barberia.id)
      .overlaps("rango", `[${ahora},infinity)`)
      .order("rango")
      .limit(50),
  ]);
  const visibles = (data ?? []).filter((b) => ctx.rol === "dueno" || b.barbero_id === ctx.barberoId || b.barbero_id === null);
  const puedeBorrar = (barberoId: string | null) => ctx.rol === "dueno" || (barberoId !== null && barberoId === ctx.barberoId);

  return (
    <main className="flex flex-1 flex-col gap-5 px-5 pt-4 pb-6">
      <EncabezadoPanel titulo="Bloqueos" subtitulo="Comida, días libres y vacaciones" />
      <FormularioBloqueo barberos={barberos} fechaInicial={fechaLocal(new Date(), zona)} puedeElegir={ctx.rol === "dueno"} />

      <section className="flex flex-col gap-2" aria-labelledby="titulo-proximos">
        <h2 id="titulo-proximos" className="font-sans text-xs font-semibold tracking-[0.06em] text-night-muted uppercase">
          Próximos
        </h2>
        {visibles.length === 0 ? (
          <p className="rounded-2xl bg-night-card p-4 text-night-muted">No tienes bloqueos próximos.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {visibles.map((b) => {
              const { inicio, fin } = parsearRango(b.rango as string);
              const diaCompleto = formatInTimeZone(inicio, zona, "HH:mm") === "00:00" && fin.getTime() - inicio.getTime() >= 86_400_000;
              return (
                <li key={b.id} className="rayado flex items-center gap-3 rounded-[14px] bg-[#1A1C21] px-3.5 py-2.5">
                  <span className="flex flex-1 flex-col">
                    <span className="font-semibold">
                      {b.motivo} · {b.barbero?.nombre ?? "Toda la barbería"}
                    </span>
                    <span className="text-[13px] text-night-muted first-letter:uppercase">
                      {fechaLarga(inicio, zona)} · {diaCompleto ? "todo el día" : `${hora(inicio, zona)} a ${hora(fin, zona)}`}
                    </span>
                  </span>
                  {puedeBorrar(b.barbero_id) && (
                    <form action={eliminarBloqueo}>
                      <input type="hidden" name="id" value={b.id} />
                      <button type="submit" aria-label={`Quitar bloqueo ${b.motivo}`} className="flex size-11 items-center justify-center rounded-lg text-night-muted">
                        <Trash2 size={18} aria-hidden="true" />
                      </button>
                    </form>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </main>
  );
}
