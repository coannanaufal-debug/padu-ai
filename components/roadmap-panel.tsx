import { Badge, Card, Eyebrow } from "@/components/ui";
import { buildRoadmap } from "@/lib/roadmap";
import type { MatchResult, Opportunity, Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

export function RoadmapPanel({
  opportunity,
  profile,
  match,
  action,
  className,
}: {
  opportunity: Opportunity;
  profile: Profile;
  match: MatchResult;
  action?: React.ReactNode;
  className?: string;
}) {
  const roadmap = buildRoadmap(profile, opportunity, match);

  return (
    <section
      id="roadmap"
      aria-labelledby="roadmap-title"
      className={cn("scroll-mt-24", className)}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Eyebrow>Peta 12 minggu</Eyebrow>
          <h2
            id="roadmap-title"
            className="mt-2 text-balance font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl"
          >
            Rencana belajar
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
            Untuk{" "}
            <span className="font-semibold text-ink">
              {roadmap.opportunityTitle}
            </span>
            . Disusun dari profil dan syarat program, bukan jaminan kelulusan.
          </p>
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>

      {roadmap.focusGaps.length > 0 && (
        <div className="mt-5 rounded-card border border-warm-200 bg-warm-50 p-4">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-warm-700">
            Fokus utama
          </p>
          <ul className="mt-2 flex min-w-0 flex-wrap gap-1.5">
            {roadmap.focusGaps.map((gap) => (
              <li key={gap} className="min-w-0 max-w-full">
                <Badge
                  tone="amber"
                  className="max-w-full whitespace-normal break-words text-left leading-snug"
                >
                  {gap}
                </Badge>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ol className="mt-5 grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
        {roadmap.phases.map((phase, phaseIndex) => (
          <li key={phase.id} className="min-w-0">
            <Card className="flex h-full min-w-0 flex-col p-5">
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 font-display text-sm font-bold text-brand-700 ring-1 ring-inset ring-brand-200"
                >
                  {phaseIndex + 1}
                </span>
                <div className="min-w-0">
                  <Badge tone="slate">{phase.window}</Badge>
                  <h3 className="mt-1.5 break-words font-display text-lg font-bold leading-snug tracking-tight text-ink">
                    {phase.title}
                  </h3>
                </div>
              </div>

              <p className="mt-3 break-words text-xs leading-relaxed text-ink-muted">
                {phase.goal}
              </p>

              <ol className="mt-4 space-y-4 border-t border-line pt-4">
                {phase.steps.map((stepItem, stepIndex) => (
                  <li key={stepItem.id} className="flex min-w-0 gap-2.5">
                    <span
                      aria-hidden="true"
                      className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-surface2 text-[11px] font-bold text-ink-muted ring-1 ring-inset ring-line"
                    >
                      {stepIndex + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="break-words text-sm font-semibold leading-snug text-ink">
                        {stepItem.title}
                      </p>
                      <p className="mt-1 break-words text-xs leading-relaxed text-ink-muted">
                        {stepItem.detail}
                      </p>
                      <p className="mt-1.5 break-words text-[11px] leading-relaxed text-ink-faint">
                        <span className="font-semibold text-ink-muted">
                          Selesai bila:
                        </span>{" "}
                        {stepItem.doneWhen}
                      </p>
                      {stepItem.relatedGap && (
                        <p className="mt-1.5 break-words rounded-lg bg-surface2 px-2 py-1 text-[11px] leading-relaxed text-warm-700">
                          Menjawab syarat: {stepItem.relatedGap}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </li>
        ))}
      </ol>
    </section>
  );
}
