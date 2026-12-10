"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { Camera, Loader2, RotateCcw } from "lucide-react";
import { comprimirImagen } from "@/lib/imagen";
import { supabaseNavegador } from "@/lib/supabase/browser";

type Props = {
  etiqueta: string;
  ruta: string;
  vistaInicial?: string;
  onSubida: (ruta: string | undefined) => void;
  onOcupado: (ocupado: boolean) => void;
};

/** Opens the rear camera, compresses on the device and uploads straight to private Storage. */
export function EspacioFoto({ etiqueta, ruta, vistaInicial, onSubida, onOcupado }: Props) {
  const id = useId();
  const [vista, setVista] = useState<string | undefined>(vistaInicial);
  const [estado, setEstado] = useState<"listo" | "subiendo" | "error">("listo");

  const alElegir = async (archivo: File | undefined) => {
    if (!archivo) return;
    setEstado("subiendo");
    onOcupado(true);
    try {
      const blob = await comprimirImagen(archivo);
      const { error } = await supabaseNavegador()
        .storage.from("cortes")
        .upload(ruta, blob, { contentType: "image/jpeg", upsert: true, cacheControl: "3600" });
      if (error) throw error;
      setVista(URL.createObjectURL(blob));
      setEstado("listo");
      onSubida(ruta);
    } catch (e) {
      console.error("[foto]", e);
      setEstado("error");
      onSubida(undefined);
    } finally {
      onOcupado(false);
    }
  };

  return (
    <div className="flex flex-1 flex-col gap-1">
      <label
        htmlFor={id}
        className={`relative flex h-[136px] cursor-pointer flex-col items-center justify-center gap-1.5 overflow-hidden rounded-xl border-2 text-[13px] text-night-muted ${
          vista ? "border-night-line" : "border-dashed border-night-line-2 bg-night-card"
        }`}
      >
        {vista ? (
          <>
            <Image src={vista} alt={`Foto ${etiqueta.toLowerCase()}`} fill unoptimized className="object-cover" />
            <span className="absolute right-1.5 bottom-1.5 flex items-center gap-1 rounded-lg bg-night/80 px-2 py-1 text-xs font-semibold text-night-text">
              <RotateCcw size={12} aria-hidden="true" /> Repetir
            </span>
          </>
        ) : estado === "subiendo" ? (
          <Loader2 size={24} className="animate-spin" aria-label="Subiendo foto" />
        ) : (
          <>
            <Camera size={24} aria-hidden="true" />
            {etiqueta}
          </>
        )}
        <input
          id={id}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          aria-label={`Tomar foto ${etiqueta.toLowerCase()}`}
          onChange={(e) => alElegir(e.target.files?.[0])}
        />
      </label>
      {estado === "error" && <span className="text-xs text-amber">No se subió. Toca para intentar de nuevo.</span>}
    </div>
  );
}
