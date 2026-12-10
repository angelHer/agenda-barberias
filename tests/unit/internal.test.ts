import { describe, expect, it } from "vitest";
import { firmar } from "@/lib/firma";
import { firmaGetValida, firmarGet } from "@/lib/firma-interna";
import { leerRespuestaBoton, mismoCelular, ventanaRecordatorio } from "@/lib/respuesta-whatsapp";

const SECRETO = "secreto-de-prueba-123456";
const ID = "00000000-0000-4000-a000-0000000000aa";

describe("firma de GET internos", () => {
  it("acepta una firma reciente del timestamp", () => {
    const ahora = Date.UTC(2026, 11, 10, 18);
    const { ts, firma } = firmarGet(SECRETO, ahora);
    expect(firmaGetValida(ts, firma, SECRETO, ahora + 60_000)).toBe(true);
  });
  it("rechaza firmas vencidas, ajenas o sin timestamp", () => {
    const ahora = Date.UTC(2026, 11, 10, 18);
    const { ts, firma } = firmarGet(SECRETO, ahora);
    expect(firmaGetValida(ts, firma, SECRETO, ahora + 6 * 60_000)).toBe(false);
    expect(firmaGetValida(ts, firmar(ts, "otro-secreto-123456789"), SECRETO, ahora)).toBe(false);
    expect(firmaGetValida(null, firma, SECRETO, ahora)).toBe(false);
    expect(firmaGetValida(ts, firma, undefined, ahora)).toBe(false);
  });
});

describe("respuestas de botón de WhatsApp", () => {
  it("lee CONFIRMO y CANCELAR con el id de la cita", () => {
    expect(leerRespuestaBoton(`CONFIRMO:${ID}`)).toEqual({ accion: "confirmar", citaId: ID });
    expect(leerRespuestaBoton(`cancelar:${ID.toUpperCase()}`)).toEqual({ accion: "cancelar", citaId: ID });
    expect(leerRespuestaBoton("Cancelar")).toBeNull();
    expect(leerRespuestaBoton(`BORRAR:${ID}`)).toBeNull();
  });
  it("compara celulares mexicanos con y sin el 1 heredado", () => {
    expect(mismoCelular("5217710000001", "+527710000001")).toBe(true);
    expect(mismoCelular("527710000001", "+527710000001")).toBe(true);
    expect(mismoCelular("527710000002", "+527710000001")).toBe(false);
    expect(mismoCelular("123", "+527710000001")).toBe(false);
  });
  it("la ventana del recordatorio es de 23 a 25 horas", () => {
    const ahora = new Date("2026-12-10T12:00:00Z");
    const { desde, hasta } = ventanaRecordatorio(ahora);
    expect(desde.toISOString()).toBe("2026-12-11T11:00:00.000Z");
    expect(hasta.toISOString()).toBe("2026-12-11T13:00:00.000Z");
  });
});
