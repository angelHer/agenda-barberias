import { expect, test, type Page } from "@playwright/test";
import { admin, BARBERIA_DEMO, CORTE } from "./apoyo-db";

async function entrarDueno(page: Page) {
  await page.goto("/login");
  await page.getByLabel("Correo").fill("dueno@demo.mx");
  await page.getByLabel("Contraseña").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText(/^Hola, /)).toBeVisible();
}

/** Next local date (Mexico City) for a weekday (0 = Sunday), at least 1 day ahead. */
function proximo(dia: number): string {
  for (let i = 1; i <= 8; i++) {
    const local = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date(Date.now() + i * 86_400_000));
    if (new Date(`${local}T12:00:00Z`).getUTCDay() === dia) return local;
  }
  throw new Error("sin fecha");
}

test("un servicio nuevo aparece al reservar", async ({ page }) => {
  await entrarDueno(page);
  await page.goto("/app/ajustes/servicios");
  const nombre = `Servicio prueba ${Date.now() % 100000}`;
  const form = page.getByRole("form", { name: "Nuevo servicio" });
  await form.getByLabel("Nombre del servicio").fill(nombre);
  await form.getByLabel("Minutos").fill("25");
  await form.getByLabel("Precio ($)").fill("90");
  await form.getByRole("button", { name: "Agregar servicio" }).click();
  await expect(page.getByRole("form", { name: `Servicio ${nombre}` })).toBeVisible();

  await page.goto("/demo");
  await expect(page.getByText(nombre)).toBeVisible();
  await expect(page.getByText("25 min").first()).toBeVisible();
});

test("el horario propio de un barbero limita su disponibilidad", async ({ page }) => {
  await entrarDueno(page);
  await page.goto("/app/ajustes/barberos");
  const nombre = `Barbero ${Date.now() % 100000}`;
  const nuevo = page.getByRole("region", { name: "Nuevo barbero" });
  await nuevo.getByLabel("Nombre del barbero").fill(nombre);
  await nuevo.getByLabel("Tiene su propio horario").check();
  for (const dia of ["Martes", "Jueves", "Viernes", "Sábado", "Domingo"]) await nuevo.getByRole("checkbox", { name: dia }).uncheck();
  await nuevo.getByLabel("Miércoles: abre").fill("10:00");
  await nuevo.getByLabel("Miércoles: cierra").fill("12:00");
  await nuevo.getByRole("button", { name: "Agregar barbero" }).click();
  await expect(page.getByRole("region", { name: `Barbero ${nombre}` })).toBeVisible();

  const { data: barbero } = await admin().from("barberos").select("id").eq("barberia_id", BARBERIA_DEMO).eq("nombre", nombre).single();
  await page.goto(`/demo/reservar/horario?servicio=${CORTE}&barbero=${barbero!.id}&fecha=${proximo(3)}`);
  const libres = page.locator('[role="radio"]:not([disabled])');
  await expect(libres.first()).toBeVisible();
  for (const etiqueta of await libres.evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""))) expect(etiqueta).toMatch(/am$/);

  await page.goto(`/demo/reservar/horario?servicio=${CORTE}&barbero=${barbero!.id}&fecha=${proximo(4)}`);
  await expect(page.locator('[role="radio"]:not([disabled])')).toHaveCount(0);
});

test("el dueño invita a un barbero por correo", async ({ page, request }) => {
  await entrarDueno(page);
  await page.goto("/app/ajustes/barberos");
  const nombre = `Invitado ${Date.now() % 100000}`;
  const nuevo = page.getByRole("region", { name: "Nuevo barbero" });
  await nuevo.getByLabel("Nombre del barbero").fill(nombre);
  await nuevo.getByRole("button", { name: "Agregar barbero" }).click();
  await expect(page.getByRole("region", { name: `Barbero ${nombre}` })).toBeVisible();

  const email = `invitado${Date.now()}@demo.mx`;
  await page.getByLabel("Barbero", { exact: true }).selectOption({ label: nombre });
  await page.getByLabel("Su correo").fill(email);
  await page.getByRole("button", { name: "Mandar invitación" }).click();
  await expect(page.getByText("Listo, le mandamos la invitación a su correo.")).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();

  const correo = await request.get(`http://127.0.0.1:54324/api/v1/search?query=${encodeURIComponent(`to:${email}`)}`);
  const cuerpo = (await correo.json()) as { messages: { ID: string; Subject: string }[] };
  expect(cuerpo.messages[0]?.Subject).toBe("Te invitaron a la agenda de tu barbería");

  // The invited barber opens the link (in a fresh browser) and lands in their own agenda.
  const mensaje = (await (await request.get(`http://127.0.0.1:54324/api/v1/message/${cuerpo.messages[0].ID}`)).json()) as { HTML: string };
  const link = new URL(mensaje.HTML.match(/href="([^"]+)"/)![1].replaceAll("&amp;", "&"));
  const invitado = await page.context().browser()!.newPage();
  await invitado.goto(`${link.pathname}${link.search}`);
  await expect(invitado.getByText(`Hola, ${nombre}`)).toBeVisible();
  await invitado.close();
});

test("un barbero sin rol de dueño no entra a ajustes", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Correo").fill("luis@demo.mx");
  await page.getByLabel("Contraseña").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText(/^Hola, /)).toBeVisible();
  await expect(page.getByRole("link", { name: "Ajustes" })).toHaveCount(0);
  await page.goto("/app/ajustes/servicios");
  await expect(page).toHaveURL(/\/app$/);
});
