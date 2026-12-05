"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { applicationStatusMeta } from "@/lib/application-status";
import { CATEGORY_META } from "@/lib/categories";
import { dataOriginMeta } from "@/lib/data-origin";
import { isValidIsoDay } from "@/lib/iso-date";
import type { MatchResult, Opportunity } from "@/lib/types";
import {
  cn,
  deadlineTone,
  formatShortDate,
  pluralDays,
  daysUntil,
} from "@/lib/utils";
import { useApp } from "./app-provider";
import {
  Badge,
  MatchBadge,
  StatusBadge,
  VerifiedStamp,
} from "./ui";

export function OpportunityCard({
  opportunity,
  match,
  showReasons = false,
  className,
}: {
  opportunity: Opportunity;
  match?: MatchResult | null;
  showReasons?: boolean;
  className?: string;
}) {
  const { saved, toggleSaved } = useApp();
  const isSaved = saved.includes(opportunity.id);
  const statusMeta = applicationStatusMeta(opportunity.applicationStatus);
  const isClosed = opportunity.applicationStatus === "ditutup";
  const hasDeadline = /^\d{4}-\d{2}-\d{2}$/.test(opportunity.deadline.trim());
  const days = match?.daysLeft ?? daysUntil(opportunity.deadline);
  const firstGap = match?.gaps[0];
  const firstBlocker = match?.blockers[0];

  return (
    <article
      className={cn(
        "card-hover relative flex flex-col rounded-card border border-line bg-surface p-4 shadow-soft sm:p-5",
        isClosed && "bg-surface2 shadow-none",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface2 text-xl ring-1 ring-inset ring-line",
              isClosed && "opacity-70 grayscale",
            )}
            aria-hidden="true"
          >
            {opportunity.flag}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-ink-muted">
              {opportunity.country}
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              <Badge tone={CATEGORY_META[opportunity.category].tone}>
                {CATEGORY_META[opportunity.category].short}
              </Badge>
              <Badge tone="slate">{opportunity.funding}</Badge>
              <Badge tone={dataOriginMeta(opportunity.dataKind).tone}>
                {dataOriginMeta(opportunity.dataKind).label}
              </Badge>
              {statusMeta && (
                <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
              )}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => toggleSaved(opportunity.id)}
          className={cn(
            "icon-button h-9 w-9",
            isSaved && "border-brand-200 bg-brand-50 text-brand-600",
          )}
          aria-label={
            isSaved
              ? `Hapus ${opportunity.title} dari simpanan`
              : `Simpan ${opportunity.title}`
          }
          aria-pressed={isSaved}
        >
          {isSaved ? (
            <BookmarkCheck className="h-4 w-4" />
          ) : (
            <Bookmark className="h-4 w-4" />
          )}
        </button>
      </div>

      <div className="mt-4 flex-1">
        <Link
          href={`/opportunities/${opportunity.id}`}
          className="group inline-flex items-start gap-1.5"
        >
          <h3
            className={cn(
              "font-display text-lg font-bold leading-snug tracking-tight group-hover:text-brand-600",
              isClosed ? "text-ink-muted" : "text-ink",
            )}
          >
            {opportunity.title}
          </h3>
          <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-ink-faint transition-colors group-hover:text-brand-600" />
        </Link>
        <p className="mt-1 text-sm text-ink-muted">{opportunity.organizer}</p>

        {match && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <StatusBadge status={match.status} />
            {match.label && <MatchBadge label={match.label} />}
          </div>
        )}

        {showReasons && match && (
          <div className="mt-3 space-y-1.5">
            {match.reasons.slice(0, 2).map((reason) => (
              <p
                key={reason}
                className="flex items-start gap-1.5 text-xs leading-relaxed text-ink-muted"
              >
                <CheckCircle2
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand-600"
                  aria-hidden="true"
                />
                {reason}
              </p>
            ))}
            {firstGap && (
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-warm-700">
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                {firstGap}
              </p>
            )}
            {firstBlocker && (
              <p className="flex items-start gap-1.5 text-xs leading-relaxed text-rose-700">
                <AlertCircle
                  className="mt-0.5 h-3.5 w-3.5 shrink-0"
                  aria-hidden="true"
                />
                {firstBlocker}
              </p>
            )}
          </div>
        )}

        <div className="mt-3 flex flex-wrap gap-1.5">
          {opportunity.levels.map((level) => (
            <span
              key={level}
              className="rounded-md bg-surface2 px-2 py-0.5 text-[11px] font-semibold text-ink-muted"
            >
              {level}
            </span>
          ))}
          {opportunity.tags.slice(0, 2).map((tag) => (
            <span
              key={tag}
              className="rounded-md bg-surface px-2 py-0.5 text-[11px] font-medium text-ink-faint ring-1 ring-inset ring-line"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3.5">
        <div className="min-w-0">
          {isClosed ? (
            <>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <CalendarDays
                  className="h-3.5 w-3.5 shrink-0 text-ink-faint"
                  aria-hidden="true"
                />
                {statusMeta?.short ?? "Siklus sudah ditutup"}
              </p>
              {hasDeadline && (
                <p className="mt-0.5 text-xs font-medium text-ink-muted">
                  Tenggat terakhir {formatShortDate(opportunity.deadline)}
                </p>
              )}
            </>
          ) : opportunity.applicationStatus === "perlu-cek" ? (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <CalendarDays
                className="h-3.5 w-3.5 shrink-0 text-ink-faint"
                aria-hidden="true"
              />
              {statusMeta?.short ?? "Tanggal belum diumumkan"}
            </p>
          ) : hasDeadline ? (
            <>
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <CalendarDays
                  className="h-3.5 w-3.5 shrink-0 text-ink-faint"
                  aria-hidden="true"
                />
                {formatShortDate(opportunity.deadline)}
              </p>
              <p className={cn("mt-0.5 text-xs font-medium", deadlineTone(days))}>
                {pluralDays(days)}
              </p>
            </>
          ) : (
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink">
              <CalendarDays
                className="h-3.5 w-3.5 shrink-0 text-ink-faint"
                aria-hidden="true"
              />
              Tanggal belum diumumkan
            </p>
          )}
        </div>
        {opportunity.dataKind === "resmi" &&
          isValidIsoDay(opportunity.verifiedAt) && (
            <VerifiedStamp date={opportunity.verifiedAt} />
          )}
      </div>
    </article>
  );
}
