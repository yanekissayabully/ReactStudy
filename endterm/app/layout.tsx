import type { Metadata, Viewport } from "next";
import { Manrope, Unbounded } from "next/font/google";
import type { ReactNode } from "react";
import { NavBar } from "@/components/layout/NavBar";
import { Providers } from "@/components/layout/Providers";
import { PwaProvider } from "@/components/layout/PwaProvider";
import "@/styles/globals.css";

const body = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-body" });
const display = Unbounded({ subsets: ["latin", "cyrillic"], variable: "--font-display" });

export const metadata: Metadata = {
  title: { default: "BOO! Ghost Agency", template: "%s · BOO!" },
  description: "Hire ghosts, register places and run nights of horror.",
  manifest: "/manifest.json",
  icons: { apple: "/icons/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "BOO!", statusBarStyle: "black-translucent" },
};

export const viewport: Viewport = { themeColor: "#0b0816" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>
        <Providers>
          <PwaProvider />
          <NavBar />
          <main className="container">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
