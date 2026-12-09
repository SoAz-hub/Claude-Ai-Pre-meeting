import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"], display: "swap" });

export const metadata: Metadata = {
  title: "Claude AI – Penerokaan Pra-Kelas | Claude Smart Circle",
  description: "Kongsi sedikit tentang diri anda sebelum sesi pembelajaran Claude AI supaya kami dapat menyesuaikannya untuk anda.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#101B35", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ms" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
