/** Bump when the privacy notice text changes; stored per client with the consent date. */
export const VERSION_AVISO_PRIVACIDAD = "2026-12";

type DatosAviso = { privacidad_responsable: string | null; privacidad_domicilio: string | null; privacidad_contacto: string | null };

/** The notice names a real data controller only when the barbershop filled all three fields. */
export function avisoCompleto(b: DatosAviso): boolean {
  return [b.privacidad_responsable, b.privacidad_domicilio, b.privacidad_contacto].every((v) => !!v?.trim());
}
