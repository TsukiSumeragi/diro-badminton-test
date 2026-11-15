"use client";
import { useState, useEffect } from "react";
import { Calendar, Clock, MapPin, CheckCircle, CreditCard, Loader2, Info } from "lucide-react";

// Same-origin by default: in production Vercel rewrites /api/* to the backend service.
// For local dev with plain `next dev`, set NEXT_PUBLIC_API_URL=http://localhost:8080
const API_URL = process.env.NEXT_PUBLIC_API_URL || "";

export default function Home() {
  const [date, setDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [selectedCourt, setSelectedCourt] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [times, setTimes] = useState([]);

  // TOTALITAS ENGLISH DESCRIPTIONS & LOCAL IMAGES
  const courts = [
    { 
      id: 1, 
      name: "Court A (VIP Synthetic)", 
      price: "Rp 80.000", 
      type: "Synthetic Floor",
      // Deskripsi Inggris Profesional
      desc: "International standard court with premium synthetic carpet. Features anti-slip surface, bright LED lighting, and full air conditioning for maximum comfort.",
      // Path ke gambar lokal di folder public (Perhatikan huruf besar kecil!)
      image: "/COURT A.jpg" 
    },
    { 
      id: 2, 
      name: "Court B (Standard Wood)", 
      price: "Rp 60.000", 
      type: "Wood Parquet",
      desc: "High-quality wood parquet flooring providing natural shuttlecock bounce. Excellent air circulation with industrial-grade fans.",
      image: "/court b.jpg"
    },
    { 
      id: 3, 
      name: "Court C (Economy Cement)", 
      price: "Rp 40.000", 
      type: "Cement Court",
      desc: "Economical smooth cement court. Perfect for casual practice sessions. Semi-outdoor area with a protective roof structure.",
      image: "/court c.jpeg"
    },
  ];

  useEffect(() => {
    fetch(`${API_URL}/api/slots`)
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load slots");
        return res.json();
      })
      .then((data) => setTimes(data.times || []))
      .catch((err) => console.error(err));
  }, []);

  const handleBooking = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/book`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          time: selectedTime,
          court: selectedCourt.name,
        }),
      });
      if (!res.ok) throw new Error("Booking failed");
      const data = await res.json();
      setResult({
        date,
        time: selectedTime,
        court: selectedCourt.name,
        price: selectedCourt.price,
        image: selectedCourt.image,
        bookingId: data.data?.id,
      });
    } catch (err) {
      console.error(err);
      alert("Booking failed, please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return (
      <div className="min-h-screen bg-green-50 flex items-center justify-center p-4">
        <div className="bg-white p-6 rounded-3xl shadow-xl max-w-sm w-full">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-xl font-bold text-center text-gray-800">Booking Confirmed!</h2>
          <p className="text-center text-gray-500 text-xs mb-4">Transaction ID: {result.bookingId || `#BK-${Math.floor(Math.random() * 10000)}`}</p>
          
          {/* Menampilkan gambar lokal di halaman sukses */}
          <div className="h-32 w-full rounded-xl overflow-hidden mb-4">
             <img src={result.image} alt="Court" className="w-full h-full object-cover" />
          </div>

          <div className="bg-gray-50 p-4 rounded-xl space-y-2 text-sm">
            <div className="flex justify-between"><span>Date:</span> <span className="font-semibold">{result.date}</span></div>
            <div className="flex justify-between"><span>Time:</span> <span className="font-semibold">{result.time}</span></div>
            <div className="flex justify-between"><span>Court:</span> <span className="font-semibold">{result.court}</span></div>
            <div className="flex justify-between text-green-700 font-bold border-t pt-2 mt-2">
              <span>Status</span> <span>PAID ({result.price})</span>
            </div>
          </div>
          <button onClick={() => window.location.reload()} className="mt-4 w-full py-3 rounded-xl bg-gray-900 text-white font-medium hover:bg-black transition-all">Book Another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 pb-24">
      <nav className="bg-white border-b px-6 py-4 sticky top-0 z-10 shadow-sm">
        <h1 className="text-lg font-bold flex items-center gap-2">
          <div className="w-3 h-3 bg-green-500 rounded-full"></div> DIRO Badminton
        </h1>
      </nav>

      <main className="max-w-md mx-auto p-6 space-y-6">
        <div className="mb-2">
            <h2 className="text-2xl font-bold">Reserve a Court</h2>
            <p className="text-gray-500 text-sm">Book your session in seconds.</p>
        </div>

        
        {/* STEP 1: DATE */}
        <section>
          <label className="flex items-center gap-2 text-sm font-bold mb-2">
            <Calendar className="w-4 h-4 text-green-600" /> Select Date
          </label>
          <input 
            type="date" 
            className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none"
            onChange={(e) => setDate(e.target.value)}
          />
        </section>

        {/* STEP 2: TIME */}
        {date && (
          <section className="animate-in fade-in slide-in-from-bottom-4">
            <label className="flex items-center gap-2 text-sm font-bold mb-2">
              <Clock className="w-4 h-4 text-green-600" /> Select Time Slot
            </label>
            <div className="grid grid-cols-4 gap-2">
              {times.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTime(t)}
                  className={`py-2 text-xs font-medium rounded-lg border transition-all ${
                    selectedTime === t ? "bg-green-600 text-white border-green-600 shadow-md" : "bg-white text-gray-600 hover:border-green-400"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </section>
        )}

        {/* STEP 3: COURT (DROPDOWN + DETAILS) */}
        {selectedTime && (
          <section className="animate-in fade-in slide-in-from-bottom-4">
            <label className="flex items-center gap-2 text-sm font-bold mb-2">
              <MapPin className="w-4 h-4 text-green-600" /> Select Court Type
            </label>
            
            {/* DROPDOWN */}
            <select 
              className="w-full p-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-green-500 outline-none mb-4 appearance-none font-medium"
              onChange={(e) => {
                const court = courts.find(c => c.id.toString() === e.target.value);
                setSelectedCourt(court);
              }}
              defaultValue=""
            >
              <option value="" disabled>-- Choose a Court --</option>
              {courts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* COURT DETAILS CARD (Gambar Lokal + Deskripsi Inggris) */}
            {selectedCourt && (
              <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm animate-in zoom-in-95 duration-300">
                <div className="relative h-48 w-full mb-3 rounded-xl overflow-hidden">
                  {/* Menggunakan gambar lokal */}
                  <img src={selectedCourt.image} alt={selectedCourt.name} className="object-cover w-full h-full" />
                  <div className="absolute top-2 right-2 bg-black/70 text-white px-3 py-1 rounded-full text-xs font-bold backdrop-blur-sm">
                    {selectedCourt.price} / session
                  </div>
                </div>
                <h3 className="font-bold text-lg text-gray-800">{selectedCourt.name}</h3>
                <div className="flex items-start gap-2 mt-2 text-gray-500 text-xs leading-relaxed bg-gray-50 p-3 rounded-lg">
                  <Info className="w-4 h-4 flex-shrink-0 mt-0.5 text-green-600" />
                  <p>{selectedCourt.desc}</p>
                </div>
              </div>
            )}
          </section>
        )}

        {/* FOOTER BUTTON */}
        {selectedCourt && (
          <div className="pt-4 animate-in fade-in">
            <button
              onClick={handleBooking}
              disabled={loading}
              className="w-full bg-gray-900 text-white py-4 rounded-xl font-bold shadow-lg flex items-center justify-center gap-2 hover:bg-black transition-all active:scale-95"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <CreditCard className="w-5 h-5" />}
              {loading ? "Processing Payment..." : `Pay & Confirm Book`}
            </button>
            <p className="text-center text-xs text-gray-400 mt-2">Secure mock payment gateway simulation.</p>
          </div>
        )}
      </main>
    </div>
  );
}