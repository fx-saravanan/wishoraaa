"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import Icon from "./Icon";
import { ASSETS } from "@/lib/assets";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/create", label: "Create Wish" },
  { href: "/templates", label: "Templates" },
  { href: "/my-wishes", label: "My Wishes" },
];

export default function Header() {
  const path = usePathname() ?? "";
  const [open, setOpen] = useState(false);
  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-surface-container-lowest/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.2)]">
      <div className="h-20 max-w-7xl mx-auto px-margin lg:px-12 flex items-center justify-between gap-gutter">
        <Link href="/" className="flex items-center gap-space-sm" onClick={() => setOpen(false)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ASSETS.logo} alt="" className="h-8 w-auto object-contain" />
          <span className="font-headline-sm text-headline-sm tracking-wide text-on-surface uppercase">WISHORAA</span>
        </Link>
        <nav className="hidden md:flex items-center gap-space-xl" aria-label="Main">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href} aria-current={active(n.href) ? "page" : undefined}
              className={`font-label-lg text-label-lg transition-colors ${active(n.href) ? "text-primary font-semibold" : "text-on-surface-variant hover:text-on-surface"}`}>
              {n.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-space-md">
          <Link href="/create" className="hidden sm:inline-flex items-center justify-center px-space-lg py-space-sm rounded-full bg-primary-container text-on-primary-container font-label-lg text-label-lg hover:bg-primary hover:text-on-primary transition-all shadow-[0_0_20px_rgba(212,175,55,0.25)]">
            Create Your Wish
          </Link>
          <button type="button" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen((v) => !v)}
            className="md:hidden p-space-xs rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors">
            <Icon name={open ? "close" : "menu"} />
          </button>
        </div>
      </div>
      {open && (
        <div className="md:hidden bg-surface-container-low/95 backdrop-blur-xl px-margin py-space-lg">
          <nav className="flex flex-col gap-space-sm" aria-label="Mobile">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
                className={`px-space-md py-space-sm rounded-lg font-label-lg text-label-lg transition-colors ${active(n.href) ? "bg-primary-container text-on-primary-container font-semibold" : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"}`}>
                {n.label}
              </Link>
            ))}
            <Link href="/create" onClick={() => setOpen(false)} className="mt-space-sm flex items-center justify-center px-space-lg py-space-sm rounded-full bg-primary-container text-on-primary-container font-label-lg text-label-lg">
              Create Your Wish
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
