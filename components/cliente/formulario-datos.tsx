"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState } from "react";
import { buscarClientePorTelefono, confirmarReserva } from "@/app/[slug]/acciones";
import { iniciales } from "@/components/ui/avatar";
import { btnPrimarioCliente, inputCliente } from "@/components/ui/estilos";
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
    <form action={accion} className="flex flex-1 flex-col gap-4" noValidate>
      <input type="hidden" name="slug" value={p.slug} />
      <input type="hidden" name="servicioId" value={p.servicioId} />
      <input type="hidden" name="barberoId" value={p.barberoId} />
      <input type="hidden" name="inicio" value={p.inicio} />

      <div className="flex flex-col gap-2">
        <label htmlFor="telefono" className="text-sm font-semibold">
          Tu celular (WhatsApp)
        </label>
        <div
          className={`flex h-14 items-center overflow-hidden rounded-[14px] border-2 bg-surface focus-within:border-ink ${
            campos.telefono ? "border-rust" : "border-ink"
          }`}
        >
          <span className="border-r border-line pr-3 pl-4 text-base font-semibold text-muted" aria-hidden="true">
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
            aria-invalid={Boolean(campos.telefono)}
            aria-describedby="ayuda-telefono"
            className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-[17px] font-medium outline-none"
            required
          />
        </div>
        <span id="ayuda-telefono" className={`text-xs ${campos.telefono ? "font-medium text-rust" : "text-muted"}`}>
          {campos.telefono ?? "Aquí te llegan la confirmación y el recordatorio."}
        </span>
      </div>

      {conocido && digitos.length === 10 && (
        <div className="flex items-center gap-3 rounded-[14px] bg-ink px-3.5 py-3 text-bone" aria-live="polite">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber text-sm font-bold text-ink" aria-hidden="true">
            {iniciales(conocido.nombreCompleto)}
          </span>
          <span className="flex flex-col gap-0.5">
            <span className="text-[15px] font-semibold">¡Hola de nuevo, {conocido.nombre}!</span>
            <span className="text-[13px] text-soft">
              {conocido.cortes > 0
                ? `Tu historial de ${conocido.cortes} ${conocido.cortes === 1 ? "corte" : "cortes"} queda ligado a esta cita.`
                : "Esta cita queda ligada a tu número."}
            </span>
          </span>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <label htmlFor="nombre" className="text-sm font-semibold">
          Tu nombre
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
          aria-invalid={Boolean(campos.nombre)}
          aria-describedby={campos.nombre ? "error-nombre" : undefined}
          className={`${inputCliente} ${campos.nombre ? "border-rust" : ""}`}
          required
        />
        {campos.nombre && (
          <span id="error-nombre" className="text-xs font-medium text-rust">
            {campos.nombre}
          </span>
        )}
      </div>

      <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-[#3D3B37]">
        <input type="checkbox" name="acepto" className="mt-0.5 size-5 shrink-0 accent-ink" required />
        <span>
          Acepto recibir mensajes de la barbería por WhatsApp y el{" "}
          <Link href={`/${p.slug}/privacidad`} className="font-semibold underline" target="_blank">
            aviso de privacidad
          </Link>
          .
        </span>
      </label>
      {campos.acepto && <span className="-mt-2 text-xs font-medium text-rust">{campos.acepto}</span>}

      <div className="sticky bottom-0 -mx-5 mt-auto flex flex-col gap-2 bg-bone px-5 pt-3 pb-6">
        {estado?.error && (
          <div role="alert" className="flex flex-col gap-1 rounded-xl bg-surface px-3 py-2 text-sm font-medium text-rust">
            <span>{estado.error}</span>
            {estado.refrescar && (
              <button type="button" onClick={() => router.push(p.regresarHorario)} className="min-h-11 text-left font-semibold text-ink underline">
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
