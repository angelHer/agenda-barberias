"use client";

import { useActionState, useEffect, useState } from "react";
import { Search, X } from "lucide-react";
import { buscarClientes, crearCitaManual, type ClienteEncontrado } from "@/app/app/acciones";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";
import { formatearTelefono } from "@/lib/telefono";
import type { EstadoPanel } from "@/lib/validaciones/panel";

type Opcion = { id: string; nombre: string };
type Props = {
  servicios: (Opcion & { duracion_min: number })[];
  barberos: Opcion[];
  barberoInicial?: string;
  fechaInicial: string;
  horaInicial?: string;
  clienteInicial?: ClienteEncontrado;
  ahoraInicial: boolean;
};

const etiqueta = "text-[13px] font-semibold text-night-muted";

export function FormularioCitaManual(p: Props) {
  const [estado, accion, enviando] = useActionState<EstadoPanel, FormData>(crearCitaManual, undefined);
  const [consulta, setConsulta] = useState("");
  const [resultados, setResultados] = useState<ClienteEncontrado[]>([]);
  const [cliente, setCliente] = useState<ClienteEncontrado | null>(p.clienteInicial ?? null);
  const [nuevo, setNuevo] = useState(false);
  const [ahora, setAhora] = useState(p.ahoraInicial);

  useEffect(() => {
    if (cliente || nuevo || consulta.trim().length < 2) return;
    let vigente = true;
    const t = setTimeout(async () => {
      const r = await buscarClientes(consulta);
      if (vigente) setResultados(r);
    }, 250);
    return () => {
      vigente = false;
      clearTimeout(t);
    };
  }, [consulta, cliente, nuevo]);

  const campos = estado?.campos ?? {};

  return (
    <form action={accion} className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className={`${etiqueta} mb-2`}>Cliente</legend>
        {cliente ? (
          <div key="elegido" className="flex items-center gap-3 rounded-xl bg-night-card px-3 py-2.5">
            <input type="hidden" name="clienteId" value={cliente.id} />
            <span className="flex flex-1 flex-col">
              <span className="font-semibold">{cliente.nombre}</span>
              <span className="text-[13px] text-night-muted">{formatearTelefono(cliente.telefono)}</span>
            </span>
            <button type="button" onClick={() => setCliente(null)} aria-label="Cambiar cliente" className="flex size-11 items-center justify-center rounded-lg">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
        ) : nuevo ? (
          <div key="nuevo" className="flex flex-col gap-3 rounded-xl bg-night-card p-3">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="nuevoNombre" className={etiqueta}>
                Nombre
              </label>
              <input id="nuevoNombre" name="nuevoNombre" autoComplete="off" className={inputBarbero} defaultValue={consulta.replace(/\d/g, "").trim()} />
              {campos.nuevoNombre && <span className="text-xs text-peligro-noche">{campos.nuevoNombre}</span>}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="nuevoTelefono" className={etiqueta}>
                Celular (10 dígitos)
              </label>
              <input id="nuevoTelefono" name="nuevoTelefono" type="tel" inputMode="numeric" autoComplete="off" className={inputBarbero} defaultValue={consulta.replace(/\D/g, "")} />
              {campos.nuevoTelefono && <span className="text-xs text-peligro-noche">{campos.nuevoTelefono}</span>}
            </div>
            <button type="button" onClick={() => setNuevo(false)} className="min-h-11 self-start text-sm font-semibold text-night-muted underline">
              Buscar uno existente
            </button>
          </div>
        ) : (
          // Distinct keys per branch: otherwise React reuses the controlled search <input> as the
          // uncontrolled "Nombre" field and warns about switching from controlled to uncontrolled.
          <div key="buscar" className="flex flex-col gap-2">
            <div className="relative">
              <Search size={18} aria-hidden="true" className="absolute top-1/2 left-3 -translate-y-1/2 text-night-muted" />
              <input
                aria-label="Buscar cliente por nombre o celular"
                placeholder="Buscar por nombre o celular"
                value={consulta}
                onChange={(e) => setConsulta(e.target.value)}
                className={`${inputBarbero} pl-10`}
              />
            </div>
            {resultados.length > 0 && consulta.trim().length >= 2 && (
              <ul className="flex flex-col overflow-hidden rounded-xl bg-night-card">
                {resultados.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setCliente(r)}
                      className="flex min-h-12 w-full items-center justify-between gap-3 border-b border-night-line px-3 text-left last:border-0"
                    >
                      <span className="font-semibold">{r.nombre}</span>
                      <span className="text-[13px] text-night-muted">{formatearTelefono(r.telefono)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <button type="button" onClick={() => setNuevo(true)} className="min-h-11 self-start text-sm font-semibold text-acento-noche">
              + Cliente nuevo
            </button>
            {(campos.nuevoNombre || campos.nuevoTelefono) && <span className="text-xs text-peligro-noche">Elige o crea un cliente.</span>}
          </div>
        )}
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="servicioId" className={etiqueta}>
          Servicio
        </label>
        <select id="servicioId" name="servicioId" className={inputBarbero} defaultValue={p.servicios[0]?.id}>
          {p.servicios.map((s) => (
            <option key={s.id} value={s.id}>
              {s.nombre} · {s.duracion_min} min
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="barberoId" className={etiqueta}>
          Barbero
        </label>
        <select id="barberoId" name="barberoId" className={inputBarbero} defaultValue={p.barberoInicial ?? p.barberos[0]?.id}>
          {p.barberos.map((b) => (
            <option key={b.id} value={b.id}>
              {b.nombre}
            </option>
          ))}
        </select>
      </div>

      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-night-card px-3">
        <input type="checkbox" name="ahora" checked={ahora} onChange={(e) => setAhora(e.target.checked)} className="size-5 accent-acento-noche" />
        <span className="flex flex-col">
          <span className="font-semibold">Ahora</span>
          <span className="text-xs text-night-muted">Para quien llegó sin cita</span>
        </span>
      </label>

      {!ahora && (
        <div className="flex gap-2">
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="fecha" className={etiqueta}>
              Fecha
            </label>
            <input id="fecha" name="fecha" type="date" defaultValue={p.fechaInicial} className={inputBarbero} />
          </div>
          <div className="flex flex-1 flex-col gap-1.5">
            <label htmlFor="hora" className={etiqueta}>
              Hora
            </label>
            <input id="hora" name="hora" type="time" step={300} defaultValue={p.horaInicial} className={inputBarbero} />
          </div>
        </div>
      )}
      {campos.hora && <span className="-mt-2 text-xs text-peligro-noche">{campos.hora}</span>}

      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl bg-night-card px-3">
        <input type="checkbox" name="enviarWa" defaultChecked className="size-5 accent-acento-noche" />
        <span className="font-semibold">Mandar confirmación por WhatsApp</span>
      </label>

      {estado?.error && (
        <p role="alert" className="rounded-xl bg-night-card px-3 py-2 text-sm font-medium text-peligro-noche">
          {estado.error}
        </p>
      )}
      <button type="submit" className={`${btnPrimarioBarbero} h-14 w-full`} disabled={enviando}>
        {enviando ? "Guardando…" : "Agendar cita"}
      </button>
    </form>
  );
}
