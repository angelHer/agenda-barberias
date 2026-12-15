import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { AvisoSinConexion } from "@/components/ui/aviso-sin-conexion";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  title: { default: "Agenda de barbería", template: "%s · Agenda de barbería" },
  description: "Reserva tu corte en segundos y consulta tu historial.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Agenda", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F2F2F7",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${inter.variable} h-full`}>
      <body className="min-h-full">
        <AvisoSinConexion />
        {children}
      </body>
    </html>
  );
}
