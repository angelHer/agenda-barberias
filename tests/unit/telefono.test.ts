import { describe, expect, it } from "vitest";
import { enmascararTelefono, formatearTelefono, normalizarTelefono, linkWhatsApp } from "@/lib/telefono";

describe("normalizarTelefono", () => {
  it.each([
    ["7711234567", "+527711234567"],
    ["771 123 4567", "+527711234567"],
    ["(771) 123-45-67", "+527711234567"],
    ["+52 771 123 4567", "+527711234567"],
    ["527711234567", "+527711234567"],
    ["+5217711234567", "+527711234567"],
  ])("%s → %s", (entrada, esperado) => {
    expect(normalizarTelefono(entrada)).toBe(esperado);
  });

  it.each(["", "12345", "77112345678", "abc", "+17711234567"])("rechaza %s", (entrada) => {
    expect(normalizarTelefono(entrada)).toBeNull();
  });
});

describe("formato", () => {
  it("enmascara dejando los primeros 3 y los últimos 4", () => {
    expect(enmascararTelefono("+527711230123")).toBe("771 ••• 0123");
  });
  it("formatea para leer", () => {
    expect(formatearTelefono("+527711234567")).toBe("771 123 4567");
  });
  it("arma el link de WhatsApp", () => {
    expect(linkWhatsApp("+527711234567")).toBe("https://wa.me/527711234567");
  });
});
