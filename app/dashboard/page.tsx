"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Compass,
  PencilLine,
  Plus,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import { OpportunityCard } from "@/components/opportunity-card";
import {
  Badge,
  Button,
  ButtonLink,
  Callout,
  EmptyState,
  Eyebrow,
} from "@/components/ui";
import {
  DATA_NOTICE,
  OPPORTUNITIES,
  SAMPLE_PROFILE,
} from "@/lib/data";
import { countMatches, getMatches } from "@/lib/matching";
import type { EligibilityStatus } from "@/lib/types";
import {
  cn,
  daysUntil,
  deadlineTone,
  formatShortDate,
  firstName,
  pluralDays,
} from "@/lib/utils";

type Tab = "all" | EligibilityStatus;

const tabs: { value: Tab; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "eligible", label: "Layak" },
  { value: "needs-action", label: "Perlu dilengkapi" },
  { value: "not-eligible", label: "Belum layak" },
];

export default function DashboardPage() {
  const { hydrated, profile, setProfile, saved } = useApp();
  const [tab, setTab] = useState<Tab>("all");

  const results = useMemo(
    () => (profile ? getMatches(profile, OPPORTUNITIES) : []),
    [profile],
  );
  const counts = useMemo(() => countMatches(results), [results]);

  const filtered = useMemo(
    () =>
      tab === "all"
        ? results
        : results.filter(({ match }) => match.status === tab),
    [results, tab],
  );

  const deadlines = useMemo(
    () =>
      [...results]
        .filter(({ match }) => match.status !== "not-eligible")
        .sort((a, b) => a.match.daysLeft - b.match.daysLeft)
        .slice(0, 3),
    [results],
  );

  const savedOpportunities = useMemo(
    () =>
      saved
        .map((id) => OPPORTUNITIES.find((opportunity) => opportunity.id === id))
        .filter((opportunity): opportunity is (typeof OPPORTUNITIES)[number] =>
          Boolean(opportunity),
        ),
    [saved],
  );

  const priorityGaps = useMemo(() => {
    const map = new Map<string, number>();
    results
      .filter(({ match }) => match.status === "needs-action")
      .forEach(({ match }) => {
        match.gaps.forEach((gap) => {
          map.set(gap, (map.get(gap) ?? 0) + 1);
        });
      });
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);
  }, [results]);

  if (!hydrated) {
    return (
      <div className="container-page py-16">
        <div className="h-8 w-52 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-4 h-4 w-80 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="h-28 animate-pulse rounded-2xl bg-white ring-1 ring-slate-200" />
          ))}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <section className="container-page py-14 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <Eyebrow>Dashboard</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Belum ada profil kelayakan.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
            Isi empat langkah singkat untuk melihat peluang yang benar-benar
            terbuka, bukan semua beasiswa yang ada di internet.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/assessment" size="lg">
              Isi profil kelayakan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setProfile(SAMPLE_PROFILE)}
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Coba data contoh
            </Button>
          </div>
          <div className="mt-8">
            <EmptyState
              icon={<Compass className="h-6 w-6" />}
              title="Hasil akan muncul di sini"
              description="Setelah profil tersimpan, dashboard menampilkan status layak, alasan kecocokan, tenggat terdekat, dan dokumen yang masih kurang."
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-9 sm:py-11">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Eyebrow>Dashboard</Eyebrow>
                <Badge tone="amber">Data contoh</Badge>
              </div>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Halo, {firstName(profile.name)}.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
                {counts.eligible} peluang layak, {counts.needsAction} perlu
                dilengkapi, dan {counts.notEligible} belum memenuhi syarat dari{" "}
                {counts.total} program yang sesuai jenjang {profile.targetLevel}.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href="/assessment" variant="secondary" size="sm">
                <PencilLine className="h-4 w-4" aria-hidden="true" />
                Ubah profil
              </ButtonLink>
              <ButtonLink href="/opportunities" size="sm">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Tambah peluang
              </ButtonLink>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <SummaryChip label={profile.targetLevel} />
            <SummaryChip label={`Semester ${profile.semester}`} />
            <SummaryChip label={`IPK ${profile.gpa.toFixed(2)}`} />
            <SummaryChip label={`${profile.major}`} />
            <SummaryChip
              label={
                profile.englishTest === "Belum ada"
                  ? "Belum ada skor bahasa"
                  : `${profile.englishTest} ${profile.englishScore}`
              }
            />
            <SummaryChip label={profile.fundingNeed === "Penuh" ? "Butuh dana penuh" : `Dana ${profile.fundingNeed.toLowerCase()}`} />
          </div>
        </div>
      </section>

      <section className="container-page py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            icon={<CheckCircle2 className="h-5 w-5" />}
            label="Layak"
            value={counts.eligible}
            tone="emerald"
            description="Semua syarat keras terpenuhi."
          />
          <StatCard
            icon={<AlertTriangle className="h-5 w-5" />}
            label="Perlu dilengkapi"
            value={counts.needsAction}
            tone="amber"
            description="Ada langkah sebelum bisa daftar."
          />
          <StatCard
            icon={<XCircle className="h-5 w-5" />}
            label="Belum layak"
            value={counts.notEligible}
            tone="rose"
            description="Syarat akademik belum terpenuhi."
          />
          <StatCard
            icon={<Bookmark className="h-5 w-5" />}
            label="Disimpan"
            value={savedOpportunities.length}
            tone="brand"
            description="Peluang yang kamu pantau."
          />
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
                  Rekomendasi untukmu
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Diurutkan dari status kelayakan, lalu kecocokan.
                </p>
              </div>
              <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
                {tabs.map((item) => {
                  const count =
                    item.value === "all"
                      ? counts.total
                      : item.value === "eligible"
                        ? counts.eligible
                        : item.value === "needs-action"
                          ? counts.needsAction
                          : counts.notEligible;
                  return (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setTab(item.value)}
                      className={cn(
                        "shrink-0 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                        tab === item.value
                          ? "bg-slate-900 text-white"
                          : "bg-white text-slate-500 ring-1 ring-inset ring-slate-200 hover:text-slate-800",
                      )}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "ml-1.5",
                          tab === item.value ? "text-slate-300" : "text-slate-500",
                        )}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="mt-5">
                <EmptyState
                  icon={<Compass className="h-6 w-6" />}
                  title="Belum ada peluang di kategori ini"
                  description="Coba kategori lain, atau lihat direktori lengkap untuk peluang di luar target jenjangmu."
                  action={
                    <ButtonLink href="/opportunities" variant="secondary" size="sm">
                      Buka direktori
                    </ButtonLink>
                  }
                />
              </div>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {filtered.map(({ opportunity, match }) => (
                  <OpportunityCard
                    key={opportunity.id}
                    opportunity={opportunity}
                    match={match}
                    showReasons
                  />
                ))}
              </div>
            )}

            <Callout tone="warning" className="mt-6">
              {DATA_NOTICE}
            </Callout>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Tenggat terdekat
                </h2>
                <CalendarDays className="h-4 w-4 text-slate-500" aria-hidden="true" />
              </div>
              {deadlines.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Belum ada peluang dengan syarat yang bisa dipenuhi.
                </p>
              ) : (
                <ul className="mt-3 space-y-3">
                  {deadlines.map(({ opportunity, match }) => (
                    <li key={opportunity.id}>
                      <Link
                        href={`/opportunities/${opportunity.id}`}
                        className="group flex items-start gap-3"
                      >
                        <span className="text-lg" aria-hidden="true">
                          {opportunity.flag}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-xs font-bold text-slate-800 group-hover:text-brand-700">
                            {opportunity.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-slate-500">
                            {formatShortDate(opportunity.deadline)} ·{" "}
                            <span className={deadlineTone(match.daysLeft)}>
                              {pluralDays(match.daysLeft)}
                            </span>
                          </span>
                        </span>
                        <span
                          className={cn(
                            "mt-1.5 h-2 w-2 shrink-0 rounded-full",
                            match.status === "eligible"
                              ? "bg-emerald-500"
                              : "bg-amber-500",
                          )}
                          title={
                            match.status === "eligible"
                              ? "Layak"
                              : "Perlu dilengkapi"
                          }
                          aria-hidden="true"
                        />
                        <span className="sr-only">
                          {match.status === "eligible"
                            ? "Layak"
                            : "Perlu dilengkapi"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {priorityGaps.length > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
                <h2 className="flex items-center gap-2 font-display text-sm font-bold text-amber-900">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  Yang paling sering kurang
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {priorityGaps.map(([gap, count]) => (
                    <li key={gap} className="flex gap-2 text-xs leading-relaxed text-amber-800">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
                      <span>
                        {gap}
                        <span className="ml-1 font-semibold">
                          ({count} program)
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Disimpan
                </h2>
                <Badge tone="slate">{savedOpportunities.length}</Badge>
              </div>
              {savedOpportunities.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-slate-500">
                  Tekan ikon simpan pada kartu peluang untuk memantau di sini.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-slate-100">
                  {savedOpportunities.map((opportunity) => {
                    const days = daysUntil(opportunity.deadline);
                    return (
                      <li key={opportunity.id} className="py-2.5 first:pt-0 last:pb-0">
                        <Link
                          href={`/opportunities/${opportunity.id}`}
                          className="flex items-center gap-2.5 text-xs"
                        >
                          <span aria-hidden="true">{opportunity.flag}</span>
                          <span className="min-w-0 flex-1 truncate font-semibold text-slate-700 hover:text-brand-700">
                            {opportunity.title}
                          </span>
                          <span className={cn("shrink-0 text-[10px] font-medium", deadlineTone(days))}>
                            {pluralDays(days)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
              <ButtonLink
                href="/opportunities"
                variant="secondary"
                size="sm"
                className="mt-4 w-full"
              >
                Cari peluang lain
              </ButtonLink>
            </div>

            <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-brand-700" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-brand-900">
                  Cara membaca hasil
                </h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-brand-800">
                Status “Layak” berarti syarat keras terpenuhi. Label Kuat, Cukup,
                atau Lemah mengurutkan kecocokan preferensi. Tidak ada persentase
                karena skor belum divalidasi terhadap penilaian manual.
              </p>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function SummaryChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
      {label}
    </span>
  );
}

function StatCard({
  icon,
  label,
  value,
  tone,
  description,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  tone: "emerald" | "amber" | "rose" | "brand";
  description: string;
}) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    rose: "bg-rose-50 text-rose-600 ring-rose-100",
    brand: "bg-brand-50 text-brand-600 ring-brand-100",
  };
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-inset",
            tones[tone],
          )}
        >
          {icon}
        </span>
        <span className="font-display text-3xl font-extrabold tracking-tight text-slate-900">
          {value}
        </span>
      </div>
      <p className="mt-3 text-sm font-bold text-slate-800">{label}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
        {description}
      </p>
    </div>
  );
}
