"use client";

import { usePathname } from "next/navigation";
import { Bell } from "lucide-react";

const pageTitles: Record<string, string> = {
  "/": "Dashboard",
  "/appointments": "Randevular",
  "/appointments/new": "Yeni Randevu",
  "/settings": "Ayarlar",
};

export function Header() {
  const pathname = usePathname();

  const getTitle = () => {
    if (pageTitles[pathname]) return pageTitles[pathname];
    if (pathname.match(/^\/appointments\/[^/]+\/edit$/)) return "Randevu Düzenle";
    if (pathname.match(/^\/appointments\/[^/]+$/)) return "Randevu Detayı";
    return "Dashboard";
  };

  return (
    <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200/50">
      <div className="flex items-center justify-between px-6 lg:px-8 h-16">
        <div className="flex items-center gap-4">
          {/* Spacer for mobile hamburger menu */}
          <div className="w-8 lg:hidden" />
          <h2 className="text-xl font-bold text-gray-900">{getTitle()}</h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            className="relative p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-all"
            aria-label="Bildirimler"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-blue-500 ring-2 ring-white" />
          </button>
        </div>
      </div>
    </header>
  );
}
