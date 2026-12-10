import { EditorBarbero } from "@/components/ajustes/editor-barbero";
import { semanaDesde } from "@/lib/semana";
import { FormularioInvitacion } from "@/components/ajustes/formulario-invitacion";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { soloDueno } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";

export const metadata = { title: "Barberos" };

const titulo = "font-sans text-xs font-semibold tracking-[0.06em] text-night-muted uppercase";

export default async function Barberos() {
  const ctx = await soloDueno();
  const db = await supabaseServidor();
  const [{ data: barberos }, { data: horarios }, { data: miembros }] = await Promise.all([
    db.from("barberos").select("id,nombre,activo,orden,foto_url").eq("barberia_id", ctx.barberia.id).order("orden"),
    db.from("horarios").select("barbero_id,dia_semana,abre,cierra").eq("barberia_id", ctx.barberia.id),
    db.from("miembros").select("id,email,rol,barbero_id").eq("barberia_id", ctx.barberia.id),
  ]);
  const lista = barberos ?? [];
  const filas = horarios ?? [];
  const semanaBarberia = semanaDesde(filas.filter((h) => h.barbero_id === null));
  const conCuenta = new Set((miembros ?? []).map((m) => m.barbero_id).filter(Boolean));

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-6">
      <EncabezadoPanel titulo="Barberos" regresar="/app/ajustes" />
      {lista.map((b) => {
        const propias = filas.filter((h) => h.barbero_id === b.id);
        return (
          <EditorBarbero
            key={b.id}
            barberiaId={ctx.barberia.id}
            barbero={b}
            semanaPropia={propias.length ? semanaDesde(propias) : null}
            semanaBarberia={semanaBarberia}
            orden={b.orden}
          />
        );
      })}
      <h2 className={`mt-2 ${titulo}`}>Agregar barbero</h2>
      <EditorBarbero barberiaId={ctx.barberia.id} semanaPropia={null} semanaBarberia={semanaBarberia} orden={(lista.at(-1)?.orden ?? 0) + 1} />

      <h2 className={`mt-2 ${titulo}`}>Cuentas para entrar al panel</h2>
      <ul className="flex flex-col overflow-hidden rounded-2xl bg-night-card">
        {(miembros ?? []).map((m) => (
          <li key={m.id} className="flex min-h-12 items-center justify-between gap-2 border-b border-night-line px-4 py-2 text-sm last:border-0">
            <span className="truncate">{m.email}</span>
            <span className="shrink-0 text-night-muted">{m.rol === "dueno" ? "Dueño" : (lista.find((b) => b.id === m.barbero_id)?.nombre ?? "Barbero")}</span>
          </li>
        ))}
      </ul>
      <FormularioInvitacion barberos={lista.filter((b) => b.activo && !conCuenta.has(b.id))} />
    </main>
  );
}
