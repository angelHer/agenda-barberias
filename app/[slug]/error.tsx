"use client";

import { useParams } from "next/navigation";
import { EstadoError } from "@/components/ui/estado-error";

export default function ErrorCliente({ error, retry }: { error: unknown; retry: () => void }) {
  const { slug } = useParams<{ slug: string }>();
  return <EstadoError error={error} reintentar={retry} salida={{ href: `/${slug}`, texto: "Volver al inicio de la barbería" }} tema="cliente" />;
}
