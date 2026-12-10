import { NextResponse, type NextRequest } from "next/server";
import { getFirmado, noAutorizado } from "@/lib/internal";
import { recordatoriosPendientes } from "@/lib/recordatorios";

/** n8n (cron every 15 min): appointments that need their reminder now, with the ready payload. */
export async function GET(request: NextRequest) {
  if (!getFirmado(request)) return noAutorizado();
  try {
    return NextResponse.json({ ok: true, recordatorios: await recordatoriosPendientes() });
  } catch (e) {
    console.error("[recordatorios-pendientes]", e);
    return NextResponse.json({ ok: false, error: "No se pudieron leer las citas" }, { status: 500 });
  }
}
