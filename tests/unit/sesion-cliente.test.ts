import { beforeAll, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({ cookies: vi.fn(), headers: vi.fn() }));

beforeAll(() => {
  Object.assign(process.env, {
    NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
    NEXT_PUBLIC_SUPABASE_ANON_KEY: "anon",
    SUPABASE_SERVICE_ROLE_KEY: "service",
    SESSION_SECRET: "x".repeat(40),
  });
});

describe("sesión de cliente", () => {
  it("firma y verifica la sesión; rechaza tokens alterados", async () => {
    const { firmarSesion, verificarToken } = await import("@/lib/sesion-cliente");
    const sesion = { clienteId: "c1", barberiaId: "b1", verificado: false, citas: ["a"] };
    const { token, maxAge } = await firmarSesion(sesion);
    expect(maxAge).toBe(180 * 24 * 3600);
    expect(await verificarToken(token)).toEqual(sesion);
    expect(await verificarToken(token.slice(0, -2) + "xx")).toBeNull();
    expect((await firmarSesion({ ...sesion, verificado: true })).maxAge).toBe(30 * 24 * 3600);
  });

  it("la sesión ligera solo administra citas reservadas desde ese dispositivo", async () => {
    const { puedeAdministrarCita } = await import("@/lib/sesion-cliente");
    const ligera = { clienteId: "c1", barberiaId: "b1", verificado: false, citas: ["propia"] };
    expect(puedeAdministrarCita(ligera, { id: "propia", cliente_id: "c1" })).toBe(true);
    expect(puedeAdministrarCita(ligera, { id: "otra", cliente_id: "c1" })).toBe(false);
    expect(puedeAdministrarCita({ ...ligera, verificado: true }, { id: "otra", cliente_id: "c1" })).toBe(true);
    expect(puedeAdministrarCita({ ...ligera, verificado: true }, { id: "otra", cliente_id: "c2" })).toBe(false);
    expect(puedeAdministrarCita(null, { id: "propia", cliente_id: "c1" })).toBe(false);
  });
});
