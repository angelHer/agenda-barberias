import type { Metadata } from "next";
import { NavegacionPanel } from "@/components/barbero/navegacion-panel";
import { contextoPanel } from "@/lib/panel/contexto";

export const metadata: Metadata = { title: { default: "Agenda", template: "%s · Agenda" }, robots: { index: false } };

export default async function LayoutPanel({ children }: LayoutProps<"/app">) {
  const ctx = await contextoPanel();
  return (
    <div className="tema-barbero min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[720px] flex-col">
        <div className="flex flex-1 flex-col">{children}</div>
        <NavegacionPanel esDueno={ctx.rol === "dueno"} />
      </div>
    </div>
  );
}
