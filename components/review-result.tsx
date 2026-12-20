import {
  AlertTriangle,
  ArrowDownRight,
  Check,
  Quote,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { DownloadReviewPdfButton } from "@/components/download-review-pdf-button";
import { Badge } from "@/components/ui";
import type { ReviewReport, ReviewVerdict } from "@/lib/review/types";
import { cn } from "@/lib/utils";

const VERDICT_META: Record<
  ReviewVerdict,
  { label: string; tone: "emerald" | "amber" | "rose"; bar: string }
> = {
  kuat: { label: "Kuat", tone: "emerald", bar: "bg-emerald-500" },
  cukup: { label: "Cukup", tone: "amber", bar: "bg-amber-500" },
  lemah: { label: "Lemah", tone: "rose", bar: "bg-rose-500" },
};

export function ReviewResult({
  report,
  fileName,
  programTitle,
  model,
  isMock,
  documentType,
  createdAt,
}: {
  report: ReviewReport;
  fileName: string;
  programTitle: string;
  model: string;
  isMock: boolean;
  /** Opsional supaya panel hasil tetap bisa dipakai tanpa metadata PDF. */
  documentType?: string;
  createdAt?: string;
}) {
  const overall = VERDICT_META[report.overall];

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-stage border border-line bg-surface shadow-stage">
        <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={overall.tone}>{overall.label}</Badge>
              {isMock ? (
                <Badge tone="amber">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Mode contoh
                </Badge>
              ) : (
                <Badge tone="brand">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Analisis AI
                </Badge>
              )}
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-ink">
              Hasil review {fileName}
            </h2>
            <p className="mt-1 text-xs text-ink-faint">
              Rubric: {programTitle}
            </p>
          </div>
          <div className="shrink-0 rounded-card bg-surface2 px-4 py-2.5 text-right ring-1 ring-inset ring-line">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
              Rata-rata skor
            </p>
            <p className="font-display text-2xl font-bold text-ink">
              {Math.round(
                report.criteria.reduce((sum, item) => sum + item.score, 0) /
                  Math.max(1, report.criteria.length),
              )}
              <span className="text-sm font-semibold text-ink-faint">/100</span>
            </p>
          </div>
        </div>

        <p className="border-b border-line px-5 py-4 text-sm leading-relaxed text-ink-muted">
          {report.summary}
        </p>

        {documentType && createdAt && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line bg-surface2/50 px-5 py-3">
            <p className="text-xs text-ink-muted">
              Laporan ini bisa disimpan sebagai PDF.
            </p>
            <DownloadReviewPdfButton
              input={{
                report,
                programTitle,
                fileName,
                documentType,
                model,
                createdAt,
              }}
              label="Unduh PDF review"
              variant="secondary"
              size="sm"
              className="w-full sm:w-auto"
            />
          </div>
        )}

        <div className="space-y-3 p-5">
          {report.criteria.map((criterion) => {
            const meta = VERDICT_META[criterion.verdict];
            return (
              <div
                key={criterion.key}
                className="rounded-card border border-line bg-surface2 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 text-sm font-semibold text-ink">
                    {criterion.label}
                  </p>
                  <span className="shrink-0 text-xs font-bold text-ink-faint">
                    {criterion.score}/100
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                  <div
                    className={cn("h-full rounded-full", meta.bar)}
                    style={{
                      width: `${Math.min(100, Math.max(0, criterion.score))}%`,
                    }}
                  />
                </div>
                {criterion.evidence && (
                  <p className="mt-2.5 flex gap-2 text-xs italic leading-relaxed text-ink-faint">
                    <Quote className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                    {criterion.evidence}
                  </p>
                )}
                {criterion.suggestion && (
                  <p className="mt-2 flex gap-2 text-xs leading-relaxed text-ink-muted">
                    <ArrowDownRight
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600"
                      aria-hidden="true"
                    />
                    {criterion.suggestion}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {report.strengths.length > 0 && (
          <div className="surface-card p-5">
            <p className="flex items-center gap-2 font-display text-sm font-bold text-ink">
              <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              Yang sudah kuat
            </p>
            <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-muted">
              {report.strengths.map((item) => (
                <li key={item} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}

        {report.improvements.length > 0 && (
          <div className="surface-card p-5">
            <p className="flex items-center gap-2 font-display text-sm font-bold text-ink">
              <TrendingUp className="h-4 w-4 text-brand-600" aria-hidden="true" />
              Prioritas perbaikan
            </p>
            <ol className="mt-3 space-y-2 text-xs leading-relaxed text-ink-muted">
              {report.improvements.map((item, index) => (
                <li key={item} className="flex gap-2">
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[10px] font-bold text-brand-700">
                    {index + 1}
                  </span>
                  {item}
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>

      {report.note && (
        <div className="flex items-start gap-2.5 rounded-card border border-warm-200 bg-warm-50 p-4 text-[11px] leading-relaxed text-warm-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            {report.note}
            {isMock ? "" : ` Model: ${model}.`}
          </span>
        </div>
      )}
    </div>
  );
}
