import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { cuerpoFirmado, noAutorizado } from "@/lib/internal";
import { supabaseAdmin } from "@/lib/supabase/admin";

const esquema = z.object({
  cita_id: z.guid(),
  ok: z.boolean(),
  wa_message_id: z.string().max(200).nullish(),
  error: z.string().max(1000).nullish(),
});

/** n8n reports a reminder send: logs it and, when sent, stamps the appointment so it is not sent twice. */
export async function POST(request: NextRequest) {
  const cuerpo = await cuerpoFirmado(request);
  if (cuerpo === null) return noAutorizado();
  const parseo = esquema.safeParse(cuerpo);
  if (!parseo.success) return NextResponse.json({ ok: false, error: "datos inválidos" }, { status: 400 });
  const e = parseo.data;
  const db = supabaseAdmin();
  const { data: cita } = await db.from("citas").select("id,barberia_id,cliente_id").eq("id", e.cita_id).maybeSingle();
  if (!cita) return NextResponse.json({ ok: false, error: "cita no encontrada" }, { status: 404 });

  if (e.ok) {
    await db.from("citas").update({ recordatorio_enviado_en: new Date().toISOString() }).eq("id", cita.id).is("recordatorio_enviado_en", null);
  }
  const { error } = await db.from("mensajes").insert({
    barberia_id: cita.barberia_id,
    cliente_id: cita.cliente_id,
    cita_id: cita.id,
    tipo: "recordatorio",
    estado: e.ok ? "enviado" : "error",
    wa_message_id: e.wa_message_id ?? null,
    error: e.error ?? null,
  });
  if (error) console.error("[marcar-enviado]", error.message);
  return NextResponse.json({ ok: true });
}
