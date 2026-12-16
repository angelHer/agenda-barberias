/** Shared class strings (iOS-style grouped UI) so both themes keep 44px+ targets and consistent radii. */
export const btnPrimarioCliente =
  "flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-ink px-5 text-[17px] font-semibold tracking-[-0.01em] text-white transition-opacity disabled:opacity-50 aria-disabled:opacity-50";
export const btnSecundarioCliente =
  "flex h-[50px] w-full items-center justify-center gap-2 rounded-full bg-acento-suave px-4 text-[17px] font-semibold tracking-[-0.01em] text-acento";
export const btnTextoPeligro = "flex h-11 w-full items-center justify-center text-[17px] text-peligro";
export const inputCliente =
  "h-[52px] w-full rounded-xl border-2 border-surface bg-surface px-4 text-[17px] text-black outline-none placeholder:text-soft focus:border-acento";
/** Large title (34px) used at the top of each screen. */
export const tituloGrande = "text-[34px] leading-[1.12] font-bold tracking-[-0.025em]";
export const etiquetaPaso = "text-[13px] font-medium text-muted";
/** Uppercase header above a grouped list. */
export const seccionCliente = "seccion text-muted";
export const seccionBarbero = "seccion text-night-muted";
/** Grouped list container; children separate with `divide-y` or `border-b`. */
export const grupoCliente = "overflow-hidden rounded-xl bg-surface";
export const grupoBarbero = "overflow-hidden rounded-xl bg-night-card";

export const btnPrimarioBarbero =
  "flex h-[50px] items-center justify-center gap-2 rounded-full bg-white px-5 text-[17px] font-semibold tracking-[-0.01em] text-black transition-opacity disabled:opacity-50";
export const btnSecundarioBarbero =
  "flex h-[50px] items-center justify-center gap-2 rounded-full bg-night-card px-4 text-[17px] font-semibold text-acento-noche";
/** Raised fill (#2C2C2E) so the field stays visible both on the black page and inside #1C1C1E cards. */
export const inputBarbero =
  "h-12 w-full rounded-xl border-2 border-night-line-2 bg-night-line-2 px-4 text-[17px] text-night-text outline-none placeholder:text-night-muted focus:border-acento-noche";
export const tarjetaBarbero = "rounded-xl bg-night-card";
/** Segmented control (Día/Semana, Atendido/No vino). */
export const segmentoBarbero = "flex rounded-[9px] bg-night-card p-0.5";
export const segmentoOpcion =
  "flex h-8 flex-1 items-center justify-center rounded-[7px] text-[13px] font-semibold text-white";
export const segmentoActivo = "bg-night-segmento";
