import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, CalendarPlus, MessageCircle } from "lucide-react";
import { EncabezadoPanel } from "@/components/barbero/encabezado-panel";
import { NotaFija } from "@/components/barbero/nota-fija";
import { iniciales } from "@/components/ui/avatar";
import { seccionBarbero } from "@/components/ui/estilos";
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
    <main className="flex flex-1 flex-col gap-[18px] px-4 pt-2 pb-6">
      <EncabezadoPanel regresar="/app/clientes" />
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="flex size-[84px] shrink-0 items-center justify-center rounded-full bg-[#3A3A3C] text-[32px] font-medium" aria-hidden="true">
          {iniciales(cliente.nombre)}
        </span>
        <h1 className="text-[28px] leading-[1.15] font-bold">{cliente.nombre}</h1>
        <span className="text-[15px] text-night-muted">
          {formatearTelefono(cliente.telefono_e164)} · desde {desde}
        </span>
      </div>

      <div className="flex gap-2">
        <a
          href={linkWhatsApp(cliente.telefono_e164)}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[62px] flex-1 flex-col items-center justify-center gap-1 rounded-xl bg-night-card text-xs font-medium text-acento-noche"
        >
          <MessageCircle size={22} aria-hidden="true" /> WhatsApp
        </a>
        <Link
          href={`/app/citas/nueva?cliente=${cliente.id}`}
          className="flex h-[62px] flex-1 flex-col items-center justify-center gap-1 rounded-xl bg-night-card text-xs font-medium text-acento-noche"
        >
          <CalendarPlus size={22} aria-hidden="true" /> Agendar
        </Link>
      </div>

      {indicadores.alertaFaltas && (
        <p role="note" className="flex items-center gap-2 rounded-xl bg-night-card px-4 py-3 text-[15px] text-peligro-noche">
          <AlertTriangle size={16} aria-hidden="true" /> {indicadores.faltas90} faltas en los últimos 90 días.
        </p>
      )}

      <div className="flex divide-x divide-night-line rounded-xl bg-night-card py-3">
        {[
          { valor: String(indicadores.visitas), etiqueta: indicadores.visitas === 1 ? "visita" : "visitas" },
          { valor: textoFrecuencia(indicadores.cadaDias), etiqueta: "regresa cada" },
          { valor: String(indicadores.faltas), etiqueta: indicadores.faltas === 1 ? "falta" : "faltas" },
        ].map((i) => (
          <div key={i.etiqueta} className="flex flex-1 flex-col items-center gap-0.5">
            <span className="text-[22px] font-semibold">{i.valor}</span>
            <span className="text-[13px] text-night-muted">{i.etiqueta}</span>
          </div>
        ))}
      </div>

      <NotaFija clienteId={cliente.id} nota={cliente.nota_fija} />

      <section className="flex flex-col gap-1.5" aria-labelledby="titulo-historial">
      <h2 id="titulo-historial" className={`${seccionBarbero} font-normal`}>
        Historial
      </h2>
      {cortes.length === 0 ? (
        <p className="rounded-xl bg-night-card p-4 text-[15px] text-night-muted">Aún no tiene cortes registrados.</p>
      ) : (
        <ul className="flex flex-col rounded-xl bg-night-card pl-4">
          {cortes.map((c, n) => (
            <li key={c.id} className={`flex gap-3 py-3 pr-4 ${n < cortes.length - 1 ? "border-b border-night-line" : ""}`}>
              <div className="flex shrink-0 flex-col gap-1">
                {c.fotoFrente ? (
                  <Image src={c.fotoFrente} alt={`Frente, ${fechaCompleta(c.fecha, zona)}`} width={56} height={56} unoptimized className="size-14 rounded-[10px] object-cover" />
                ) : (
                  <span className="flex size-14 items-center justify-center rounded-[10px] bg-night-line-2 text-[11px] text-night-muted">Sin foto</span>
                )}
                {c.fotoLado && <Image src={c.fotoLado} alt={`Lado, ${fechaCompleta(c.fecha, zona)}`} width={56} height={56} unoptimized className="size-14 rounded-[10px] object-cover" />}
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <div className="flex justify-between gap-2">
                  <span className="text-[17px] font-semibold tracking-[-0.01em]">{c.servicio}</span>
                  <span className="shrink-0 text-sm text-night-muted">
                    {fechaCompleta(c.fecha, zona)} · {c.barbero}
                  </span>
                </div>
                {c.etiquetas.length > 0 && <span className="text-[15px] leading-[1.35] text-[#EBEBF0]">{c.etiquetas.join(" · ")}</span>}
                {c.nota && <p className="text-[15px] leading-[1.35] text-[#EBEBF0]">{c.nota}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
      </section>
    </main>
  );
}
