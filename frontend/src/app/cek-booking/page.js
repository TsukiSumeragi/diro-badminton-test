"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Search, Calendar, Clock, MapPin, Phone, User, Receipt, ArrowLeft, Loader2 } from "lucide-react";
import { formatDateID, formatIDR, getBookingsSnapshot, getBookingsServerSnapshot, subscribeBookings } from "@/lib/booking";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const emptySubscribe = () => () => {};
const getMountedSnapshot = () => true;
const getMountedServerSnapshot = () => false;

export default function CekBookingPage() {
  const [query, setQuery] = useState("");
  const [submitted, setSubmitted] = useState("");
  const [remote, setRemote] = useState(null);
  const [loading, setLoading] = useState(true);
  const localBookings = useSyncExternalStore(subscribeBookings, getBookingsSnapshot, getBookingsServerSnapshot);
  const mounted = useSyncExternalStore(emptySubscribe, getMountedSnapshot, getMountedServerSnapshot);

  useEffect(() => {
    const q = submitted.trim();
    let cancelled = false;
    (async () => {
      try {
        const r = await fetch(`${API_URL}/api/bookings${q ? `?q=${encodeURIComponent(q)}` : ""}`);
        if (!r.ok) throw new Error("fetch failed");
        const data = await r.json();
        if (!cancelled) setRemote(Array.isArray(data?.data) ? data.data : []);
      } catch {
        if (!cancelled) setRemote(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [submitted]);

  const source = Array.isArray(remote) ? remote : localBookings;
  const results = submitted
    ? source.filter((b) => {
        const q = submitted.toLowerCase();
        return (b.id || "").toLowerCase().includes(q) || (b.customerPhone || b.phone || "").toLowerCase().includes(q) || (b.customerName || b.name || "").toLowerCase().includes(q);
      })
    : source.slice(0, 3);

  const onSubmit = (e) => { e.preventDefault(); setLoading(true); setSubmitted(query.trim()); };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-12">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-slate-600 hover:text-slate-900 mb-6">
        <ArrowLeft className="w-4 h-4" /> Kembali ke beranda
      </Link>
      <div className="max-w-2xl">
        <p className="text-sm font-medium text-emerald-700 mb-1">Lacak reservasi</p>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Cek Booking</h1>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">Masukkan kode booking, no. HP, atau nama pemesan untuk melihat status reservasi Anda.</p>
      </div>

      <form onSubmit={onSubmit} className="mt-6 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-sm">
        <label className="block text-sm font-medium text-slate-700 mb-2">Kode booking / No. HP / Nama</label>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Contoh: DIRO-XXXX atau 0812..." className="w-full pl-9 pr-3 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm" />
          </div>
          <button type="submit" className="px-5 py-3 rounded-xl bg-slate-900 text-white font-semibold hover:bg-slate-800 transition-colors text-sm">Cari Booking</button>
        </div>
      </form>

      <div className="mt-8">
        <div className="flex items-center justify-between gap-3 mb-4">
          <h2 className="font-semibold text-slate-900">{submitted ? "Hasil pencarian" : "Booking terbaru"}</h2>
          {submitted && <button onClick={() => { setSubmitted(""); setQuery(""); setLoading(true); }} className="text-sm text-emerald-700 hover:text-emerald-800 font-medium">Reset</button>}
        </div>

        {!mounted || loading ? (
          <p className="text-sm text-slate-500 inline-flex items-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Memuat data...</p>
        ) : results.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3"><Receipt className="w-5 h-5 text-slate-500" /></div>
            <p className="font-medium text-slate-900">Booking tidak ditemukan</p>
            <p className="text-sm text-slate-500 mt-1">Coba periksa kode booking / no. HP, atau buat booking baru.</p>
            <Link href="/#booking" className="inline-flex mt-4 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700">Buat Booking</Link>
          </div>
        ) : (
          <div className="space-y-4">
            {results.map((b) => (
              <div key={b.id} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">Kode Booking</p>
                    <p className="font-mono font-semibold text-slate-900 break-all">{b.id}</p>
                  </div>
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${b.status === "Check-in" ? "bg-emerald-100 text-emerald-800" : b.status === "Lunas" ? "bg-sky-100 text-sky-800" : b.status === "Cancelled" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>
                    {b.status || "Pending"}
                  </span>
                </div>
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div className="flex items-start gap-2.5 min-w-0"><User className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /><div className="min-w-0"><p className="text-slate-500 text-xs">Pemesan</p><p className="font-medium text-slate-900 break-words">{b.customerName || b.name || "-"}</p></div></div>
                  <div className="flex items-start gap-2.5 min-w-0"><Phone className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /><div className="min-w-0"><p className="text-slate-500 text-xs">No. HP</p><p className="font-medium text-slate-900 break-words">{b.customerPhone || b.phone || "-"}</p></div></div>
                  <div className="flex items-start gap-2.5 min-w-0"><Calendar className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /><div className="min-w-0"><p className="text-slate-500 text-xs">Tanggal</p><p className="font-medium text-slate-900 break-words">{formatDateID(b.date)}</p></div></div>
                  <div className="flex items-start gap-2.5 min-w-0"><Clock className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /><div className="min-w-0"><p className="text-slate-500 text-xs">Jam</p><p className="font-medium text-slate-900">{b.time} WIB</p></div></div>
                  <div className="flex items-start gap-2.5 min-w-0 sm:col-span-2"><MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" /><div className="min-w-0"><p className="text-slate-500 text-xs">Lapangan</p><p className="font-medium text-slate-900 break-words">{b.courtName || b.court}</p></div></div>
                </div>
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-500">{b.paymentMethod || "Pembayaran online"}</span>
                  <span className="font-semibold text-emerald-700">{b.priceLabel || formatIDR(b.price)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
