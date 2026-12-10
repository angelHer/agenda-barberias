import Link from "next/link";

export default function NoEncontrado() {
  return (
    <main className="tema-cliente flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-extrabold">No encontramos esta página</h1>
      <p className="max-w-xs text-sm text-muted">Revisa que el link esté completo. Si te lo mandó tu barbería, pídele que te lo comparta de nuevo.</p>
      <Link href="/" className="text-sm font-semibold underline underline-offset-4">
        Ir al inicio
      </Link>
    </main>
  );
}
