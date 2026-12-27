import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "DIRO Badminton | Sewa Lapangan Badminton",
  description: "Booking lapangan badminton DIRO. Pilih jadwal, bayar mudah, dan dapat e-receipt instan.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 text-slate-900`}>
        <Navbar />
        <div className="min-h-[calc(100vh-140px)]">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
