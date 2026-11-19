import { Check, Quote, Sparkles } from "lucide-react";
import { SAMPLE_REVIEW } from "@/lib/data";
import { Badge } from "./ui";

export function SampleReview({ compact = false }: { compact?: boolean }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <Badge tone="amber">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Contoh keluaran
          </Badge>
          <h3 className="mt-2 font-display text-lg font-bold text-slate-900">
            {SAMPLE_REVIEW.program}
          </h3>
          <p className="text-sm text-slate-500">{SAMPLE_REVIEW.document}</p>
        </div>
        <div className="rounded-xl bg-slate-50 px-4 py-2.5 text-right ring-1 ring-inset ring-slate-200">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Skor rubric
          </p>
          <p className="font-display text-2xl font-bold text-slate-900">
            {SAMPLE_REVIEW.score}
            <span className="text-sm font-semibold text-slate-500">
              /{SAMPLE_REVIEW.maxScore}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {SAMPLE_REVIEW.rubric.map((item) => (
          <div
            key={item.label}
            className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-slate-800">
                {item.label}
              </p>
              <span className="shrink-0 text-xs font-bold text-slate-500">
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
                      : "h-1.5 flex-1 rounded-full bg-slate-200"
                  }
                />
              ))}
            </div>
            {!compact && (
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                {item.note}
              </p>
            )}
          </div>
        ))}
      </div>

      {!compact && (
        <div className="mt-5 space-y-3">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
            Contoh perbaikan
          </p>
          {SAMPLE_REVIEW.suggestions.map((suggestion) => (
            <div
              key={suggestion.before}
              className="rounded-xl border border-slate-200 p-4"
            >
              <p className="flex gap-2 text-xs leading-relaxed text-slate-500 line-through decoration-slate-300">
                <Quote className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                {suggestion.before}
              </p>
              <p className="mt-2 flex gap-2 text-sm font-medium leading-relaxed text-slate-800">
                <Check
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
                  aria-hidden="true"
                />
                {suggestion.after}
              </p>
              <p className="mt-2 pl-5 text-xs leading-relaxed text-slate-500">
                {suggestion.why}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
