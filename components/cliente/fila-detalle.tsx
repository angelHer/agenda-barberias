export function FilaDetalle({ etiqueta, valor, ultima = false }: { etiqueta: string; valor: string; ultima?: boolean }) {
  return (
    <div className={`flex min-h-[46px] items-center justify-between gap-3 text-sm ${ultima ? "" : "border-b border-[#EDE8DD]"}`}>
      <dt className="text-muted">{etiqueta}</dt>
      <dd className="text-right font-semibold">{valor}</dd>
    </div>
  );
}
