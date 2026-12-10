import { z } from "zod";
import { esquemaTelefono } from "./reserva";

const hhmm = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Elige una hora válida.");
const fecha = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Elige una fecha válida.");

export const esquemaCitaManual = z
  .object({
    clienteId: z.guid().optional(),
    nuevoNombre: z.string().trim().max(80).optional(),
    nuevoTelefono: z.string().optional(),
    servicioId: z.guid({ error: "Elige un servicio." }),
    barberoId: z.guid({ error: "Elige un barbero." }),
    ahora: z.boolean(),
    fecha: fecha.optional(),
    hora: hhmm.optional(),
    enviarWa: z.boolean(),
  })
  .superRefine((v, ctx) => {
    if (!v.clienteId) {
      if (!v.nuevoNombre || v.nuevoNombre.length < 2) ctx.addIssue({ code: "custom", path: ["nuevoNombre"], message: "Escribe el nombre del cliente." });
      if (!esquemaTelefono.safeParse(v.nuevoTelefono ?? "").success)
        ctx.addIssue({ code: "custom", path: ["nuevoTelefono"], message: "Escribe el celular a 10 dígitos." });
    }
    if (!v.ahora && (!v.fecha || !v.hora)) ctx.addIssue({ code: "custom", path: ["hora"], message: "Elige fecha y hora, o marca «Ahora»." });
  });

export const esquemaBloqueo = z
  .object({
    barberoId: z.union([z.guid(), z.literal("todos")]),
    fecha,
    todoElDia: z.boolean(),
    desde: hhmm.optional(),
    hasta: hhmm.optional(),
    motivo: z.string().trim().min(1, "Escribe el motivo.").max(60),
  })
  .refine((v) => v.todoElDia || (v.desde && v.hasta && v.hasta > v.desde), {
    path: ["hasta"],
    message: "La hora final debe ser después de la inicial.",
  });

export const esquemaCorte = z.object({
  citaId: z.guid(),
  corteId: z.guid(),
  estado: z.enum(["atendida", "no_asistio"]),
  etiquetas: z.array(z.string().trim().min(1).max(40)).max(20),
  nota: z.string().trim().max(1000),
  notaVisible: z.boolean(),
  fotoFrente: z.string().max(300).optional(),
  fotoLado: z.string().max(300).optional(),
});

export type EstadoPanel = { error?: string; campos?: Record<string, string>; ok?: boolean } | undefined;
