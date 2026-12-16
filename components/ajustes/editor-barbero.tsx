"use client";

import { useState, useTransition } from "react";
import { guardarBarbero } from "@/app/app/ajustes/acciones";
import { Aviso } from "@/components/ajustes/campo";
import { EditorSemana } from "@/components/ajustes/editor-semana";
import { SubirImagen } from "@/components/ajustes/subir-imagen";
import { btnPrimarioBarbero, inputBarbero } from "@/components/ui/estilos";
import type { DiaSemana } from "@/lib/validaciones/ajustes";
import type { EstadoPanel } from "@/lib/validaciones/panel";

type Props = {
  barberiaId: string;
  barbero?: { id: string; nombre: string; activo: boolean; orden: number; foto_url: string | null };
  semanaPropia: DiaSemana[] | null;
  semanaBarberia: DiaSemana[];
  orden: number;
};

export function EditorBarbero({ barberiaId, barbero, semanaPropia, semanaBarberia, orden }: Props) {
  const [nombre, setNombre] = useState(barbero?.nombre ?? "");
  const [activo, setActivo] = useState(barbero?.activo ?? true);
  const [foto, setFoto] = useState(barbero?.foto_url ?? "");
  const [propio, setPropio] = useState(semanaPropia !== null);
  const [semana, setSemana] = useState(semanaPropia ?? semanaBarberia);
  const [estado, setEstado] = useState<EstadoPanel>();
  const [guardando, iniciar] = useTransition();
  const pre = barbero?.id ?? "nuevo";

  const guardar = () =>
    iniciar(async () => {
      const r = await guardarBarbero({ id: barbero?.id, nombre, activo, orden: barbero?.orden ?? orden, fotoUrl: foto, horarioPropio: propio, semana: propio ? semana : undefined });
      setEstado(r);
      if (r?.ok && !barbero) {
        setNombre("");
        setFoto("");
        setPropio(false);
      }
    });

  return (
    <section aria-label={barbero ? `Barbero ${barbero.nombre}` : "Nuevo barbero"} className="flex flex-col gap-3 rounded-xl bg-night-card p-4">
      <SubirImagen etiqueta="Foto" carpeta={`${barberiaId}/barberos`} url={foto} onCambio={setFoto} />
      <label htmlFor={`${pre}-nombre`} className="sr-only">
        Nombre del barbero
      </label>
      <input id={`${pre}-nombre`} value={nombre} onChange={(e) => setNombre(e.target.value)} placeholder="Nombre" className={inputBarbero} />
      {estado?.campos?.nombre && <span className="text-xs text-peligro-noche">{estado.campos.nombre}</span>}
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" checked={activo} onChange={(e) => setActivo(e.target.checked)} className="size-5 accent-acento-noche" />
        Activo (los clientes pueden elegirlo)
      </label>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm">
        <input type="checkbox" checked={propio} onChange={(e) => setPropio(e.target.checked)} className="size-5 accent-acento-noche" />
        Tiene su propio horario
      </label>
      {propio && (
        <div className="rounded-xl border border-night-line px-3">
          <EditorSemana semana={semana} onCambio={setSemana} prefijo={pre} />
          <p className="pb-2 text-xs text-night-muted">Solo se toman las horas en que la barbería también está abierta.</p>
        </div>
      )}
      <Aviso estado={estado} />
      <button type="button" disabled={guardando} onClick={guardar} className={btnPrimarioBarbero}>
        {guardando ? "Guardando…" : barbero ? "Guardar" : "Agregar barbero"}
      </button>
    </section>
  );
}
