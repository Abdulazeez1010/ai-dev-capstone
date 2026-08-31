"use client";

import Link from "next/link";
import { useState } from "react";

const LINKS = [
  { href: "/", label: "DigiHealth", home: true },
  { href: "/officer", label: "Records Officer" },
  { href: "/officer/patients/new", label: "Register Patient" },
  { href: "/clinician", label: "Clinician" },
  { href: "/health", label: "Health Check" },
];

export function SiteNav() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="bg-blue-900 text-white px-4 py-3">
      <div className="flex items-center justify-between">
        <Link href="/" className="font-semibold">DigiHealth</Link>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="sm:hidden text-white"
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label="Toggle navigation"
        >
          <span className="block w-5 h-0.5 bg-white mb-1" />
          <span className="block w-5 h-0.5 bg-white mb-1" />
          <span className="block w-5 h-0.5 bg-white" />
        </button>
        <div className="hidden sm:flex gap-6">
          {LINKS.filter((l) => !l.home).map((l) => (
            <Link key={l.href} href={l.href}>{l.label}</Link>
          ))}
        </div>
      </div>
      {open && (
        <div id="mobile-nav" className="flex flex-col gap-3 mt-3 sm:hidden">
          {LINKS.filter((l) => !l.home).map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>{l.label}</Link>
          ))}
        </div>
      )}
    </nav>
  );
}