"use client";

import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { confirmarCodigo, pedirCodigo, type EstadoVerificacion } from "@/app/[slug]/acciones-verificacion";
import { CodigoOtp } from "@/components/cliente/codigo-otp";
import { btnPrimarioCliente, inputCliente, seccionCliente } from "@/components/ui/estilos";
import { Zap } from "lucide-react";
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
        <div className="flex flex-col gap-1.5">
          <label htmlFor="telefono-verificar" className={seccionCliente}>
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
          <p role="alert" className="px-4 text-[15px] text-peligro">
            {errorEnvio}
          </p>
        )}
        <button type="submit" className={`${btnPrimarioCliente} mt-auto md:mt-2`} disabled={pidiendo}>
          {pidiendo ? "Enviando…" : "Mandarme el código"}
        </button>
      </form>
    );
  }

  return (
    <form ref={formulario} action={accion} className="flex flex-1 flex-col gap-[22px]">
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="telefono" value={e164} />
      {siguiente && <input type="hidden" name="siguiente" value={siguiente} />}

      <p className="-mt-3 text-center text-[15px] leading-[1.45] text-muted">
        Enviamos un código por WhatsApp al <b className="font-semibold text-black">{enmascararTelefono(e164)}</b>.
      </p>

      <fieldset className="flex flex-col gap-3.5">
        <legend className={`${seccionCliente} mb-1.5`}>Código de 6 dígitos</legend>
        <CodigoOtp nombre="codigo" invalido={Boolean(estado?.error)} onCompleto={() => formulario.current?.requestSubmit()} />
        {(estado?.error || errorEnvio) && (
          <p role="alert" className="text-center text-[15px] text-peligro">
            {estado?.error ?? errorEnvio}
          </p>
        )}
        <div className="flex justify-center text-[15px] text-muted">
          {restante > 0 ? (
            <span aria-live="off">Reenviar código en 0:{String(restante).padStart(2, "0")}</span>
          ) : (
            <button type="button" onClick={enviar} disabled={pidiendo} className="min-h-11 text-acento">
              Reenviar código
            </button>
          )}
        </div>
      </fieldset>

      <div className="flex items-start gap-3 rounded-xl bg-surface px-4 py-3.5">
        <span className="flex size-[30px] shrink-0 items-center justify-center rounded-lg bg-exito text-white">
          <Zap size={16} aria-hidden="true" />
        </span>
        <span className="flex flex-col gap-0.5 text-[15px]">
          <span className="font-semibold">Más rápido</span>
          <span className="leading-[1.4] text-muted">
            Toca el link de cualquier mensaje de la barbería en WhatsApp y entras sin código.
          </span>
        </span>
      </div>

      <div className="mt-auto md:mt-2 flex flex-col gap-3">
        <button type="submit" className={btnPrimarioCliente} disabled={verificando}>
          {verificando ? "Revisando…" : "Ver mis cortes"}
        </button>
        <p className="text-center text-[13px] text-muted">¿Cambiaste de número? Pídele a tu barbería que lo actualice.</p>
      </div>
    </form>
  );
}
