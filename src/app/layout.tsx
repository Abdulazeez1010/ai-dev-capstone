import type { Metadata } from "next";
import { Inter, Lora } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const lora = Lora({ subsets: ["latin"], variable: "--font-lora" });

export const metadata: Metadata = {
  title: "DigiHealth",
  description: "Digital Patient Management System",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} ${lora.variable} antialiased`}>
        <nav className="flex gap-6 px-6 py-4 border-b border-gray-200">
          <Link href="/" className="font-semibold">DigiHealth</Link>
          <Link href="/officer">Records Officer</Link>
          <Link href="/officer/patients/new">Register Patient</Link>
          <Link href="/clinician">Clinician</Link>
          <Link href="/health">Health Check</Link>
        </nav>
        <main className="p-6">{children}</main>
      </body>
    </html>
  );
}