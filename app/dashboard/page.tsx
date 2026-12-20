"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  CalendarDays,
  Check,
  CheckCircle2,
  Compass,
  Lock,
  PencilLine,
  Plus,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import { DownloadPdfButton } from "@/components/download-pdf-button";
import { IdentityInvite } from "@/components/guest-identity-gate";
import { OpportunityCard } from "@/components/opportunity-card";
import { RoadmapPanel } from "@/components/roadmap-panel";
import {
  Badge,
  Button,
  ButtonLink,
  Callout,
  Card,
  EmptyState,
  Eyebrow,
  Select,
  Skeleton,
  Stage,
  StatusDot,
} from "@/components/ui";
import { CATEGORY_META, OPPORTUNITY_CATEGORIES } from "@/lib/categories";
import { dataOriginMeta } from "@/lib/data-origin";
import { DATA_NOTICE, SAMPLE_PROFILE } from "@/lib/data";
import { countMatches, getMatches } from "@/lib/matching";
import { highSchoolGradeLabel, isHighSchoolProfile } from "@/lib/profile";
import type { EligibilityStatus, Opportunity } from "@/lib/types";
import { useOpportunities } from "@/lib/use-opportunities";
import {
  cn,
  daysUntil,
  deadlineTone,
  formatShortDate,
  firstName,
  hasValidDeadline,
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
  const {
    hydrated,
    profile,
    setProfile,
    saved,
    checklists,
    roadmapFreeId,
    claimFreeRoadmap,
    roadmapsUnlocked,
  } = useApp();
  const { opportunities } = useOpportunities();
  const [tab, setTab] = useState<Tab>("all");
  const [roadmapId, setRoadmapId] = useState<string | null>(null);

  const categoryCounts = useMemo(
    () =>
      OPPORTUNITY_CATEGORIES.map((category) => ({
        category,
        count: opportunities.filter((item) => item.category === category).length,
      })),
    [opportunities],
  );

  // Badge asal data harus mencerminkan isi katalog, bukan konstanta. Sebelumnya
  // dashboard selalu menulis "Data contoh" padahal mayoritas program sudah
  // terverifikasi resmi — itu klaim yang salah ke arah yang lebih merendahkan.
  const hasResmi = useMemo(
    () => opportunities.some((item) => item.dataKind === "resmi"),
    [opportunities],
  );
  const hasContoh = useMemo(
    () => opportunities.some((item) => item.dataKind !== "resmi"),
    [opportunities],
  );

  const results = useMemo(
    () => (profile ? getMatches(profile, opportunities) : []),
    [profile, opportunities],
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
        .filter(
          ({ match, opportunity }) =>
            match.status !== "not-eligible" &&
            !match.closed &&
            hasValidDeadline(opportunity.deadline),
        )
        .sort((a, b) => a.match.daysLeft - b.match.daysLeft)
        .slice(0, 3),
    [results],
  );

  const savedOpportunities = useMemo(
    () =>
      saved
        .map((id) => opportunities.find((opportunity) => opportunity.id === id))
        .filter((opportunity): opportunity is Opportunity => Boolean(opportunity)),
    [saved, opportunities],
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

  const roadmapCandidates = useMemo(() => {
    const actionable = results.filter(
      ({ match }) => match.status !== "not-eligible" && !match.closed,
    );
    // Program tutup tidak boleh menjadi bahan roadmap "kejar sekarang": roadmap
    // menyusun langkah untuk siklus yang sedang berjalan. Jika tidak ada satu
    // pun yang buka, biarkan kosong daripada menuntun pengguna ke tenggat yang
    // sudah lewat.
    return actionable.slice(0, 8);
  }, [results]);

  const selectedRoadmap = useMemo(
    () =>
      roadmapCandidates.find(
        ({ opportunity }) => opportunity.id === roadmapId,
      ) ??
      roadmapCandidates[0] ??
      null,
    [roadmapCandidates, roadmapId],
  );

  const pdfRecommendations = useMemo(
    () =>
      results
        .filter(({ match }) => !match.closed)
        .slice(0, 6)
        .map(({ opportunity, match }) => ({ opportunity, match })),
    [results],
  );

  const selectedId = selectedRoadmap?.opportunity.id ?? null;
  const freeIdAvailable =
    roadmapFreeId !== null &&
    roadmapCandidates.some(
      ({ opportunity }) => opportunity.id === roadmapFreeId,
    );
  const freeIdStale = roadmapFreeId !== null && !freeIdAvailable;
  const needsClaim =
    !roadmapsUnlocked && (roadmapFreeId === null || freeIdStale);
  const isFreeSelected =
    !roadmapsUnlocked && freeIdAvailable && selectedId === roadmapFreeId;
  const roadmapOpen = roadmapsUnlocked || isFreeSelected;

  function claimSelectedRoadmap() {
    if (!selectedId) return;
    // Timpa permanen hanya bila pilihan lama sudah tidak tersedia.
    claimFreeRoadmap(selectedId, freeIdStale);
  }

  if (!hydrated) {
    return (
      <div className="container-page py-12 sm:py-16">
        <Skeleton className="h-8 w-52" />
        <Skeleton className="mt-4 h-4 w-full max-w-md" />
        <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-28 rounded-card" />
          ))}
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Skeleton className="h-64 rounded-card" />
          <Skeleton className="h-64 rounded-card" />
        </div>
      </div>
    );
  }

  const isSma = isHighSchoolProfile(profile);

  if (!profile) {
    return (
      <section className="container-page py-12 sm:py-20">
        <div className="mx-auto max-w-3xl space-y-6">
          <IdentityInvite variant="banner" />
          <Stage className="p-6 text-center sm:p-10">
            <Eyebrow>Dashboard</Eyebrow>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Belum ada profil kelayakan.
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-muted">
              Isi empat langkah singkat untuk melihat peluang yang benar-benar
              terbuka, bukan semua beasiswa yang ada di internet.
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/assessment" size="lg" className="rounded-full">
                Isi profil kelayakan
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <Button
                variant="secondary"
                size="lg"
                className="rounded-full"
                onClick={() => setProfile(SAMPLE_PROFILE)}
              >
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Coba data contoh
              </Button>
            </div>
            <div className="mt-8 text-left">
              <EmptyState
                icon={<Compass className="h-6 w-6" />}
                title="Hasil akan muncul di sini"
                description="Setelah profil tersimpan, dashboard menampilkan status layak, alasan kecocokan, tenggat terdekat, dan dokumen yang masih kurang."
              />
            </div>
          </Stage>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className="container-page py-8 sm:py-12">
        <div className="space-y-6">
          <IdentityInvite variant="banner" />
          <Stage className="animate-stage-in p-5 sm:p-7">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Eyebrow>Dashboard</Eyebrow>
                  <Badge tone={dataOriginMeta(hasResmi ? "resmi" : "contoh").tone}>
                    {hasResmi && hasContoh
                      ? "Resmi + contoh"
                      : hasResmi
                        ? "Data resmi"
                        : "Data contoh"}
                  </Badge>
                </div>
                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  Halo, {firstName(profile.name)}.
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                  {counts.eligible} peluang layak, {counts.needsAction} perlu
                  dilengkapi, dan {counts.notEligible} belum memenuhi syarat dari{" "}
                  {counts.total} program yang sesuai{" "}
                  {isSma ? "jalur SMA kelas 12" : `jenjang ${profile.targetLevel}`}.
                  {counts.closed > 0 && (
                    <>
                      {" "}
                      {counts.closed} program lain sudah ditutup dan disiapkan
                      untuk siklus berikutnya.
                    </>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <ButtonLink
                  href="/assessment"
                  variant="secondary"
                  size="sm"
                  className="rounded-full"
                >
                  <PencilLine className="h-4 w-4" aria-hidden="true" />
                  Ubah profil
                </ButtonLink>
                <ButtonLink href="/opportunities" size="sm" className="rounded-full">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Tambah peluang
                </ButtonLink>
              </div>
            </div>
  
            <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
              {isSma ? (
                <>
                  <SummaryChip label={highSchoolGradeLabel(profile)} />
                  {typeof profile.raporAvg === "number" && (
                    <SummaryChip label={`Rapor ${profile.raporAvg.toFixed(1)}`} />
                  )}
                  {typeof profile.classRankPercent === "number" && (
                    <SummaryChip label={`Top ${profile.classRankPercent}%`} />
                  )}
                  <SummaryChip label={profile.major} />
                  {profile.economicNeed && profile.economicNeed !== "tidak" && (
                    <SummaryChip label={`Ekonomi: ${profile.economicNeed.toUpperCase()}`} />
                  )}
                </>
              ) : (
                <>
                  <SummaryChip label={profile.targetLevel} />
                  <SummaryChip label={`Semester ${profile.semester}`} />
                  <SummaryChip label={`IPK ${profile.gpa.toFixed(2)}`} />
                  <SummaryChip label={profile.major} />
                </>
              )}
              <SummaryChip
                label={
                  profile.englishTest === "Belum ada"
                    ? "Belum ada skor bahasa"
                    : `${profile.englishTest} ${profile.englishScore}`
                }
              />
              <SummaryChip
                label={
                  profile.fundingNeed === "Penuh"
                    ? "Butuh dana penuh"
                    : `Dana ${profile.fundingNeed.toLowerCase()}`
                }
              />
            </div>
  
            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
              <span className="text-xs font-semibold text-ink-faint">
                Kategori data
              </span>
              {categoryCounts.map(({ category, count }) => (
                <Badge key={category} tone={CATEGORY_META[category].tone}>
                  {CATEGORY_META[category].short}
                  <span className="tabular-nums">{count}</span>
                </Badge>
              ))}
            </div>
          </Stage>
        </div>
      </section>

      <section className="container-page pb-8 sm:pb-10">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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
            tone="warm"
            description="Ada langkah sebelum bisa daftar."
          />
          <StatCard
            icon={<XCircle className="h-5 w-5" />}
            label="Belum layak"
            value={counts.notEligible}
            tone="rose"
            description={
              isSma
                ? "Rapor, usia, atau bukti ekonomi belum terpenuhi."
                : "Syarat akademik belum terpenuhi."
            }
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

      <section className="container-page pb-16 sm:pb-20">
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  Rekomendasi untukmu
                </h2>
                <p className="mt-1 text-xs text-ink-faint">
                  Diurutkan dari status kelayakan, lalu kecocokan.
                </p>
              </div>
              <div className="no-scrollbar flex max-w-full gap-1.5 overflow-x-auto py-1">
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
                      aria-pressed={tab === item.value}
                      className={cn(
                        "shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition-all",
                        tab === item.value
                          ? "bg-ink text-white shadow-sm"
                          : "bg-surface text-ink-muted ring-1 ring-inset ring-line hover:text-ink",
                      )}
                    >
                      {item.label}
                      <span
                        className={cn(
                          "ml-1.5",
                          tab === item.value ? "text-brand-200" : "text-ink-faint",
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
                    <ButtonLink
                      href="/opportunities"
                      variant="secondary"
                      size="sm"
                      className="rounded-full"
                    >
                      Buka direktori
                    </ButtonLink>
                  }
                />
              </div>
            ) : (
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                {filtered.map(({ opportunity, match }, index) => (
                  <div
                    key={opportunity.id}
                    className="animate-stage-in"
                    style={{ animationDelay: `${Math.min(index, 6) * 50}ms` }}
                  >
                    <OpportunityCard
                      opportunity={opportunity}
                      match={match}
                      showReasons
                    />
                  </div>
                ))}
              </div>
            )}

            <Callout tone="warning" className="mt-6">
              {DATA_NOTICE}
            </Callout>
          </div>

          <div className="space-y-4 lg:sticky lg:top-20">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-ink">
                  Tenggat terdekat
                </h2>
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface2 text-ink-faint">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              {deadlines.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-ink-muted">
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
                          <span className="block truncate text-xs font-bold text-ink group-hover:text-brand-700">
                            {opportunity.title}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-ink-faint">
                            {formatShortDate(opportunity.deadline)} ·{" "}
                            <span className={deadlineTone(match.daysLeft)}>
                              {pluralDays(match.daysLeft)}
                            </span>
                          </span>
                        </span>
                        <span className="mt-1.5">
                          <StatusDot status={match.status} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            {priorityGaps.length > 0 && (
              <Card className="border-warm-200 bg-warm-50 p-5">
                <h2 className="flex items-center gap-2 font-display text-sm font-bold text-warm-900">
                  <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                  Yang paling sering kurang
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {priorityGaps.map(([gap, count]) => (
                    <li
                      key={gap}
                      className="flex gap-2 text-xs leading-relaxed text-warm-800"
                    >
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-warm-500" />
                      <span>
                        {gap}
                        <span className="ml-1 font-semibold">
                          ({count} program)
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </Card>
            )}

            <Card className="p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-sm font-bold text-ink">
                  Disimpan
                </h2>
                <Badge tone="slate">{savedOpportunities.length}</Badge>
              </div>
              {savedOpportunities.length === 0 ? (
                <p className="mt-3 text-xs leading-relaxed text-ink-muted">
                  Tekan ikon simpan pada kartu peluang untuk memantau di sini.
                </p>
              ) : (
                <ul className="mt-3 divide-y divide-line">
                  {savedOpportunities.map((opportunity) => {
                    const valid = hasValidDeadline(opportunity.deadline);
                    const days = valid ? daysUntil(opportunity.deadline) : 0;
                    return (
                      <li key={opportunity.id} className="py-2.5 first:pt-0 last:pb-0">
                        <Link
                          href={`/opportunities/${opportunity.id}`}
                          className="flex items-center gap-2.5 text-xs"
                        >
                          <span aria-hidden="true">{opportunity.flag}</span>
                          <span className="min-w-0 flex-1 truncate font-semibold text-ink hover:text-brand-700">
                            {opportunity.title}
                          </span>
                          <span
                            className={cn(
                              "shrink-0 text-[10px] font-medium",
                              valid ? deadlineTone(days) : "text-ink-faint",
                            )}
                          >
                            {valid ? pluralDays(days) : "Belum pasti"}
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
                className="mt-4 w-full rounded-full"
              >
                Cari peluang lain
              </ButtonLink>
            </Card>

            <Card className="border-brand-200 bg-brand-50 p-5">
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
            </Card>
          </div>
        </div>

        {selectedRoadmap && profile && (
          <div className="mt-12 border-t border-line pt-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
                    Susun langkah 12 minggu untuk program yang paling dekat
                    dengan profilmu, lalu unduh rencananya sebagai PDF.
                  </p>
                  {isFreeSelected && (
                    <Badge tone="emerald">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      Roadmap gratis
                    </Badge>
                  )}
                </div>
                {freeIdStale && !roadmapsUnlocked && (
                  <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-warm-700">
                    <AlertTriangle
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    Roadmap gratis sebelumnya tidak lagi tersedia untuk profil
                    ini. Pilih program lain, lalu kunci ulang.
                  </p>
                )}
              </div>
              <div className="w-full space-y-2 sm:w-80">
                <label
                  htmlFor="roadmap-select"
                  className="mb-1.5 block text-xs font-semibold text-ink-muted"
                >
                  Pilih program
                </label>
                <Select
                  id="roadmap-select"
                  value={selectedRoadmap.opportunity.id}
                  onChange={(event) => setRoadmapId(event.target.value)}
                  aria-label="Pilih program untuk rencana belajar"
                >
                  {roadmapCandidates.map(({ opportunity }) => (
                    <option key={opportunity.id} value={opportunity.id}>
                      {opportunity.title}
                    </option>
                  ))}
                </Select>
                {needsClaim && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={claimSelectedRoadmap}
                  >
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    Kunci sebagai roadmap gratis
                  </Button>
                )}
              </div>
            </div>

            <div className="mt-6">
              {roadmapOpen ? (
                <RoadmapPanel
                  opportunity={selectedRoadmap.opportunity}
                  profile={profile}
                  match={selectedRoadmap.match}
                  action={
                    <DownloadPdfButton
                      profile={profile}
                      opportunity={selectedRoadmap.opportunity}
                      match={selectedRoadmap.match}
                      checklist={
                        checklists[selectedRoadmap.opportunity.id] ?? []
                      }
                      recommendations={pdfRecommendations}
                      variant="secondary"
                      size="sm"
                    />
                  }
                />
              ) : (
                <Card className="p-6 sm:p-8">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge tone="slate">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                          Terkunci
                        </Badge>
                        {needsClaim && <Badge tone="brand">1 pilihan gratis</Badge>}
                      </div>
                      <h2 className="mt-3 font-display text-xl font-bold text-ink">
                        {needsClaim
                          ? "Pilih satu roadmap gratis dulu."
                          : "Roadmap ini belum terbuka."}
                      </h2>
                      <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted">
                        {needsClaim
                          ? 'Tekan "Kunci sebagai roadmap gratis" di atas untuk membuka program yang dipilih. Satu program bisa dikunci sebagai roadmap gratis.'
                          : "Terbuka otomatis di browser ini setelah pembayaran review disimulasikan. Tidak ada transaksi nyata."}
                      </p>
                      {needsClaim && (
                        <p className="mt-2 text-xs leading-relaxed text-ink-faint">
                          Program lain ikut terbuka setelah pembayaran review
                          disimulasikan.
                        </p>
                      )}
                    </div>
                    <ButtonLink
                      href="/reviewer"
                      variant="secondary"
                      size="sm"
                      className="shrink-0"
                    >
                      Buka semua roadmap
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </ButtonLink>
                  </div>
                </Card>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function SummaryChip({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full border border-line bg-surface2 px-3 py-1 text-xs font-semibold text-ink-muted">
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
  tone: "emerald" | "warm" | "rose" | "brand";
  description: string;
}) {
  const tones = {
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    warm: "bg-warm-50 text-warm-700 ring-warm-100",
    rose: "bg-rose-50 text-rose-700 ring-rose-100",
    brand: "bg-brand-50 text-brand-700 ring-brand-100",
  };
  return (
    <Card className="p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-xl ring-1 ring-inset",
            tones[tone],
          )}
        >
          {icon}
        </span>
        <span className="font-display text-3xl font-extrabold tracking-tight text-ink">
          {value}
        </span>
      </div>
      <p className="mt-3 text-sm font-bold text-ink">{label}</p>
      <p className="mt-0.5 text-xs leading-relaxed text-ink-faint">
        {description}
      </p>
    </Card>
  );
}
