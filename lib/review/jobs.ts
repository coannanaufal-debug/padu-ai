/**
 * Penulis Supabase untuk job review.
 *
 * Memakai service role karena route API menulis atas nama sistem, bukan atas
 * nama sesi pengguna: pembaca hasil adalah browser anonim yang hanya memegang
 * `clientId` acak. `clientId` tidak rahasia, jadi jangan pernah menganggapnya
 * sebagai otentikasi kuat — ini hanya pemisah riwayat demo.
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import type { ReviewDocumentType, ReviewReport } from "./types";

export interface ReviewJobInput {
  clientId: string;
  programId: string;
  documentType: ReviewDocumentType;
  fileName: string;
  notes: string;
}

export interface ReviewJobResult {
  orderId: string;
  model: string;
  report: ReviewReport;
}

function serviceClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      // Hasil review harus langsung terbaca setelah ditulis.
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });
}

export function isJobStoreConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.SUPABASE_SERVICE_ROLE_KEY?.trim(),
  );
}

/**
 * Buat baris order sebelum model dipanggil. Mengembalikan null jika
 * penyimpanan belum dikonfigurasi; pemanggil lalu memakai jalur lama
 * (hasil hanya di respons) daripada menggagalkan seluruh review.
 */
export async function createReviewJob(
  input: ReviewJobInput,
): Promise<string | null> {
  const sb = serviceClient();
  if (!sb) return null;

  const { data, error } = await sb
    .from("review_orders")
    .insert({
      client_id: input.clientId,
      opportunity_id: input.programId,
      document_type: input.documentType,
      file_name: input.fileName,
      notes: input.notes || null,
      paid: true,
      status: "menunggu",
    })
    .select("id")
    .maybeSingle();

  if (error || !data) return null;
  return data.id as string;
}

/** Tandai order selesai dan simpan laporan akhirnya. */
export async function completeReviewJob(
  orderId: string,
  result: ReviewJobResult,
): Promise<void> {
  const sb = serviceClient();
  if (!sb) return;

  const { error: resultError } = await sb.from("review_results").upsert(
    {
      order_id: orderId,
      payload: { model: result.model, report: result.report },
    },
    { onConflict: "order_id" },
  );
  if (resultError) return;

  await sb
    .from("review_orders")
    .update({ status: "selesai", model: result.model, updated_at: new Date().toISOString() })
    .eq("id", orderId);
}

/** Tandai order gagal supaya halaman yang di-refresh tidak menunggu selamanya. */
export async function failReviewJob(
  orderId: string,
  code: string,
  message: string,
): Promise<void> {
  const sb = serviceClient();
  if (!sb) return;

  await sb
    .from("review_orders")
    .update({
      status: "gagal",
      error_code: code,
      error_message: message.slice(0, 500),
      updated_at: new Date().toISOString(),
    })
    .eq("id", orderId);
}

/** Hapus semua job milik satu browser; dipakai tombol "Hapus semua data". */
export async function deleteReviewJobs(clientId: string): Promise<number> {
  const sb = serviceClient();
  if (!sb) return 0;

  const { data } = await sb
    .from("review_orders")
    .select("id")
    .eq("client_id", clientId);

  const ids = (data ?? []).map((row) => row.id as string);
  if (ids.length === 0) return 0;

  // Hasil punya FK ke order tanpa cascade; hapus dulu supaya tidak gagal.
  await sb.from("review_results").delete().in("order_id", ids);
  await sb.from("review_orders").delete().in("id", ids);
  return ids.length;
}

export interface ReviewJobSnapshot {
  id: string;
  status: "menunggu" | "selesai" | "gagal";
  programId: string;
  documentType: ReviewDocumentType;
  fileName: string;
  model: string | null;
  createdAt: string;
  report: ReviewReport | null;
  errorCode: string | null;
  errorMessage: string | null;
}

