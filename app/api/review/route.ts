import { after, NextResponse } from "next/server";
import { z } from "zod";
import { getSeedOpportunities } from "@/lib/data";
import { getOpportunityById } from "@/lib/db/opportunities";
import { extensionOf } from "@/lib/review/parse-document";
import { createReviewJob } from "@/lib/review/jobs";
import { buildReviewReport, ReviewFailure, runReviewJob } from "@/lib/review/run";
import { isConfigured, isMockMode } from "@/lib/review/snifox";
import type {
  ReviewErrorResponse,
  ReviewJobResponse,
  ReviewRequestBody,
  ReviewResponse,
} from "@/lib/review/types";
import type { Opportunity } from "@/lib/types";

// Ekstraksi PDF dan panggilan model butuh runtime Node, bukan Edge.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Analisis nyata 20–35 detik. Vercel Hobby membatasi 60 detik per fungsi, dan
// `after()` memakai jatah waktu yang sama.
export const maxDuration = 60;

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const MAX_REVIEWS_PER_HOUR = 3;
const HOUR_MS = 60 * 60 * 1000;

const profileSchema = z.object({
  stage: z.enum(["sma", "kuliah"]),
  name: z.string().trim().min(1).max(120),
  schoolName: z.string().max(160).optional(),
  graduationYear: z.number().int().min(2000).max(2100).optional(),
  raporAvg: z.number().min(0).max(100).optional(),
  classRankPercent: z.number().min(0).max(100).nullable().optional(),
  birthYear: z.number().int().min(1950).max(2100).nullable().optional(),
  economicNeed: z.enum(["kip", "dtks", "sktm", "tidak"]).optional(),
  iqScore: z.number().min(0).max(300).nullable().optional(),
  satScore: z.number().min(0).max(1600).nullable().optional(),
  campus: z.string().max(160).optional(),
  major: z.string().max(120).optional(),
  semester: z.number().int().min(1).max(20).optional(),
  gpa: z.number().min(0).max(4).optional(),
  workYears: z.number().min(0).max(50).optional(),
  englishTest: z.string().max(40).optional(),
  englishScore: z.number().min(0).max(200).nullable().optional(),
  targetFields: z.array(z.string().max(80)).max(20).optional(),
  targetLevel: z.string().max(40).optional(),
});

const payloadSchema = z.object({
  programId: z.string().trim().min(1).max(200),
  documentType: z.enum(["CV", "Esai", "Keduanya"]),
  profile: profileSchema,
  consent: z.literal(true),
  clientId: z.string().trim().min(8).max(120),
  notes: z.string().max(500).optional(),
});

/**
 * Pembatas laju sederhana, per instance. Tidak menggantikan penyimpanan
 * permanen, tetapi cukup untuk demo agar satu browser tidak membanjiri model.
 */
const requestLog = new Map<string, number[]>();

function isRateLimited(clientId: string): boolean {
  const now = Date.now();

  // Jaga peta tetap kecil: bersihkan entri yang seluruhnya sudah kedaluwarsa.
  if (requestLog.size > 500) {
    for (const [key, timestamps] of requestLog) {
      if (timestamps.every((timestamp) => now - timestamp >= HOUR_MS)) {
        requestLog.delete(key);
      }
    }
  }

  const recent = (requestLog.get(clientId) ?? []).filter(
    (timestamp) => now - timestamp < HOUR_MS,
  );
  if (recent.length >= MAX_REVIEWS_PER_HOUR) {
    requestLog.set(clientId, recent);
    return true;
  }
  recent.push(now);
  requestLog.set(clientId, recent);
  return false;
}

function fail(
  code: ReviewErrorResponse["code"],
  error: string,
  status: number,
) {
  return NextResponse.json<ReviewErrorResponse>({ error, code }, { status });
}

function resolveOpportunity(id: string): Opportunity | null {
  return getSeedOpportunities().find((item) => item.id === id) ?? null;
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail(
      "validasi",
      "Permintaan tidak bisa dibaca. Kirim file dan data sebagai multipart/form-data.",
      400,
    );
  }

  const rawPayload = formData.get("payload");
  if (typeof rawPayload !== "string") {
    return fail("validasi", "Data profil dan program tidak ditemukan.", 400);
  }

  let payload: ReviewRequestBody;
  try {
    const parsed = payloadSchema.safeParse(JSON.parse(rawPayload));
    if (!parsed.success) {
      return fail(
        "validasi",
        "Data profil tidak valid. Periksa kembali isian sebelum mengirim.",
        400,
      );
    }
    payload = parsed.data as ReviewRequestBody;
  } catch {
    return fail("validasi", "Data profil bukan JSON yang valid.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return fail("validasi", "File dokumen tidak ditemukan.", 400);
  }
  if (file.size > MAX_FILE_BYTES) {
    return fail("validasi", "Ukuran file maksimal 5 MB.", 413);
  }
  if (file.size === 0) {
    return fail("validasi", "File dokumen kosong.", 400);
  }
  if (!extensionOf(file.name)) {
    return fail("format-tidak-didukung", "Format file harus PDF atau DOCX.", 400);
  }

  const mock = isMockMode();
  if (!mock && !isConfigured()) {
    return fail(
      "belum-dikonfigurasi",
      "Review dokumen belum dikonfigurasi di server. Hubungi pengelola untuk mengatur kunci API.",
      503,
    );
  }

  // Cari program di database dulu (data resmi terbaru), lalu fallback ke seed.
  const { opportunity: dbOpportunity } = await getOpportunityById(
    payload.programId,
  );
  const opportunity = dbOpportunity ?? resolveOpportunity(payload.programId);
  if (!opportunity) {
    return fail("program-tidak-ditemukan", "Program tidak ditemukan.", 404);
  }

  // Batas berlaku juga saat mode contoh, supaya perilaku yang terlihat di UI
  // sama dengan yang dijanjikan pada copy.
  if (isRateLimited(payload.clientId)) {
    return fail(
      "batas-review",
      `Batas demo ${MAX_REVIEWS_PER_HOUR} review per jam sudah tercapai. Coba lagi nanti.`,
      429,
    );
  }

  const args = { opportunity, payload, file };

  // Jalur utama: simpan job dulu, kirim id, kerjakan setelah respons terkirim.
  const orderId = await createReviewJob({
    clientId: payload.clientId,
    programId: opportunity.id,
    documentType: payload.documentType,
    fileName: file.name,
    notes: payload.notes ?? "",
  });

  if (orderId) {
    after(async () => {
      await runReviewJob(orderId, args);
    });

    const queued: ReviewJobResponse = {
      id: orderId,
      status: "menunggu",
      programId: opportunity.id,
      documentType: payload.documentType,
      fileName: file.name,
      model: null,
      createdAt: new Date().toISOString(),
      report: null,
      error: null,
    };
    return NextResponse.json(queued, { status: 202 });
  }

  // Cadangan: service role belum dipasang. Hasil hanya hidup di respons ini.
  try {
    const result = await buildReviewReport(args);
    const body: ReviewResponse = {
      id: crypto.randomUUID(),
      status: "selesai",
      programId: opportunity.id,
      documentType: payload.documentType,
      fileName: result.fileName,
      model: result.model,
      createdAt: new Date().toISOString(),
      report: result.report,
    };
    return NextResponse.json(body);
  } catch (error) {
    if (error instanceof ReviewFailure) {
      return fail(error.code, error.message, error.status);
    }
    return fail("server", "Analisis dokumen gagal.", 500);
  }
}
