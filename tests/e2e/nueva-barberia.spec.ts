import { execFileSync } from "node:child_process";
import { expect, test } from "@playwright/test";

test("el script crea una barbería lista para reservar y su dueño entra al panel", async ({ page }) => {
  const sufijo = Date.now() % 1_000_000;
  const slug = `demo-script-${sufijo}`;
  const email = `dueno${sufijo}@demo.mx`;
  const salida = execFileSync("npx", ["tsx", "scripts/nueva-barberia.ts", "--nombre", `Barbería Script ${sufijo}`, "--slug", slug, "--email", email, "--password", "clave-segura-1"], {
    encoding: "utf8",
  });
  expect(salida).toContain(`/${slug}`);

  await page.goto(`/${slug}`);
  await expect(page.getByText(`Barbería Script ${sufijo}`, { exact: true })).toBeVisible();
  await expect(page.getByRole("radio", { name: /^Corte de cabello/ })).toBeVisible();

  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("clave-segura-1");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText(/^Hola, /)).toBeVisible();
  await expect(page.getByRole("link", { name: "Ajustes" })).toBeVisible();
});
