import type { Metadata } from "next";
import { Inter, Lora, Geist } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { cn } from "@/lib/utils";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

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
    <html lang="en" className={cn("font-sans", geist.variable)}>
      <body className={`${inter.variable} ${lora.variable} antialiased`}>
        <nav className="flex gap-6 px-6 py-4 border-b border-gray-200 bg-[var(--color-primary)] text-white">          <Link href="/" className="font-semibold">DigiHealth</Link>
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