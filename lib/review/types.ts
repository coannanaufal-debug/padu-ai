/**
 * Kontrak bersama antara UI reviewer dan API /api/review.
 * File ini hanya berisi tipe; tidak ada kode runtime.
 */

export const REVIEW_MODEL = "deepseek/deepseek-v4.1-flash";

export type ReviewDocumentType = "CV" | "Esai" | "Keduanya";

export type ReviewVerdict = "kuat" | "cukup" | "lemah";

export interface ReviewCriterion {
  key: string;
  label: string;
  score: number;
  verdict: ReviewVerdict;
  evidence: string;
  suggestion: string;
}

export interface ReviewReport {
  overall: ReviewVerdict;
  summary: string;
  criteria: ReviewCriterion[];
  strengths: string[];
  improvements: string[];
  note: string;
}

export interface ReviewRequestBody {
  programId: string;
  documentType: ReviewDocumentType;
  profile: {
    stage: "sma" | "kuliah";
    name: string;
    schoolName?: string;
    graduationYear?: number;
    raporAvg?: number;
    classRankPercent?: number;
    birthYear?: number;
    economicNeed?: "kip" | "dtks" | "sktm" | "tidak";
    iqScore?: number;
    satScore?: number;
    campus?: string;
    major?: string;
    semester?: number;
    gpa?: number;
    workYears?: number;
    englishTest?: string;
    englishScore?: number;
    targetFields?: string[];
    targetLevel?: string;
  };
  consent: true;
  clientId: string;
  /** Catatan opsional dari pelamar untuk mengarahkan fokus review. */
  notes?: string;
}

export interface ReviewResponse {
  id: string;
  status: "selesai";
  programId: string;
  documentType: ReviewDocumentType;
  fileName: string;
  model: string;
  createdAt: string;
  report: ReviewReport;
}

/**
 * Respons GET /api/review/[id]. Dipakai saat halaman di-refresh di tengah
 * proses: klien memegang id, lalu membaca status sampai `selesai`/`gagal`.
 */
export interface ReviewJobResponse {
  id: string;
  status: "menunggu" | "selesai" | "gagal";
  programId: string;
  documentType: ReviewDocumentType;
  fileName: string;
  model: string | null;
  createdAt: string;
  report: ReviewReport | null;
  error: { code: ReviewErrorResponse["code"]; message: string } | null;
}

/**
 * Satu baris riwayat. Sengaja hanya ringkasan: laporan lengkap baru diambil
 * saat pengguna benar-benar membuka item, supaya daftar tetap ringan.
 */
export interface ReviewHistoryItem {
  id: string;
  status: "menunggu" | "selesai" | "gagal";
  programId: string;
  documentType: ReviewDocumentType;
  fileName: string;
  model: string | null;
  createdAt: string;
  overall: ReviewVerdict | null;
  averageScore: number | null;
}

/** Respons GET /api/review/history. */
export interface ReviewHistoryResponse {
  items: ReviewHistoryItem[];
  /** False bila penyimpanan server belum dikonfigurasi (mode cadangan). */
  configured: boolean;
}

export interface ReviewErrorResponse {
  error: string;
  code:
    | "validasi"
    | "tidak-diizinkan"
    | "dokumen-kosong"
    | "gagal-ekstrak"
    | "format-tidak-didukung"
    | "program-tidak-ditemukan"
    | "batas-review"
    | "belum-dikonfigurasi"
    | "gateway-gagal"
    | "timeout"
    | "server";
}
