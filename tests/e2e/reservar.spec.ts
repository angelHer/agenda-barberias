import { expect, test } from "@playwright/test";
import { telefonoNuevo, ultimoMensaje } from "./utilidades";

test("un cliente nuevo reserva desde el celular en menos de 30 segundos", async ({ page }) => {
  const telefono = telefonoNuevo();
  const inicio = Date.now();

  await page.goto("/demo");
  await expect(page.getByRole("heading", { name: "¿Qué te hacemos hoy?" })).toBeVisible();
  await page.getByText("Degradado (fade)").click();
  await page.getByRole("link", { name: "Elegir horario" }).click();

  await expect(page.getByRole("heading", { name: "¿Con quién y cuándo?" })).toBeVisible();
  await page.locator('[role="radio"]:not([disabled])').first().click();
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(page.getByRole("heading", { name: "¿A nombre de quién?" })).toBeVisible();
  await page.getByLabel("Tu celular (WhatsApp)").fill(telefono);
  await page.getByLabel("Tu nombre").fill("Cliente Prueba");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Confirmar cita" }).click();

  await expect(page.getByRole("heading", { name: /Listo, Cliente\. Tu lugar está apartado\./ })).toBeVisible();
  expect(Date.now() - inicio).toBeLessThan(30_000);
  await expect(page.getByText("pagas en la barbería")).toBeVisible();

  const { item, link } = await ultimoMensaje(page, "confirmacion", `+52${telefono}`);
  await expect(item).toBeVisible();
  expect(link).toContain("/demo/l/");
});

test("sin aceptar los mensajes no se confirma la cita", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("link", { name: "Elegir horario" }).click();
  await page.locator('[role="radio"]:not([disabled])').first().click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByLabel("Tu celular (WhatsApp)").fill(telefonoNuevo());
  await page.getByLabel("Tu nombre").fill("Sin Permiso");
  await page.getByRole("button", { name: "Confirmar cita" }).click();
  await expect(page.getByText("Necesitamos tu permiso para mandarte la confirmación por WhatsApp.")).toBeVisible();
});

test("un cliente registrado ve el saludo de regreso", async ({ page }) => {
  await page.goto("/demo");
  await page.getByRole("link", { name: "Elegir horario" }).click();
  await page.locator('[role="radio"]:not([disabled])').first().click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByLabel("Tu celular (WhatsApp)").fill("7710000001");
  await expect(page.getByText("¡Hola de nuevo, Carlos!")).toBeVisible();
  await expect(page.getByLabel("Tu nombre")).toHaveValue("Carlos Méndez");
});
