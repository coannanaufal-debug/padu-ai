import { Check, Quote, Sparkles } from "lucide-react";
import { SAMPLE_REVIEW } from "@/lib/data";
import { Badge } from "./ui";

export function SampleReview({ compact = false }: { compact?: boolean }) {
  return (
    <div className="surface-card animate-stage-in p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <Badge tone="amber">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Contoh analisis AI
          </Badge>
          <h3 className="mt-2 font-display text-lg font-bold text-ink">
            {SAMPLE_REVIEW.program}
          </h3>
          <p className="text-sm text-ink-muted">{SAMPLE_REVIEW.document}</p>
        </div>
        <div className="rounded-card bg-surface2 px-4 py-2.5 text-right ring-1 ring-inset ring-line">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">
            Skor rubric
          </p>
          <p className="font-display text-2xl font-bold text-ink">
            {SAMPLE_REVIEW.score}
            <span className="text-sm font-semibold text-ink-faint">
              /{SAMPLE_REVIEW.maxScore}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {SAMPLE_REVIEW.rubric.map((item) => (
          <div
            key={item.label}
            className="rounded-card border border-line bg-surface2 p-3.5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-ink">{item.label}</p>
              <span className="shrink-0 text-xs font-bold text-ink-faint">
                {item.score}/4
              </span>
            </div>
            <div className="mt-2 flex gap-1" aria-hidden="true">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={
                    step <= item.score
                      ? "h-1.5 flex-1 rounded-full bg-brand-600"
                      : "h-1.5 flex-1 rounded-full bg-line"
                  }
                />
              ))}
            </div>
            {!compact && (
              <p className="mt-2 text-xs leading-relaxed text-ink-faint">
                {item.note}
              </p>
            )}
          </div>
        ))}
      </div>

      {!compact && (
        <div className="mt-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">
            Contoh perbaikan
          </p>
          {SAMPLE_REVIEW.suggestions.map((suggestion) => (
            <div
              key={suggestion.before}
              className="rounded-card border border-line bg-surface p-4"
            >
              <p className="flex gap-2 text-xs leading-relaxed text-ink-faint line-through decoration-ink-faint/50">
                <Quote className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                {suggestion.before}
              </p>
              <p className="mt-2 flex gap-2 text-sm font-medium leading-relaxed text-ink">
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600"
                  aria-hidden="true"
                />
                {suggestion.after}
              </p>
              <p className="mt-2 pl-5 text-xs leading-relaxed text-ink-faint">
                {suggestion.why}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
