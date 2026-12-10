"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { confirmarCodigo, pedirCodigo, type EstadoVerificacion } from "@/app/[slug]/acciones-verificacion";
import { CodigoOtp } from "@/components/cliente/codigo-otp";
import { btnPrimarioCliente, inputCliente } from "@/components/ui/estilos";
import { enmascararTelefono } from "@/lib/telefono";

const SEGUNDOS_REENVIO = 60;

type Props = { slug: string; telefonoSesion?: string; siguiente?: string };

export function VerificarNumero({ slug, telefonoSesion, siguiente }: Props) {
  const [telefono, setTelefono] = useState(telefonoSesion?.replace(/^\+52/, "") ?? "");
  const [enviado, setEnviado] = useState(false);
  const [errorEnvio, setErrorEnvio] = useState<string>();
  const [restante, setRestante] = useState(0);
  const [pidiendo, iniciar] = useTransition();
  const [estado, accion, verificando] = useActionState<EstadoVerificacion, FormData>(confirmarCodigo, undefined);
  const formulario = useRef<HTMLFormElement>(null);
  const autoEnviado = useRef(false);

  const enviar = () =>
    iniciar(async () => {
      const r = await pedirCodigo(slug, telefono);
      if (r?.error) {
        setErrorEnvio(r.error);
        return;
      }
      setErrorEnvio(undefined);
      setEnviado(true);
      setRestante(SEGUNDOS_REENVIO);
    });

  // With a known number, send right away (once per page view), as in the approved design.
  useEffect(() => {
    if (telefonoSesion && !autoEnviado.current) {
      autoEnviado.current = true;
      enviar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [telefonoSesion]);

  useEffect(() => {
    if (restante <= 0) return;
    const t = setTimeout(() => setRestante((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [restante]);

  const e164 = `+52${telefono.replace(/\D/g, "")}`;

  if (!enviado) {
    return (
      <form
        className="flex flex-1 flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          enviar();
        }}
      >
        <div className="flex flex-col gap-2">
          <label htmlFor="telefono-verificar" className="text-sm font-semibold">
            Tu celular (WhatsApp)
          </label>
          <input
            id="telefono-verificar"
            type="tel"
            inputMode="numeric"
            autoComplete="tel-national"
            placeholder="10 dígitos"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            className={inputCliente}
            required
          />
        </div>
        {errorEnvio && (
          <p role="alert" className="text-sm font-medium text-rust">
            {errorEnvio}
          </p>
        )}
        <button type="submit" className={`${btnPrimarioCliente} mt-auto`} disabled={pidiendo}>
          {pidiendo ? "Enviando…" : "Mandarme el código"}
        </button>
      </form>
    );
  }

  return (
    <form ref={formulario} action={accion} className="flex flex-1 flex-col gap-4">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="telefono" value={e164} />
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}

      <p className="-mt-2 text-[15px] leading-relaxed text-muted">
        Te mandamos un código por WhatsApp al <b className="text-ink">{enmascararTelefono(e164)}</b>.
      </p>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-semibold">Código de 6 dígitos</legend>
        <CodigoOtp nombre="codigo" invalido={Boolean(estado?.error)} onCompleto={() => formulario.current?.requestSubmit()} />
        {(estado?.error || errorEnvio) && (
          <p role="alert" className="text-sm font-medium text-rust">
            {estado?.error ?? errorEnvio}
          </p>
        )}
        <div className="flex items-center justify-between text-[13px] text-muted">
          <span>¿No te llegó?</span>
          {restante > 0 ? (
            <span aria-live="off">
              Reenviar en <b className="text-ink">0:{String(restante).padStart(2, "0")}</b>
            </span>
          ) : (
            <button type="button" onClick={enviar} disabled={pidiendo} className="min-h-11 font-semibold text-ink underline">
              Reenviar código
            </button>
          )}
        </div>
      </fieldset>

      <div className="rounded-[14px] bg-wa-bg px-4 py-3.5 text-[13px] leading-relaxed text-[#1F3F2B]">
        <b>Más rápido:</b> toca el link de cualquier mensaje que te mandó la barbería por WhatsApp y entras directo, sin
        código.
      </div>

      <div className="mt-auto flex flex-col gap-2.5">
        <button type="submit" className={btnPrimarioCliente} disabled={verificando}>
          {verificando ? "Revisando…" : "Ver mis cortes"}
        </button>
        <p className="text-center text-xs text-muted">¿Cambiaste de número? Pídele a tu barbería que lo actualice.</p>
      </div>
    </form>
  );
}
