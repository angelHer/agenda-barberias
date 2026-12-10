import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { barberiaPorSlug } from "@/lib/datos/barberia";

export async function generateMetadata({ params }: LayoutProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const barberia = await barberiaPorSlug(slug);
  return barberia
    ? {
        title: { default: barberia.nombre, template: `%s · ${barberia.nombre}` },
        manifest: `/${slug}/manifest.webmanifest`,
        appleWebApp: { capable: true, title: barberia.nombre, statusBarStyle: "default" },
      }
    : {};
}

export default async function LayoutCliente({ children, params }: LayoutProps<"/[slug]">) {
  const { slug } = await params;
  const barberia = await barberiaPorSlug(slug);
  if (!barberia) notFound();
  return (
    <div className="tema-cliente min-h-dvh">
      <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col">{children}</div>
    </div>
  );
}
