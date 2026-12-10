/** Shared message model and the exact template wording (see docs/plantillas-whatsapp.md). */
export type TipoMensaje = "confirmacion" | "recordatorio" | "cancelacion" | "reprogramacion" | "otp";

export type PayloadMensaje = {
  tipo: TipoMensaje;
  barberia: { nombre: string; slug: string; telefono: string | null };
  cliente: { nombre: string; telefono: string };
  cita?: { id: string; fecha: string; hora: string; barbero: string; servicio: string };
  link?: string;
  codigo?: string;
};

/** Plain-text rendering used by console mode and the confirmation preview. */
export function textoMensaje(p: PayloadMensaje): string {
  const nombre = p.cliente.nombre.split(" ")[0];
  const c = p.cita;
  switch (p.tipo) {
    case "otp":
      return `${p.codigo} es tu código de verificación. Por tu seguridad, no lo compartas.`;
    case "confirmacion":
      return `Hola ${nombre}, tu cita en ${p.barberia.nombre} quedó confirmada: ${c?.fecha} a las ${c?.hora} con ${c?.barbero}. Para cambiarla o cancelarla toca el botón.${p.link ? `\n${p.link}` : ""}`;
    case "recordatorio":
      return `Hola ${nombre}, te recordamos tu cita en ${p.barberia.nombre} mañana ${c?.fecha} a las ${c?.hora} con ${c?.barbero}. ¿Nos confirmas?\n[Confirmo] [Cancelar]${p.link ? `\n${p.link}` : ""}`;
    case "reprogramacion":
      return `Hola ${nombre}, cambiamos tu cita en ${p.barberia.nombre}: ahora es el ${c?.fecha} a las ${c?.hora} con ${c?.barbero}.${p.link ? `\n${p.link}` : ""}`;
    case "cancelacion":
      return `Hola ${nombre}, tu cita en ${p.barberia.nombre} del ${c?.fecha} a las ${c?.hora} quedó cancelada. Cuando quieras, reserva otra.${p.link ? `\n${p.link}` : ""}`;
  }
}
