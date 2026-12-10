"use client";

import { EstadoError } from "@/components/ui/estado-error";

export default function ErrorPanel({ error, retry }: { error: unknown; retry: () => void }) {
  return <EstadoError error={error} reintentar={retry} salida={{ href: "/app", texto: "Volver a la agenda" }} tema="barbero" />;
}
