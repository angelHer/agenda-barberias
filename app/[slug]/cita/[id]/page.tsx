import Link from "next/link";
import { CalendarX, Check, ShieldCheck } from "lucide-react";
import { CancelarCita } from "@/components/cliente/cancelar-cita";
import { FilaDetalle } from "@/components/cliente/fila-detalle";
import { btnPrimarioCliente, seccionCliente } from "@/components/ui/estilos";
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
      <main className="flex flex-1 flex-col items-center gap-3.5 px-4 pt-10 pb-6 text-center">
        <span className="flex size-[60px] items-center justify-center rounded-full bg-acento-suave text-acento">
          <ShieldCheck size={28} aria-hidden="true" />
        </span>
        <h1 className="text-[28px] leading-[1.15] font-bold">Confirma que eres tú para ver esta cita</h1>
        <p className="text-[15px] leading-[1.45] text-muted">
          Toca el link del mensaje de WhatsApp que te mandó la barbería o pide un código a tu celular.
        </p>
        <Link href={`/${slug}/verificar?siguiente=/${slug}/cita/${id}`} className={`${btnPrimarioCliente} mt-auto md:mt-2`}>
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
    <main className="flex flex-1 flex-col gap-5 px-4 pt-10 pb-6">
      <div className="flex flex-col items-center gap-3.5 text-center">
        <span className={`flex size-[68px] items-center justify-center rounded-full text-white ${cancelada ? "bg-peligro" : "bg-exito"}`}>
          {cancelada ? <CalendarX size={30} aria-hidden="true" /> : <Check size={34} strokeWidth={2.8} aria-hidden="true" />}
        </span>
        <div className="flex flex-col gap-1.5">
          <h1 className="text-[28px] leading-[1.15] font-bold">{titulo}</h1>
          {activa && (
          <p className="text-[15px] leading-[1.4] text-muted">
            Te mandamos la confirmación por WhatsApp y un recordatorio un día antes.
          </p>
        )}
          {cancelada && <p className="text-[15px] text-muted">Cuando quieras, aparta otro horario.</p>}
        </div>
      </div>

      <dl className="flex flex-col rounded-xl bg-surface pl-4">
        <FilaDetalle etiqueta="Servicio" valor={`${cita.servicio} · ${cita.duracionMin} min`} />
        <FilaDetalle etiqueta="Barbero" valor={cita.barbero} />
        <FilaDetalle etiqueta="Fecha" valor={fechaLarga(cita.inicio, zona).replace(/^./, (c) => c.toUpperCase())} />
        <FilaDetalle etiqueta="Hora" valor={hora(cita.inicio, zona)} />
        <FilaDetalle etiqueta="Precio" valor={`${precio(cita.precioCentavos)} · pagas en la barbería`} ultima />
      </dl>

      {activa && (
        <section className="flex flex-col gap-1.5" aria-labelledby="titulo-wa">
          <h2 id="titulo-wa" className={seccionCliente}>
            Así te llega por WhatsApp
          </h2>
          <div className="rounded-xl bg-surface px-4 py-3.5">
            <div className="flex flex-col gap-1.5 rounded-[18px_18px_18px_6px] bg-bone px-3.5 py-2.5 text-[15px] leading-[1.4]">
              <span>
                Hola {nombre}, tu cita en <b>{barberia.nombre}</b> quedó para el{" "}
                <b>
                  {fechaLarga(cita.inicio, zona)}, {hora(cita.inicio, zona)}
                </b>{" "}
                con {cita.barbero}.
              </span>
              <span className="font-medium text-acento">Reprogramar o cancelar</span>
            </div>
          </div>
        </section>
      )}

      <div className="mt-auto md:mt-2 flex flex-col gap-1">
        {editable ? (
          <>
            <Link href={`/${slug}/mis-cortes`} className={btnPrimarioCliente}>
              Ver mis cortes
            </Link>
            <div className="flex flex-wrap">
              <Link
                href={`/${slug}/reservar/horario?reprogramar=${cita.id}&barbero=${cita.barberoId}`}
                className="flex h-11 flex-1 items-center justify-center text-[17px] text-acento"
              >
                Reprogramar
              </Link>
              <CancelarCita slug={slug} citaId={cita.id} />
            </div>
          </>
        ) : (
          <>
            {activa && (
              <p className="rounded-xl bg-surface px-4 py-3 text-[15px] text-muted">
                Faltan menos de {barberia.cancelacion_limite_horas} h para tu cita. Si necesitas cambiarla, llama a la
                barbería{barberia.telefono ? ` al ${barberia.telefono.replace(/^\+52/, "")}` : ""}.
              </p>
            )}
            <Link href={`/${slug}/mis-cortes`} className={btnPrimarioCliente}>
              Ver mis cortes
            </Link>
            <Link href={`/${slug}`} className="flex h-11 items-center justify-center text-[17px] text-acento">
              Reservar otra
            </Link>
          </>
        )}
      </div>
    </main>
  );
}
