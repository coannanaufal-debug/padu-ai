import { isValidIsoDay } from "@/lib/iso-date";
import type { ApplicationStatus, DataKind } from "@/lib/types";

export interface ApplicationStatusMeta {
  label: string;
  /** Kalimat pendek untuk badge/kartu. */
  short: string;
  tone: "emerald" | "slate" | "amber";
  /** Penjelasan satu kalimat untuk halaman detail. */
  description: string;
}

/** Tanggal lokal dalam bentuk YYYY-MM-DD, agar perbandingan tidak terpengaruh zona waktu. */
function isoDay(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/**
 * Status siklus diturunkan dari tenggat, bukan disimpan.
 *
 * Alasannya: status yang disimpan terpisah bisa berbeda dari tenggat dan
 * menyesatkan pengguna. Dengan menurunkannya, satu tanggal yang salah ketik
 * hanya menghasilkan satu kesalahan, bukan dua yang saling bertentangan.
 *
 * Tenggat kosong berarti pengumuman resmi memang tidak menyebut tanggal pasti.
 * Itu bukan "ditutup" — itu "belum diketahui", dan diperlakukan berbeda.
 */
export function applicationStatusOf(
  deadline: string,
  today: Date = new Date(),
): ApplicationStatus {
  const value = deadline.trim();
  if (!isValidIsoDay(value)) return "perlu-cek";
  return value >= isoDay(today) ? "buka" : "ditutup";
}

/**
 * Status hanya bermakna untuk data resmi. Pada data contoh, tenggatnya
 * ilustratif, jadi menyebut "ditutup" akan memberi otoritas palsu pada angka
 * yang memang karangan.
 */
export function applicationStatusFor(
  deadline: string,
  dataKind: DataKind | undefined,
  today: Date = new Date(),
  override?: ApplicationStatus | null,
): ApplicationStatus | undefined {
  if (dataKind !== "resmi") return undefined;
  if (override) return override;
  return applicationStatusOf(deadline, today);
}

export function applicationStatusMeta(
  status: ApplicationStatus | undefined,
): ApplicationStatusMeta | null {
  if (!status) return null;
  if (status === "buka") {
    return {
      label: "Dibuka",
      short: "Pendaftaran dibuka",
      tone: "emerald",
      description:
        "Siklus pendaftaran sedang berjalan. Periksa tautan sumber resmi untuk jam penutupan.",
    };
  }
  if (status === "ditutup") {
    return {
      label: "Ditutup",
      short: "Siklus sudah ditutup",
      tone: "slate",
      description:
        "Siklus ini sudah ditutup. Tanggal di bawah adalah tenggat terakhir yang diumumkan resmi; siklus berikutnya biasanya dibuka pada periode yang sama tahun depan.",
    };
  }
  return {
    label: "Belum pasti",
    short: "Tanggal belum diumumkan",
    tone: "amber",
    description:
      "Pengumuman resmi belum menyebut tanggal pasti. Buka tautan sumber untuk mengikuti kabar terbaru.",
  };
}
