import { expect, test } from "@playwright/test";
import { reservarRapido, ultimoMensaje } from "./utilidades";

test("el cliente cancela su cita y recibe el aviso", async ({ page }) => {
  const telefono = await reservarRapido(page);
  await page.getByRole("button", { name: "Cancelar cita" }).click();
  await page.getByRole("button", { name: "Sí, cancelar" }).click();
  await expect(page.getByRole("heading", { name: "Tu cita quedó cancelada." })).toBeVisible();
  await ultimoMensaje(page, "cancelacion", `+52${telefono}`);
});

test("el cliente reprograma su cita a otro horario", async ({ page }) => {
  const telefono = await reservarRapido(page);
  await page.getByRole("link", { name: "Reprogramar" }).click();
  await expect(page.getByText(/Cambiar cita ·/)).toBeVisible();
  await page.locator('[role="radio"]:not([disabled])').nth(2).click();
  await page.getByRole("button", { name: "Cambiar mi cita" }).click();
  await expect(page.getByRole("heading", { name: /Cambiamos tu cita/ })).toBeVisible();
  await ultimoMensaje(page, "reprogramacion", `+52${telefono}`);
});

test("otra persona sin sesión no puede ver la cita", async ({ page, browser }) => {
  await reservarRapido(page);
  const url = page.url().split("?")[0];
  const ajeno = await browser.newPage();
  await ajeno.goto(url);
  await expect(ajeno.getByRole("heading", { name: "Confirma que eres tú para ver esta cita" })).toBeVisible();
  await ajeno.close();
});
