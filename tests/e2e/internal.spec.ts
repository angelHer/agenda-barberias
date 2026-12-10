import { createHmac } from "node:crypto";
import { expect, test, type APIRequestContext } from "@playwright/test";
import { admin, BARBERIA_DEMO, CORTE } from "./apoyo-db";
import { telefonoNuevo } from "./utilidades";

const SECRETO = process.env.N8N_SHARED_SECRET as string;
const hmac = (texto: string, secreto = SECRETO) => createHmac("sha256", secreto).update(texto).digest("hex");
const BARBEROS = ["00000000-0000-4000-b000-000000000001", "00000000-0000-4000-b000-000000000002", "00000000-0000-4000-b000-000000000003"];

async function pendientes(request: APIRequestContext, ts = String(Math.floor(Date.now() / 1000))) {
  return request.get(`/api/internal/recordatorios-pendientes?ts=${ts}`, { headers: { "X-Firma": hmac(ts) } });
}
function post(request: APIRequestContext, ruta: string, cuerpo: unknown, firma?: string) {
  const texto = JSON.stringify(cuerpo);
  return request.post(ruta, { data: texto, headers: { "Content-Type": "application/json", "X-Firma": firma ?? hmac(texto) } });
}

/** A confirmed appointment starting in ~24 h for a brand-new client. */
async function citaManana(): Promise<{ id: string; telefono: string }> {
  const db = admin();
  const telefono = `+52${telefonoNuevo()}`;
  const { data: cliente, error: e1 } = await db.from("clientes").insert({ barberia_id: BARBERIA_DEMO, nombre: "Recordatorio Prueba", telefono_e164: telefono }).select("id").single();
  if (e1) throw new Error(e1.message);
  for (let intento = 0; intento < 12; intento++) {
    const inicio = new Date(Date.now() + 24 * 3_600_000 + (intento - 6) * 7 * 60_000);
    const { data, error } = await db
      .from("citas")
      .insert({
        barberia_id: BARBERIA_DEMO,
        cliente_id: cliente.id,
        barbero_id: BARBEROS[intento % 3],
        servicio_id: CORTE,
        rango: `[${inicio.toISOString()},${new Date(inicio.getTime() + 40 * 60_000).toISOString()})`,
        precio_centavos: 18000,
      })
      .select("id")
      .single();
    if (!error) return { id: data.id, telefono };
  }
  throw new Error("No hubo hueco para la cita de prueba");
}

test("los endpoints internos rechazan firmas inválidas o vencidas", async ({ request }) => {
  expect((await request.get("/api/internal/recordatorios-pendientes")).status()).toBe(401);
  expect((await pendientes(request, String(Math.floor(Date.now() / 1000) - 3600))).status()).toBe(401);
  expect((await post(request, "/api/internal/marcar-enviado", { cita_id: BARBERIA_DEMO, ok: true }, hmac("x", "otro-secreto-123456"))).status()).toBe(401);
  expect((await post(request, "/api/internal/respuesta-cliente", { payload: "x", telefono: "1" }, "")).status()).toBe(401);
});

test("recordatorio: pendiente, marcado como enviado y ya no se repite", async ({ request }) => {
  const cita = await citaManana();
  const r = await pendientes(request);
  expect(r.status()).toBe(200);
  const { recordatorios } = (await r.json()) as { recordatorios: { cita_id: string; payload: { tipo: string; cliente: { telefono: string }; link: string } }[] };
  const mio = recordatorios.find((x) => x.cita_id === cita.id);
  expect(mio?.payload.tipo).toBe("recordatorio");
  expect(mio?.payload.cliente.telefono).toBe(cita.telefono);
  expect(mio?.payload.link).toMatch(/\/demo\/l\//);

  expect((await post(request, "/api/internal/marcar-enviado", { cita_id: cita.id, ok: true, wa_message_id: "wamid.prueba" })).status()).toBe(200);
  const { data } = await admin().from("citas").select("recordatorio_enviado_en").eq("id", cita.id).single();
  expect(data?.recordatorio_enviado_en).not.toBeNull();
  const otra = (await (await pendientes(request)).json()) as { recordatorios: { cita_id: string }[] };
  expect(otra.recordatorios.some((x) => x.cita_id === cita.id)).toBe(false);
});

test("tocar Confirmo marca la cita y tocar Cancelar libera el horario", async ({ request }) => {
  const cita = await citaManana();
  const whatsapp = `521${cita.telefono.slice(-10)}`;

  const ajeno = await post(request, "/api/internal/respuesta-cliente", { payload: `CANCELAR:${cita.id}`, telefono: "5217719999999" });
  expect(ajeno.status()).toBe(404);

  const confirmo = await post(request, "/api/internal/respuesta-cliente", { payload: `CONFIRMO:${cita.id}`, telefono: whatsapp });
  expect(await confirmo.json()).toMatchObject({ ok: true, resultado: "confirmada", respuesta: "¡Gracias por confirmar! Te esperamos." });

  const cancelo = await post(request, "/api/internal/respuesta-cliente", { payload: `CANCELAR:${cita.id}`, telefono: whatsapp, wa_message_id: "wamid.x" });
  expect(await cancelo.json()).toMatchObject({ ok: true, resultado: "cancelada" });
  const { data } = await admin().from("citas").select("estado,cancelada_por,cliente_confirmo_en").eq("id", cita.id).single();
  expect(data).toMatchObject({ estado: "cancelada", cancelada_por: "cliente" });
  expect(data?.cliente_confirmo_en).not.toBeNull();

  const otraVez = await post(request, "/api/internal/respuesta-cliente", { payload: `CANCELAR:${cita.id}`, telefono: whatsapp });
  expect(await otraVez.json()).toMatchObject({ resultado: "sin_cambios" });
});
