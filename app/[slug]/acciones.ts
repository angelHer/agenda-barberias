"use server";

import { redirect } from "next/navigation";
import { citaPorId } from "@/lib/citas-cliente";
import { clientePorTelefono, contarCortes, obtenerOCrearCliente } from "@/lib/clientes";
import { barberiaPorSlug, serviciosActivos } from "@/lib/datos/barberia";
import { ipCliente, LIMITES, permitir } from "@/lib/rate-limit";
import { guardarSesion, leerSesion, puedeAdministrarCita } from "@/lib/sesion-cliente";
import {
  cancelar,
  dentroDeLimite,
  MENSAJES_ERROR,
  notificarCita,
  reprogramar,
  reservar,
} from "@/lib/servicio-reserva";
import { normalizarTelefono } from "@/lib/telefono";
import {
  erroresPorCampo,
  esquemaCancelar,
  esquemaConfirmar,
  esquemaReprogramar,
  type EstadoFormulario,
} from "@/lib/validaciones/reserva";

const DEMASIADOS = "Hiciste demasiados intentos. Espera unos minutos y vuelve a intentar.";

/** "¡Hola de nuevo!": returns only the first name and visit count, rate limited by IP. */
export async function buscarClientePorTelefono(
  slug: string,
  telefono: string,
): Promise<{ nombre: string; nombreCompleto: string; cortes: number } | null> {
  const t = normalizarTelefono(telefono);
  const barberia = await barberiaPorSlug(slug);
  if (!t || !barberia) return null;
  const { max, ventanaSeg } = LIMITES.buscarTelIp;
  if (!(await permitir(`buscar:${await ipCliente()}`, max, ventanaSeg))) return null;
  const cliente = await clientePorTelefono(barberia.id, t);
  if (!cliente) return null;
  return {
    nombre: cliente.nombre.split(" ")[0],
    nombreCompleto: cliente.nombre,
    cortes: await contarCortes(barberia.id, cliente.id),
  };
}

export async function confirmarReserva(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const parseo = esquemaConfirmar.safeParse({
    slug: datos.get("slug"),
    servicioId: datos.get("servicioId"),
    barberoId: datos.get("barberoId"),
    inicio: datos.get("inicio"),
    telefono: datos.get("telefono") ?? "",
    nombre: datos.get("nombre") ?? "",
    acepto: datos.get("acepto") === "on",
  });
  if (!parseo.success) return { campos: erroresPorCampo(parseo.error) };
  const e = parseo.data;

  const barberia = await barberiaPorSlug(e.slug);
  if (!barberia) return { error: MENSAJES_ERROR.generico };
  const servicio = (await serviciosActivos(barberia.id)).find((s) => s.id === e.servicioId);
  if (!servicio) return { error: MENSAJES_ERROR.servicio };

  const ip = await ipCliente();
  const okIp = await permitir(`reservar:ip:${ip}`, LIMITES.reservarIp.max, LIMITES.reservarIp.ventanaSeg);
  const okTel = await permitir(`reservar:tel:${e.telefono}`, LIMITES.reservarTel.max, LIMITES.reservarTel.ventanaSeg);
  if (!okIp || !okTel) return { error: DEMASIADOS };

  const cliente = await obtenerOCrearCliente(barberia.id, e.telefono, e.nombre);
  const resultado = await reservar({ barberia, servicio, barberoId: e.barberoId, inicio: new Date(e.inicio), clienteId: cliente.id });
  if (!resultado.ok) return { error: resultado.error, refrescar: resultado.refrescar };

  const previa = await leerSesion(barberia.slug, barberia.id);
  const mismaPersona = previa?.clienteId === cliente.id;
  await guardarSesion(barberia.slug, {
    clienteId: cliente.id,
    barberiaId: barberia.id,
    verificado: mismaPersona ? previa.verificado : false,
    citas: [...(mismaPersona ? previa.citas : []), resultado.citaId],
  });

  const cita = await citaPorId(barberia.id, resultado.citaId);
  if (cita) await notificarCita("confirmacion", barberia, cita);
  redirect(`/${barberia.slug}/cita/${resultado.citaId}?nueva=1`);
}

async function citaAdministrable(slug: string, citaId: string) {
  const barberia = await barberiaPorSlug(slug);
  if (!barberia) return null;
  const [cita, sesion] = await Promise.all([citaPorId(barberia.id, citaId), leerSesion(slug, barberia.id)]);
  if (!cita || !puedeAdministrarCita(sesion, { id: cita.id, cliente_id: cita.clienteId })) return null;
  return { barberia, cita };
}

export async function cancelarCita(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const parseo = esquemaCancelar.safeParse({ slug: datos.get("slug"), citaId: datos.get("citaId") });
  if (!parseo.success) return { error: MENSAJES_ERROR.generico };
  const contexto = await citaAdministrable(parseo.data.slug, parseo.data.citaId);
  if (!contexto) return { error: "No encontramos esa cita. Abre el link de tu WhatsApp o verifica tu número." };
  const { barberia, cita } = contexto;
  if (!dentroDeLimite(barberia, cita.inicio)) return { error: MENSAJES_ERROR.limiteCancelar(barberia.cancelacion_limite_horas) };
  if (!(await cancelar(barberia, cita, "cliente"))) return { error: "Esta cita ya no se puede cancelar." };
  await notificarCita("cancelacion", barberia, cita);
  redirect(`/${barberia.slug}/cita/${cita.id}`);
}

export async function reprogramarCita(_previo: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const parseo = esquemaReprogramar.safeParse({
    slug: datos.get("slug"),
    citaId: datos.get("citaId"),
    barberoId: datos.get("barberoId"),
    inicio: datos.get("inicio"),
  });
  if (!parseo.success) return { error: "Elige un horario para continuar." };
  const contexto = await citaAdministrable(parseo.data.slug, parseo.data.citaId);
  if (!contexto) return { error: "No encontramos esa cita. Abre el link de tu WhatsApp o verifica tu número." };
  const { barberia, cita } = contexto;
  if (!dentroDeLimite(barberia, cita.inicio)) return { error: MENSAJES_ERROR.limiteCancelar(barberia.cancelacion_limite_horas) };
  const servicio = (await serviciosActivos(barberia.id)).find((s) => s.id === cita.servicioId);
  if (!servicio) return { error: MENSAJES_ERROR.servicio };

  const resultado = await reprogramar({
    barberia,
    servicio,
    cita,
    barberoId: parseo.data.barberoId,
    inicio: new Date(parseo.data.inicio),
  });
  if (!resultado.ok) return { error: resultado.error, refrescar: resultado.refrescar };
  const actualizada = await citaPorId(barberia.id, cita.id);
  if (actualizada) await notificarCita("reprogramacion", barberia, actualizada);
  redirect(`/${barberia.slug}/cita/${cita.id}?reprogramada=1`);
}
