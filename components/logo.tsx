import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
        className,
      )}
      aria-label="UDream AI, kembali ke beranda"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M5 19V7.5A2.5 2.5 0 0 1 7.5 5h5a5 5 0 0 1 0 10H9.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="16.5" cy="17.5" r="1.75" fill="#FFD020" />
        </svg>
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="font-display text-lg font-bold tracking-tight text-ink">
            UDream<span className="text-brand-700"> AI</span>
          </span>
          <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.14em] text-ink-faint">
            Kesiapan aplikasi
          </span>
        </span>
      )}
    </Link>
  );
}