function asDocumentType(value: unknown): ReviewDocumentType {
  if (value === "CV") return "CV";
  if (value === "Keduanya") return "Keduanya";
  return "Esai";
}

/** Baca satu order beserta hasilnya; null jika tidak ada atau bukan milik clientId. */
export async function getReviewJob(
  orderId: string,
  clientId: string,
): Promise<ReviewJobSnapshot | null> {
  const sb = serviceClient();
  if (!sb) return null;

  const { data, error } = await sb
    .from("review_orders")
    .select(
      "id, status, opportunity_id, document_type, file_name, model, submitted_at, error_code, error_message, review_results(payload)",
    )
    .eq("id", orderId)
    .eq("client_id", clientId)
    .maybeSingle();

  if (error || !data) return null;

  const row = data as unknown as Record<string, unknown>;
  const related = row.review_results as unknown;
  const payload =
    Array.isArray(related) && related.length > 0
      ? ((related[0] as Record<string, unknown>).payload as Record<string, unknown>)
      : related && typeof related === "object"
        ? ((related as Record<string, unknown>).payload as Record<string, unknown>)
        : null;

  return {
    id: String(row.id),
    status:
      row.status === "selesai"
        ? "selesai"
        : row.status === "gagal"
          ? "gagal"
          : "menunggu",
    programId: String(row.opportunity_id ?? ""),
    documentType: asDocumentType(row.document_type),
    fileName: String(row.file_name ?? ""),
    model: row.model ? String(row.model) : null,
    createdAt: String(row.submitted_at ?? ""),
    report: payload ? (payload.report as ReviewReport) : null,
    errorCode: row.error_code ? String(row.error_code) : null,
    errorMessage: row.error_message ? String(row.error_message) : null,
  };
}

export interface ReviewHistoryEntry {
  id: string;
  status: "menunggu" | "selesai" | "gagal";
  programId: string;
  documentType: ReviewDocumentType;
  fileName: string;
  model: string | null;
  createdAt: string;
  overall: ReviewReport["overall"] | null;
  averageScore: number | null;
}

/**
 * Daftar riwayat satu browser, terbaru lebih dulu.
 *
 * Laporan lengkap ikut dibaca karena skor rata-rata dihitung dari kriteria.
 * Jumlahnya dibatasi supaya satu permintaan tidak menarik ratusan laporan.
 */
export async function listReviewJobs(
  clientId: string,
  limit = 20,
): Promise<ReviewHistoryEntry[]> {
  const sb = serviceClient();
  if (!sb) return [];

  const { data, error } = await sb
    .from("review_orders")
    .select(
      "id, status, opportunity_id, document_type, file_name, model, submitted_at, review_results(payload)",
    )
    .eq("client_id", clientId)
    .order("submitted_at", { ascending: false })
    .limit(limit);

  if (error || !data) return [];

  return (data as unknown as Record<string, unknown>[]).map((row) => {
    const related = row.review_results as unknown;
    const rawPayload = Array.isArray(related) && related.length > 0
      ? (related[0] as Record<string, unknown>).payload
      : related && typeof related === "object"
        ? (related as Record<string, unknown>).payload
        : null;
    const payload = (rawPayload ?? null) as Record<string, unknown> | null;
    const report = payload?.report as ReviewReport | undefined;

    return {
      id: String(row.id),
      status:
        row.status === "selesai"
          ? "selesai"
          : row.status === "gagal"
            ? "gagal"
            : "menunggu",
      programId: String(row.opportunity_id ?? ""),
      documentType: asDocumentType(row.document_type),
      fileName: String(row.file_name ?? ""),
      model: row.model ? String(row.model) : null,
      createdAt: String(row.submitted_at ?? ""),
      overall: report?.overall ?? null,
      averageScore:
        report && report.criteria.length > 0
          ? Math.round(
              report.criteria.reduce((sum, item) => sum + item.score, 0) /
                report.criteria.length,
            )
          : null,
    };
  });
}
