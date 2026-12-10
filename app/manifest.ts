import type { MetadataRoute } from "next";
import { manifestBase } from "@/lib/manifest";

/** Barber panel: "Agregar a la pantalla de inicio" opens the agenda. */
export default function manifest(): MetadataRoute.Manifest {
  return manifestBase({ id: "/app", nombre: "Agenda · Panel del barbero", corto: "Mi agenda", inicio: "/app", fondo: "#16181d" });
}
