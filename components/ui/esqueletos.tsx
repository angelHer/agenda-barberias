/** Loading placeholders shared by loading.tsx files. Screen readers get one "Cargando…" status. */
export function EsqueletoLista({ filas = 5, alto = "h-16", encabezado = true }: { filas?: number; alto?: string; encabezado?: boolean }) {
  return (
    <div role="status" aria-live="polite" className="flex flex-1 flex-col gap-3 px-4 pt-5 pb-6">
      <span className="sr-only">Cargando…</span>
      {encabezado && (
        <>
          <div className="skeleton h-10 w-2/3" />
          <div className="skeleton h-4 w-1/3" />
        </>
      )}
      <div className="mt-2 flex flex-col gap-2.5">
        {Array.from({ length: filas }, (_, i) => (
          <div key={i} className={`skeleton ${alto} w-full`} />
        ))}
      </div>
    </div>
  );
}

export function EsqueletoHorarios() {
  return (
    <div role="status" aria-live="polite" className="flex flex-1 flex-col gap-4 px-4 pt-5 pb-6">
      <span className="sr-only">Cargando horarios…</span>
      <div className="skeleton h-6 w-1/2" />
      <div className="flex gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="skeleton h-16 flex-1" />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-2">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="skeleton h-12" />
        ))}
      </div>
    </div>
  );
}
