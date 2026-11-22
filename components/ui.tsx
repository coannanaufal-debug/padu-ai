"use client";

import Link from "next/link";
import { useEffect } from "react";
import {
  AlertTriangle,
  Check,
  Info,
  ShieldCheck,
  X,
} from "lucide-react";
import type { EligibilityStatus, MatchLabel } from "@/lib/types";
import { cn, formatShortDate } from "@/lib/utils";

type Variant = "primary" | "secondary" | "ghost" | "outline" | "dark" | "accent";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white shadow-sm hover:bg-ink/90 active:bg-ink",
  secondary:
    "border border-line bg-white text-ink shadow-sm hover:border-ink/25 hover:bg-surface2",
  ghost: "text-ink-muted hover:bg-surface2 hover:text-ink",
  outline:
    "border border-brand-200 bg-brand-50 text-brand-700 hover:border-brand-300 hover:bg-brand-100",
  dark: "bg-ink text-white shadow-sm hover:bg-ink/90",
  accent:
    "bg-warm-600 text-white shadow-sm hover:bg-warm-500 active:bg-warm-700",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

export function buttonClass(
  variant: Variant = "primary",
  size: Size = "md",
  className?: string,
) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
}) {
  return <button className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  target,
  onClick,
}: {
  href: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  target?: string;
  onClick?: () => void;
}) {
  return (
    <Link
      href={href}
      target={target}
      rel={target === "_blank" ? "noreferrer" : undefined}
      onClick={onClick}
      className={buttonClass(variant, size, className)}
    >
      {children}
    </Link>
  );
}

type Tone = "brand" | "emerald" | "amber" | "rose" | "slate" | "sky";

const badgeTones: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700 ring-brand-200",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  amber: "bg-warm-50 text-warm-700 ring-warm-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  slate: "bg-surface2 text-ink-muted ring-line",
  sky: "bg-sky-50 text-sky-700 ring-sky-200",
};

export function Badge({
  tone = "slate",
  className,
  children,
}: {
  tone?: Tone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset",
        badgeTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({
  status,
  className,
}: {
  status: EligibilityStatus;
  className?: string;
}) {
  if (status === "eligible") {
    return (
      <Badge tone="emerald" className={className}>
        <Check className="h-3.5 w-3.5" aria-hidden="true" />
        Layak
      </Badge>
    );
  }
  if (status === "needs-action") {
    return (
      <Badge tone="amber" className={className}>
        <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
        Perlu dilengkapi
      </Badge>
    );
  }
  return (
    <Badge tone="rose" className={className}>
      Belum layak
    </Badge>
  );
}

export function StatusDot({ status }: { status: EligibilityStatus }) {
  return (
    <span
      className={cn(
        "inline-block h-2 w-2 shrink-0 rounded-full",
        status === "eligible"
          ? "bg-emerald-500"
          : status === "needs-action"
            ? "bg-warm-500"
            : "bg-rose-500",
      )}
      title={
        status === "eligible"
          ? "Layak"
          : status === "needs-action"
            ? "Perlu dilengkapi"
            : "Belum layak"
      }
      aria-label={
        status === "eligible"
          ? "Layak"
          : status === "needs-action"
            ? "Perlu dilengkapi"
            : "Belum layak"
      }
    />
  );
}

export function MatchBadge({
  label,
  className,
}: {
  label: MatchLabel | null;
  className?: string;
}) {
  if (!label) return null;
  const tone: Tone =
    label === "Kuat" ? "emerald" : label === "Cukup" ? "amber" : "slate";
  return (
    <Badge tone={tone} className={className}>
      Kecocokan {label.toLowerCase()}
    </Badge>
  );
}

export function VerifiedStamp({
  date,
  className,
}: {
  date: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium text-ink-faint",
        className,
      )}
    >
      <ShieldCheck className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
      Diverifikasi {formatShortDate(date)}
    </span>
  );
}

export function Field({
  label,
  hint,
  error,
  htmlFor,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  htmlFor?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
        {label}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-ink-faint">{hint}</p>}
      {error && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-rose-700">
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

const fieldClass =
  "h-11 w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink shadow-sm transition-colors placeholder:text-ink-faint hover:border-ink/20 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(fieldClass, className)} {...props} />;
}

export function Select({
  className,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn(fieldClass, "pr-8", className)} {...props}>
      {children}
    </select>
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-24 w-full rounded-xl border border-line bg-white px-3.5 py-3 text-sm text-ink shadow-sm transition-colors placeholder:text-ink-faint hover:border-ink/20 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100",
        className,
      )}
      {...props}
    />
  );
}

