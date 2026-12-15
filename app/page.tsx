import Link from "next/link";

export default function Inicio() {
  return (
    <main className="tema-cliente flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-[34px] leading-[1.12] font-bold tracking-[-0.025em]">Agenda de barbería</h1>
      <p className="max-w-sm text-muted">
        Para reservar, abre el link que te compartió tu barbería. Si trabajas en una barbería, entra a tu agenda.
      </p>
      <Link href="/login" className="flex h-14 items-center rounded-full bg-ink px-6 text-[17px] font-semibold text-white">
        Entrar como barbero
      </Link>
    </main>
  );
}
