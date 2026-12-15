export function FilaDetalle({ etiqueta, valor, ultima = false }: { etiqueta: string; valor: string; ultima?: boolean }) {
  return (
    <div className={`flex min-h-11 items-center justify-between gap-3 py-2 pr-4 text-[17px] ${ultima ? "" : "border-b border-line"}`}>
      <dt>{etiqueta}</dt>
      <dd className="text-right text-muted">{valor}</dd>
    </div>
  );
}
