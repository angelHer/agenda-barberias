import { expect, test } from "@playwright/test";

test("sin conexión aparece un aviso y desaparece al volver", async ({ page, context }) => {
  await page.goto("/demo");
  await expect(page.getByRole("heading", { name: "¿Qué te hacemos hoy?" })).toBeVisible();
  await context.setOffline(true);
  await expect(page.getByText(/^Sin conexión\./)).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText(/^Sin conexión\./)).toHaveCount(0);
});

test("una barbería que no existe muestra un mensaje claro", async ({ page }) => {
  const r = await page.goto("/no-existe-esta-barberia");
  expect(r?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "No encontramos esta página" })).toBeVisible();
});

test("cada barbería tiene su manifest para agregarla a la pantalla de inicio", async ({ page, request }) => {
  await page.goto("/demo");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", "/demo/manifest.webmanifest");
  const manifest = await (await request.get("/demo/manifest.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "Barbería Demo", start_url: "/demo", display: "standalone" });
  expect((await request.get("/icons/icon-192.png")).status()).toBe(200);
});
