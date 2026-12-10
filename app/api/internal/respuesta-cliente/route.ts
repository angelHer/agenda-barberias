import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { citaPorId } from "@/lib/citas-cliente";
import { COLUMNAS_BARBERIA, type Barberia } from "@/lib/datos/tipos";
import { cuerpoFirmado, noAutorizado } from "@/lib/internal";
import { leerRespuestaBoton, mismoCelular } from "@/lib/respuesta-whatsapp";
import { cancelar, dentroDeLimite, notificarCita } from "@/lib/servicio-reserva";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { formatearTelefono } from "@/lib/telefono";

const esquema = z.object({ payload: z.string().max(100), telefono: z.string().max(20), wa_message_id: z.string().max(200).nullish() });

type Resultado = "confirmada" | "cancelada" | "fuera_de_limite" | "sin_cambios";

/**
 * n8n forwards a quick-reply tap from the reminder. `respuesta`, when present, is a short
 * text n8n sends back to the client (inside the 24 h customer-service window).
 */
export async function POST(request: NextRequest) {
  const cuerpo = await cuerpoFirmado(request);
  if (cuerpo === null) return noAutorizado();
  const parseo = esquema.safeParse(cuerpo);
  const boton = parseo.success ? leerRespuestaBoton(parseo.data.payload) : null;
  if (!parseo.success || !boton) return NextResponse.json({ ok: false, error: "datos inválidos" }, { status: 400 });

  const db = supabaseAdmin();
  const { data: fila } = await db.from("citas").select(`barberia:barberias(${COLUMNAS_BARBERIA})`).eq("id", boton.citaId).maybeSingle();
  const barberia = (fila?.barberia ?? null) as Barberia | null;
  const cita = barberia ? await citaPorId(barberia.id, boton.citaId) : null;
  // Only the client the reminder went to can answer it.
  if (!barberia || !cita || !mismoCelular(parseo.data.telefono, cita.telefono)) {
    return NextResponse.json({ ok: false, error: "cita no encontrada" }, { status: 404 });
  }

  let resultado: Resultado = "sin_cambios";
  let respuesta: string | null = null;
  const activa = cita.estado === "confirmada" || cita.estado === "pendiente";

  if (boton.accion === "confirmar" && activa) {
    await db.from("citas").update({ cliente_confirmo_en: new Date().toISOString() }).eq("id", cita.id);
    resultado = "confirmada";
    respuesta = "¡Gracias por confirmar! Te esperamos.";
  } else if (boton.accion === "cancelar" && activa) {
    if (!dentroDeLimite(barberia, cita.inicio)) {
      resultado = "fuera_de_limite";
      respuesta = `Ya no se puede cancelar en línea. ${barberia.telefono ? `Llama a la barbería al ${formatearTelefono(barberia.telefono)}.` : "Comunícate con la barbería."}`;
    } else if (await cancelar(barberia, cita, "cliente")) {
      resultado = "cancelada";
      await notificarCita("cancelacion", barberia, cita);
    }
  } else if (!activa) {
    respuesta = "Esta cita ya no está activa. Si quieres, reserva otra desde el link de la barbería.";
  }

  await db.from("mensajes").insert({
    barberia_id: barberia.id,
    cliente_id: cita.clienteId,
    cita_id: cita.id,
    tipo: `respuesta_${boton.accion}`,
    estado: resultado,
    wa_message_id: parseo.data.wa_message_id ?? null,
  });
  return NextResponse.json({ ok: true, resultado, respuesta });
}
