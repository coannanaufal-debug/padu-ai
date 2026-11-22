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
import { ButtonLink, IconButton } from "./ui";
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
    <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-xl">
      <div className="container-page flex h-14 items-center justify-between gap-4 sm:h-16">
        <Logo />

        <nav
          className="hidden items-center gap-1 lg:flex"
          aria-label="Navigasi utama"
        >
          {links.map((link) => {
            const active =
              link.href !== "/#cara-kerja" && pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-ink text-white"
                    : "text-ink-muted hover:bg-surface2 hover:text-ink",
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
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink shadow-sm transition-all hover:border-ink/25 hover:shadow-lift"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                  {firstName(profile.name).slice(0, 1).toUpperCase()}
                </span>
                {firstName(profile.name)}
              </Link>
            </>
          ) : (
            <ButtonLink href="/assessment" size="sm" className="rounded-full">
              Cek kelayakan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          )}
        </div>

        <IconButton
          label={open ? "Tutup menu" : "Buka menu"}
          onClick={() => setOpen((current) => !current)}
          className="h-9 w-9 lg:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </IconButton>
      </div>

      {open && (
        <div
          id="menu-mobile"
          className="animate-fade-in rounded-b-stage border-t border-line bg-surface px-4 pb-5 pt-2 shadow-lift sm:px-6 lg:hidden"
        >
          <nav className="flex flex-col" aria-label="Navigasi mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-xl px-3 py-3 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                {link.label}
              </Link>
            ))}
            {hydrated && profile && (
              <Link
                href="/dashboard"
                className="flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-semibold text-ink transition-colors hover:bg-surface2"
              >
                <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                Dashboard
              </Link>
            )}
          </nav>
          <div className="mt-3 flex flex-col gap-2 border-t border-line pt-3">
            {hydrated && profile ? (
              <ButtonLink href="/profile" variant="secondary" className="w-full">
                <UserRound className="h-4 w-4" aria-hidden="true" />
                Profil {firstName(profile.name)}
              </ButtonLink>
            ) : (
              <ButtonLink href="/assessment" className="w-full">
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
