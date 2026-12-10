import { createHash, randomBytes } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";
import { pedirCodigo, reservarRapido, ultimoMensaje } from "./utilidades";

const BARBERIA_DEMO = "00000000-0000-4000-a000-000000000001";

function admin() {
  return createClient(process.env.NEXT_PUBLIC_SUPABASE_URL as string, process.env.SUPABASE_SERVICE_ROLE_KEY as string, {
    auth: { persistSession: false },
  });
}

test("verificar con código y ver el historial con fotos y notas", async ({ page }) => {
  await page.goto("/demo/mis-cortes");
  await expect(page).toHaveURL(/\/demo\/verificar/);
  const codigo = await pedirCodigo(page, "7710000002");
  await page.getByLabel("Dígito 1").fill(codigo);
  await expect(page.getByRole("heading", { name: "Mis cortes" })).toBeVisible();
  await expect(page.getByText("Jorge Ramírez")).toBeVisible();
  await expect(page.getByRole("img", { name: /Foto de tu/ }).first()).toBeVisible();
  await expect(page.getByRole("link", { name: "Reservar lo mismo otra vez" })).toBeVisible();
});

test("un código incorrecto avisa cuántos intentos quedan", async ({ page }) => {
  await page.goto("/demo/verificar");
  const codigo = await pedirCodigo(page, "7710000003");
  const malo = codigo === "000000" ? "111111" : "000000";
  await page.getByLabel("Dígito 1").fill(malo);
  await expect(page.getByText("Ese código no es correcto. Te quedan 4 intentos.")).toBeVisible();
});

test("sin sesión verificada no se ven fotos ni notas (ni con sesión ligera)", async ({ page }) => {
  await reservarRapido(page);
  await page.goto("/demo/mis-cortes");
  await expect(page).toHaveURL(/\/demo\/verificar/);
  await expect(page.getByRole("img", { name: /Foto de tu/ })).toHaveCount(0);
});

test("el magic link del mensaje abre la cita con sesión verificada", async ({ page, browser }) => {
  const telefono = await reservarRapido(page);
  const { link } = await ultimoMensaje(page, "confirmacion", `+52${telefono}`);
  const otro = await browser.newPage();
  await otro.goto(link as string);
  await expect(otro.getByRole("heading", { name: /Aquí está tu cita/ })).toBeVisible();
  await otro.goto("/demo/mis-cortes");
  await expect(otro.getByText("Aún no tienes cortes registrados.")).toBeVisible();
  await otro.close();
});

test("un magic link vencido muestra un mensaje claro y ofrece pedir código", async ({ page }) => {
  const token = randomBytes(32).toString("base64url");
  const db = admin();
  const { data: cliente } = await db.from("clientes").select("id").eq("telefono_e164", "+527710000004").single();
  await db.from("magic_tokens").insert({
    barberia_id: BARBERIA_DEMO,
    cliente_id: cliente!.id,
    token_hash: createHash("sha256").update(token).digest("hex"),
    vence_en: new Date(Date.now() - 60_000).toISOString(),
  });
  await page.goto(`/demo/l/${token}`);
  await expect(page.getByText("Ese link ya venció (duran 7 días). Pide un código y entras en segundos.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Mandarme el código" })).toBeVisible();

  await page.goto(`/demo/l/${randomBytes(32).toString("base64url")}`);
  await expect(page.getByText("Ese link no es válido. Pide un código para entrar.")).toBeVisible();
});
