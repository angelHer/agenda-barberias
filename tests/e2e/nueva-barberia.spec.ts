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
  expect(salida).toContain("Falta completar el aviso de privacidad");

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

test("el script guarda los datos del aviso de privacidad", async ({ page }) => {
  const sufijo = Date.now() % 1_000_000;
  const slug = `aviso-script-${sufijo}`;
  const salida = execFileSync(
    "npx",
    [
      "tsx", "scripts/nueva-barberia.ts",
      "--nombre", `Barbería Aviso ${sufijo}`, "--slug", slug, "--email", `aviso${sufijo}@demo.mx`, "--password", "clave-segura-1",
      "--responsable", "Ana Ruiz", "--domicilio", "Calle 5 #10, Tulancingo", "--contacto", "ana@demo.mx",
    ],
    { encoding: "utf8" },
  );
  expect(salida).not.toContain("Falta completar el aviso de privacidad");

  await page.goto(`/${slug}/privacidad`);
  await expect(page.getByText(`Ana Ruiz, que opera Barbería Aviso ${sufijo}`, { exact: false })).toBeVisible();
  await expect(page.getByText(/Calle 5 #10, Tulancingo/)).toBeVisible();
  await expect(page.getByText(/ana@demo\.mx/)).toBeVisible();
});
