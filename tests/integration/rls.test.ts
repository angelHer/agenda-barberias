import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { admin, anonimo, BARBERIA_DEMO, comoUsuario } from "./helpers";

const EMAIL_AJENO = `ajeno-${Date.now()}@test.mx`;
const PASSWORD = "prueba-segura-123";
let barberiaAjena = "";
let usuarioAjeno = "";

describe("RLS multi-barbería", () => {
  beforeAll(async () => {
    const db = admin();
    const { data: b, error } = await db
      .from("barberias")
      .insert({ nombre: "Barbería Ajena", slug: `ajena-${Date.now()}` })
      .select("id")
      .single();
    if (error) throw error;
    barberiaAjena = b.id;
    const { data: u, error: errUsuario } = await db.auth.admin.createUser({
      email: EMAIL_AJENO,
      password: PASSWORD,
      email_confirm: true,
    });
    if (errUsuario) throw errUsuario;
    usuarioAjeno = u.user.id;
    await db.from("miembros").insert({ barberia_id: barberiaAjena, user_id: usuarioAjeno, rol: "dueno" });
    await db.from("clientes").insert({ barberia_id: barberiaAjena, nombre: "Cliente Ajeno", telefono_e164: "+525500000001" });
  });

  afterAll(async () => {
    const db = admin();
    if (usuarioAjeno) await db.auth.admin.deleteUser(usuarioAjeno);
    if (barberiaAjena) await db.from("barberias").delete().eq("id", barberiaAjena);
  });

  it("un barbero de otra barbería no lee clientes, citas ni cortes ajenos", async () => {
    const ajeno = await comoUsuario(EMAIL_AJENO, PASSWORD);
    for (const tabla of ["clientes", "citas", "cortes", "barberos", "servicios"]) {
      const { data, error } = await ajeno.from(tabla).select("id").eq("barberia_id", BARBERIA_DEMO);
      expect(error).toBeNull();
      expect(data).toEqual([]);
    }
    const { data: propios } = await ajeno.from("clientes").select("nombre");
    expect(propios).toEqual([{ nombre: "Cliente Ajeno" }]);
  });

  it("un barbero de otra barbería no puede escribir en la barbería demo", async () => {
    const ajeno = await comoUsuario(EMAIL_AJENO, PASSWORD);
    const { error } = await ajeno
      .from("clientes")
      .insert({ barberia_id: BARBERIA_DEMO, nombre: "Intruso", telefono_e164: "+525500000002" });
    expect(error).not.toBeNull();
  });

  it("el barbero de la demo sí ve su barbería, pero no edita la configuración", async () => {
    const luis = await comoUsuario("luis@demo.mx", "demo1234");
    const { data } = await luis.from("clientes").select("id").eq("barberia_id", BARBERIA_DEMO);
    expect(data?.length).toBeGreaterThan(10);
    const { data: editados } = await luis.from("servicios").update({ precio_centavos: 1 }).eq("barberia_id", BARBERIA_DEMO).select("id");
    expect(editados).toEqual([]);
  });

  it("anon y usuarios autenticados no acceden a otp, tokens ni mensajes", async () => {
    const luis = await comoUsuario("luis@demo.mx", "demo1234");
    for (const cliente of [anonimo(), luis]) {
      for (const tabla of ["otp_codigos", "magic_tokens", "mensajes"]) {
        const { data, error } = await cliente.from(tabla).select("id");
        expect(data ?? []).toEqual([]);
        expect(error).not.toBeNull();
      }
    }
    const { data: clientesAnon } = await anonimo().from("clientes").select("id");
    expect(clientesAnon ?? []).toEqual([]);
  });
});
