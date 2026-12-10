"use client";

import Link from "next/link";
import { useEffect } from "react";

/** Body of error.tsx boundaries: human message, retry and a way out. */
export function EstadoError({ error, reintentar, salida, tema }: { error: unknown; reintentar: () => void; salida: { href: string; texto: string }; tema: "cliente" | "barbero" }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  const primario = tema === "cliente" ? "bg-ink text-bone" : "bg-amber text-ink";
  return (
    <main role="alert" className="flex flex-1 flex-col items-center justify-center gap-4 px-6 py-16 text-center">
      <h1 className="text-2xl font-extrabold">Algo falló de nuestro lado</h1>
      <p className="max-w-xs text-sm opacity-75">No es tu culpa. Intenta de nuevo; si sigue pasando, espera un par de minutos.</p>
      <button type="button" onClick={reintentar} className={`flex h-12 items-center rounded-[14px] px-6 font-semibold ${primario}`}>
        Intentar de nuevo
      </button>
      <Link href={salida.href} className="text-sm font-semibold underline underline-offset-4">
        {salida.texto}
      </Link>
    </main>
  );
}
