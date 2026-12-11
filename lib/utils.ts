import { clsx, type ClassValue } from "clsx";
import { isValidIsoDay } from "./iso-date";
import type { EnglishTest, Profile } from "./types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatDate(iso: string) {
  if (!hasValidDeadline(iso)) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(`${iso}T00:00:00`));
}

export function formatShortDate(iso: string) {
  if (!hasValidDeadline(iso)) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${iso}T00:00:00`));
}

/**
 * Format timestamp ISO lengkap (mis. `2026-12-11T12:02:49Z`).
 * `formatShortDate` hanya menerima tanggal saja, jadi timestamp butuh
 * penanganan sendiri agar tidak tampil sebagai "—".
 */
export function formatTimestamp(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function daysUntil(iso: string) {
  const target = new Date(`${iso}T00:00:00`);
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return Math.max(0, Math.ceil((target.getTime() - now.getTime()) / 86_400_000));
}

/**
 * Tenggat kosong sah untuk data resmi yang pengumumannya tidak menyebut
 * tanggal. Fungsi ini mencegah `formatDate("")` menghasilkan "Invalid Date".
 * Format yang benar tetapi tanggalnya tidak ada di kalender (`2026-13-99`)
 * juga ditolak, karena akan tampil sebagai tanggal yang seolah-olah sah.
 */
export function hasValidDeadline(iso: string | undefined) {
  return isValidIsoDay(iso);
}

export function formatRupiah(value: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function englishLevel(test: EnglishTest, score: number | null): number {
  if (test === "Belum ada" || score === null) return 1;
  if (test === "IELTS") {
    if (score >= 7) return 4;
    if (score >= 6) return 3;
    if (score >= 5.5) return 2;
    return 1;
  }
  if (test === "TOEFL iBT") {
    if (score >= 94) return 4;
    if (score >= 60) return 3;
    if (score >= 46) return 2;
    return 1;
  }
  if (score >= 120) return 4;
  if (score >= 90) return 3;
  if (score >= 80) return 2;
  return 1;
}

export function englishSummary(profile: Profile) {
  if (profile.englishTest === "Belum ada" || profile.englishScore === null) {
    return "Belum ada skor bahasa";
  }
  return `${profile.englishTest} ${profile.englishScore}`;
}

export function firstName(name: string) {
  return name.trim().split(" ")[0] || "Kamu";
}

export function pluralDays(days: number) {
  if (days <= 0) return "Tenggat lewat";
  if (days === 1) return "1 hari lagi";
  return `${days} hari lagi`;
}

export function deadlineTone(days: number) {
  if (days <= 21) return "text-rose-700";
  if (days <= 60) return "text-warm-700";
  return "text-ink-faint";
}

export function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`;
}
