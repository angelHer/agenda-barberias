import { describe, expect, it } from "vitest";
import { esquemaConfirmar } from "@/lib/validaciones/reserva";

const base = {
  slug: "demo",
  servicioId: "00000000-0000-4000-d000-000000000001",
  barberoId: "cualquiera",
  inicio: "2026-12-10T23:30:00.000Z",
  telefono: "771 123 4567",
  nombre: " Carlos Méndez ",
  acepto: true,
};

describe("esquemaConfirmar", () => {
  it("normaliza teléfono y nombre", () => {
    const r = esquemaConfirmar.parse(base);
    expect(r.telefono).toBe("+527711234567");
    expect(r.nombre).toBe("Carlos Méndez");
  });
  it("exige aceptar los mensajes", () => {
    const r = esquemaConfirmar.safeParse({ ...base, acepto: false });
    expect(r.success).toBe(false);
  });
  it("rechaza teléfonos incompletos con un mensaje claro", () => {
    const r = esquemaConfirmar.safeParse({ ...base, telefono: "77112" });
    expect(r.success).toBe(false);
    expect(r.error?.issues[0].message).toBe("Escribe tu celular a 10 dígitos.");
  });
});
