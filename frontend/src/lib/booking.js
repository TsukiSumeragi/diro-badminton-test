export const COURTS = [
  {
    id: 1,
    name: "Court 1 (Karpet Vinyl BWF)",
    shortName: "Court 1",
    type: "Vinyl BWF",
    surface: "Karpet Vinyl BWF",
    badge: "Reguler",
    dayPrice: 65000,
    primePrice: 85000,
    dayLabel: "08.00-16.00",
    primeLabel: "17.00-22.00",
    facilities: ["Karpet Vinyl BWF", "Pencahayaan LED", "Area duduk", "Skor manual"],
    desc: "Lapangan standar turnamen dengan grip stabil dan pantulan shuttle konsisten.",
    image: "/court-a.jpg",
  },
  {
    id: 2,
    name: "Court 2 (Karpet Vinyl BWF)",
    shortName: "Court 2",
    type: "Vinyl BWF",
    surface: "Karpet Vinyl BWF",
    badge: "Reguler",
    dayPrice: 65000,
    primePrice: 85000,
    dayLabel: "08.00-16.00",
    primeLabel: "17.00-22.00",
    facilities: ["Karpet Vinyl BWF", "Pencahayaan LED", "Area duduk", "Skor manual"],
    desc: "Kondisi setara Court 1, ideal untuk latihan rutin maupun sparring.",
    image: "/court-b.jpg",
  },
  {
    id: 3,
    name: "Court 3 (Lantai Parquet Kayu)",
    shortName: "Court 3",
    type: "Parquet Kayu",
    surface: "Lantai Parquet Kayu",
    badge: "Kayu",
    dayPrice: 55000,
    primePrice: 75000,
    dayLabel: "08.00-16.00",
    primeLabel: "17.00-22.00",
    facilities: ["Lantai parquet kayu", "Sirkulasi udara baik", "Area duduk", "Skor manual"],
    desc: "Lantai kayu dengan pantulan alami, nyaman untuk sesi santai hingga serius.",
    image: "/court-c.jpeg",
  },
  {
    id: 4,
    name: "Court 4 (VIP Vinyl + LED Anti-Silau)",
    shortName: "Court 4",
    type: "VIP",
    surface: "VIP Vinyl + LED Anti-Silau",
    badge: "VIP",
    dayPrice: 90000,
    primePrice: 110000,
    dayLabel: "08.00-16.00",
    primeLabel: "17.00-22.00",
    facilities: ["Vinyl premium", "LED anti-silau", "Bench pemain", "Air mineral"],
    desc: "Pengalaman bermain premium dengan pencahayaan anti-silau dan permukaan VIP.",
    image: "/court-a.jpg",
  },
];

export const STORAGE_KEY = "diro_bookings";
const EMPTY_BOOKINGS = [];
let cachedRaw = null;
let cachedBookings = EMPTY_BOOKINGS;

export function todayStr() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatIDR(amount) {
  return "Rp " + Number(amount || 0).toLocaleString("id-ID");
}

export function isPrimeTime(time) {
  if (!time) return false;
  const hour = parseInt(time.split(":")[0], 10);
  return hour >= 17;
}

export function getPrice(court, time) {
  if (!court || !time) return 0;
  return isPrimeTime(time) ? court.primePrice : court.dayPrice;
}

export function formatCountdown(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function makeBookingCode() {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `DIRO-${stamp.slice(-4)}${rand}`;
}

export function getBookingsServerSnapshot() {
  return EMPTY_BOOKINGS;
}

export function getBookingsSnapshot() {
  if (typeof window === "undefined") return EMPTY_BOOKINGS;
  let raw = "[]";
  try {
    raw = window.localStorage.getItem(STORAGE_KEY) ?? "[]";
  } catch {
    raw = "[]";
  }
  if (raw === cachedRaw) return cachedBookings;
  try {
    const parsed = JSON.parse(raw);
    cachedBookings = Array.isArray(parsed) ? parsed : EMPTY_BOOKINGS;
  } catch {
    cachedBookings = EMPTY_BOOKINGS;
  }
  cachedRaw = raw;
  return cachedBookings;
}

export function loadBookings() {
  return getBookingsSnapshot();
}

export function subscribeBookings(cb) {
  if (typeof window === "undefined") return () => {};
  const handler = (e) => {
    if (e && e.type === "storage" && e.key && e.key !== STORAGE_KEY) return;
    cb();
  };
  window.addEventListener("storage", handler);
  window.addEventListener("diro-bookings", handler);
  return () => {
    window.removeEventListener("storage", handler);
    window.removeEventListener("diro-bookings", handler);
  };
}

export function saveBookings(bookings) {
  if (typeof window === "undefined") return;
  const raw = JSON.stringify(Array.isArray(bookings) ? bookings : []);
  cachedRaw = raw;
  cachedBookings = Array.isArray(bookings) ? bookings : EMPTY_BOOKINGS;
  try {
    window.localStorage.setItem(STORAGE_KEY, raw);
  } catch {
    // ignore storage errors
  }
}

export function addBooking(booking) {
  const list = getBookingsSnapshot();
  const next = [booking, ...list];
  saveBookings(next);
  window.dispatchEvent(new Event("diro-bookings"));
  return next;
}

export function updateBookingStatus(id, status) {
  const list = getBookingsSnapshot();
  const next = list.map((b) => (b.id === id ? { ...b, status } : b));
  saveBookings(next);
  window.dispatchEvent(new Event("diro-bookings"));
  return next;
}

export function formatDateID(dateStr) {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr + "T00:00:00");
    return d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  } catch {
    return dateStr;
  }
}
