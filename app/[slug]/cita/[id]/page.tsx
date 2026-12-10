import Link from "next/link";
import { CalendarX, Check, ShieldCheck } from "lucide-react";
import { CancelarCita } from "@/components/cliente/cancelar-cita";
import { FilaDetalle } from "@/components/cliente/fila-detalle";
import { btnPrimarioCliente, btnSecundarioCliente } from "@/components/ui/estilos";
import { citaPorId } from "@/lib/citas-cliente";
import { barberiaOFallar } from "@/lib/datos/barberia";
import { fechaLarga, hora, precio } from "@/lib/fechas";
import { leerSesion, puedeAdministrarCita } from "@/lib/sesion-cliente";
import { dentroDeLimite } from "@/lib/servicio-reserva";

export const metadata = { title: "Tu cita" };

export default async function CitaConfirmada({ params, searchParams }: PageProps<"/[slug]/cita/[id]">) {
  const { slug, id } = await params;
  const sp = await searchParams;
  const barberia = await barberiaOFallar(slug);
  const [cita, sesion] = await Promise.all([
    /^[0-9a-f-]{36}$/i.test(id) ? citaPorId(barberia.id, id) : null,
    leerSesion(slug, barberia.id),
  ]);

  if (!cita || !puedeAdministrarCita(sesion, { id: cita.id, cliente_id: cita.clienteId })) {
    return (
      <main className="flex flex-1 flex-col gap-4 px-5 pt-10">
        <span className="flex size-16 items-center justify-center rounded-full bg-ink text-amber">
          <ShieldCheck size={30} aria-hidden="true" />
        </span>
        <h1 className="text-[28px] leading-tight font-extrabold">Confirma que eres tú para ver esta cita</h1>
        <p className="text-[15px] text-muted">
          Toca el link del mensaje de WhatsApp que te mandó la barbería o pide un código a tu celular.
        </p>
        <Link href={`/${slug}/verificar?siguiente=/${slug}/cita/${id}`} className={btnPrimarioCliente}>
          Verificar mi número
        </Link>
      </main>
    );
  }

  const zona = barberia.zona_horaria;
  const nombre = cita.cliente.split(" ")[0];
  const activa = (cita.estado === "confirmada" || cita.estado === "pendiente") && cita.inicio > new Date();
  const cancelada = cita.estado === "cancelada";
  const editable = activa && dentroDeLimite(barberia, cita.inicio);

  const titulo = cancelada
    ? "Tu cita quedó cancelada."
    : !activa
      ? "Esta cita ya pasó."
      : sp.reprogramada
        ? `Listo, ${nombre}. Cambiamos tu cita.`
        : sp.nueva
          ? `Listo, ${nombre}. Tu lugar está apartado.`
          : `Hola, ${nombre}. Aquí está tu cita.`;

  return (
    <main className="flex flex-1 flex-col gap-[18px] px-5 pt-8 pb-6">
      <span className={`flex size-16 items-center justify-center rounded-full ${cancelada ? "bg-line text-rust" : "bg-ink text-amber"}`}>
        {cancelada ? <CalendarX size={30} aria-hidden="true" /> : <Check size={32} strokeWidth={2.5} aria-hidden="true" />}
      </span>

      <div className="flex flex-col gap-1.5">
        <h1 className="text-[30px] leading-[1.1] font-extrabold">{titulo}</h1>
        {activa && (
          <p className="text-[15px] leading-relaxed text-muted">
            Te mandamos la confirmación por WhatsApp y un recordatorio un día antes.
          </p>
        )}
        {cancelada && <p className="text-[15px] text-muted">Cuando quieras, aparta otro horario.</p>}
      </div>

      <dl className="flex flex-col rounded-2xl bg-surface px-4 py-1">
        <FilaDetalle etiqueta="Servicio" valor={`${cita.servicio} · ${cita.duracionMin} min`} />
        <FilaDetalle etiqueta="Barbero" valor={cita.barbero} />
        <FilaDetalle etiqueta="Fecha" valor={fechaLarga(cita.inicio, zona).replace(/^./, (c) => c.toUpperCase())} />
        <FilaDetalle etiqueta="Hora" valor={hora(cita.inicio, zona)} />
        <FilaDetalle etiqueta="Precio" valor={`${precio(cita.precioCentavos)} · pagas en la barbería`} ultima />
      </dl>

      {activa && (
        <section className="flex flex-col gap-2" aria-labelledby="titulo-wa">
          <h2 id="titulo-wa" className="font-sans text-xs font-semibold tracking-[0.06em] text-muted uppercase">
            Así te llega por WhatsApp
          </h2>
          <div className="rounded-2xl bg-wa-bg p-3">
            <div className="flex flex-col gap-1.5 rounded-[4px_14px_14px_14px] bg-surface px-3 py-2.5 text-[13px] leading-relaxed">
              <span>
                Hola {nombre}, tu cita en <b>{barberia.nombre}</b> quedó para el{" "}
                <b>
                  {fechaLarga(cita.inicio, zona)}, {hora(cita.inicio, zona)}
                </b>{" "}
                con {cita.barbero}.
              </span>
              <span className="font-semibold text-wa-text">Reprogramar o cancelar →</span>
            </div>
          </div>
        </section>
      )}

      <div className="mt-auto flex flex-col gap-2">
        {editable ? (
          <>
            <div className="flex gap-2">
              <Link href={`/${slug}/reservar/horario?reprogramar=${cita.id}&barbero=${cita.barberoId}`} className={btnSecundarioCliente}>
                Reprogramar
              </Link>
              <Link href={`/${slug}/mis-cortes`} className={`${btnPrimarioCliente} h-13 text-[15px]`}>
                Ver mis cortes
              </Link>
            </div>
            <CancelarCita slug={slug} citaId={cita.id} />
          </>
        ) : (
          <>
            {activa && (
              <p className="rounded-xl bg-surface px-3 py-2 text-sm text-muted">
                Faltan menos de {barberia.cancelacion_limite_horas} h para tu cita. Si necesitas cambiarla, llama a la
                barbería{barberia.telefono ? ` al ${barberia.telefono.replace(/^\+52/, "")}` : ""}.
              </p>
            )}
            <div className="flex gap-2">
              <Link href={`/${slug}`} className={btnSecundarioCliente}>
                Reservar otra
              </Link>
              <Link href={`/${slug}/mis-cortes`} className={`${btnPrimarioCliente} h-13 text-[15px]`}>
                Ver mis cortes
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
