import { expect, test, type Page } from "@playwright/test";
import { admin, BARBERIA_DEMO, CORTE, diaAbierto, LUIS } from "./apoyo-db";
import { telefonoNuevo } from "./utilidades";

async function entrar(page: Page, email: string) {
  await page.goto("/login");
  await page.getByLabel("Correo").fill(email);
  await page.getByLabel("Contraseña").fill("demo1234");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText(/^Hola, /)).toBeVisible();
}

test("el barbero entra y ve su agenda del día", async ({ page }) => {
  await entrar(page, "luis@demo.mx");
  await expect(page.getByRole("heading", { name: /^Hoy, / })).toBeVisible();
  await expect(page.getByText(/citas?$/).first()).toBeVisible();
  await page.getByRole("tab", { name: "Semana" }).click();
  await expect(page.getByRole("list", { name: "Agenda de la semana" })).toBeVisible();
});

test("sin sesión, el panel manda al login", async ({ page }) => {
  await page.goto("/app/clientes");
  await expect(page).toHaveURL(/\/login\?siguiente=%2Fapp%2Fclientes/);
});

test("una cita creada por un cliente aparece en la agenda abierta sin recargar", async ({ page, browser }) => {
  const fecha = diaAbierto(7 + Math.floor(Math.random() * 5));
  await entrar(page, "dueno@demo.mx");
  await page.goto(`/app?vista=dia&fecha=${fecha}&barbero=${LUIS}`);
  await expect(page.getByRole("list", { name: "Agenda del día" })).toBeVisible();
  await page.waitForTimeout(1500); // let the Realtime channel subscribe

  const nombre = `Realtime ${Date.now() % 100000}`;
  const cliente = await browser.newPage();
  await cliente.goto(`/demo/reservar/horario?servicio=${CORTE}&barbero=${LUIS}&fecha=${fecha}`);
  await cliente.locator('[role="radio"]:not([disabled])').last().click();
  await cliente.getByRole("button", { name: "Continuar" }).click();
  await cliente.getByLabel("Tu celular (WhatsApp)").fill(telefonoNuevo());
  await cliente.getByLabel("Tu nombre").fill(nombre);
  await cliente.getByRole("checkbox").check();
  await cliente.getByRole("button", { name: "Confirmar cita" }).click();
  await expect(cliente.getByRole("heading", { name: /Tu lugar está apartado/ })).toBeVisible();
  await cliente.close();

  await expect(page.getByText(nombre)).toBeVisible({ timeout: 10_000 });
});

