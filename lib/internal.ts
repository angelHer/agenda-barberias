import "server-only";
import { NextResponse, type NextRequest } from "next/server";
import { env } from "@/lib/env";
import { firmaValida } from "@/lib/firma";
import { firmaGetValida } from "@/lib/firma-interna";

export const noAutorizado = () => NextResponse.json({ ok: false, error: "firma inválida" }, { status: 401 });

/** Raw body of a signed POST from n8n, or null when the X-Firma header does not match. */
export async function cuerpoFirmado(request: NextRequest): Promise<unknown | null> {
  const cuerpo = await request.text();
  if (!firmaValida(cuerpo, request.headers.get("x-firma"), env().N8N_SHARED_SECRET)) return null;
  try {
    return JSON.parse(cuerpo) as unknown;
  } catch {
    return null;
  }
}

export function getFirmado(request: NextRequest): boolean {
  return firmaGetValida(request.nextUrl.searchParams.get("ts"), request.headers.get("x-firma"), env().N8N_SHARED_SECRET);
}
