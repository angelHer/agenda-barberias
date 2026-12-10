import { notFound } from "next/navigation";
import { esProduccion } from "@/lib/env";
import { mensajesDev } from "@/lib/whatsapp";

export const metadata = { title: "Mensajes (desarrollo)", robots: { index: false } };

/** Development-only inbox for WHATSAPP_MODO=consola. */
export default function MensajesDev() {
  if (esProduccion) notFound();
  const mensajes = mensajesDev();
  return (
    <main className="tema-cliente min-h-dvh">
      <div className="mx-auto flex max-w-[640px] flex-col gap-4 p-5">
        <h1 className="text-2xl font-extrabold">Mensajes de WhatsApp (modo consola)</h1>
        <p className="text-sm text-muted">Solo existe fuera de producción. Recarga la página para ver mensajes nuevos.</p>
        {mensajes.length === 0 && <p className="rounded-2xl bg-surface p-4 text-muted">Aún no se ha enviado ningún mensaje.</p>}
        <ul className="flex flex-col gap-3">
          {mensajes.map((m) => (
            <li key={m.id} className="flex flex-col gap-2 rounded-2xl bg-wa-bg p-3" data-tipo={m.payload.tipo}>
              <div className="flex justify-between text-xs font-semibold text-wa-text">
                <span>
                  {m.payload.tipo} → {m.payload.cliente.telefono}
                </span>
                <time dateTime={m.creadoEn}>{new Date(m.creadoEn).toLocaleString("es-MX")}</time>
              </div>
              <p className="rounded-[4px_14px_14px_14px] bg-surface px-3 py-2 text-sm whitespace-pre-wrap">{m.texto}</p>
              {m.payload.codigo && <p className="text-sm">Código: <b data-codigo>{m.payload.codigo}</b></p>}
              {m.payload.link && (
                <a href={m.payload.link} className="text-sm font-semibold break-all text-wa-text underline" data-link>
                  {m.payload.link}
                </a>
              )}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
