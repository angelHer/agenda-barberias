import { expect, test } from "@playwright/test";
import { admin, BARBERIA_DEMO } from "./apoyo-db";

test("el dueño llena los datos del aviso de privacidad y el cliente los ve", async ({ page }) => {
  await admin()
    .from("barberias")
    .update({ privacidad_responsable: null, privacidad_domicilio: null, privacidad_contacto: null })
    .eq("id", BARBERIA_DEMO);

  await page.goto("/demo/privacidad");
  await expect(page.getByText("La barbería todavía no completa los datos de este aviso.")).toBeVisible();
  await expect(page.getByText("[RESPONSABLE]")).toHaveCount(0);

  await page.goto("/login");
  await page.getByLabel("Correo").fill("dueno@demo.mx");
  await page.getByLabel("Contraseña").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText(/^Hola, /)).toBeVisible();

  await page.goto("/app/ajustes/datos");
  await page.getByLabel("Responsable de los datos").fill("Juan Pérez López");
  await page.getByLabel("Domicilio para el aviso").fill("Av. Juárez 123, Centro, Pachuca, Hgo.");
  await page.getByLabel("Contacto para derechos ARCO").fill("privacidad@demo.mx");
  await page.getByRole("button", { name: "Guardar" }).click();
  await expect(page.getByText("Cambios guardados.")).toBeVisible();

  await page.goto("/demo/privacidad");
  await expect(page.getByText(/Juan Pérez López, que opera Barbería Demo/)).toBeVisible();
  await expect(page.getByText(/Av\. Juárez 123, Centro, Pachuca, Hgo\./)).toBeVisible();
  await expect(page.getByText(/privacidad@demo\.mx/)).toBeVisible();
  await expect(page.getByText("La barbería todavía no completa los datos de este aviso.")).toHaveCount(0);
});
