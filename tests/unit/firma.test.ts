import { describe, expect, it } from "vitest";
import { firmaValida, firmar } from "@/lib/firma";

describe("firma HMAC", () => {
  const secreto = "secreto-de-prueba-123456";
  it("acepta la firma correcta", () => {
    const cuerpo = JSON.stringify({ tipo: "otp" });
    expect(firmaValida(cuerpo, firmar(cuerpo, secreto), secreto)).toBe(true);
  });
  it("rechaza cuerpos alterados, firmas vacías y secretos faltantes", () => {
    const firma = firmar("a", secreto);
    expect(firmaValida("b", firma, secreto)).toBe(false);
    expect(firmaValida("a", null, secreto)).toBe(false);
    expect(firmaValida("a", firma, undefined)).toBe(false);
  });
});
