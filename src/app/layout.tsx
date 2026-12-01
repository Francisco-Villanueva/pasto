import type { Metadata, Viewport } from "next";
import { ToastProvider } from "@/components/ui";
import "@design/tokens/pasto.css";
import "@/styles/ui.css";
import "@/styles/motion.css";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "PASTO", template: "%s · PASTO" },
  description: "Viandas, burritos y complementos hechos en cocina propia.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // Por ahora la app usa solo el tema oscuro (carbon), sin selector. El selector y la
    // preferencia guardada siguen en components/ThemeToggle y lib/theme por si se vuelve a sumar.
    <html lang="es" data-theme="carbon">
      <body>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
