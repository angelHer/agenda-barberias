import { NextResponse } from "next/server";
import { barberiaPorSlug } from "@/lib/datos/barberia";
import { manifestBase } from "@/lib/manifest";

/** Per-barbershop manifest: the client's home-screen icon opens that barbershop. */
export async function GET(_request: Request, { params }: RouteContext<"/[slug]/manifest.webmanifest">) {
  const { slug } = await params;
  const barberia = await barberiaPorSlug(slug);
  if (!barberia) return NextResponse.json({ error: "No encontrada" }, { status: 404 });
  const manifest = manifestBase({ id: `/${slug}`, nombre: barberia.nombre, corto: barberia.nombre, inicio: `/${slug}`, fondo: "#f4f1ea" });
  return NextResponse.json(manifest, { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "public, max-age=3600" } });
}
