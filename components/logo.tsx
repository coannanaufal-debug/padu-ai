import Image from "next/image";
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
        "inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2",
        className,
      )}
      aria-label="UDream AI, kembali ke beranda"
    >
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-line">
        <Image
          src="/brand/logo-mark.png"
          alt=""
          width={440}
          height={347}
          className="h-auto w-[30px] object-contain"
        />
      </span>
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="whitespace-nowrap font-display text-lg font-bold tracking-tight text-ink">
            UDream<span className="text-brand-700"> AI</span>
          </span>
          <span className="mt-1 whitespace-nowrap text-[10px] font-medium uppercase tracking-[0.14em] text-ink-faint">
            Kesiapan aplikasi
          </span>
        </span>
      )}
    </Link>
  );
}
