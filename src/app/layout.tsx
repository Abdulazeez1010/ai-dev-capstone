import type { Metadata } from "next";
import { Inter, Lora, Geist } from "next/font/google";
import "./globals.css";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { SiteNav } from "@/components/SiteNav";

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
        <SiteNav />
        <main className="p-6">{children}</main>
      </body>
    </html>
  );
}