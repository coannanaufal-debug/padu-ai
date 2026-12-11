import { NextResponse } from "next/server";

import { getReviewJob } from "@/lib/review/jobs";
import type { ReviewErrorResponse, ReviewJobResponse } from "@/lib/review/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Baca status satu job review.
 *
 * `clientId` wajib cocok dengan baris order, jadi menebak UUID saja tidak
 * cukup untuk membaca hasil orang lain. Ini bukan otentikasi kuat: id acak
 * browser hanya memisahkan riwayat demo antar-perangkat.
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const clientId = request.headers.get("x-review-client")?.trim() ?? "";

  if (!clientId || clientId.length < 8) {
    return NextResponse.json<ReviewErrorResponse>(
      {
        error: "Permintaan tidak valid.",
        code: "validasi",
      },
      { status: 400 },
    );
  }

  const job = await getReviewJob(id, clientId);
  if (!job) {
    return NextResponse.json<ReviewErrorResponse>(
      { error: "Hasil review tidak ditemukan.", code: "tidak-diizinkan" },
      { status: 404 },
    );
  }

  const body: ReviewJobResponse = {
    id: job.id,
    status: job.status,
    programId: job.programId,
    documentType: job.documentType,
    fileName: job.fileName,
    model: job.model,
    createdAt: job.createdAt,
    report: job.report,
    error:
      job.status === "gagal"
        ? {
            code: (job.errorCode as ReviewErrorResponse["code"]) ?? "server",
            message: job.errorMessage ?? "Analisis dokumen gagal.",
          }
        : null,
  };

  return NextResponse.json(body, {
    // Status berubah selama proses; jangan pernah di-cache.
    headers: { "Cache-Control": "no-store" },
  });
}
