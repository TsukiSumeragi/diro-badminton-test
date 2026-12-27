"use client";
import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import {
  Calendar, Clock, MapPin, CheckCircle, CreditCard, Loader2, Info, ArrowRight, ShieldCheck,
  User, Phone, QrCode, Building2, Wallet, Copy, X, Timer, Receipt, Search, Sparkles, ChevronDown, BadgeCheck,
} from "lucide-react";
import {
  COURTS, todayStr, formatIDR, isPrimeTime, getPrice, formatCountdown, makeBookingCode, addBooking, formatDateID,
} from "@/lib/booking";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "";
const FALLBACK_TIMES = ["08:00","09:00","10:00","11:00","12:00","13:00","14:00","15:00","16:00","17:00","18:00","19:00","20:00","21:00","22:00"];

const PAYMENT_METHODS = [
  { id: "qris", label: "QRIS", icon: QrCode, note: "Scan dari semua bank & e-wallet" },
  { id: "va", label: "Virtual Account", icon: Building2, note: "BCA / Mandiri / BRI" },
  { id: "ewallet", label: "E-Wallet", icon: Wallet, note: "GoPay / OVO / DANA" },
];
const VA_BANKS = [
  { id: "bca", label: "BCA", number: "8808123456789012" },
  { id: "mandiri", label: "Mandiri", number: "8950801234567890" },
  { id: "bri", label: "BRI", number: "2621501234567890" },
];
const EWALLETS = [{ id: "gopay", label: "GoPay" }, { id: "ovo", label: "OVO" }, { id: "dana", label: "DANA" }];
const COURT_TYPES = ["Semua Tipe", "Vinyl BWF", "Parquet Kayu", "VIP"];

function QrisMock({ amount }) {
  const size = 21;
  const cells = [];
  let seed = amount || 65000;
  const rand = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % 100; };
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inFinder = (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);
      let filled;
      if (inFinder) {
        const inOuter = x===0||y===0||x===6||y===6||x===size-7||y===size-7||x===size-1||y===size-1||(y===0&&x<7)||(y===6&&x<7)||(x===0&&y<7)||(x===6&&y<7)||(y===0&&x>=size-7)||(y===6&&x>=size-7)||(x===size-7&&y<7)||(x===size-1&&y<7)||(y===size-7&&x<7)||(y===size-1&&x<7)||(x===0&&y>=size-7)||(x===6&&y>=size-7);
        const inInner = (x>=2&&x<=4&&y>=2&&y<=4)||(x>=size-5&&x<=size-3&&y>=2&&y<=4)||(x>=2&&x<=4&&y>=size-5&&y<=size-3);
        filled = inOuter || inInner;
      } else {
        filled = rand() > 52;
      }
      if (filled) cells.push({ x, y });
    }
  }
  const cell = 6; const pad = 10; const dim = size * cell + pad * 2;
  return (
    <svg width={dim} height={dim} viewBox={`0 0 ${dim} ${dim}`} className="mx-auto block max-w-full h-auto" aria-label="Kode QRIS">
      <rect width={dim} height={dim} rx="10" fill="#ffffff" />
      {cells.map((c, i) => (<rect key={i} x={pad + c.x * cell} y={pad + c.y * cell} width={cell} height={cell} fill="#0f172a" />))}
    </svg>
  );
}

