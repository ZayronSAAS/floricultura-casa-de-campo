import type { Metadata, Viewport } from "next";
import { Playfair_Display, DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";
import Sidebar from "@/components/layout/Sidebar";
import BottomNav from "@/components/layout/BottomNav";

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: process.env.NEXT_PUBLIC_NOME_FLORICULTURA ?? "Floricultura",
  description: "Sistema de controle de pedidos",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${playfair.variable} ${dmSans.variable} h-full`}
    >
      <body className="h-full flex bg-[#fdfaf7] font-[family-name:var(--font-dm-sans)]">
        <Sidebar />
        {/* pb-20 on mobile to account for bottom nav */}
        <main className="flex-1 overflow-auto pb-20 md:pb-0">{children}</main>
        <BottomNav />
        <Toaster richColors position="top-right" />
      </body>
    </html>
  );
}
