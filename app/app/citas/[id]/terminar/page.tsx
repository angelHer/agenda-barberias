import Link from "next/link";
import { notFound } from "next/navigation";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { FormularioTerminar } from "@/components/barbero/formulario-terminar";
import { fechaCompleta, hora, parsearRango } from "@/lib/fechas";
import { leerFotos, urlsFirmadas } from "@/lib/fotos";
import { historialCortes } from "@/lib/historial";
import { contextoPanel } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";

export const metadata = { title: "Terminar cita" };

export default async function TerminarCita({ params }: PageProps<"/app/citas/[id]/terminar">) {
  const { id } = await params;
  const ctx = await contextoPanel();
  const db = await supabaseServidor();
  const { data: cita } = await db
    .from("citas")
    .select("id,cliente_id,rango,estado, cliente:clientes(nombre), servicio:servicios(nombre)")
    .eq("barberia_id", ctx.barberia.id)
    .eq("id", id)
    .maybeSingle();
  if (!cita) notFound();

  const [{ data: etiquetas }, { data: existente }, previos] = await Promise.all([
    db.from("etiquetas_rapidas").select("texto").eq("barberia_id", ctx.barberia.id).order("orden"),
    db.from("cortes").select("id,etiquetas,nota,nota_visible_cliente,fotos").eq("cita_id", cita.id).maybeSingle(),
    historialCortes(db, ctx.barberia.id, cita.cliente_id, { paraCliente: false, limite: 3 }),
  ]);
  const anterior = previos.find((c) => c.id !== existente?.id);
  const fotos = leerFotos(existente?.fotos);
  const vistas = await urlsFirmadas(db, [fotos.frente, fotos.lado].filter((r): r is string => Boolean(r)));
  const corteId = existente?.id ?? crypto.randomUUID();
  const zona = ctx.barberia.zona_horaria;
  const inicio = parsearRango(cita.rango as string).inicio;

  return (
    <main className="flex flex-1 flex-col gap-3.5 px-5 pt-4 pb-6">
      <EncabezadoPanel
        titulo="Terminar cita"
        subtitulo={
          <Link href={`/app/clientes/${cita.cliente_id}`} className="underline-offset-2 hover:underline">
            {cita.cliente?.nombre} · {cita.servicio?.nombre} · {hora(inicio, zona)}
          </Link>
        }
      />
      {anterior && (
        <div className="flex flex-col gap-1 rounded-xl bg-night-card px-3.5 py-2.5">
          <span className="text-xs font-semibold text-amber">La vez pasada · {fechaCompleta(anterior.fecha, zona)}</span>
          {anterior.etiquetas.length > 0 && <span className="text-[13px] text-night-text">{anterior.etiquetas.join(" · ")}</span>}
          {anterior.nota && <span className="text-[13px] leading-snug text-[#D6D2CA]">{anterior.nota}</span>}
        </div>
      )}
      <FormularioTerminar
        citaId={cita.id}
        corteId={corteId}
        rutaBase={`${ctx.barberia.id}/${cita.cliente_id}/${corteId}`}
        etiquetasRapidas={(etiquetas ?? []).map((e) => e.texto)}
        inicial={{
          estado: cita.estado === "no_asistio" ? "no_asistio" : "atendida",
          etiquetas: existente?.etiquetas ?? [],
          nota: existente?.nota ?? "",
          notaVisible: existente?.nota_visible_cliente ?? true,
          fotoFrente: fotos.frente,
          fotoLado: fotos.lado,
          vistaFrente: fotos.frente ? vistas.get(fotos.frente) : undefined,
          vistaLado: fotos.lado ? vistas.get(fotos.lado) : undefined,
        }}
      />
    </main>
  );
}