test("el barbero cierra una cita con 2 fotos y nota en menos de 1 minuto", async ({ page }) => {
  const db = admin();
  const { data: carlos } = await db.from("clientes").select("id").eq("telefono_e164", "+527710000001").single();
  const inicioCita = new Date(Date.UTC(2031 + Math.floor(Math.random() * 5), Math.floor(Math.random() * 12), 1 + Math.floor(Math.random() * 28), 18));
  const { data: cita, error } = await db
    .from("citas")
    .insert({
      barberia_id: BARBERIA_DEMO,
      cliente_id: carlos!.id,
      barbero_id: LUIS,
      servicio_id: CORTE,
      rango: `[${inicioCita.toISOString()},${new Date(inicioCita.getTime() + 40 * 60_000).toISOString()})`,
      precio_centavos: 18000,
    })
    .select("id")
    .single();
  if (error) throw new Error(error.message);

  await entrar(page, "luis@demo.mx");
  const foto = await page.screenshot({ type: "png" });
  const reloj = Date.now();
  await page.goto(`/app/citas/${cita.id}/terminar`);
  await expect(page.getByRole("heading", { name: "Terminar cita" })).toBeVisible();
  await expect(page.getByText(/La vez pasada/)).toBeVisible();
  await page.getByLabel("Tomar foto frente").setInputFiles({ name: "frente.png", mimeType: "image/png", buffer: foto });
  await page.getByLabel("Tomar foto lado").setInputFiles({ name: "lado.png", mimeType: "image/png", buffer: foto });
  await expect(page.getByRole("img", { name: "Foto frente" })).toBeVisible();
  await expect(page.getByRole("img", { name: "Foto lado" })).toBeVisible();
  await page.getByRole("button", { name: "Degradado bajo" }).click();
  await page.getByLabel("Nota para la próxima vez").fill("Más corto arriba que la vez pasada.");
  await page.getByRole("button", { name: "Guardar y siguiente cliente" }).click();
  await expect(page).toHaveURL(/\/app$/);
  expect(Date.now() - reloj).toBeLessThan(60_000);

  const { data: corte } = await db.from("cortes").select("nota,etiquetas,fotos").eq("cita_id", cita.id).single();
  expect(corte?.nota).toBe("Más corto arriba que la vez pasada.");
  expect(corte?.etiquetas).toEqual(["Degradado bajo"]);
  const fotos = corte?.fotos as { frente: string; lado: string };
  expect(fotos.frente).toMatch(/\/frente\.jpg$/);
  const { data: archivos } = await db.storage.from("cortes").list(fotos.frente.split("/").slice(0, 3).join("/"));
  expect(archivos?.map((a) => a.name).sort()).toEqual(["frente.jpg", "lado.jpg"]);
  const { data: estado } = await db.from("citas").select("estado").eq("id", cita.id).single();
  expect(estado?.estado).toBe("atendida");
});

test("cita manual para un cliente nuevo", async ({ page }) => {
  const fecha = diaAbierto(20 + Math.floor(Math.random() * 30));
  await entrar(page, "luis@demo.mx");
  await page.goto(`/app/citas/nueva?fecha=${fecha}`);
  await page.getByRole("button", { name: "+ Cliente nuevo" }).click();
  const nombre = `Manual ${Date.now() % 100000}`;
  await page.getByLabel("Nombre").fill(nombre);
  await page.getByLabel("Celular (10 dígitos)").fill(telefonoNuevo());
  const minutos = 10 * 60 + Math.floor(Math.random() * 38) * 15; // random quarter 10:00–19:15
  await page.getByLabel("Hora", { exact: true }).fill(`${String(Math.floor(minutos / 60)).padStart(2, "0")}:${String(minutos % 60).padStart(2, "0")}`);
  await page.getByRole("button", { name: "Agendar cita" }).click();
  await expect(page).toHaveURL(new RegExp(`/app\\?fecha=${fecha}`));
  await expect(page.getByText(nombre)).toBeVisible();
});

test("el barbero bloquea su hora de comida", async ({ page }) => {
  const fecha = diaAbierto(11);
  await entrar(page, "luis@demo.mx");
  await page.goto("/app/bloqueos");
  const motivo = `Comida ${Date.now() % 100000}`;
  await page.getByLabel("Motivo").fill(motivo);
  await page.getByLabel("Día", { exact: true }).fill(fecha);
  await page.getByRole("button", { name: "Bloquear horario" }).click();
  await expect(page.getByText("Listo, quedó bloqueado.")).toBeVisible();
  await page.goto(`/app?vista=dia&fecha=${fecha}`);
  await expect(page.getByText(`${motivo} · hasta las 3 pm`)).toBeVisible();
});

test("la ficha del cliente muestra indicadores e historial", async ({ page }) => {
  await entrar(page, "dueno@demo.mx");
  await page.goto("/app/clientes?q=Daniel");
  await page.getByRole("link", { name: /Daniel Herrera/ }).click();
  await expect(page.getByRole("heading", { name: "Daniel Herrera" })).toBeVisible();
  await expect(page.getByText(/faltas en los últimos 90 días/)).toBeVisible();
  await expect(page.getByRole("link", { name: "WhatsApp" })).toHaveAttribute("href", /^https:\/\/wa\.me\/52/);
});
