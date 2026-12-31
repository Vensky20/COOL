import type { Metadata, Viewport } from "next";
import "@fontsource-variable/dm-sans";
import "@fontsource-variable/space-grotesk";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { MobileNav } from "@/components/NavLinks";
import { MobileHeader } from "@/components/MobileHeader";

export const metadata: Metadata = {
  title: { default: "COOL — Discover. Share. Create. Connect.", template: "%s — COOL" },
  description: "COOL réunit les personnes, les idées, les talents et les opportunités dans un même espace.",
};

export const viewport: Viewport = { themeColor: "#0d1a24", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <a href="#contenu" className="skip-link">Aller au contenu</a>
        <MobileHeader />
        <div className="app-shell">
          <Sidebar />
          {children}
        </div>
        <MobileNav />
      </body>
    </html>
  );
}
