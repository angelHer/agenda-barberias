"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { buscarClientePorTelefono, confirmarReserva } from "@/app/[slug]/acciones";
import { iniciales } from "@/components/ui/avatar";
import { btnPrimarioCliente, seccionCliente } from "@/components/ui/estilos";
import type { EstadoFormulario } from "@/lib/validaciones/reserva";

type Props = {
  slug: string;
  servicioId: string;
  barberoId: string;
  inicio: string;
  regresarHorario: string;
  telefonoInicial?: string;
  nombreInicial?: string;
};

type Conocido = { nombre: string; nombreCompleto: string; cortes: number };

export function FormularioDatos(p: Props) {
  const router = useRouter();
  const [estado, accion, enviando] = useActionState<EstadoFormulario, FormData>(confirmarReserva, undefined);
  const [telefono, setTelefono] = useState(p.telefonoInicial ?? "");
  const [nombre, setNombre] = useState(p.nombreInicial ?? "");
  const [conocido, setConocido] = useState<Conocido | null>(null);
  const nombreEditado = useRef(Boolean(p.nombreInicial));

  useEffect(() => {
    const digitos = telefono.replace(/\D/g, "");
    if (digitos.length !== 10) return;
    let vigente = true;
    const t = setTimeout(async () => {
      const r = await buscarClientePorTelefono(p.slug, digitos);
      if (!vigente) return;
      setConocido(r);
      if (r && !nombreEditado.current) setNombre(r.nombreCompleto);
    }, 300);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
  }, [telefono, p.slug]);

  const campos = estado?.campos ?? {};
  const digitos = telefono.replace(/\D/g, "");

  return (
    <form action={accion} className="flex flex-1 flex-col gap-[18px]" noValidate>
      <input type="hidden" name="slug" value={p.slug} />
      <input type="hidden" name="servicioId" value={p.servicioId} />
      <input type="hidden" name="barberoId" value={p.barberoId} />
      <input type="hidden" name="inicio" value={p.inicio} />

      <div className="flex flex-col gap-1.5">
        <span className={seccionCliente}>Tus datos</span>
        <div className="rounded-xl bg-surface pl-4">
          <div className="flex h-[52px] items-center border-b border-line pr-4">
            <label htmlFor="telefono" className="w-[82px] shrink-0 text-[17px]">
              Celular
            </label>
            <span className="mr-1.5 text-[17px] text-muted" aria-hidden="true">
              +52
            </span>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="10 dígitos"
              maxLength={14}
              value={telefono}
              onChange={(e) => {
                setTelefono(e.target.value);
                if (e.target.value.replace(/\D/g, "").length !== 10) setConocido(null);
              }}
              aria-label="Tu celular (WhatsApp)"
              aria-invalid={Boolean(campos.telefono)}
              aria-describedby="ayuda-telefono"
              className={`h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-soft ${campos.telefono ? "text-peligro" : "text-black"}`}
              required
            />
          </div>
          <div className="flex h-[52px] items-center pr-4">
            <label htmlFor="nombre" className="w-[82px] shrink-0 text-[17px]">
              Nombre
            </label>
            <input
              id="nombre"
              name="nombre"
              type="text"
              autoComplete="name"
              placeholder="Nombre y apellido"
              value={nombre}
              onChange={(e) => {
                nombreEditado.current = true;
                setNombre(e.target.value);
              }}
              aria-label="Tu nombre"
              aria-invalid={Boolean(campos.nombre)}
              aria-describedby={campos.nombre ? "error-nombre" : undefined}
              className={`h-full min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-soft ${campos.nombre ? "text-peligro" : "text-black"}`}
              required
            />
          </div>
        </div>
        <span id="ayuda-telefono" className={`px-4 text-[13px] ${campos.telefono ? "font-medium text-peligro" : "text-muted"}`}>
          {campos.telefono ?? "Aquí te llegan la confirmación y el recordatorio."}
        </span>
        {campos.nombre && (
          <span id="error-nombre" className="px-4 text-[13px] font-medium text-peligro">
            {campos.nombre}
          </span>
        )}
      </div>

      {conocido && digitos.length === 10 && (
        <div className="flex items-center gap-3 rounded-xl bg-surface px-4 py-3" aria-live="polite">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-acento-suave text-[15px] font-semibold text-acento" aria-hidden="true">
            {iniciales(conocido.nombreCompleto)}
          </span>
          <span className="flex flex-col gap-px">
            <span className="text-[17px] font-semibold tracking-[-0.01em]">¡Hola de nuevo, {conocido.nombre}!</span>
            <span className="text-sm text-muted">
              {conocido.cortes > 0
                ? `Tus ${conocido.cortes} ${conocido.cortes === 1 ? "corte queda ligado" : "cortes quedan ligados"} a esta cita.`
                : "Esta cita queda ligada a tu número."}
            </span>
          </span>
        </div>
      )}

      <div className="flex flex-col gap-1.5">
        <label className="relative flex min-h-[52px] cursor-pointer items-center gap-3 rounded-xl bg-surface px-4 has-focus-visible:outline-3 has-focus-visible:outline-acento">
          {/* The transparent input covers the whole row, as in the design, so the full row toggles. */}
          <span className="flex-1 text-[17px] tracking-[-0.01em]">Avisos por WhatsApp</span>
          <input type="checkbox" name="acepto" className="peer absolute inset-0 m-0 size-full cursor-pointer opacity-0" required />
          <span
            aria-hidden="true"
            className="relative h-[31px] w-[51px] shrink-0 rounded-full bg-line transition-colors peer-checked:bg-exito after:absolute after:top-0.5 after:left-0.5 after:size-[27px] after:rounded-full after:bg-white after:shadow-[0_2px_6px_rgba(0,0,0,0.18)] after:transition-transform peer-checked:after:translate-x-5"
          />
        </label>
        <span className="px-4 text-[13px] leading-[1.4] text-muted">
          Al activarlo aceptas recibir mensajes de la barbería por WhatsApp y su{" "}
          <Link href={`/${p.slug}/privacidad`} className="text-acento" target="_blank">
            aviso de privacidad
          </Link>
          .
        </span>
      </div>
      {campos.acepto && <span className="-mt-2 px-4 text-[13px] font-medium text-peligro">{campos.acepto}</span>}

      <div className="sticky bottom-0 -mx-4 mt-auto md:mt-2 flex flex-col gap-2 bg-bone px-4 pt-3 pb-6">
        {estado?.error && (
          <div role="alert" className="flex flex-col gap-1 rounded-xl bg-surface px-3 py-2 text-sm font-medium text-peligro">
            <span>{estado.error}</span>
            {estado.refrescar && (
              <button type="button" onClick={() => router.push(p.regresarHorario)} className="min-h-11 text-left font-semibold text-acento">
                Ver horarios disponibles
              </button>
            )}
          </div>
        )}
        <button type="submit" className={btnPrimarioCliente} disabled={enviando}>
          {enviando ? "Apartando tu lugar…" : "Confirmar cita"}
        </button>
      </div>
    </form>
  );
}
