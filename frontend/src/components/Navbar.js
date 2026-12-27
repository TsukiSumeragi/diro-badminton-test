"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin } from "lucide-react";

export default function Navbar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <nav className="bg-white/95 backdrop-blur border-b border-slate-200 px-4 sm:px-6 py-4 sticky top-0 z-30">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-600 flex items-center justify-center shrink-0 shadow-sm">
            <MapPin className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="text-base sm:text-lg font-semibold tracking-tight text-slate-900 truncate leading-tight">DIRO Badminton</p>
            <p className="text-[11px] text-slate-500 truncate">Platform sewa lapangan</p>
          </div>
        </Link>
        <div className="flex items-center gap-1 sm:gap-2 text-sm font-medium">
          <Link href="/#booking" className="px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">Sewa Lapangan</Link>
          <Link href="/cek-booking" className="px-3 py-2 rounded-lg text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors">Cek Booking</Link>
        </div>
      </div>
    </nav>
  );
}
