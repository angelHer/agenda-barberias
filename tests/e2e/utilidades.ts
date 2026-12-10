import { expect, type Page } from "@playwright/test";

/** A fresh 10-digit number that is not in the seed. */
export function telefonoNuevo(): string {
  return `55${String(Date.now()).slice(-8)}`;
}

/** Latest console-mode WhatsApp message of a type for a phone, from /dev/mensajes. */
export async function ultimoMensaje(page: Page, tipo: string, telefonoE164: string) {
  await page.goto("/dev/mensajes");
  const item = page.locator(`li[data-tipo="${tipo}"]`, { hasText: telefonoE164 }).first();
  await expect(item).toBeVisible();
  const link = (await item.locator("[data-link]").count()) ? await item.locator("[data-link]").getAttribute("href") : null;
  const codigo = (await item.locator("[data-codigo]").count()) ? await item.locator("[data-codigo]").textContent() : null;
  return { item, link, codigo };
}

/** Books the first free slot of the default service as a new client. Returns the phone used. */
export async function reservarRapido(page: Page, nombre = "Cliente Prueba"): Promise<string> {
  const telefono = telefonoNuevo();
  await page.goto("/demo");
  await page.getByRole("link", { name: "Elegir horario" }).click();
  await page.locator('[role="radio"]:not([disabled])').first().click();
  await page.getByRole("button", { name: "Continuar" }).click();
  await page.getByLabel("Tu celular (WhatsApp)").fill(telefono);
  await page.getByLabel("Tu nombre").fill(nombre);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Confirmar cita" }).click();
  await expect(page.getByRole("heading", { name: /Tu lugar está apartado/ })).toBeVisible();
  return telefono;
}

/** Requests an OTP for a phone on the verification screen and returns the code from the dev inbox. */
export async function pedirCodigo(page: Page, telefono10: string): Promise<string> {
  await page.getByLabel("Tu celular (WhatsApp)").fill(telefono10);
  await page.getByRole("button", { name: "Mandarme el código" }).click();
  await expect(page.getByText("Código de 6 dígitos")).toBeVisible();
  const bandeja = await page.context().newPage();
  const { codigo } = await ultimoMensaje(bandeja, "otp", `+52${telefono10}`);
  await bandeja.close();
  if (!codigo) throw new Error("No llegó el código");
  return codigo;
}
