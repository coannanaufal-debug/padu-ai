/**
 * Pipeline satu job review: ekstraksi → prompt → model.
 *
 * Dipisah dari route supaya dua jalur bisa memakainya:
 * - dengan penyimpanan: dipanggil dari `after()`, respons sudah terkirim dulu;
 * - tanpa penyimpanan: dipanggil langsung dan hasilnya ikut respons.
 */

import { DocumentExtractionError, extractDocumentText } from "./parse-document";
import { buildReviewMessages } from "./prompt";
import { completeReviewJob, failReviewJob } from "./jobs";
import {
  isConfigured,
  isMockMode,
  mockReport,
  requestReview,
  SnifoxError,
} from "./snifox";
import type { ReviewErrorResponse, ReviewRequestBody, ReviewReport } from "./types";
import type { Opportunity } from "@/lib/types";

export interface BuildArgs {
  opportunity: Opportunity;
  payload: ReviewRequestBody;
  file: File;
}

export interface BuildResult {
  report: ReviewReport;
  model: string;
  fileName: string;
}

/** Kegagalan yang sudah punya kode dan status HTTP untuk klien. */
export class ReviewFailure extends Error {
  constructor(
    readonly code: ReviewErrorResponse["code"],
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "ReviewFailure";
  }
}

export async function buildReviewReport({
  opportunity,
  payload,
  file,
}: BuildArgs): Promise<BuildResult> {
  let document;
  try {
    document = await extractDocumentText(file);
  } catch (error) {
    if (error instanceof DocumentExtractionError) {
      throw new ReviewFailure(
        error.code,
        error.message,
        error.code === "dokumen-kosong" ? 422 : 400,
      );
    }
    throw new ReviewFailure(
      "server",
      "Dokumen gagal diproses. Coba file lain atau simpan ulang dokumen.",
      500,
    );
  }

  const messages = buildReviewMessages({
    opportunity,
    payload,
    document,
    notes: payload.notes,
  });

  let report: ReviewReport;
  let model: string;

  if (isMockMode()) {
    report = mockReport({
      programTitle: opportunity.title,
      documentType: payload.documentType,
      text: document.text,
      truncated: document.truncated,
    });
    model = "mock";
  } else if (!isConfigured()) {
    throw new ReviewFailure(
      "belum-dikonfigurasi",
      "Review dokumen belum dikonfigurasi di server. Hubungi pengelola untuk mengatur kunci API.",
      503,
    );
  } else {
    try {
      const result = await requestReview(messages);
      report = result.report;
      model = result.model;
    } catch (error) {
      if (error instanceof SnifoxError) {
        throw new ReviewFailure(
          error.code,
          error.message,
          error.code === "timeout" ? 504 : 502,
        );
      }
      throw new ReviewFailure(
        "server",
        "Analisis dokumen gagal karena kesalahan tak terduga.",
        500,
      );
    }
  }

  if (document.truncated && !report.note.includes("dipotong")) {
    report.note = `${report.note} Dokumen dipotong pada ${document.text.length} karakter pertama; bagian setelahnya tidak dinilai.`.trim();
  }

  return { report, model, fileName: document.fileName };
}

/** Jalankan job lalu simpan hasilnya; tidak pernah melempar ke pemanggil. */
export async function runReviewJob(
  orderId: string,
  args: BuildArgs,
): Promise<void> {
  try {
    const result = await buildReviewReport(args);
    await completeReviewJob(orderId, {
      orderId,
      model: result.model,
      report: result.report,
    });
  } catch (error) {
    if (error instanceof ReviewFailure) {
      await failReviewJob(orderId, error.code, error.message);
      return;
    }
    await failReviewJob(
      orderId,
      "server",
      error instanceof Error ? error.message : "Analisis gagal.",
    );
  }
}
