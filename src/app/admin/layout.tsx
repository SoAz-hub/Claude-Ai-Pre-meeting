import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin · Claude AI – Pre-Class Discovery",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex min-h-dvh flex-col bg-canvas">{children}</div>;
}
