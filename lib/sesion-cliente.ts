import "server-only";
import { jwtVerify, SignJWT } from "jose";
import { cookies } from "next/headers";
import { env } from "@/lib/env";

export const COOKIE_SESION = "sesion_cliente";
const DIAS_LIGERA = 180;
const DIAS_VERIFICADA = 30;
const MAX_CITAS_RECORDADAS = 10;

export type SesionCliente = {
  clienteId: string;
  barberiaId: string;
  verificado: boolean;
  /** Appointments booked from this device: a light session may manage only these. */
  citas: string[];
};

const clave = () => new TextEncoder().encode(env().SESSION_SECRET);

export async function firmarSesion(sesion: SesionCliente): Promise<{ token: string; maxAge: number }> {
  const dias = sesion.verificado ? DIAS_VERIFICADA : DIAS_LIGERA;
  const token = await new SignJWT({
    bid: sesion.barberiaId,
    v: sesion.verificado,
    citas: sesion.citas.slice(-MAX_CITAS_RECORDADAS),
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(sesion.clienteId)
    .setIssuedAt()
    .setExpirationTime(`${dias}d`)
    .sign(clave());
  return { token, maxAge: dias * 24 * 60 * 60 };
}

export async function verificarToken(token: string): Promise<SesionCliente | null> {
  try {
    const { payload } = await jwtVerify(token, clave(), { algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.bid !== "string") return null;
    const citas = Array.isArray(payload.citas) ? payload.citas.filter((c): c is string => typeof c === "string") : [];
    return { clienteId: payload.sub, barberiaId: payload.bid, verificado: payload.v === true, citas };
  } catch {
    return null;
  }
}

const nombreCookie = (slug: string) => `${COOKIE_SESION}_${slug}`;

/** The client's session for this barbershop, or null. Always checks the barbershop id. */
export async function leerSesion(slug: string, barberiaId: string): Promise<SesionCliente | null> {
  const token = (await cookies()).get(nombreCookie(slug))?.value;
  if (!token) return null;
  const sesion = await verificarToken(token);
  return sesion && sesion.barberiaId === barberiaId ? sesion : null;
}

/** Only callable from Server Actions and Route Handlers. */
export async function guardarSesion(slug: string, sesion: SesionCliente): Promise<void> {
  const { token, maxAge } = await firmarSesion(sesion);
  (await cookies()).set(nombreCookie(slug), token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

export async function cerrarSesion(slug: string): Promise<void> {
  (await cookies()).delete(nombreCookie(slug));
}

/** Can this session see and manage the appointment? */
export function puedeAdministrarCita(sesion: SesionCliente | null, cita: { id: string; cliente_id: string }): boolean {
  if (!sesion || sesion.clienteId !== cita.cliente_id) return false;
  return sesion.verificado || sesion.citas.includes(cita.id);
}
