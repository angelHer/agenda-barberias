import type { MetadataRoute } from "next";

const ICONOS: MetadataRoute.Manifest["icons"] = [
  { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
  { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
  { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
];

export function manifestBase(p: { nombre: string; corto: string; inicio: string; fondo: string; id: string }): MetadataRoute.Manifest {
  return {
    id: p.id,
    name: p.nombre,
    short_name: p.corto.slice(0, 12),
    start_url: p.inicio,
    scope: p.inicio,
    display: "standalone",
    orientation: "portrait",
    background_color: p.fondo,
    theme_color: p.fondo,
    lang: "es-MX",
    icons: ICONOS,
  };
}