export default function Home() {
  const [date, setDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [times, setTimes] = useState([]);
  const [slotsError, setSlotsError] = useState("");
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("qris");
  const [selectedBank, setSelectedBank] = useState("bca");
  const [selectedWallet, setSelectedWallet] = useState("gopay");
  const [countdown, setCountdown] = useState(15 * 60);
  const [copied, setCopied] = useState("");
  const [filterType, setFilterType] = useState("Semua Tipe");
  const [searchDate, setSearchDate] = useState("");

  useEffect(() => { const t = todayStr(); setDate(t); setSearchDate(t); }, []);

  useEffect(() => {
    fetch(`${API_URL}/api/slots`)
      .then((res) => { if (!res.ok) throw new Error("Failed"); return res.json(); })
      .then((data) => { const t = Array.isArray(data.times) && data.times.length ? data.times : FALLBACK_TIMES; setTimes(t); setSlotsError(""); })
      .catch((err) => { console.error(err); setTimes(FALLBACK_TIMES); setSlotsError("Menampilkan jadwal default. Silakan coba lagi jika pilihan belum sesuai."); });
  }, []);

  useEffect(() => {
    if (!showPayment) return;
    setCountdown(15 * 60);
    const id = setInterval(() => setCountdown((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [showPayment]);

  const selectedPrice = useMemo(() => getPrice(selectedCourt, selectedTime), [selectedCourt, selectedTime]);
  const prime = useMemo(() => isPrimeTime(selectedTime), [selectedTime]);
  const filteredCourts = useMemo(() => COURTS.filter((c) => filterType === "Semua Tipe" || c.type === filterType), [filterType]);
  const canOpenPayment = Boolean(date && selectedTime && selectedCourt && customerName.trim() && customerPhone.trim() && !loading);

  const applySearch = () => {
    const d = searchDate || todayStr();
    setDate(d);
    setSelectedTime("");
    const el = document.getElementById("booking");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const pickCourt = (court) => {
    setSelectedCourt(court);
    const el = document.getElementById("order-panel");
    if (el && window.innerWidth < 1024) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const openPayment = () => { if (!canOpenPayment) return; setShowPayment(true); setCopied(""); };

  const copyText = async (text, key) => {
    try { await navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(""), 1500); }
    catch { setCopied(""); }
  };

  const confirmPaid = async () => {
    if (!canOpenPayment || loading) return;
    setLoading(true);
    const bookingCode = makeBookingCode();
    const base = {
      id: bookingCode,
      date,
      time: selectedTime,
      courtId: selectedCourt.id,
      courtName: selectedCourt.name,
      courtShort: selectedCourt.shortName,
      courtImage: selectedCourt.image,
      price: selectedPrice,
      priceLabel: formatIDR(selectedPrice),
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      paymentMethod: paymentMethod === "qris" ? "QRIS" : paymentMethod === "va" ? `VA ${VA_BANKS.find((b) => b.id === selectedBank)?.label || ""}` : `E-Wallet ${EWALLETS.find((w) => w.id === selectedWallet)?.label || ""}`,
      status: "Lunas",
      createdAt: new Date().toISOString(),
    };
    try {
      const res = await fetch(`${API_URL}/api/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time: selectedTime,
          court: selectedCourt.name,
          name: customerName.trim(),
          phone: customerPhone.trim(),
          paymentMethod: base.paymentMethod,
          price: selectedPrice,
        }),
      });
      if (!res.ok) throw new Error("Booking failed");
      const data = await res.json();
      const finalBooking = { ...base, id: data?.data?.id || bookingCode, status: "Lunas" };
      addBooking(finalBooking);
      setResult(finalBooking);
      setShowPayment(false);
    } catch (err) {
      console.error(err);
      const finalBooking = { ...base, status: "Lunas", offline: true };
      addBooking(finalBooking);
      setResult(finalBooking);
      setShowPayment(false);
    } finally {
      setLoading(false);
    }
  };

  const resetBooking = () => {
    const t = todayStr();
    setDate(t); setSearchDate(t); setSelectedTime(""); setSelectedCourt(null);
    setCustomerName(""); setCustomerPhone(""); setResult(null); setShowPayment(false);
    setPaymentMethod("qris"); setCountdown(15 * 60); setFilterType("Semua Tipe");
  };
  if (result) {
    return (
      <div className="min-h-[70vh] bg-[radial-gradient(ellipse_at_top,_#ecfdf5_0%,_#f8fafc_45%,_#f8fafc_100%)] flex items-center justify-center px-4 sm:px-6 py-12">
        <div className="bg-white p-6 sm:p-8 rounded-3xl shadow-xl shadow-emerald-900/5 border border-emerald-100 max-w-lg w-full">
          <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-emerald-600" />
          </div>
          <p className="text-center text-sm font-medium text-emerald-700 mb-1">Pembayaran berhasil</p>
          <h2 className="text-2xl font-bold text-center text-slate-900 tracking-tight">E-Receipt Booking</h2>
          <p className="text-center text-slate-500 text-sm mt-2 mb-6 break-words">
            Kode Booking: <span className="font-mono font-semibold text-slate-800">{result.id}</span>
          </p>
          <div className="relative h-44 sm:h-52 w-full rounded-2xl overflow-hidden mb-5 bg-slate-100">
            <Image src={result.courtImage} alt={result.courtName} fill className="object-cover" sizes="(max-width: 640px) 100vw, 480px" />
          </div>
          <div className="bg-slate-50 border border-slate-100 p-4 sm:p-5 rounded-2xl space-y-3 text-sm">
            <div className="flex justify-between gap-4"><span className="text-slate-500 shrink-0">Nama</span><span className="font-semibold text-slate-900 text-right break-words min-w-0">{result.customerName}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500 shrink-0">No. HP</span><span className="font-semibold text-slate-900 text-right break-words">{result.customerPhone}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500 shrink-0">Tanggal</span><span className="font-semibold text-slate-900 text-right break-words">{formatDateID(result.date)}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500 shrink-0">Jam</span><span className="font-semibold text-slate-900 text-right">{result.time} WIB</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500 shrink-0">Lapangan</span><span className="font-semibold text-slate-900 text-right break-words min-w-0">{result.courtName}</span></div>
            <div className="flex justify-between gap-4"><span className="text-slate-500 shrink-0">Metode</span><span className="font-semibold text-slate-900 text-right break-words min-w-0">{result.paymentMethod}</span></div>
            <div className="flex justify-between gap-4 text-emerald-700 font-semibold border-t border-slate-200 pt-3 mt-3">
              <span className="shrink-0">Status</span><span className="text-right">LUNAS · {result.priceLabel}</span>
            </div>
          </div>
          <p className="text-xs text-slate-500 mt-4 text-center leading-relaxed">
            Simpan / screenshot e-receipt ini sebagai bukti booking Anda.{result.offline ? " (Tersimpan sementara di perangkat ini karena koneksi server sedang terganggu.)" : ""}
          </p>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a href="/cek-booking" className="w-full py-3 rounded-xl border border-slate-200 text-slate-800 font-medium hover:bg-slate-50 transition-colors text-center text-sm">Cek Booking</a>
            <button onClick={resetBooking} className="w-full py-3 rounded-xl bg-slate-900 text-white font-medium hover:bg-slate-800 transition-colors text-sm">Buat Booking Baru</button>
          </div>
        </div>
      </div>
    );
  }

  const activeVa = VA_BANKS.find((b) => b.id === selectedBank) || VA_BANKS[0];
  return (
    <div className="bg-slate-50 text-slate-900">
      <section className="bg-[radial-gradient(ellipse_at_top_left,_#d1fae5_0%,_#f8fafc_45%,_#f8fafc_100%)] border-b border-emerald-100/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-white/80 border border-emerald-100 px-3 py-1.5 rounded-full mb-4">
              <Sparkles className="w-3.5 h-3.5" /> Booking lapangan badminton, tanpa ribet
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-slate-900 leading-tight">
              Sewa lapangan badminton <span className="text-emerald-700">di DIRO</span>
            </h1>
            <p className="mt-4 text-slate-600 text-sm sm:text-base leading-relaxed max-w-2xl">
              Pilih lapangan sesuai gaya mainmu, cek jadwal real-time, selesaikan pembayaran, dan langsung dapat kode booking.
            </p>
          </div>

          <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm p-3 sm:p-4">
            <div className="grid grid-cols-1 md:grid-cols-[1.1fr_1fr_auto] gap-3 items-end">
              <label className="block min-w-0">
                <span className="text-xs font-semibold text-slate-600 mb-1.5 block">Tipe Lapangan</span>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="w-full pl-9 pr-9 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm text-slate-900 appearance-none"
                  >
                    {COURT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                </div>
              </label>
              <label className="block min-w-0">
                <span className="text-xs font-semibold text-slate-600 mb-1.5 block">Tanggal Main</span>
                <div className="relative">
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="date"
                    min={todayStr()}
                    value={searchDate}
                    onChange={(e) => setSearchDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-sm text-slate-900"
                  />
                </div>
              </label>
              <button onClick={applySearch} className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-xl transition-colors">
                <Search className="w-4 h-4" /> Cari Jadwal
              </button>
            </div>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1"><BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />Harga transparan</span>
              <span className="inline-flex items-center gap-1"><BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />Konfirmasi instan</span>
              <span className="inline-flex items-center gap-1"><BadgeCheck className="w-3.5 h-3.5 text-emerald-600" />Bisa pilih jam prime/reguler</span>
            </div>
          </div>
        </div>
      </section>

      <main id="booking" className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 scroll-mt-24">
        <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
          <div className="min-w-0">
            <p className="text-sm font-medium text-emerald-700 mb-1">Pilih lapangan favoritmu</p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">Daftar lapangan & harga riil</h2>
            <p className="text-slate-600 mt-2 text-sm">Harga per jam (IDR). Prime time berlaku 17.00–22.00.</p>
          </div>
          <div className="text-sm text-slate-500 bg-white border border-slate-200 rounded-lg px-3 py-2">
            Tanggal dipilih: <span className="font-medium text-slate-800">{formatDateID(date)}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          {filteredCourts.map((c) => {
            const active = selectedCourt?.id === c.id;
            const displayPrice = selectedTime ? getPrice(c, selectedTime) : c.dayPrice;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => pickCourt(c)}
                className={`text-left bg-white rounded-2xl border overflow-hidden shadow-sm transition-all hover:shadow-md min-w-0 ${active ? "border-emerald-500 ring-2 ring-emerald-500/20" : "border-slate-200 hover:border-emerald-200"}`}
              >
                <div className="relative h-40 bg-slate-100">
                  <Image src={c.image} alt={c.name} fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw" />
                  <div className="absolute top-3 left-3 flex gap-2">
                    <span className={`text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full ${c.badge === "VIP" ? "bg-emerald-600 text-white" : "bg-white/95 text-slate-800"}`}>{c.badge}</span>
                  </div>
                  {active && <span className="absolute top-3 right-3 bg-emerald-600 text-white text-[10px] font-bold px-2 py-1 rounded-full">Dipilih</span>}
                </div>
                <div className="p-4">
                  <p className="font-semibold text-slate-900 text-sm leading-snug break-words">{c.name}</p>
                  <p className="text-xs text-slate-500 mt-1">{c.surface}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {c.facilities.slice(0, 3).map((f) => (
                      <span key={f} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">{f}</span>
                    ))}
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[11px] text-slate-500">{selectedTime ? (prime ? "Harga prime" : "Harga reguler") : "Mulai dari"}</p>
                      <p className="font-bold text-emerald-700">{formatIDR(displayPrice)}<span className="text-xs font-medium text-slate-500">/jam</span></p>
                    </div>
                    <span className="text-xs font-medium text-slate-700 inline-flex items-center gap-1 shrink-0">Pilih <ArrowRight className="w-3.5 h-3.5" /></span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
        {filteredCourts.length === 0 && (
          <div className="mb-8 bg-white border border-slate-200 rounded-2xl p-6 text-sm text-slate-600">Tidak ada lapangan untuk filter ini. Coba pilih tipe lain.</div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-3 space-y-5">
            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0"><Clock className="w-4 h-4" /></div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Langkah 1</p>
                  <h3 className="text-base font-semibold text-slate-900">Pilih jam main</h3>
                  <p className="text-sm text-slate-500 mt-0.5">Jam 17.00 ke atas dihitung tarif prime time.</p>
                </div>
              </div>
              {slotsError && <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2 mb-3">{slotsError}</p>}
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-5 gap-2.5">
                {times.map((t) => {
                  const primeSlot = isPrimeTime(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => date && setSelectedTime(t)}
                      disabled={!date}
                      className={`py-2.5 px-2 text-sm font-medium rounded-xl border transition-all ${selectedTime === t ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" : "bg-white text-slate-700 border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 disabled:hover:bg-white disabled:hover:border-slate-200"}`}
                    >
                      <span className="block">{t}</span>
                      {primeSlot && <span className={`block text-[10px] mt-0.5 ${selectedTime === t ? "text-emerald-100" : "text-amber-600"}`}>Prime</span>}
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0"><User className="w-4 h-4" /></div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Langkah 2</p>
                  <h3 className="text-base font-semibold text-slate-900">Data pemesan</h3>
                  <p className="text-sm text-slate-500 mt-0.5">Untuk ditampilkan pada e-receipt & daftar admin.</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block min-w-0">
                  <span className="text-sm font-medium text-slate-700 mb-1.5 block">Nama</span>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Nama lengkap" className="w-full pl-9 pr-3 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-slate-900 text-sm" />
                  </div>
                </label>
                <label className="block min-w-0">
                  <span className="text-sm font-medium text-slate-700 mb-1.5 block">No. HP / WhatsApp</span>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input type="tel" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} placeholder="08xxxxxxxxxx" className="w-full pl-9 pr-3 py-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none text-slate-900 text-sm" />
                  </div>
                </label>
              </div>
            </section>

            {selectedCourt && (
              <section className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0"><Info className="w-4 h-4" /></div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Detail lapangan dipilih</p>
                    <h3 className="text-base font-semibold text-slate-900 break-words">{selectedCourt.name}</h3>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-[200px_1fr] gap-4 items-start">
                  <div className="relative h-44 sm:h-36 w-full rounded-xl overflow-hidden bg-slate-200">
                    <Image src={selectedCourt.image} alt={selectedCourt.name} fill className="object-cover" sizes="(max-width: 640px) 100vw, 200px" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm text-slate-600 leading-relaxed break-words">{selectedCourt.desc}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {selectedCourt.facilities.map((f) => <span key={f} className="text-[11px] px-2 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-100">{f}</span>)}
                    </div>
                    <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5">
                        <p className="text-slate-500">Reguler (08.00–16.00)</p>
                        <p className="font-semibold text-slate-800 mt-0.5">{formatIDR(selectedCourt.dayPrice)}/jam</p>
                      </div>
                      <div className="bg-amber-50 border border-amber-100 rounded-lg p-2.5">
                        <p className="text-amber-700">Prime (17.00–22.00)</p>
                        <p className="font-semibold text-amber-900 mt-0.5">{formatIDR(selectedCourt.primePrice)}/jam</p>
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </div>

          <div className="lg:col-span-2" id="order-panel">
            <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 shadow-sm lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Ringkasan pesanan</p>
              <h3 className="text-lg font-semibold text-slate-900 mt-1">Ringkasan booking</h3>
              <div className="mt-5 space-y-4 text-sm">
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100"><span className="text-slate-500">Tanggal</span><span className="font-medium text-slate-900 text-right break-words">{formatDateID(date)}</span></div>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100"><span className="text-slate-500">Jam</span><span className="font-medium text-slate-900 text-right">{selectedTime ? `${selectedTime} WIB` : "Pilih jam"}</span></div>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100"><span className="text-slate-500">Lapangan</span><span className="font-medium text-slate-900 text-right break-words min-w-0">{selectedCourt?.name || "Pilih lapangan"}</span></div>
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100"><span className="text-slate-500">Tarif</span><span className="font-medium text-slate-900 text-right">{selectedTime ? (prime ? "Prime time" : "Reguler") : "—"}</span></div>
                <div className="flex items-start justify-between gap-4"><span className="text-slate-700 font-medium">Total</span><span className="font-bold text-emerald-700 text-right text-lg">{selectedPrice ? formatIDR(selectedPrice) : "—"}</span></div>
              </div>
              <button onClick={openPayment} disabled={!canOpenPayment} className="mt-6 w-full bg-slate-900 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                <CreditCard className="w-5 h-5" /> Lanjut ke Pembayaran {canOpenPayment && <ArrowRight className="w-4 h-4 ml-1" />}
              </button>
              {!canOpenPayment && <p className="mt-3 text-xs text-slate-500 text-center leading-relaxed">Lengkapi jam, lapangan, nama, dan no. HP untuk lanjut.</p>}
              <div className="mt-4 flex items-start gap-2 text-xs text-slate-500 leading-relaxed">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <p>Pembayaran diproses melalui payment gateway yang aman.</p>
              </div>
            </div>
          </div>
        </div>
      </main>
      {showPayment && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/45 backdrop-blur-[2px]">
          <div className="bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-3xl border border-slate-200 shadow-2xl max-h-[92vh] overflow-y-auto">
            <div className="sticky top-0 bg-white/95 backdrop-blur border-b border-slate-100 px-5 sm:px-6 py-4 flex items-start justify-between gap-4 rounded-t-3xl">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Pembayaran Aman</p>
                <h3 className="text-lg font-semibold text-slate-900 mt-0.5">Checkout Pembayaran</h3>
                <p className="text-sm text-slate-500 mt-1 break-words">Total dibayar: <span className="font-semibold text-slate-800">{formatIDR(selectedPrice)}</span></p>
              </div>
              <button onClick={() => setShowPayment(false)} className="p-2 rounded-lg hover:bg-slate-100 text-slate-500 shrink-0" aria-label="Tutup"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between gap-3 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm">
                <div className="flex items-center gap-2 text-amber-800 min-w-0"><Timer className="w-4 h-4 shrink-0" /><span className="truncate">Selesaikan pembayaran dalam</span></div>
                <span className="font-mono font-semibold text-amber-900 shrink-0">{formatCountdown(countdown)}</span>
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800 mb-3">Pilih metode pembayaran</p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {PAYMENT_METHODS.map((m) => {
                    const Icon = m.icon; const active = paymentMethod === m.id;
                    return (
                      <button key={m.id} type="button" onClick={() => setPaymentMethod(m.id)} className={`text-left p-3.5 rounded-xl border transition-all min-w-0 ${active ? "border-emerald-500 bg-emerald-50 ring-1 ring-emerald-500" : "border-slate-200 bg-white hover:border-emerald-200"}`}>
                        <div className="flex items-center gap-2"><Icon className={`w-4 h-4 shrink-0 ${active ? "text-emerald-700" : "text-slate-500"}`} /><span className="font-semibold text-sm text-slate-900">{m.label}</span></div>
                        <p className="text-xs text-slate-500 mt-1.5 leading-relaxed break-words">{m.note}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="border border-slate-200 rounded-2xl p-4 sm:p-5 bg-slate-50/60">
                {paymentMethod === "qris" && (
                  <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-5 items-center">
                    <div className="bg-white border border-slate-200 rounded-2xl p-3 mx-auto w-full max-w-[220px]"><QrisMock amount={selectedPrice} /></div>
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900">Scan QRIS untuk bayar</p>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">Gunakan aplikasi bank / e-wallet apa pun yang mendukung QRIS.</p>
                      <div className="mt-4 bg-white border border-slate-200 rounded-xl p-3 text-sm space-y-2">
                        <div className="flex justify-between gap-3"><span className="text-slate-500">Merchant</span><span className="font-medium text-slate-800 text-right">DIRO Badminton</span></div>
                        <div className="flex justify-between gap-3"><span className="text-slate-500">Nominal</span><span className="font-semibold text-emerald-700 text-right">{formatIDR(selectedPrice)}</span></div>
                        <div className="flex justify-between gap-3"><span className="text-slate-500">Status</span><span className="font-medium text-amber-700 text-right">Menunggu pembayaran</span></div>
                      </div>
                    </div>
                  </div>
                )}
                {paymentMethod === "va" && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-slate-800 mb-2">Pilih bank</p>
                      <div className="flex flex-wrap gap-2">
                        {VA_BANKS.map((b) => (<button key={b.id} type="button" onClick={() => setSelectedBank(b.id)} className={`px-3.5 py-2 rounded-lg text-sm font-medium border ${selectedBank === b.id ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"}`}>{b.label}</button>))}
                      </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                      <p className="text-xs text-slate-500 mb-1">Nomor Virtual Account ({activeVa.label})</p>
                      <div className="flex items-center justify-between gap-3 flex-wrap">
                        <p className="font-mono text-lg font-semibold text-slate-900 break-all">{activeVa.number}</p>
                        <button type="button" onClick={() => copyText(activeVa.number, "va")} className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 hover:text-emerald-800 px-2 py-1 rounded-md hover:bg-emerald-50"><Copy className="w-4 h-4" /> {copied === "va" ? "Tersalin" : "Copy"}</button>
                      </div>
                      <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between gap-3 text-sm"><span className="text-slate-500">Nominal</span><span className="font-semibold text-slate-900">{formatIDR(selectedPrice)}</span></div>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">Gunakan nomor Virtual Account ini untuk menyelesaikan pembayaran sebelum waktu habis.</p>
                  </div>
                )}
                {paymentMethod === "ewallet" && (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-slate-800 mb-2">Pilih e-wallet</p>
                      <div className="flex flex-wrap gap-2">
                        {EWALLETS.map((w) => (<button key={w.id} type="button" onClick={() => setSelectedWallet(w.id)} className={`px-3.5 py-2 rounded-lg text-sm font-medium border ${selectedWallet === w.id ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-700 border-slate-200 hover:border-slate-300"}`}>{w.label}</button>))}
                      </div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-xl p-4">
                      <p className="text-sm text-slate-700 leading-relaxed">Buka aplikasi <span className="font-semibold">{EWALLETS.find((w) => w.id === selectedWallet)?.label}</span> lalu konfirmasi pembayaran sebesar:</p>
                      <p className="text-2xl font-bold text-slate-900 mt-2">{formatIDR(selectedPrice)}</p>
                      <p className="text-xs text-slate-500 mt-3">Setelah pembayaran dikonfirmasi, status booking akan diperbarui otomatis.</p>
                    </div>
                  </div>
                )}
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
                <p className="font-medium text-slate-800 mb-2 flex items-center gap-2"><Receipt className="w-4 h-4 text-emerald-600" /> Ringkasan singkat</p>
                <div className="space-y-1.5 text-slate-600">
                  <div className="flex justify-between gap-3"><span>Lapangan</span><span className="text-slate-900 font-medium text-right break-words min-w-0">{selectedCourt?.shortName}</span></div>
                  <div className="flex justify-between gap-3"><span>Jadwal</span><span className="text-slate-900 font-medium text-right">{formatDateID(date)} · {selectedTime} WIB</span></div>
                  <div className="flex justify-between gap-3"><span>Pemesan</span><span className="text-slate-900 font-medium text-right break-words min-w-0">{customerName || "-"}</span></div>
                </div>
              </div>
              <button onClick={confirmPaid} disabled={loading} className="w-full bg-emerald-600 text-white py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 hover:bg-emerald-700 transition-colors disabled:opacity-60">
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle className="w-5 h-5" />}
                {loading ? "Memproses..." : "Saya Sudah Bayar"}
              </button>
              <p className="text-[11px] text-slate-500 text-center leading-relaxed">Dengan melanjutkan, Anda menyetujui syarat & ketentuan yang berlaku.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}






