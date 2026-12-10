import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CalendarPlus, MessageCircle } from "lucide-react";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { NotaFija } from "@/components/barbero/nota-fija";
import { iniciales } from "@/components/ui/avatar";
import { fechaCompleta } from "@/lib/fechas";
import { historialCortes } from "@/lib/historial";
import { indicadoresCliente, textoFrecuencia } from "@/lib/panel/clientes";
import { contextoPanel } from "@/lib/panel/contexto";
import { supabaseServidor } from "@/lib/supabase/server";
import { formatearTelefono, linkWhatsApp } from "@/lib/telefono";
import { formatInTimeZone } from "date-fns-tz";
import { es } from "date-fns/locale";

export const metadata = { title: "Ficha del cliente" };

export default async function FichaCliente({ params }: PageProps<"/app/clientes/[id]">) {
  const { id } = await params;
  const ctx = await contextoPanel();
  const db = await supabaseServidor();
  const { data: cliente } = await db
    .from("clientes")
    .select("id,nombre,telefono_e164,nota_fija,creado_en")
    .eq("barberia_id", ctx.barberia.id)
    .eq("id", id)
    .maybeSingle();
  if (!cliente) notFound();

  const [indicadores, cortes] = await Promise.all([
    indicadoresCliente(db, ctx.barberia.id, cliente.id),
    historialCortes(db, ctx.barberia.id, cliente.id, { paraCliente: false }),
  ]);
  const zona = ctx.barberia.zona_horaria;
  const desde = formatInTimeZone(new Date(cliente.creado_en), zona, "MMM yyyy", { locale: es }).replace(".", "");

  return (
    <main className="flex flex-1 flex-col gap-4 px-5 pt-4 pb-6">
      <EncabezadoPanel titulo="Ficha del cliente" regresar="/app/clientes" />
      <div className="flex items-center gap-3.5">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-amber font-display text-[22px] font-extrabold text-ink" aria-hidden="true">
          {iniciales(cliente.nombre)}
        </span>
        <div className="flex flex-col gap-0.5">
          <h2 className="text-2xl leading-tight font-extrabold">{cliente.nombre}</h2>
          <span className="text-[13px] text-night-muted">
            {formatearTelefono(cliente.telefono_e164)} · cliente desde {desde}
          </span>
        </div>
      </div>

      <div className="flex gap-2">
        <a href={linkWhatsApp(cliente.telefono_e164)} target="_blank" rel="noopener noreferrer" className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-night-card text-sm font-semibold">
          <MessageCircle size={18} aria-hidden="true" /> WhatsApp
        </a>
        <Link href={`/app/citas/nueva?cliente=${cliente.id}`} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-amber text-sm font-semibold text-ink">
          <CalendarPlus size={18} aria-hidden="true" /> Agendar
        </Link>
      </div>

      {indicadores.alertaFaltas && (
        <p role="note" className="flex items-center gap-2 rounded-xl bg-[#3A2622] px-3.5 py-2.5 text-sm font-medium text-[#F2B8A8]">
          <AlertTriangle size={16} aria-hidden="true" /> {indicadores.faltas90} faltas en los últimos 90 días.
        </p>
      )}

      <div className="grid grid-cols-3 gap-2">
        {[
          { valor: String(indicadores.visitas), etiqueta: indicadores.visitas === 1 ? "visita" : "visitas" },
          { valor: textoFrecuencia(indicadores.cadaDias), etiqueta: "regresa cada" },
          { valor: String(indicadores.faltas), etiqueta: indicadores.faltas === 1 ? "falta" : "faltas" },
        ].map((i) => (
          <div key={i.etiqueta} className="flex flex-col gap-0.5 rounded-xl bg-night-card px-3 py-2.5">
            <span className="font-display text-xl font-extrabold">{i.valor}</span>
            <span className="text-xs text-night-muted">{i.etiqueta}</span>
          </div>
        ))}
      </div>

      <NotaFija clienteId={cliente.id} nota={cliente.nota_fija} />

      <h2 className="font-sans text-xs font-semibold tracking-[0.06em] text-night-muted uppercase">Historial de cortes</h2>
      {cortes.length === 0 ? (
        <p className="rounded-2xl bg-night-card p-4 text-night-muted">Aún no tiene cortes registrados.</p>
      ) : (
        <ul className="flex flex-col gap-2.5">
          {cortes.map((c) => (
            <li key={c.id} className="flex gap-3 rounded-[14px] bg-night-card p-3">
              <div className="flex shrink-0 flex-col gap-1">
                {c.fotoFrente ? (
                  <Image src={c.fotoFrente} alt={`Frente, ${fechaCompleta(c.fecha, zona)}`} width={72} height={72} unoptimized className="size-[72px] rounded-[10px] object-cover" />
                ) : (
                  <span className="flex size-[72px] items-center justify-center rounded-[10px] bg-night-line text-[11px] text-night-muted">Sin foto</span>
                )}
                {c.fotoLado && <Image src={c.fotoLado} alt={`Lado, ${fechaCompleta(c.fecha, zona)}`} width={72} height={72} unoptimized className="size-[72px] rounded-[10px] object-cover" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex justify-between gap-2">
                  <span className="text-[15px] font-semibold">{c.servicio}</span>
                  <span className="shrink-0 text-xs text-night-muted">
                    {fechaCompleta(c.fecha, zona)} · {c.barbero}
                  </span>
                </div>
                {c.etiquetas.length > 0 && <span className="text-[13px] text-night-text">{c.etiquetas.join(" · ")}</span>}
                {c.nota && <p className="text-[13px] leading-snug text-[#D6D2CA]">{c.nota}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
