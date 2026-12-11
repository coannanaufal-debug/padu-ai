import { NextResponse } from "next/server";

import { deleteReviewJobs } from "@/lib/review/jobs";
import type { ReviewErrorResponse } from "@/lib/review/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Hapus riwayat review milik satu browser.
 *
 * Klien hanya mengirim `clientId` acak dari localStorage. Teks dokumen tidak
 * pernah disimpan, jadi yang terhapus hanya metadata pesanan dan laporannya.
 */
export async function DELETE(request: Request) {
  const clientId = request.headers.get("x-review-client")?.trim() ?? "";
  if (!clientId || clientId.length < 8) {
    return NextResponse.json<ReviewErrorResponse>(
      { error: "Permintaan tidak valid.", code: "validasi" },
      { status: 400 },
    );
  }

  const removed = await deleteReviewJobs(clientId);
  return NextResponse.json({ removed }, { status: 200 });
}
