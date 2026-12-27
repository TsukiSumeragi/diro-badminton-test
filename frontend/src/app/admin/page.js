"use client";
import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { LayoutDashboard, CalendarCheck2, Banknote, Clock3, LogIn, RefreshCw, CheckCircle2, LogOut, Shield } from "lucide-react";
import { saveBookings, formatIDR, formatDateID, getBookingsSnapshot, getBookingsServerSnapshot, subscribeBookings } from "@/lib/booking";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const STATUS_FLOW = ["Pending", "Lunas", "Check-in"];
const emptySubscribe = () => () => {};
const getMountedSnapshot = () => true;
const getMountedServerSnapshot = () => false;

export default function AdminPage() {
  const [authed, setAuthed] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.sessionStorage.getItem("diro_admin") === "1";
  });
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [remoteBookings, setRemoteBookings] = useState([]);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const mounted = useSyncExternalStore(emptySubscribe, getMountedSnapshot, getMountedServerSnapshot);
  const localBookings = useSyncExternalStore(subscribeBookings, getBookingsSnapshot, getBookingsServerSnapshot);
  const bookings = API_URL ? remoteBookings : localBookings;

  const refreshRemote = useCallback(async () => {
    if (!API_URL) return;
    setLoadingRemote(true);
    try {
      const r = await fetch(`${API_URL}/api/bookings`);
      const data = await r.json();
      setRemoteBookings(Array.isArray(data?.data) ? data.data : []);
    } catch {
      setRemoteBookings([]);
    } finally {
      setLoadingRemote(false);
    }
  }, []);

  useEffect(() => { if (API_URL && authed) refreshRemote(); }, [authed, refreshRemote]);

  const stats = useMemo(() => {
    const total = bookings.length;
    const paid = bookings.filter((b) => b.status === "Lunas" || b.status === "Check-in");
    const revenue = paid.reduce((sum, b) => sum + (Number(b.price) || 0), 0);
    const checkedIn = bookings.filter((b) => b.status === "Check-in").length;
    return { total, revenue, checkedIn, pending: bookings.filter((b) => b.status === "Pending").length };
  }, [bookings]);

  const login = (e) => {
    e.preventDefault();
    if (pin.trim() === "admin123") {
      window.sessionStorage.setItem("diro_admin", "1");
      setAuthed(true);
      setError("");
      setPin("");
    } else {
      setError("PIN salah. Silakan coba lagi.");
    }
  };

  const logout = () => { window.sessionStorage.removeItem("diro_admin"); setAuthed(false); };

  const setStatus = async (id, status) => {
    if (API_URL) {
      try {
        await fetch(`${API_URL}/api/bookings/${encodeURIComponent(id)}/status`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status }),
        });
        await refreshRemote();
      } catch { /* ignore */ }
      return;
    }
    const next = bookings.map((b) => (b.id === id ? { ...b, status } : b));
    saveBookings(next);
    window.dispatchEvent(new Event("diro-bookings"));
  };

  const cycleStatus = (b) => {
    const idx = STATUS_FLOW.indexOf(b.status);
    const next = STATUS_FLOW[(idx + 1) % STATUS_FLOW.length] || "Lunas";
    setStatus(b.id, next);
  };

  if (!mounted) return <div className="min-h-screen bg-slate-100 flex items-center justify-center text-sm text-slate-500">Memuat dashboard...</div>;

  if (!authed) {
    return (
      <div className="min-h-screen bg-slate-100 px-4 py-10 flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center mb-4"><Shield className="w-6 h-6" /></div>
          <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">DIRO Badminton</p>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">Admin Panel</h1>
          <p className="text-sm text-slate-600 mt-2 leading-relaxed">Masuk untuk mengelola booking, pembayaran, dan check-in lapangan.</p>
          <form onSubmit={login} className="mt-6 space-y-3">
            <label className="block">
              <span className="text-sm font-medium text-slate-700 mb-1.5 block">PIN Admin</span>
              <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="Masukkan PIN" className="w-full px-3.5 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm" />
            </label>
            {error && <p className="text-sm text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">{error}</p>}
            <button type="submit" className="w-full inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 rounded-xl transition-colors">
              <LogIn className="w-4 h-4" /> Masuk
            </button>
          </form>
          <p className="text-xs text-slate-400 mt-5">Akses internal pengelola venue.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-500 flex items-center justify-center shrink-0"><LayoutDashboard className="w-4 h-4 text-white" /></div>
            <div className="min-w-0">
              <p className="font-semibold leading-tight truncate">DIRO Badminton</p>
              <p className="text-xs text-slate-300 truncate">Admin Panel</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" className="px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-white/10 transition-colors">Lihat Website</Link>
            <button onClick={logout} className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium bg-white/10 hover:bg-white/15 transition-colors">
              <LogOut className="w-4 h-4" /> Keluar
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-start justify-between gap-4 mb-6 flex-wrap">
          <div className="min-w-0">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Dashboard</h1>
            <p className="text-sm text-slate-600 mt-1">Ringkasan operasional dan transaksi booking.</p>
          </div>
          <button onClick={() => (API_URL ? refreshRemote() : window.dispatchEvent(new Event("diro-bookings")))} className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50">
            <RefreshCw className={`w-4 h-4 ${loadingRemote ? "animate-spin" : ""}`} /> Refresh
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3"><p className="text-sm text-slate-500">Total Booking</p><CalendarCheck2 className="w-5 h-5 text-emerald-600" /></div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{stats.total}</p>
            <p className="text-xs text-slate-500 mt-1">Semua transaksi</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3"><p className="text-sm text-slate-500">Pendapatan Lunas</p><Banknote className="w-5 h-5 text-emerald-600" /></div>
            <p className="text-2xl font-bold text-slate-900 mt-3 break-words">{formatIDR(stats.revenue)}</p>
            <p className="text-xs text-slate-500 mt-1">Lunas & check-in</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3"><p className="text-sm text-slate-500">Sudah Check-in</p><CheckCircle2 className="w-5 h-5 text-emerald-600" /></div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{stats.checkedIn}</p>
            <p className="text-xs text-slate-500 mt-1">Pelanggan hadir</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3"><p className="text-sm text-slate-500">Menunggu</p><Clock3 className="w-5 h-5 text-amber-500" /></div>
            <p className="text-2xl font-bold text-slate-900 mt-3">{stats.pending}</p>
            <p className="text-xs text-slate-500 mt-1">Perlu tindak lanjut</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-5 sm:px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <h2 className="font-semibold text-slate-900">Transaksi booking</h2>
              <p className="text-xs text-slate-500 mt-0.5">Daftar transaksi terbaru.</p>
            </div>
            <span className="text-xs text-slate-500">{bookings.length} data</span>
          </div>
          {bookings.length === 0 ? (
            <div className="p-10 text-center">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-3"><CalendarCheck2 className="w-5 h-5 text-slate-400" /></div>
              <p className="font-medium text-slate-900">Belum ada transaksi</p>
              <p className="text-sm text-slate-500 mt-1">Booking baru akan muncul di sini secara otomatis.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm min-w-[760px]">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="text-left font-semibold px-5 py-3">Kode</th>
                    <th className="text-left font-semibold px-4 py-3">Pelanggan</th>
                    <th className="text-left font-semibold px-4 py-3">Jadwal</th>
                    <th className="text-left font-semibold px-4 py-3">Lapangan</th>
                    <th className="text-left font-semibold px-4 py-3">Total</th>
                    <th className="text-left font-semibold px-4 py-3">Metode</th>
                    <th className="text-left font-semibold px-4 py-3">Status</th>
                    <th className="text-left font-semibold px-4 py-3">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((b) => (
                    <tr key={b.id} className="border-t border-slate-100 align-top">
                      <td className="px-5 py-3 font-mono text-xs text-slate-800 break-all">{b.id}</td>
                      <td className="px-4 py-3 min-w-[180px]">
                        <p className="font-medium text-slate-900 break-words">{b.customerName || b.name || "-"}</p>
                        <p className="text-xs text-slate-500 break-words">{b.customerPhone || b.phone || "-"}</p>
                      </td>
                      <td className="px-4 py-3 min-w-[150px]">
                        <p className="text-slate-900">{formatDateID(b.date)}</p>
                        <p className="text-xs text-slate-500">{b.time} WIB</p>
                      </td>
                      <td className="px-4 py-3 min-w-[180px] text-slate-700 break-words">{b.courtName || b.court}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700 whitespace-nowrap">{b.priceLabel || formatIDR(b.price)}</td>
                      <td className="px-4 py-3 text-slate-600 min-w-[120px] break-words">{b.paymentMethod || "Online"}</td>
                      <td className="px-4 py-3">
                        <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${b.status === "Check-in" ? "bg-emerald-100 text-emerald-800" : b.status === "Lunas" ? "bg-sky-100 text-sky-800" : b.status === "Cancelled" ? "bg-rose-100 text-rose-800" : "bg-amber-100 text-amber-800"}`}>
                          {b.status || "Pending"}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <button onClick={() => cycleStatus(b)} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50">
                          Ubah Status
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