export function Chip({
  selected,
  onClick,
  children,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-medium transition-all",
        selected
          ? "border-ink bg-ink text-white shadow-sm"
          : "border-line bg-white text-ink-muted hover:border-ink/25 hover:text-ink",
        className,
      )}
    >
      {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Progress({
  value,
  label,
  className,
}: {
  value: number;
  label?: string;
  className?: string;
}) {
  return (
    <div className={cn("space-y-2", className)}>
      {label && (
        <div className="flex items-center justify-between text-xs font-medium text-ink-muted">
          <span>{label}</span>
          <span>{Math.round(value)}%</span>
        </div>
      )}
      <div
        className="h-2 w-full overflow-hidden rounded-full bg-line"
        role="progressbar"
        aria-valuenow={Math.round(value)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label ?? "Progres"}
      >
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
    </div>
  );
}

export function Stage({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <div className={cn("stage", className)}>{children}</div>;
}

export function Card({
  children,
  className,
  interactive = false,
}: {
  children: React.ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        "surface-card",
        interactive && "card-hover",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function IconButton({
  label,
  onClick,
  children,
  className,
  type = "button",
}: {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={label}
      className={cn("icon-button", className)}
    >
      {children}
    </button>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-xl", className)} aria-hidden="true" />;
}

export function Stepper({
  steps,
  current,
}: {
  steps: string[];
  current: number;
}) {
  return (
    <ol className="flex w-full items-center gap-2" aria-label="Progres pengisian">
      {steps.map((step, index) => {
        const number = index + 1;
        const done = number < current;
        const active = number === current;
        return (
          <li key={step} className="flex min-w-0 flex-1 items-center gap-2 last:flex-none">
            <span
              className={cn(
                "flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all",
                done && "bg-brand-600 text-white",
                active && "bg-ink text-white shadow-sm",
                !done && !active && "bg-surface2 text-ink-faint ring-1 ring-inset ring-line",
              )}
              aria-current={active ? "step" : undefined}
            >
              {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : number}
            </span>
            <span
              className={cn(
                "hidden truncate text-xs font-semibold sm:block",
                active ? "text-ink" : "text-ink-faint",
              )}
            >
              {step}
            </span>
            {index < steps.length - 1 && (
              <span
                className={cn(
                  "h-px flex-1 transition-colors",
                  done ? "bg-brand-600" : "bg-line",
                )}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  className,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between",
        className,
      )}
    >
      <div className="max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
          {title}
        </h2>
        {description && (
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        className={cn(
          "max-h-[92vh] w-full overflow-y-auto rounded-t-stage border border-line bg-surface p-6 shadow-float sm:rounded-stage",
          size === "sm" && "sm:max-w-md",
          size === "md" && "sm:max-w-lg",
          size === "lg" && "sm:max-w-2xl",
        )}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <h2
            id="modal-title"
            className="font-display text-xl font-bold tracking-tight text-ink"
          >
            {title}
          </h2>
          <IconButton label="Tutup" onClick={onClose}>
            <X className="h-5 w-5" />
          </IconButton>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Callout({
  tone = "brand",
  title,
  children,
  className,
}: {
  tone?: "brand" | "warning" | "success" | "slate";
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const styles = {
    brand: "border-brand-100 bg-brand-50 text-brand-900",
    warning: "border-warm-100 bg-warm-50 text-warm-900",
    success: "border-emerald-100 bg-emerald-50 text-emerald-900",
    slate: "border-line bg-surface2 text-ink",
  };
  const Icon = tone === "warning" ? AlertTriangle : tone === "success" ? Check : Info;
  return (
    <div
      className={cn(
        "flex gap-3 rounded-card border p-4 text-sm",
        styles[tone],
        className,
      )}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        <div className="leading-relaxed opacity-90">{children}</div>
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-stage border border-dashed border-line bg-white px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface2 text-brand-600">
        {icon}
      </div>
      <h2 className="font-display text-lg font-bold text-ink">{title}</h2>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "text-xs font-bold uppercase tracking-[0.16em] text-brand-700",
        className,
      )}
    >
      {children}
    </p>
  );
}
