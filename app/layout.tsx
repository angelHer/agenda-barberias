import type { Metadata, Viewport } from "next";
import { Archivo, Inter } from "next/font/google";
import { AvisoSinConexion } from "@/components/ui/aviso-sin-conexion";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], weight: ["400", "500", "600"] });
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], weight: ["600", "800"] });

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
  themeColor: "#16181D",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${inter.variable} ${archivo.variable} h-full`}>
      <body className="min-h-full">
        <AvisoSinConexion />
        {children}
      </body>
    </html>
  );
}
