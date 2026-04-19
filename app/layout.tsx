import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { Toaster } from "@/components/ui/sonner";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  title: "Psikiyatri Klinik Yönetimi - Randevu Takip Sistemi",
  description:
    "Psikiyatri kliniği için randevu yönetimi ve SMS hatırlatma sistemi. Randevu oluşturun, takip edin ve otomatik SMS hatırlatmaları gönderin.",
  keywords: ["psikiyatri", "randevu", "klinik", "sms", "hatırlatma"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full bg-gray-50/50">
        <div className="flex h-screen overflow-hidden">
          <Sidebar />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header />
            <main className="flex-1 overflow-y-auto">
              <div className="px-6 lg:px-8 py-6">{children}</div>
            </main>
          </div>
        </div>
        <Toaster position="top-right" richColors />
      </body>
    </html>
  );
}
