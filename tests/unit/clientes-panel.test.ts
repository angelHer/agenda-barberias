import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/server", () => ({}));
const { promedioEntreVisitas, textoFrecuencia } = await import("@/lib/panel/clientes");

describe("indicadores del cliente", () => {
  it("promedia los días entre visitas", () => {
    const fechas = ["2026-10-01", "2026-10-22", "2026-11-12"].map((d) => new Date(`${d}T12:00:00Z`));
    expect(promedioEntreVisitas(fechas)).toBe(21);
    expect(promedioEntreVisitas(fechas.slice(0, 1))).toBeNull();
  });
  it("describe la frecuencia", () => {
    expect(textoFrecuencia(21)).toBe("3 sem");
    expect(textoFrecuencia(10)).toBe("10 días");
    expect(textoFrecuencia(90)).toBe("3 meses");
    expect(textoFrecuencia(null)).toBe("—");
  });
});
