import { z } from "zod";
import { REVIEW_MODEL, type ReviewReport, type ReviewVerdict } from "./types";

const verdictSchema = z.enum(["kuat", "cukup", "lemah"]);

const criterionSchema = z.object({
  key: z.string().min(1),
  label: z.string().min(1),
  score: z.number().min(0).max(100),
  verdict: verdictSchema,
  evidence: z.string().default(""),
  suggestion: z.string().default(""),
});

const reportSchema = z.object({
  overall: verdictSchema,
  summary: z.string().min(1),
  criteria: z.array(criterionSchema).min(1),
  strengths: z.array(z.string()).default([]),
  improvements: z.array(z.string()).default([]),
  note: z.string().default(""),
});

export class SnifoxError extends Error {
  constructor(
    message: string,
    readonly code: "gateway-gagal" | "timeout" | "belum-dikonfigurasi",
  ) {
    super(message);
    this.name = "SnifoxError";
  }
}

const BASE_URL =
  process.env.SNIFOXAI_BASE_URL?.trim() || "https://core.snifoxai.com/v1";
const API_KEY = process.env.SNIFOXAI_API_KEY?.trim();
const MODEL = process.env.SNIFOXAI_MODEL?.trim() || REVIEW_MODEL;
const TIMEOUT_MS = 60_000;

export function isMockMode(): boolean {
  return process.env.REVIEW_MOCK === "1";
}

export function isConfigured(): boolean {
  return Boolean(API_KEY);
}

/** Buang pagar markdown dan teks di luar objek JSON pertama. */
function extractJson(raw: string): unknown {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fenced ? fenced[1] : trimmed;

  const start = candidate.indexOf("{");
  if (start === -1) throw new Error("Tidak ada objek JSON pada balasan model.");
  const end = candidate.lastIndexOf("}");
  if (end <= start) throw new Error("Objek JSON pada balasan model tidak utuh.");

  return JSON.parse(candidate.slice(start, end + 1));
}

interface ChatMessage {
  role: "system" | "user";
  content: string;
}

interface ChatCompletionResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: { message?: string };
}

/**
 * Memanggil gateway SnifoxAI (OpenAI-compatible). Tanpa retry otomatis supaya
 * satu permintaan pengguna tidak menagih dua kali.
 */
export async function requestReview(
  messages: ChatMessage[],
): Promise<{ report: ReviewReport; model: string }> {
  if (!API_KEY) {
    throw new SnifoxError(
      "SNIFOXAI_API_KEY belum diatur di server. Tambahkan variabel ini untuk mengaktifkan review dokumen.",
      "belum-dikonfigurasi",
    );
  }

  let response: Response;
  try {
    response = await fetch(`${BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: 0.2,
        response_format: { type: "json_object" },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
      cache: "no-store",
    });
  } catch (error) {
    if (error instanceof Error && error.name === "TimeoutError") {
      throw new SnifoxError(
        "Analisis dokumen melewati batas waktu. Coba lagi sebentar lagi.",
        "timeout",
      );
    }
    throw new SnifoxError(
      "Tidak bisa menghubungi layanan analisis. Coba lagi sebentar lagi.",
      "gateway-gagal",
    );
  }

  if (!response.ok) {
    const status = response.status;
    const hint =
      status === 401 || status === 403
        ? "Kunci API ditolak. Periksa SNIFOXAI_API_KEY."
        : status === 429
          ? "Kuota model sedang penuh. Coba lagi nanti."
          : "Layanan analisis mengembalikan error.";
    throw new SnifoxError(`${hint} (HTTP ${status})`, "gateway-gagal");
  }

  let payload: ChatCompletionResponse;
  try {
    payload = (await response.json()) as ChatCompletionResponse;
  } catch {
    throw new SnifoxError("Balasan layanan analisis bukan JSON.", "gateway-gagal");
  }

  const content = payload.choices?.[0]?.message?.content;
  if (!content || typeof content !== "string") {
    throw new SnifoxError("Balasan layanan analisis kosong.", "gateway-gagal");
  }

  let parsed: unknown;
  try {
    parsed = extractJson(content);
  } catch {
    throw new SnifoxError(
      "Model tidak mengembalikan laporan yang bisa dibaca. Coba lagi.",
      "gateway-gagal",
    );
  }

  const validated = reportSchema.safeParse(parsed);
  if (!validated.success) {
    throw new SnifoxError(
      "Bentuk laporan dari model tidak sesuai. Coba lagi.",
      "gateway-gagal",
    );
  }

  return { report: validated.data as ReviewReport, model: MODEL };
}

/**
 * Laporan tiruan yang deterministik untuk pengembangan tanpa memanggil API.
 * Ditandai jelas di `note` agar tidak tertukar dengan hasil nyata.
 */
export function mockReport(input: {
  programTitle: string;
  documentType: string;
  text: string;
  truncated: boolean;
}): ReviewReport {
  const verdict: ReviewVerdict = "cukup";
  return {
    overall: verdict,
    summary: `Laporan contoh untuk ${input.documentType.toLowerCase()} pada ${input.programTitle}. Ini bukan hasil analisis model nyata.`,
    criteria: [
      {
        key: "kesesuaian-program",
        label: "Kesesuaian dengan program",
        score: 68,
        verdict: "cukup",
        evidence: input.text.slice(0, 120) || "Tidak ditemukan di dokumen",
        suggestion:
          "Sebutkan nama program dan alasan memilihnya di paragraf pembuka.",
      },
      {
        key: "bukti-akademik",
        label: "Bukti akademik dan prestasi",
        score: 62,
        verdict: "cukup",
        evidence: "Tidak ditemukan di dokumen",
        suggestion:
          "Tambahkan angka konkret: rapor/IPK, peringkat, atau prestasi yang bisa diverifikasi.",
      },
      {
        key: "motivasi",
        label: "Motivasi",
        score: 70,
        verdict: "cukup",
        evidence: "Tidak ditemukan di dokumen",
        suggestion:
          "Hubungkan motivasi dengan pengalaman pribadi, bukan pernyataan umum.",
      },
      {
        key: "kualitas-penulisan",
        label: "Kualitas penulisan",
        score: 66,
        verdict: "cukup",
        evidence: "Tidak ditemukan di dokumen",
        suggestion: "Pecah kalimat panjang dan hilangkan pengulangan.",
      },
    ],
    strengths: ["Struktur dokumen mudah diikuti."],
    improvements: [
      "Tambahkan bukti yang bisa diverifikasi.",
      "Sebutkan kontribusi konkret, bukan hanya minat.",
      "Pangkas bagian yang tidak mendukung argumen utama.",
    ],
    note: input.truncated
      ? "Mode contoh aktif: laporan ini tidak dibuat model dan tidak ada biaya token. Dokumen juga dipotong karena melebihi batas."
      : "Mode contoh aktif: laporan ini tidak dibuat model dan tidak ada biaya token.",
  };
}
