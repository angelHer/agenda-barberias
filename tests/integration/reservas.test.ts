import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, BARBERIA_DEMO } from "./helpers";

const LUIS = "00000000-0000-4000-b000-000000000001";
const CORTE = "00000000-0000-4000-d000-000000000001";
const telefonos = ["+525511110001", "+525511110002", "+525511110003"];
let clientes: string[] = [];

// Far future slot so it never collides with seed data.
const inicio = new Date(Date.UTC(2030, 0, 8, 17, 0));
const fin = new Date(inicio.getTime() + 40 * 60_000);

function reservar(clienteId: string, desfaseMin = 0, maxActivas = 2) {
  const i = new Date(inicio.getTime() + desfaseMin * 60_000);
  const f = new Date(fin.getTime() + desfaseMin * 60_000);
  return admin().rpc("reservar_cita", {
    p_barberia_id: BARBERIA_DEMO,
    p_cliente_id: clienteId,
    p_barbero_id: LUIS,
    p_servicio_id: CORTE,
    p_inicio: i.toISOString(),
    p_fin: f.toISOString(),
    p_precio_centavos: 18000,
    p_max_activas: maxActivas,
  });
}

describe("reservar_cita", () => {
  beforeAll(async () => {
    const { data, error } = await admin()
      .from("clientes")
      .insert(telefonos.map((t, i) => ({ barberia_id: BARBERIA_DEMO, nombre: `Prueba ${i}`, telefono_e164: t })))
      .select("id");
    if (error) throw error;
    clientes = data.map((c) => c.id);
  });

  afterAll(async () => {
    await admin().from("clientes").delete().in("id", clientes);
  });

  it("dos reservas simultáneas al mismo horario: solo una gana", async () => {
    const resultados = await Promise.all([reservar(clientes[0]), reservar(clientes[1]), reservar(clientes[2])]);
    const ganadoras = resultados.filter((r) => !r.error);
    const perdedoras = resultados.filter((r) => r.error);
    expect(ganadoras).toHaveLength(1);
    expect(perdedoras).toHaveLength(2);
    for (const p of perdedoras) expect(p.error?.code).toBe("23P01");
  });

  it("una cita cancelada libera el horario", async () => {
    const { data: activa } = await admin()
      .from("citas")
      .select("id")
      .in("cliente_id", clientes)
      .eq("estado", "confirmada")
      .single();
    await admin().from("citas").update({ estado: "cancelada" }).eq("id", activa!.id);
    const r = await reservar(clientes[1]);
    expect(r.error).toBeNull();
  });

  it("máximo 2 citas futuras activas por cliente", async () => {
    const c = clientes[2];
    expect((await reservar(c, 24 * 60)).error).toBeNull();
    expect((await reservar(c, 48 * 60)).error).toBeNull();
    const tercera = await reservar(c, 72 * 60);
    expect(tercera.error?.message).toContain("LIMITE_CITAS");
  });
});
