"use client";

import type { Profile } from "@/lib/types";
import type {
  ReviewHistoryItem,
  ReviewHistoryResponse,
  ReviewJobResponse,
  ReviewRequestBody,
} from "./types";

const CLIENT_ID_KEY = "padu.review.clientId.v1";
const LAST_JOB_KEY = "padu.review.lastJob.v1";
const LAST_RESULT_KEY = "padu.review.lastResult.v1";

/** Job terakhir di browser ini, supaya refresh bisa memulihkan prosesnya. */
export interface StoredJob {
  id: string;
  programId: string;
  documentType: "CV" | "Esai" | "Keduanya";
  fileName: string;
  startedAt: string;
}

export function readLastJob(): StoredJob | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_JOB_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredJob;
    if (!parsed || typeof parsed.id !== "string" || !parsed.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeLastJob(job: StoredJob | null): void {
  if (typeof window === "undefined") return;
  try {
    if (job) {
      window.localStorage.setItem(LAST_JOB_KEY, JSON.stringify(job));
    } else {
      window.localStorage.removeItem(LAST_JOB_KEY);
    }
  } catch {
    // localStorage penuh atau diblokir: abaikan, hasil tetap tampil di memori.
  }
}

/** Header yang dipakai GET /api/review/[id] untuk mencocokkan riwayat. */
export function clientIdHeader(): HeadersInit {
  return { "x-review-client": reviewClientId() };
}

/**
 * Ambil daftar riwayat dari server. Mengembalikan array kosong bila
 * penyimpanan belum dikonfigurasi atau permintaan gagal — riwayat bersifat
 * tambahan, bukan syarat agar halaman bisa dipakai.
 */
export async function fetchReviewHistory(): Promise<ReviewHistoryItem[]> {
  try {
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    const response = await fetch(`${basePath}/api/review/history`, {
      headers: clientIdHeader(),
      cache: "no-store",
    });
    if (!response.ok) return [];
    const body = (await response.json()) as ReviewHistoryResponse;
    return Array.isArray(body.items) ? body.items : [];
  } catch {
    return [];
  }
}

/**
 * Ambil satu job review lengkap dari server. Riwayat hanya menyimpan
 * ringkasan, jadi laporan akhir dibaca lewat endpoint ini. Status/report
 * sengaja tidak divalidasi di sini — pemanggil yang memeriksa `status ===
 * "selesai" && report`.
 */
export async function fetchReviewJob(id: string): Promise<ReviewJobResponse> {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const response = await fetch(
    `${basePath}/api/review/${encodeURIComponent(id)}`,
    {
      headers: clientIdHeader(),
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`Gagal mengambil hasil review (${response.status}).`);
  }

  const body: unknown = await response.json();
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new Error("Respons hasil review tidak valid.");
  }

  return body as ReviewJobResponse;
}

/**
 * Salinan ringkas hasil terakhir di browser.
 *
 * Sumber kebenaran tetap server; ini hanya supaya halaman profil bisa
 * menampilkan ringkasan tanpa memanggil API, dan tetap ada saat offline.
 */
export interface StoredResult {
  programTitle: string;
  fileName: string;
  documentType: "CV" | "Esai" | "Keduanya";
  savedAt: string;
  model: string;
  overall: "kuat" | "cukup" | "lemah";
  averageScore: number;
}

export function readLastResult(): StoredResult | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LAST_RESULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredResult;
    return parsed && typeof parsed.savedAt === "string" ? parsed : null;
  } catch {
    return null;
  }
}

export function writeLastResult(result: StoredResult | null): void {
  if (typeof window === "undefined") return;
  try {
    if (result) {
      window.localStorage.setItem(LAST_RESULT_KEY, JSON.stringify(result));
    } else {
      window.localStorage.removeItem(LAST_RESULT_KEY);
    }
  } catch {
    // Sama seperti lastJob: kegagalan penyimpanan tidak boleh gagalkan alur.
  }
}


/** ID acak stabil per browser, dipakai untuk pembatas laju di server. */
export function reviewClientId(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated = `c_${crypto.randomUUID()}`;
    window.localStorage.setItem(CLIENT_ID_KEY, generated);
    return generated;
  } catch {
    return `c_${crypto.randomUUID()}`;
  }
}

/**
 * Ringkas profil menjadi payload yang dikirim ke API. Field yang tidak
 * relevan dengan jenjang tidak dikirim, supaya rubric tidak tercampur.
 */
export function reviewProfilePayload(
  profile: Profile | null,
  fallbackStage: "sma" | "kuliah",
): ReviewRequestBody["profile"] {
  if (!profile) {
    return { stage: fallbackStage, name: "Pelamar" };
  }

  const stage: "sma" | "kuliah" = profile.stage === "sma" ? "sma" : "kuliah";
  const base = {
    stage,
    name: profile.name || "Pelamar",
    targetFields: profile.targetFields ?? [],
    targetLevel: profile.targetLevel,
  };

  if (stage === "sma") {
    return {
      ...base,
      schoolName: profile.schoolName,
      graduationYear: profile.graduationYear,
      raporAvg: profile.raporAvg,
      classRankPercent: profile.classRankPercent ?? undefined,
      birthYear: profile.birthYear ?? undefined,
      economicNeed: profile.economicNeed,
      iqScore: profile.iqScore ?? undefined,
      satScore: profile.satScore ?? undefined,
    };
  }

  return {
    ...base,
    campus: profile.campus,
    major: profile.major,
    semester: profile.semester,
    gpa: profile.gpa,
    workYears: profile.workYears,
    englishTest: profile.englishTest,
    englishScore: profile.englishScore ?? undefined,
  };
}
