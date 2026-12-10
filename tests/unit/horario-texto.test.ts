import { describe, expect, it } from "vitest";
import { fromZonedTime } from "date-fns-tz";
import { estadoApertura } from "@/lib/horario-texto";

const TZ = "America/Mexico_City";
const horarios = [2, 3, 4, 5, 6, 0].map((d) => ({ diaSemana: d, abre: "10:00", cierra: "20:00" }));

describe("estadoApertura", () => {
  it("abierto", () => expect(estadoApertura(horarios, fromZonedTime("2026-12-10T12:00", TZ), TZ)).toBe("Abierto hasta 8 pm"));
  it("antes de abrir", () => expect(estadoApertura(horarios, fromZonedTime("2026-12-10T08:00", TZ), TZ)).toBe("Abre hoy a las 10 am"));
  it("después de cerrar", () => expect(estadoApertura(horarios, fromZonedTime("2026-12-10T21:00", TZ), TZ)).toBe("Cerrado por hoy"));
  it("día cerrado (lunes)", () => expect(estadoApertura(horarios, fromZonedTime("2026-12-14T12:00", TZ), TZ)).toBe("Cerrado hoy"));
  it("domingo abierto", () => expect(estadoApertura(horarios, fromZonedTime("2026-12-13T12:00", TZ), TZ)).toBe("Abierto hasta 8 pm"));
});
