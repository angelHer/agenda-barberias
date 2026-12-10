import { z } from "zod";
import { normalizarTelefono } from "@/lib/telefono";

export const esquemaTelefono = z
  .string()
  .transform((v, ctx) => {
    const t = normalizarTelefono(v);
    if (!t) {
      ctx.addIssue({ code: "custom", message: "Escribe tu celular a 10 dígitos." });
      return z.NEVER;
    }
    return t;
  });

export const esquemaSlug = z.string().regex(/^[a-z0-9-]{1,40}$/);
const barberoOCualquiera = z.union([z.guid(), z.literal("cualquiera")]);

export const esquemaConfirmar = z.object({
  slug: esquemaSlug,
  servicioId: z.guid(),
  barberoId: barberoOCualquiera,
  inicio: z.iso.datetime({ offset: true }),
  telefono: esquemaTelefono,
  nombre: z.string().trim().min(2, "Escribe tu nombre.").max(80, "Ese nombre es muy largo."),
  acepto: z.literal(true, { error: "Necesitamos tu permiso para mandarte la confirmación por WhatsApp." }),
});

export const esquemaReprogramar = z.object({
  slug: esquemaSlug,
  citaId: z.guid(),
  barberoId: barberoOCualquiera,
  inicio: z.iso.datetime({ offset: true }),
});

export const esquemaCancelar = z.object({ slug: esquemaSlug, citaId: z.guid() });

export type EstadoFormulario = { error?: string; campos?: Record<string, string>; refrescar?: boolean } | undefined;

/** First message per field, for inline errors. */
export function erroresPorCampo(error: z.ZodError): Record<string, string> {
  const campos: Record<string, string> = {};
  for (const issue of error.issues) {
    const clave = String(issue.path[0] ?? "general");
    campos[clave] ??= issue.message;
  }
  return campos;
}
