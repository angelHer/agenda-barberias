/** Parses a quick-reply payload sent back by WhatsApp: "CONFIRMO:<cita_id>" or "CANCELAR:<cita_id>". */
export function leerRespuestaBoton(payload: string): { accion: "confirmar" | "cancelar"; citaId: string } | null {
  const m = /^(CONFIRMO|CANCELAR):([0-9a-f-]{36})$/i.exec(payload.trim());
  if (!m) return null;
  return { accion: m[1].toUpperCase() === "CONFIRMO" ? "confirmar" : "cancelar", citaId: m[2].toLowerCase() };
}

/** WhatsApp sends "52..." or the legacy "521..." for Mexican mobiles: compare the last 10 digits. */
export function mismoCelular(deWhatsApp: string, e164: string): boolean {
  const a = deWhatsApp.replace(/\D/g, "").slice(-10);
  const b = e164.replace(/\D/g, "").slice(-10);
  return a.length === 10 && a === b;
}

/** Window in which a confirmed appointment gets its reminder: starts in 23–25 hours. */
export function ventanaRecordatorio(ahora: Date): { desde: Date; hasta: Date } {
  return { desde: new Date(ahora.getTime() + 23 * 3_600_000), hasta: new Date(ahora.getTime() + 25 * 3_600_000) };
}
