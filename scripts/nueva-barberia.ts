/**
 * Creates a barbershop ready for a demo, with its owner account.
 *
 *   npm run nueva-barberia -- --nombre "Barbería Don Memo" --slug don-memo --email memo@correo.mx
 *
 * Options: --barbero "Memo" (owner's barber profile), --password (otherwise one is generated),
 * --responsable, --domicilio, --contacto (privacy notice data; can also be filled later in Ajustes → Datos).
 * Uses NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY from the environment or .env.local.
 */
import { randomBytes } from "node:crypto";
import { existsSync } from "node:fs";
import { parseArgs } from "node:util";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../lib/supabase/database.types";

const SERVICIOS = [
  { nombre: "Corte de cabello", duracion_min: 40, precio_centavos: 18000 },
  { nombre: "Degradado (fade)", duracion_min: 45, precio_centavos: 22000 },
  { nombre: "Arreglo de barba", duracion_min: 30, precio_centavos: 12000 },
  { nombre: "Corte + barba", duracion_min: 60, precio_centavos: 28000 },
  { nombre: "Corte infantil", duracion_min: 30, precio_centavos: 15000 },
];
const ETIQUETAS = ["Degradado bajo", "Degradado medio", "Tijera arriba", "Máquina #2", "Barba perfilada", "Raya marcada", "Cejas"];

function fallar(mensaje: string): never {
  console.error(`\n✖ ${mensaje}\n`);
  process.exit(1);
}

async function main() {
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const { values } = parseArgs({
    options: {
      nombre: { type: "string" },
      slug: { type: "string" },
      email: { type: "string" },
      barbero: { type: "string" },
      password: { type: "string" },
      responsable: { type: "string" },
      domicilio: { type: "string" },
      contacto: { type: "string" },
    },
  });
  const nombre = values.nombre?.trim();
  const slug = values.slug?.trim().toLowerCase();
  const email = values.email?.trim().toLowerCase();
  if (!nombre || !slug || !email) fallar('Uso: npm run nueva-barberia -- --nombre "Barbería X" --slug barberia-x --email dueno@correo.mx');
  if (!/^[a-z0-9]([a-z0-9-]{0,38}[a-z0-9])?$/.test(slug)) fallar("El slug solo puede tener minúsculas, números y guiones.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) fallar("El correo no es válido.");

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const llave = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !llave) fallar("Faltan NEXT_PUBLIC_SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY.");
  const db = createClient<Database>(url, llave, { auth: { persistSession: false } });

  const { data: existe } = await db.from("barberias").select("id").eq("slug", slug).maybeSingle();
  if (existe) fallar(`Ya existe una barbería con el slug "${slug}".`);

  const privacidad = {
    privacidad_responsable: values.responsable?.trim() || null,
    privacidad_domicilio: values.domicilio?.trim() || null,
    privacidad_contacto: values.contacto?.trim() || null,
  };
  const avisoIncompleto = Object.values(privacidad).some((v) => !v);

  const password = values.password ?? randomBytes(9).toString("base64url");
  const nombreBarbero = values.barbero?.trim() || email.split("@")[0].replace(/^\w/, (c) => c.toUpperCase());

  const { data: usuario, error: errorUsuario } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { nombre: nombreBarbero } });
  if (errorUsuario || !usuario.user) fallar(`No se pudo crear la cuenta: ${errorUsuario?.message ?? "sin detalle"}`);
  const userId = usuario.user.id;

  let barberiaId: string | undefined;
  try {
    const { data: barberia, error } = await db.from("barberias").insert({ nombre, slug, ...privacidad }).select("id").single();
    if (error) throw error;
    barberiaId = barberia.id;
    const { data: barbero, error: e2 } = await db.from("barberos").insert({ barberia_id: barberiaId, nombre: nombreBarbero, orden: 1 }).select("id").single();
    if (e2) throw e2;
    const pasos = await Promise.all([
      db.from("servicios").insert(SERVICIOS.map((s, i) => ({ ...s, barberia_id: barberiaId!, orden: i + 1 }))),
      // Tuesday to Sunday 10:00–20:00 (Monday closed), like the demo.
      db.from("horarios").insert([0, 2, 3, 4, 5, 6].map((dia) => ({ barberia_id: barberiaId!, dia_semana: dia, abre: "10:00", cierra: "20:00" }))),
      db.from("etiquetas_rapidas").insert(ETIQUETAS.map((texto, i) => ({ barberia_id: barberiaId!, texto, orden: i + 1 }))),
      db.from("miembros").insert({ barberia_id: barberiaId, user_id: userId, rol: "dueno", barbero_id: barbero.id, email }),
    ]);
    const fallo = pasos.find((p) => p.error);
    if (fallo?.error) throw fallo.error;
  } catch (e) {
    if (barberiaId) await db.from("barberias").delete().eq("id", barberiaId);
    await db.auth.admin.deleteUser(userId);
    fallar(`No se pudo crear la barbería: ${e instanceof Error ? e.message : JSON.stringify(e)}`);
  }

  const app = (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
  console.log(`
✔ Barbería creada

  Link para clientes:  ${app}/${slug}
  Panel:               ${app}/login
  Correo:              ${email}
  Contraseña:          ${password}

  Siguiente paso: entra al panel → Ajustes para poner logo, dirección, teléfono y barberos.
`);
  if (avisoIncompleto)
    console.log(`  ⚠ Falta completar el aviso de privacidad (responsable, domicilio y contacto) en Ajustes → Datos.
`);
}

void main();
