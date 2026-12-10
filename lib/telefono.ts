/** Mexican mobile numbers: the client's identity is +52 followed by 10 digits. */
const DIEZ_DIGITOS = /^\d{10}$/;

export function normalizarTelefono(entrada: string): string | null {
  const digitos = entrada.replace(/\D/g, "");
  if (entrada.trim().startsWith("+") && !digitos.startsWith("52")) return null;
  let nacional = digitos;
  if (nacional.length === 13 && nacional.startsWith("521")) nacional = nacional.slice(3);
  else if (nacional.length === 12 && nacional.startsWith("52")) nacional = nacional.slice(2);
  return DIEZ_DIGITOS.test(nacional) ? `+52${nacional}` : null;
}

function nacional(e164: string): string {
  return e164.replace(/^\+52/, "");
}

export function enmascararTelefono(e164: string): string {
  const n = nacional(e164);
  return `${n.slice(0, 3)} ••• ${n.slice(-4)}`;
}

export function formatearTelefono(e164: string): string {
  const n = nacional(e164);
  return `${n.slice(0, 3)} ${n.slice(3, 6)} ${n.slice(6)}`;
}

export function linkWhatsApp(e164: string): string {
  return `https://wa.me/${e164.replace(/^\+/, "")}`;
}
