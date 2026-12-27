"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MapPin, Phone, Mail, Instagram, Clock } from "lucide-react";

export default function Footer() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="bg-slate-950 text-slate-300 mt-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="min-w-0">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold text-lg leading-tight">DIRO Badminton</p>
                <p className="text-xs text-slate-400">Sewa lapangan jadi mudah</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Platform booking lapangan badminton yang praktis, transparan, dan cepat untuk komunitas maupun pemain harian.
            </p>
            <p className="text-sm text-slate-400 mt-4 leading-relaxed">
              Jl. Olahraga No. 88, Kebayoran Baru,<br />Jakarta Selatan 12120
            </p>
          </div>

          <div className="min-w-0">
            <p className="text-white font-semibold mb-4">Layanan</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/#booking" className="hover:text-emerald-400 transition-colors">Sewa Lapangan</Link></li>
              <li><Link href="/cek-booking" className="hover:text-emerald-400 transition-colors">Cek Booking</Link></li>
              <li><span className="text-slate-400">Jadwal & Ketersediaan</span></li>
            </ul>
          </div>

          <div className="min-w-0">
            <p className="text-white font-semibold mb-4">Kebijakan</p>
            <ul className="space-y-2.5 text-sm">
              <li><span className="text-slate-400">Syarat & Ketentuan</span></li>
              <li><span className="text-slate-400">Kebijakan Privasi</span></li>
              <li><span className="text-slate-400">Reschedule & Pembatalan</span></li>
              <li><span className="text-slate-400">FAQ</span></li>
            </ul>
          </div>

          <div className="min-w-0">
            <p className="text-white font-semibold mb-4">Kontak</p>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span className="break-words">+62 812-3456-7890 (WhatsApp)</span>
              </li>
              <li className="flex items-start gap-3">
                <Mail className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span className="break-words">booking@dirobadminton.id</span>
              </li>
              <li className="flex items-start gap-3">
                <Instagram className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span>@diro.badminton</span>
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                <span>Setiap hari, 08.00 – 22.00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} DIRO Badminton. All rights reserved.</p>
          <p>Pembayaran aman & terkonfirmasi.</p>
        </div>
      </div>
    </footer>
  );
}
