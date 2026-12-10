"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { barberiaPorSlug } from "@/lib/datos/barberia";
import { solicitarCodigo, verificarCodigo } from "@/lib/otp";
import { guardarSesion, leerSesion } from "@/lib/sesion-cliente";
import { esquemaSlug, esquemaTelefono } from "@/lib/validaciones/reserva";

export type EstadoVerificacion = { error?: string; enviado?: boolean } | undefined;

const esquemaSolicitud = z.object({ slug: esquemaSlug, telefono: esquemaTelefono });
const esquemaCodigo = z.object({
  slug: esquemaSlug,
  telefono: esquemaTelefono,
  codigo: z.string().regex(/^\d{6}$/, "Escribe los 6 dígitos del código."),
  siguiente: z.string().optional(),
});

export async function pedirCodigo(slug: string, telefono: string): Promise<EstadoVerificacion> {
  const parseo = esquemaSolicitud.safeParse({ slug, telefono });
  if (!parseo.success) return { error: parseo.error.issues[0].message };
  const barberia = await barberiaPorSlug(parseo.data.slug);
  if (!barberia) return { error: "No encontramos esta barbería." };
  const r = await solicitarCodigo(barberia, parseo.data.telefono);
  return r.ok ? { enviado: true } : { error: r.error };
}

/** Only same-barbershop paths are allowed as the post-login destination. */
function destinoSeguro(slug: string, siguiente: string | undefined): string {
  if (siguiente && siguiente.startsWith(`/${slug}/`) && !siguiente.startsWith("//") && !siguiente.includes("\\")) return siguiente;
  return `/${slug}/mis-cortes`;
}

export async function confirmarCodigo(_previo: EstadoVerificacion, datos: FormData): Promise<EstadoVerificacion> {
  const parseo = esquemaCodigo.safeParse({
    slug: datos.get("slug"),
    telefono: datos.get("telefono") ?? "",
    codigo: String(datos.get("codigo") ?? "").replace(/\D/g, ""),
    siguiente: datos.get("siguiente") ?? undefined,
  });
  if (!parseo.success) return { error: parseo.error.issues[0].message, enviado: true };
  const { slug, telefono, codigo, siguiente } = parseo.data;
  const barberia = await barberiaPorSlug(slug);
  if (!barberia) return { error: "No encontramos esta barbería." };

  const r = await verificarCodigo(barberia, telefono, codigo);
  if (!r.ok) return { error: r.error, enviado: true };

  const previa = await leerSesion(slug, barberia.id);
  await guardarSesion(slug, {
    clienteId: r.clienteId,
    barberiaId: barberia.id,
    verificado: true,
    citas: previa?.clienteId === r.clienteId ? previa.citas : [],
  });
  redirect(destinoSeguro(slug, siguiente));
}
