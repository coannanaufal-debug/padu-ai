import { Buffer } from "node:buffer";

/**
 * Ekstraksi teks dokumen di sisi server.
 *
 * Impor pustaka dilakukan dinamis supaya paket native (canvas/pdfjs) tidak
 * ikut dibundel ke dalam build client dan tidak dijalankan saat prerender.
 */

export class DocumentExtractionError extends Error {
  constructor(
    message: string,
    readonly code: "dokumen-kosong" | "format-tidak-didukung" | "gagal-ekstrak",
  ) {
    super(message);
    this.name = "DocumentExtractionError";
  }
}

export interface ExtractedDocument {
  fileName: string;
  text: string;
  /** Teks dipotong sebelum dikirim ke model. */
  truncated: boolean;
  originalLength: number;
}

/** Batas karakter yang dikirim ke model, kira-kira cukup untuk 5–15 halaman. */
export const MAX_TEXT_CHARS = 30_000;

/** Ambang minimum agar dokumen dianggap benar-benar berisi teks. */
const MIN_USEFUL_CHARS = 50;

export function extensionOf(fileName: string): "pdf" | "docx" | null {
  if (/\.pdf$/i.test(fileName)) return "pdf";
  if (/\.docx$/i.test(fileName)) return "docx";
  return null;
}

async function extractPdf(bytes: Uint8Array): Promise<string> {
  // unpdf membawa build pdf.js khusus serverless: tanpa DOMMatrix/canvas, jadi
  // aman dijalankan di Vercel maupun Node biasa.
  const { extractText } = await import("unpdf");
  const result = await extractText(bytes, { mergePages: true });
  return result.text ?? "";
}

async function extractDocx(bytes: Uint8Array): Promise<string> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({
    buffer: Buffer.from(bytes),
  });
  return result.value ?? "";
}

function normalize(text: string): string {
  return text
    .replace(/\r\n/g, "\n")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function countNonWhitespace(text: string): number {
  return text.replace(/\s/g, "").length;
}

export async function extractDocumentText(
  file: File,
): Promise<ExtractedDocument> {
  const extension = extensionOf(file.name);
  if (!extension) {
    throw new DocumentExtractionError(
      "Format file harus PDF atau DOCX.",
      "format-tidak-didukung",
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  let raw: string;
  try {
    raw = extension === "pdf" ? await extractPdf(bytes) : await extractDocx(bytes);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new DocumentExtractionError(
      `Dokumen tidak bisa dibaca (${extension.toUpperCase()}). Coba simpan ulang sebagai PDF standar atau DOCX. Detail: ${detail.slice(0, 160)}`,
      "gagal-ekstrak",
    );
  }

  const text = normalize(raw);
  if (countNonWhitespace(text) < MIN_USEFUL_CHARS) {
    throw new DocumentExtractionError(
      extension === "pdf"
        ? "Dokumen ini tidak berisi teks yang bisa dibaca. Sepertinya PDF hasil pindai/gambar. Versi ini belum mendukung OCR — unggah PDF yang teksnya bisa diseleksi, atau DOCX aslinya."
        : "Dokumen DOCX ini tidak berisi teks yang bisa dibaca.",
      "dokumen-kosong",
    );
  }

  const truncated = text.length > MAX_TEXT_CHARS;
  return {
    fileName: file.name,
    text: truncated ? text.slice(0, MAX_TEXT_CHARS) : text,
    truncated,
    originalLength: text.length,
  };
}
