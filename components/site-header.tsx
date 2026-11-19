"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  LayoutDashboard,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { useApp } from "./app-provider";
import { Logo } from "./logo";
import { ButtonLink } from "./ui";
import { cn, firstName } from "@/lib/utils";

const links = [
  { href: "/opportunities", label: "Peluang" },
  { href: "/reviewer", label: "Review dokumen" },
  { href: "/pricing", label: "Harga" },
  { href: "/#cara-kerja", label: "Cara kerja" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { profile, hydrated } = useApp();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navigasi utama">
          {links.map((link) => {
            const active =
              link.href !== "/#cara-kerja" && pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-slate-100 text-slate-900"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 lg:flex">
          {hydrated && profile ? (
            <>
              <ButtonLink href="/dashboard" variant="secondary" size="sm">
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </ButtonLink>
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white">
                  {firstName(profile.name).slice(0, 1).toUpperCase()}
                </span>
                {firstName(profile.name)}
              </Link>
            </>
          ) : (
            <ButtonLink href="/assessment" size="sm">
              Cek kelayakan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 lg:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div
          id="menu-mobile"
          className="border-t border-slate-200 bg-white px-5 pb-5 pt-3 lg:hidden"
        >
          <nav className="flex flex-col" aria-label="Navigasi mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              >
                {link.label}
              </Link>
            ))}
            {hydrated && profile && (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
            )}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-slate-100 pt-3">
            {hydrated && profile ? (
              <ButtonLink href="/profile" variant="secondary" size="sm">
                <UserRound className="h-4 w-4" aria-hidden="true" />
                Profil {firstName(profile.name)}
              </ButtonLink>
            ) : (
              <ButtonLink href="/assessment" size="sm">
                Cek kelayakan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
