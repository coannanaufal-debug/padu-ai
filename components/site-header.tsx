"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  LayoutDashboard,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { useApp } from "./app-provider";
import { AuthButton } from "./auth-button";
import { Logo } from "./logo";
import { ButtonLink, IconButton } from "./ui";
import { isCurrentUserAdmin } from "@/lib/admin-client";
import { getSupabaseBrowser } from "@/lib/supabase-browser";
import { cn, firstName } from "@/lib/utils";

const links = [
  { href: "/opportunities", label: "Peluang" },
  { href: "/reviewer", label: "Review dokumen" },
  { href: "/pricing", label: "Harga" },
  { href: "/#cara-kerja", label: "Cara kerja" },
];

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function SiteHeader() {
  const pathname = usePathname();
  const { profile, hydrated } = useApp();
  const [open, setOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);

  const navLinks = isAdmin
    ? [
        ...links,
        { href: "/admin/opportunities", label: "Kelola peluang" },
        { href: "/admin/users", label: "Data user" },
      ]
    : links;

  useEffect(() => {
    let active = true;
    const refreshAdmin = () => {
      isCurrentUserAdmin()
        .then((admin) => {
          if (active) setIsAdmin(admin);
        })
        .catch(() => {
          if (active) setIsAdmin(false);
        });
    };

    refreshAdmin();
    const supabase = getSupabaseBrowser();
    const subscription = supabase?.auth.onAuthStateChange(() => {
      refreshAdmin();
    }).data.subscription;

    return () => {
      active = false;
      subscription?.unsubscribe();
    };
  }, []);

  const closeMenu = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    if (!panel) return;

    const trigger = triggerRef.current?.querySelector<HTMLButtonElement>("button");
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    // Fokus awal ke tombol tutup, tombol pertama di dalam panel.
    panel.querySelector<HTMLButtonElement>("button")?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }

      if (event.key !== "Tab") return;

      const focusable = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (active === panel || !panel.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
      document.removeEventListener("keydown", handleKeyDown);
      trigger?.focus();
    };
  }, [open]);

  // Tutup drawer bila layar melebar ke ukuran desktop.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };
    desktop.addEventListener("change", handleChange);
    return () => desktop.removeEventListener("change", handleChange);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line/70 bg-canvas/85 backdrop-blur-xl">
        <div className="container-page flex h-14 items-center justify-between gap-3 sm:h-16 lg:gap-2">
          <Logo />

          <nav
            className="hidden shrink-0 items-center gap-0.5 whitespace-nowrap lg:flex"
            aria-label="Navigasi utama"
          >
            {navLinks.map((link) => {
              const active =
                link.href !== "/#cara-kerja" && pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-full px-2 py-2 text-sm font-medium transition-colors",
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

          <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
            <AuthButton />
            {hydrated && profile ? (
              <>
                <ButtonLink href="/dashboard" variant="secondary" size="sm">
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Dashboard
                </ButtonLink>
                <Link
                  href="/profile"
                  title={profile.name}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-line bg-white py-1.5 pl-1.5 pr-2.5 text-sm font-semibold text-ink shadow-sm transition-all hover:border-ink/25 hover:shadow-lift"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                    {firstName(profile.name).slice(0, 1).toUpperCase()}
                  </span>
                  <span className="hidden xl:inline">{firstName(profile.name)}</span>
                </Link>
              </>
            ) : (
              <ButtonLink href="/assessment" size="sm" className="rounded-full">
                Cek kelayakan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            )}
          </div>

          <div ref={triggerRef} className="lg:hidden">
            <IconButton
              label={open ? "Tutup menu" : "Buka menu"}
              onClick={() => setOpen((current) => !current)}
              className="h-9 w-9"
            >
              {open ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </IconButton>
          </div>
        </div>
      </header>

      {open && (
        <>
          <div
            className="fixed inset-0 z-50 animate-fade-in bg-ink/40 backdrop-blur-sm lg:hidden"
            role="presentation"
            aria-hidden="true"
            onClick={closeMenu}
          />

          <div
            ref={panelRef}
            id="menu-mobile"
            role="dialog"
            aria-modal="true"
            aria-labelledby="menu-mobile-title"
            tabIndex={-1}
            className="fixed inset-y-0 right-0 z-50 flex h-full w-[min(88vw,360px)] animate-drawer-in flex-col overflow-hidden border-l border-line bg-surface shadow-stage focus:outline-none lg:hidden"
          >
            <div
              className="h-1 shrink-0 bg-gradient-to-r from-brand-700 via-brand-500 to-accent-300"
              aria-hidden="true"
            />

            <div className="flex items-start justify-between gap-3 border-b border-line px-5 pb-4 pt-5">
              <div className="min-w-0">
                <h2
                  id="menu-mobile-title"
                  className="text-[11px] font-bold uppercase tracking-[0.18em] text-ink-faint"
                >
                  Menu
                </h2>
                <p className="mt-1 font-display text-xl font-extrabold tracking-tight text-ink">
                  Jelajahi UDream AI
                </p>
              </div>
              <IconButton label="Tutup menu" onClick={closeMenu}>
                <X className="h-5 w-5" aria-hidden="true" />
              </IconButton>
            </div>

            <nav
              className="flex-1 overflow-y-auto overscroll-contain px-3 py-3"
              aria-label="Navigasi mobile"
            >
              <ul className="flex flex-col gap-0.5">
                {navLinks.map((link) => {
                  const active =
                    link.href !== "/#cara-kerja" &&
                    pathname.startsWith(link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={closeMenu}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "group flex items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-[15px] font-semibold transition-colors",
                          active
                            ? "bg-ink text-white shadow-sm"
                            : "text-ink-muted hover:bg-surface2 hover:text-ink",
                        )}
                      >
                        <span className="flex min-w-0 items-center gap-3">
                          <span
                            className={cn(
                              "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                              active
                                ? "bg-accent-300"
                                : "bg-line group-hover:bg-brand-300",
                            )}
                            aria-hidden="true"
                          />
                          <span className="truncate">{link.label}</span>
                        </span>
                        <ArrowRight
                          className={cn(
                            "h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5",
                            active ? "text-white/60" : "text-ink-faint/70",
                          )}
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="border-t border-line bg-surface2/60 px-4 py-4">
              {hydrated && profile ? (
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-sm font-bold text-white shadow-sm">
                      {firstName(profile.name).slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-ink-faint">
                        Masuk sebagai
                      </p>
                      <p className="mt-0.5 truncate text-sm font-semibold text-ink">
                        {firstName(profile.name)}
                      </p>
                    </div>
                  </div>
                  <AuthButton className="w-full" />
                  <div className="grid grid-cols-2 gap-2">
                    <ButtonLink
                      href="/dashboard"
                      variant="secondary"
                      size="sm"
                      onClick={closeMenu}
                      className="w-full"
                    >
                      <LayoutDashboard
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                      Dashboard
                    </ButtonLink>
                    <ButtonLink
                      href="/profile"
                      variant="secondary"
                      size="sm"
                      onClick={closeMenu}
                      className="w-full"
                    >
                      <UserRound className="h-4 w-4" aria-hidden="true" />
                      Profil
                    </ButtonLink>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <AuthButton className="w-full" />
                  <div className="space-y-2.5">
                    <ButtonLink
                      href="/assessment"
                      onClick={closeMenu}
                      className="w-full"
                    >
                      Cek kelayakan
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                    <p className="text-center text-[11px] leading-relaxed text-ink-faint">
                      Sekitar tiga menit.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  );
}
