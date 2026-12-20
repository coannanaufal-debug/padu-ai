"use client";

import { useState } from "react";
import { Download, Loader2 } from "lucide-react";
import { Button, buttonClass } from "@/components/ui";
import type { ReviewPdfInput } from "@/lib/pdf";
import { cn } from "@/lib/utils";

type Variant = NonNullable<Parameters<typeof buttonClass>[0]>;
type Size = NonNullable<Parameters<typeof buttonClass>[1]>;

/**
 * Dua jalur pemakaian:
 * - `input`: hasil sudah ada di layar (panel hasil review).
 * - `jobId`: riwayat hanya menyimpan ringkasan, jadi laporan diambil dulu.
 */
type DownloadReviewPdfButtonProps = {
  label?: string;
  variant?: Variant;
  size?: Size;
  className?: string;
  /** Dipakai di baris riwayat supaya tombol tidak mengubah tinggi baris. */
  compact?: boolean;
  ariaLabel?: string;
} & (
  | { input: ReviewPdfInput; jobId?: never; programTitle?: never }
  | { jobId: string; input?: never; programTitle?: string }
);

const NOT_READY = "Hasil review belum siap untuk diunduh.";

export function DownloadReviewPdfButton({
  input,
  jobId,
  programTitle,
  label = "Unduh PDF",
  variant = "primary",
  size = "md",
  className,
  compact = false,
  ariaLabel,
}: DownloadReviewPdfButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function resolveInput(): Promise<ReviewPdfInput> {
    if (input) return input;

    const { fetchReviewJob } = await import("@/lib/review/client");
    const job = await fetchReviewJob(jobId);
    if (job.status !== "selesai" || !job.report) {
      throw new Error(NOT_READY);
    }

    return {
      report: job.report,
      programTitle: programTitle ?? job.programId,
      fileName: job.fileName,
      documentType: job.documentType,
      model: job.model ?? "mock",
      createdAt: job.createdAt,
    };
  }

  async function handleDownload() {
    if (isLoading) return;

    setIsLoading(true);
    setError(null);

    try {
      const resolved = await resolveInput();
      const { downloadReviewPdf } = await import("@/lib/pdf");
      await downloadReviewPdf(resolved);
    } catch (cause) {
      setError(
        cause instanceof Error && cause.message === NOT_READY
          ? NOT_READY
          : "Gagal menyiapkan PDF. Coba lagi.",
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div
      className={cn(
        "relative inline-flex max-w-full flex-col items-stretch gap-1.5",
        compact && "gap-0",
        className,
      )}
    >
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleDownload}
        disabled={isLoading}
        aria-busy={isLoading}
        aria-label={ariaLabel ?? (isLoading ? "Menyiapkan PDF…" : label)}
        className={cn(
          compact
            ? "!h-8 !w-28 !shrink-0 !justify-center !px-2 !text-[11px]"
            : "w-full min-w-[10rem] whitespace-nowrap",
        )}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : (
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span className={compact ? "truncate" : undefined}>
          {isLoading ? "Menyiapkan PDF…" : label}
        </span>
      </Button>

      {compact ? (
        error ? (
          <span
            role="status"
            aria-live="polite"
            className="absolute left-0 top-full z-20 mt-1 w-max max-w-[15rem] rounded-lg border border-rose-200 bg-white px-2.5 py-1.5 text-[11px] leading-snug text-rose-700 shadow-soft"
          >
            {error}
          </span>
        ) : null
      ) : (
        <p
          role="status"
          aria-live="polite"
          className="min-h-[0.875rem] text-[11px] leading-[0.875rem] text-rose-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}
