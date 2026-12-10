import { describe, expect, it } from "vitest";
import { haceCuanto, hora, horaCorta, parsearRango, precio, fechaHoraCorta } from "@/lib/fechas";

const TZ = "America/Mexico_City";

describe("fechas", () => {
  it("formatea horas en 12h", () => {
    expect(hora(new Date("2026-12-10T23:30:00Z"), TZ)).toBe("5:30 pm");
    expect(hora(new Date("2026-12-10T18:00:00Z"), TZ)).toBe("12:00 pm");
    expect(horaCorta("20:00")).toBe("8 pm");
    expect(horaCorta("09:30")).toBe("9:30 am");
  });
  it("arma el resumen de la cita", () => {
    expect(fechaHoraCorta(new Date("2026-12-10T23:30:00Z"), TZ)).toBe("Jue 10 · 5:30 pm");
  });
  it("hace cuánto", () => {
    const ahora = new Date("2026-12-10T12:00:00Z");
    expect(haceCuanto(new Date("2026-11-19T12:00:00Z"), ahora)).toBe("hace 3 semanas");
    expect(haceCuanto(new Date("2026-12-09T12:00:00Z"), ahora)).toBe("ayer");
  });
  it("precio en pesos", () => {
    expect(precio(18000)).toBe("$180");
    expect(precio(18050)).toBe("$180.50");
  });
  it("parsea rangos de Postgres", () => {
    const r = parsearRango('["2026-12-10 17:30:00+00","2026-12-10 18:15:00+00")');
    expect(r.inicio.toISOString()).toBe("2026-12-10T17:30:00.000Z");
    expect(r.fin.toISOString()).toBe("2026-12-10T18:15:00.000Z");
  });
});
