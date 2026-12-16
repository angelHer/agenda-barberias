import { z } from "zod";
import { normalizarTelefono } from "@/lib/telefono";

/** Optional free text: trimmed, blank becomes null. */
const textoOpcional = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Máximo ${max} caracteres.`)
    .optional()
    .transform((v) => v || null);

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Hora inválida.");

export const esquemaDatosBarberia = z.object({
  nombre: z.string().trim().min(2, "Escribe el nombre de la barbería.").max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$/, "Usa solo minúsculas, números y guiones (sin espacios)."),
  direccion: z.string().trim().max(120).optional(),
  telefono: z
    .string()
    .trim()
    .optional()
    .transform((v, ctx) => {
      if (!v) return null;
      const t = normalizarTelefono(v);
      if (!t) ctx.addIssue({ code: "custom", message: "Escribe el teléfono a 10 dígitos." });
      return t;
    }),
  logoUrl: z.url().max(500).optional().or(z.literal("")),
  responsable: textoOpcional(120),
  domicilio: textoOpcional(200),
  contacto: textoOpcional(120),
});

export const esquemaServicio = z.object({
  id: z.guid().optional(),
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(60),
  duracionMin: z.coerce.number().int().min(5, "Mínimo 5 minutos.").max(480).multipleOf(5, "Usa múltiplos de 5 minutos."),
  precio: z.coerce.number().min(0).max(100_000),
  activo: z.boolean(),
  orden: z.coerce.number().int().min(0).max(999),
});

export const esquemaDia = z
  .object({ dia: z.number().int().min(0).max(6), abierto: z.boolean(), abre: hhmm, cierra: hhmm })
  .refine((d) => !d.abierto || d.cierra > d.abre, { message: "La hora de cierre debe ser después de la de apertura." });
export const esquemaSemana = z.array(esquemaDia).length(7);

export const esquemaBarbero = z.object({
  id: z.guid().optional(),
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(60),
  activo: z.boolean(),
  orden: z.coerce.number().int().min(0).max(999),
  fotoUrl: z.url().max(500).optional().or(z.literal("")),
  horarioPropio: z.boolean(),
  semana: esquemaSemana.optional(),
});

export const esquemaEtiquetas = z.array(z.string().trim().min(1).max(40)).max(30);

export const esquemaPoliticas = z.object({
  anticipacion: z.coerce.number().int().min(0, "No puede ser negativo.").max(7 * 24 * 60),
  ventana: z.coerce.number().int().min(1, "Mínimo 1 día.").max(60, "Máximo 60 días."),
  cancelacion: z.coerce.number().int().min(0).max(72),
});

export const esquemaInvitacion = z.object({ email: z.email("Escribe un correo válido."), barberoId: z.guid({ error: "Elige el barbero." }) });

export type DiaSemana = z.infer<typeof esquemaDia>;
