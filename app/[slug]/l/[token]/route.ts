import { NextResponse, type NextRequest } from "next/server";
import { barberiaPorSlug } from "@/lib/datos/barberia";
import { canjearMagicLink } from "@/lib/magic-links";
import { guardarSesion, leerSesion } from "@/lib/sesion-cliente";

/** One-tap login from a WhatsApp message: creates a verified session and opens the appointment. */
export async function GET(request: NextRequest, ctx: RouteContext<"/[slug]/l/[token]">) {
  const { slug, token } = await ctx.params;
  const barberia = await barberiaPorSlug(slug);
  if (!barberia) return NextResponse.redirect(new URL("/", request.url));

  const resultado = await canjearMagicLink(barberia.id, token);
  if (!resultado.ok) {
    return NextResponse.redirect(new URL(`/${slug}/verificar?motivo=${resultado.motivo}`, request.url));
  }
  const previa = await leerSesion(slug, barberia.id);
  await guardarSesion(slug, {
    clienteId: resultado.clienteId,
    barberiaId: barberia.id,
    verificado: true,
    citas: previa?.clienteId === resultado.clienteId ? previa.citas : [],
  });
  const destino = resultado.citaId ? `/${slug}/cita/${resultado.citaId}` : `/${slug}/mis-cortes`;
  return NextResponse.redirect(new URL(destino, request.url));
}
