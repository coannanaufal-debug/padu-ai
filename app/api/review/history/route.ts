import { NextResponse } from "next/server";

import { deleteReviewJobs, isJobStoreConfigured, listReviewJobs } from "@/lib/review/jobs";
import type {
  ReviewErrorResponse,
  ReviewHistoryResponse,
} from "@/lib/review/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function clientIdOf(request: Request): string {
  return request.headers.get("x-review-client")?.trim() ?? "";
}

/**
 * Daftar riwayat review milik satu browser, terbaru lebih dulu.
 *
 * Tanpa penyimpanan server, daftar kosong dan `configured: false` — klien
 * lalu tidak menampilkan bagian riwayat sama sekali.
 */
export async function GET(request: Request) {
  const clientId = clientIdOf(request);
  if (!clientId || clientId.length < 8) {
    return NextResponse.json<ReviewErrorResponse>(
      { error: "Permintaan tidak valid.", code: "validasi" },
      { status: 400 },
    );
  }

  const configured = isJobStoreConfigured();
  const items = configured ? await listReviewJobs(clientId) : [];

  return NextResponse.json<ReviewHistoryResponse>(
    { items, configured },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/**
 * Hapus riwayat review milik satu browser.
 *
 * Klien hanya mengirim `clientId` acak dari localStorage. Teks dokumen tidak
 * pernah disimpan, jadi yang terhapus hanya metadata pesanan dan laporannya.
 */
export async function DELETE(request: Request) {
  const clientId = clientIdOf(request);
  if (!clientId || clientId.length < 8) {
    return NextResponse.json<ReviewErrorResponse>(
      { error: "Permintaan tidak valid.", code: "validasi" },
      { status: 400 },
    );
  }

  const removed = await deleteReviewJobs(clientId);
  return NextResponse.json({ removed }, { status: 200 });
}
