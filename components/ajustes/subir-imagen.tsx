"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { ImagePlus, Loader2 } from "lucide-react";
import { comprimirImagen } from "@/lib/imagen";
import { supabaseNavegador } from "@/lib/supabase/browser";

/** Uploads a public image (logo, barber photo) to the `publico` bucket under the barbershop folder. */
export function SubirImagen({ etiqueta, carpeta, url, onCambio }: { etiqueta: string; carpeta: string; url: string; onCambio: (url: string) => void }) {
  const id = useId();
  const [estado, setEstado] = useState<"listo" | "subiendo" | "error">("listo");

  const subir = async (archivo: File | undefined) => {
    if (!archivo) return;
    setEstado("subiendo");
    try {
      const blob = await comprimirImagen(archivo, 512, 0.85);
      const supabase = supabaseNavegador();
      const ruta = `${carpeta}/${crypto.randomUUID()}.jpg`;
      const { error } = await supabase.storage.from("publico").upload(ruta, blob, { contentType: "image/jpeg", cacheControl: "31536000" });
      if (error) throw error;
      onCambio(supabase.storage.from("publico").getPublicUrl(ruta).data.publicUrl);
      setEstado("listo");
    } catch (e) {
      console.error("[imagen]", e);
      setEstado("error");
    }
  };

  return (
    <div className="flex items-center gap-3">
      <span className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-night-line">
        {estado === "subiendo" ? (
          <Loader2 className="animate-spin text-night-muted" size={20} aria-label="Subiendo imagen" />
        ) : url ? (
          <Image src={url} alt={etiqueta} fill unoptimized className="object-cover" />
        ) : (
          <ImagePlus className="text-night-muted" size={20} aria-hidden="true" />
        )}
      </span>
      <label htmlFor={id} className="flex h-11 cursor-pointer items-center rounded-xl border-2 border-night-line-2 px-4 text-sm font-semibold">
        {url ? "Cambiar" : "Subir"} {etiqueta.toLowerCase()}
        <input id={id} type="file" accept="image/*" className="sr-only" onChange={(e) => subir(e.target.files?.[0])} />
      </label>
      {estado === "error" && <span className="text-xs text-peligro-noche">No se subió, intenta otra vez.</span>}
    </div>
  );
}
