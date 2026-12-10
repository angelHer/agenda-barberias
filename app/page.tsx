import Link from "next/link";

export default function Inicio() {
  return (
    <main className="tema-cliente flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <h1 className="text-3xl font-extrabold">Agenda de barbería</h1>
      <p className="max-w-sm text-muted">
        Para reservar, abre el link que te compartió tu barbería. Si trabajas en una barbería, entra a tu agenda.
      </p>
      <Link href="/login" className="flex h-14 items-center rounded-[14px] bg-ink px-6 font-semibold text-bone">
        Entrar como barbero
      </Link>
    </main>
  );
}
