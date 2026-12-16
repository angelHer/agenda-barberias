import { describe, expect, it } from "vitest";
import { avisoCompleto } from "@/lib/privacidad";
import { esquemaDatosBarberia } from "@/lib/validaciones/ajustes";

const completos = { privacidad_responsable: "Juan Pérez", privacidad_domicilio: "Av. Juárez 123, Pachuca", privacidad_contacto: "privacidad@demo.mx" };

describe("avisoCompleto", () => {
  it("is true only when the three privacy fields are filled", () => {
    expect(avisoCompleto(completos)).toBe(true);
    expect(avisoCompleto({ ...completos, privacidad_domicilio: null })).toBe(false);
    expect(avisoCompleto({ ...completos, privacidad_contacto: "  " })).toBe(false);
  });
});

describe("esquemaDatosBarberia privacy fields", () => {
  const base = { nombre: "Barbería Demo", slug: "demo" };

  it("keeps the existing fields valid without privacy data", () => {
    const r = esquemaDatosBarberia.parse(base);
    expect(r.responsable).toBeNull();
    expect(r.domicilio).toBeNull();
    expect(r.contacto).toBeNull();
  });

  it("trims privacy data and turns blanks into null", () => {
    const r = esquemaDatosBarberia.parse({ ...base, responsable: "  Juan Pérez ", domicilio: "   ", contacto: "privacidad@demo.mx" });
    expect(r.responsable).toBe("Juan Pérez");
    expect(r.domicilio).toBeNull();
    expect(r.contacto).toBe("privacidad@demo.mx");
  });

  it("rejects an overly long address", () => {
    const r = esquemaDatosBarberia.safeParse({ ...base, domicilio: "x".repeat(201) });
    expect(r.success).toBe(false);
  });
});
