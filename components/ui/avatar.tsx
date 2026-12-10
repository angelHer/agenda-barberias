import Image from "next/image";

export function iniciales(nombre: string): string {
  const partes = nombre.trim().split(/\s+/);
  return ((partes[0]?.[0] ?? "") + (partes.length > 1 ? (partes.at(-1)?.[0] ?? "") : "")).toUpperCase();
}

export function Avatar({
  nombre,
  foto,
  tamano = 40,
  className = "",
}: {
  nombre: string;
  foto?: string | null;
  tamano?: number;
  className?: string;
}) {
  if (foto) {
    return (
      <Image
        src={foto}
        alt=""
        width={tamano}
        height={tamano}
        className={`shrink-0 rounded-full object-cover ${className}`}
        style={{ width: tamano, height: tamano }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold ${className}`}
      style={{ width: tamano, height: tamano, fontSize: Math.round(tamano * 0.34) }}
    >
      {iniciales(nombre)}
    </span>
  );
}
