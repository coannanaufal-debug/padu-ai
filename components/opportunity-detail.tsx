"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  CalendarDays,
  CheckCircle2,
  Circle,
  CircleAlert,
  CircleX,
  ExternalLink,
  FileText,
  Info,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import { DownloadPdfButton } from "@/components/download-pdf-button";
import { OpportunityCard } from "@/components/opportunity-card";
import { RoadmapPanel } from "@/components/roadmap-panel";
import {
  Badge,
  Button,
  ButtonLink,
  Callout,
  Eyebrow,
  MatchBadge,
  Progress,
  StatusBadge,
  VerifiedStamp,
} from "@/components/ui";
import { CATEGORY_META } from "@/lib/categories";
import { SAMPLE_PROFILE } from "@/lib/data";
import { dataOriginMeta } from "@/lib/data-origin";
import { isValidIsoDay } from "@/lib/iso-date";
import { applicationStatusMeta } from "@/lib/application-status";
import { highSchoolAge, isHighSchoolProfile } from "@/lib/profile";
import { evaluateOpportunity, targetLevelMatches } from "@/lib/matching";
import type { MatchResult, Opportunity, Profile } from "@/lib/types";
import { useOpportunities } from "@/lib/use-opportunities";
import {
  cn,
  daysUntil,
  deadlineTone,
  englishLevel,
  formatDate,
  pluralDays,
} from "@/lib/utils";

type RequirementState = "pass" | "action" | "fail" | "neutral";

interface RequirementRow {
  label: string;
  required: string;
  state: RequirementState;
  note?: string;
}

function languageRow(
  opportunity: Opportunity,
  profile: Profile | null,
): RequirementRow {
  const { language } = opportunity.requirements;
  if (!language) {
    return {
      label: "Bahasa Inggris",
      required: "Tidak ada syarat khusus",
      state: profile ? "pass" : "neutral",
    };
  }
  const level = profile
    ? englishLevel(profile.englishTest, profile.englishScore)
    : 0;
  return {
    label: "Bahasa Inggris",
    required: language.label,
    state: !profile
      ? "neutral"
      : level >= language.levelMin
        ? "pass"
        : "action",
    note: profile
      ? profile.englishTest === "Belum ada"
        ? "Belum ada skor. Kamu masih bisa mengambil tes."
        : `Skor kamu ${profile.englishTest} ${profile.englishScore}`
      : undefined,
  };
}

function fundingRow(
  opportunity: Opportunity,
  profile: Profile | null,
): RequirementRow {
  const needsFull =
    profile?.fundingNeed === "Penuh" && opportunity.funding === "Sebagian";
  return {
    label: "Pendanaan",
    required: opportunity.funding,
    state: !profile ? "neutral" : needsFull ? "action" : "pass",
    note: needsFull
      ? "Kamu butuh pendanaan penuh. Cek komponen biaya yang tertutup."
      : undefined,
  };
}

function requirementRows(
  opportunity: Opportunity,
  profile: Profile | null,
): RequirementRow[] {
  const { requirements } = opportunity;
  const rows: RequirementRow[] = [];

  if (isHighSchoolProfile(profile)) {
    return highSchoolRequirementRows(opportunity, profile);
  }

  const isInternship = opportunity.category === "Magang";
  const gpaPass = profile ? profile.gpa >= requirements.gpaMin : false;
  const gpaState: RequirementState = !profile
    ? "neutral"
    : gpaPass
      ? "pass"
      : isInternship
        ? "action"
        : "fail";
  rows.push({
    label: isInternship ? "IPK (preferensi)" : "IPK minimum",
    required: requirements.gpaMin.toFixed(2),
    state: gpaState,
    note: profile
      ? gpaPass
        ? `IPK kamu ${profile.gpa.toFixed(2)}`
        : isInternship
          ? `IPK kamu ${profile.gpa.toFixed(2)} di bawah preferensi. CV dan portofolio ikut dinilai.`
          : `IPK kamu ${profile.gpa.toFixed(2)}, masih di bawah minimum`
      : undefined,
  });

  const semesterState: RequirementState = !profile
    ? "neutral"
    : profile.semester >= requirements.semesterMin &&
        profile.semester <= requirements.semesterMax
      ? "pass"
      : "fail";
  rows.push({
    label: "Semester",
    required: `${requirements.semesterMin}–${requirements.semesterMax}`,
    state: semesterState,
    note: profile ? `Kamu semester ${profile.semester}` : undefined,
  });

  rows.push(languageRow(opportunity, profile));

  rows.push({
    label: "Pengalaman kerja",
    required:
      requirements.workYears > 0
        ? `${requirements.workYears} tahun`
        : "Tidak wajib",
    state: !profile
      ? "neutral"
      : profile.workYears >= requirements.workYears
        ? "pass"
        : "fail",
    note: profile ? `${profile.workYears} tahun` : undefined,
  });

  if (requirements.nomination) {
    rows.push({
      label: "Nominasi kampus",
      required: "Wajib",
      state: profile ? "action" : "neutral",
      note: "Ajukan lewat kantor internasional kampus sebelum tenggat nasional.",
    });
  }

  rows.push(fundingRow(opportunity, profile));

  if (requirements.highSchool?.open) {
    rows.push({
      label: "Jalur SMA kelas 12",
      required: "Juga terbuka untuk siswa kelas 12",
      state: "neutral",
      note: "Syarat di atas berlaku untuk jalur mahasiswa. Siswa kelas 12 dinilai dengan rapor dan syarat usia.",
    });
  }

  return rows;
}

function economicLabel(value: "kip" | "dtks" | "sktm"): string {
  if (value === "kip") return "KIP";
  if (value === "dtks") return "DTKS";
  return "SKTM";
}

function highSchoolRequirementRows(
  opportunity: Opportunity,
  profile: Profile | null,
): RequirementRow[] {
  const hs = opportunity.requirements.highSchool;
  const rows: RequirementRow[] = [];

  if (!hs?.open) {
    return [
      {
        label: "Jalur SMA kelas 12",
        required: "Tidak dibuka",
        state: profile ? "fail" : "neutral",
      },
    ];
  }

  if (typeof hs.raporMin === "number") {
    const rapor =
      profile && typeof profile.raporAvg === "number" ? profile.raporAvg : null;
    rows.push({
      label: "Rata-rata rapor",
      required: `≥ ${hs.raporMin}`,
      state: !profile
        ? "neutral"
        : rapor === null
          ? "action"
          : rapor >= hs.raporMin
            ? "pass"
            : "fail",
      note:
        profile && rapor === null
          ? "Isi rata-rata rapor di profil agar bisa dicek."
          : rapor !== null
            ? `Rapor kamu ${rapor}`
            : undefined,
    });
  }

  if (typeof hs.classRankPercentMax === "number") {
    const rank =
      profile && typeof profile.classRankPercent === "number"
        ? profile.classRankPercent
        : null;
    rows.push({
      label: "Peringkat kelas",
      required: `Top ${hs.classRankPercentMax}%`,
      state: !profile
        ? "neutral"
        : rank === null
          ? "action"
          : rank <= hs.classRankPercentMax
            ? "pass"
            : "fail",
      note:
        profile && rank === null
          ? "Isi peringkat kelas di profil agar bisa dicek."
          : rank !== null
            ? `Kamu top ${rank}%`
            : undefined,
    });
  }

  if (typeof hs.ageMax === "number") {
    const age = profile ? highSchoolAge(profile) : null;
    rows.push({
      label: "Batas usia",
      required: `≤ ${hs.ageMax} tahun`,
      state: !profile
        ? "neutral"
        : age === null
          ? "action"
          : age <= hs.ageMax
            ? "pass"
            : "fail",
      note:
        profile && age === null
          ? "Isi tahun lahir di profil agar bisa dicek."
          : age !== null
            ? `Usia kamu ${age} tahun pada ${profile?.startYear}`
            : undefined,
    });
  }

  if (typeof hs.graduationYear === "number") {
    rows.push({
      label: "Tahun lulus",
      required: String(hs.graduationYear),
      state: !profile
        ? "neutral"
        : typeof profile.graduationYear !== "number"
          ? "action"
          : profile.graduationYear === hs.graduationYear
            ? "pass"
            : "fail",
      note:
        profile && typeof profile.graduationYear !== "number"
          ? "Isi tahun lulus di profil."
          : profile?.graduationYear
            ? `Kamu lulus ${profile.graduationYear}`
            : undefined,
    });
  }

  if (hs.economicNeed && hs.economicNeed.length > 0) {
    const labels = hs.economicNeed.map(economicLabel).join(" / ");
    const status = profile?.economicNeed;
    const matches =
      status === "kip" || status === "dtks" || status === "sktm"
        ? hs.economicNeed.includes(status)
        : false;
    rows.push({
      label: "Bukti ekonomi",
      required: labels,
      state: !profile ? "neutral" : matches ? "pass" : "fail",
      note:
        profile && !matches
          ? "Program ini khusus keluarga kurang mampu. Siapkan KIP, DTKS, atau SKTM."
          : undefined,
    });
  }

  if (typeof hs.iqMin === "number") {
    rows.push({
      label: "Skor IQ",
      required: `≥ ${hs.iqMin}`,
      state: !profile
        ? "neutral"
        : typeof profile.iqScore !== "number"
          ? "action"
          : profile.iqScore >= hs.iqMin
            ? "pass"
            : "fail",
      note:
        profile && typeof profile.iqScore !== "number"
          ? "Isi skor IQ bila sudah tes resmi."
          : typeof profile?.iqScore === "number"
            ? `Skor kamu ${profile.iqScore}`
            : undefined,
    });
  }

  if (typeof hs.satMin === "number") {
    rows.push({
      label: "Skor SAT",
      required: `≥ ${hs.satMin}`,
      state: !profile
        ? "neutral"
        : typeof profile.satScore !== "number"
          ? "action"
          : profile.satScore >= hs.satMin
            ? "pass"
            : "fail",
      note:
        profile && typeof profile.satScore !== "number"
          ? "Isi skor SAT bila sudah tes."
          : typeof profile?.satScore === "number"
            ? `Skor kamu ${profile.satScore}`
            : undefined,
    });
  }

  if (rows.length === 0) {
    rows.push({
      label: "Jalur SMA kelas 12",
      required: "Terbuka",
      state: "pass",
    });
  }

  rows.push(languageRow(opportunity, profile));
  rows.push(fundingRow(opportunity, profile));
  return rows;
}

export function OpportunityDetail({
  id,
  initialOpportunity,
}: {
  id: string;
  initialOpportunity?: Opportunity;
}) {
  const {
    profile,
    setProfile,
    hydrated,
    saved,
    toggleSaved,
    checklists,
    toggleDocument,
    isAnonymous,
    needsIdentity,
    openIdentityGate,
  } = useApp();
  const router = useRouter();
  const { opportunities, source } = useOpportunities();

  const opportunity =
    source === "db"
      ? opportunities.find((item) => item.id === id)
      : (initialOpportunity ?? opportunities.find((item) => item.id === id));

  const match = useMemo<MatchResult | null>(
    () => (profile && opportunity ? evaluateOpportunity(profile, opportunity) : null),
    [profile, opportunity],
  );

  const related = useMemo(() => {
    if (!opportunity) return [];
    return opportunities.filter(
      (item) =>
        item.id !== opportunity.id &&
        (!profile || targetLevelMatches(profile, item)) &&
        (item.category === opportunity.category ||
          item.country === opportunity.country),
    ).slice(0, 3);
  }, [opportunities, opportunity, profile]);

  if (!opportunity) {
    return (
      <section className="container-page py-20">
        <div className="animate-stage-in mx-auto max-w-lg rounded-stage border border-line bg-surface px-6 py-14 text-center shadow-stage">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <FileText className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="mt-5 font-display text-2xl font-bold text-ink">
            Peluang tidak ditemukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-muted">
            Data contoh ini mungkin sudah dihapus atau tautannya salah.
          </p>
          <ButtonLink href="/opportunities" className="mt-6">
            Kembali ke direktori
          </ButtonLink>
        </div>
      </section>
    );
  }

  const isSaved = saved.includes(opportunity.id);
  const checked = checklists[opportunity.id] ?? [];
  const checkedCount = opportunity.documents.filter((document) =>
    checked.includes(document),
  ).length;
  const readiness = (checkedCount / opportunity.documents.length) * 100;
  const days = match?.daysLeft ?? daysUntil(opportunity.deadline);
  const statusMeta = applicationStatusMeta(opportunity.applicationStatus);
  const hasDeadline = /^\d{4}-\d{2}-\d{2}$/.test(opportunity.deadline.trim());
  const isClosed = opportunity.applicationStatus === "ditutup";
  const needsCheck = opportunity.applicationStatus === "perlu-cek";
  const isResmi = opportunity.dataKind === "resmi";
  const rows = requirementRows(opportunity, profile);
  const opportunityId = opportunity.id;

  // Halaman tetap bisa dibaca; hanya aksi yang menunggu identitas tamu.
  function handleSave() {
    if (needsIdentity) {
      openIdentityGate();
      return;
    }
    toggleSaved(opportunityId);
  }

  function handleReview() {
    if (needsIdentity) {
      openIdentityGate();
      return;
    }
    router.push(`/reviewer?opportunity=${opportunityId}`);
  }

  return (
    <>
      <section className="container-page pt-7 sm:pt-9">
        <div className="animate-fade-in">
          <Link
            href="/opportunities"
            className="-ml-3 inline-flex min-h-10 items-center gap-2 rounded-full px-3 text-xs font-semibold text-ink-muted transition-colors hover:bg-surface2 hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Direktori peluang
          </Link>

          <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-3xl" aria-hidden="true">
                  {opportunity.flag}
                </span>
                <Badge tone={CATEGORY_META[opportunity.category].tone}>
                  {CATEGORY_META[opportunity.category].short}
                </Badge>
                <Badge tone="slate">{opportunity.funding}</Badge>
                {opportunity.levels.map((level) => (
                  <Badge key={level} tone="slate">
                    {level}
                  </Badge>
                ))}
                <Badge tone={dataOriginMeta(opportunity?.dataKind).tone}>{dataOriginMeta(opportunity?.dataKind).label}</Badge>
                {statusMeta && (
                  <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                )}
              </div>
              <h1 className="mt-4 max-w-3xl text-balance font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {opportunity.title}
              </h1>
              <p className="mt-2 text-sm text-ink-muted">
                {opportunity.organizer} · {opportunity.country}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                {isResmi && isValidIsoDay(opportunity.verifiedAt) && (
                  <>
                    <VerifiedStamp date={opportunity.verifiedAt} />
                    <span className="text-line" aria-hidden="true">
                      |
                    </span>
                  </>
                )}
                <a
                  href={opportunity.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 text-xs font-semibold text-brand-700 transition-colors hover:text-brand-600 hover:underline"
                >
                  {isResmi ? "Sumber resmi" : "Situs penyelenggara (belum dicek)"}
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>

            {match && (
              <div className="animate-pop-in flex flex-wrap items-center gap-2 rounded-card border border-line bg-surface p-4 shadow-soft">
                <StatusBadge status={match.status} />
                {match.label && <MatchBadge label={match.label} />}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="space-y-6">
            {match ? (
              <div
                className={cn(
                  "animate-stage-in rounded-card border p-5 shadow-soft sm:p-7",
                  match.status === "eligible" && "border-brand-200 bg-brand-50",
                  match.status === "needs-action" && "border-warm-200 bg-warm-50",
                  match.status === "not-eligible" && "border-rose-200 bg-rose-50",
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={match.status} />
                  {match.label && <MatchBadge label={match.label} />}
                </div>
                <h2 className="mt-4 font-display text-lg font-bold text-ink sm:text-xl">
                  {match.status === "eligible" &&
                    "Syarat keras terpenuhi. Tinggal siapkan dokumen."}
                  {match.status === "needs-action" &&
                    "Bisa dikejar, tapi ada langkah yang belum selesai."}
                  {match.status === "not-eligible" &&
                    "Belum memenuhi syarat untuk periode ini."}
                </h2>

                <div className="mt-4 grid gap-5 sm:grid-cols-2">
                  {match.reasons.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                        Yang sudah cocok
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {match.reasons.map((reason) => (
                          <li
                            key={reason}
                            className="flex gap-2 text-xs leading-relaxed text-ink-muted sm:text-sm"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                              aria-hidden="true"
                            />
                            {reason}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {(match.gaps.length > 0 || match.blockers.length > 0) && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                        Yang perlu diselesaikan
                      </p>
                      <ul className="mt-2.5 space-y-2">
                        {match.blockers.map((blocker) => (
                          <li
                            key={blocker}
                            className="flex gap-2 text-xs leading-relaxed text-rose-700 sm:text-sm"
                          >
                            <CircleX
                              className="mt-0.5 h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            {blocker}
                          </li>
                        ))}
                        {match.gaps.map((gap) => (
                          <li
                            key={gap}
                            className="flex gap-2 text-xs leading-relaxed text-warm-700 sm:text-sm"
                          >
                            <CircleAlert
                              className="mt-0.5 h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            {gap}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>

                {match.cautions.length > 0 && (
                  <p className="mt-5 flex gap-2 border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink-muted">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {match.cautions.join(" · ")}
                  </p>
                )}
              </div>
            ) : (
              <div className="animate-stage-in rounded-card border border-brand-100 bg-brand-50 p-5 shadow-soft sm:p-7">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-brand-600 shadow-sm">
                    <Sparkles className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">
                      Lihat status kelayakanmu untuk program ini.
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                      Isi profil tiga menit untuk tahu apakah nilai, skor bahasa,
                      dan syarat khususmu terpenuhi — untuk siswa kelas 12 maupun
                      mahasiswa. Atau pakai data contoh untuk melihat tampilan
                      hasilnya.
                    </p>
                    {hydrated && (
                      <div className="mt-5 flex flex-wrap gap-2">
                        <ButtonLink href="/assessment" size="sm" className="min-h-10">
                          Isi profil
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </ButtonLink>
                        <Button
                          variant="secondary"
                          size="sm"
                          className="min-h-10"
                          onClick={() => setProfile(SAMPLE_PROFILE)}
                        >
                          Coba data contoh
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="animate-stage-in surface-card p-5 sm:p-7">
              <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                Tentang program
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                {opportunity.description}
              </p>

              <div className="mt-6">
                <h3 className="text-sm font-bold text-ink">Yang kamu dapat</h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {opportunity.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex gap-2.5 text-sm leading-relaxed text-ink-muted"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                        aria-hidden="true"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-ink">
                    Syarat utama
                  </h3>
                  {!profile && (
                    <span className="text-xs font-medium text-ink-faint">
                      Status menyesuaikan profil
                    </span>
                  )}
                </div>
                <div className="mt-4 overflow-hidden rounded-card border border-line">
                  {rows.map((row, index) => (
                    <div
                      key={row.label}
                      className={cn(
                        "flex items-start gap-3 px-4 py-3.5",
                        index !== rows.length - 1 && "border-b border-line",
                      )}
                    >
                      <RequirementIcon state={row.state} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <p className="text-sm font-semibold text-ink">
                            {row.label}
                          </p>
                          <p className="text-xs font-bold text-ink-muted">
                            {row.required}
                          </p>
                        </div>
                        {row.note && (
                          <p className="mt-1 text-xs leading-relaxed text-ink-faint">
                            {row.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {opportunity.requirements.note && (
                  <p className="mt-3 flex gap-2 text-xs leading-relaxed text-ink-faint">
                    <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {opportunity.requirements.note}
                  </p>
                )}
              </div>
            </div>

            <div className="animate-stage-in surface-card p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight text-ink">
                    Dokumen yang perlu disiapkan
                  </h2>
                  <p className="mt-1 text-xs text-ink-faint">
                    Checklist tersimpan di browser ini.
                  </p>
                </div>
                <Badge tone={readiness === 100 ? "emerald" : "slate"}>
                  {checkedCount} dari {opportunity.documents.length}
                </Badge>
              </div>

              <Progress
                value={readiness}
                label="Kesiapan dokumen"
                className="mt-5"
              />

              <ul className="mt-5 divide-y divide-line">
                {opportunity.documents.map((document) => {
                  const isChecked = checked.includes(document);
                  return (
                    <li key={document}>
                      <label className="flex min-h-11 cursor-pointer items-center gap-3 py-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() =>
                            toggleDocument(opportunity.id, document)
                          }
                          className="h-4 w-4 shrink-0 rounded border-line accent-brand-600 focus:ring-brand-600"
                        />
                        <span
                          className={cn(
                            "text-sm leading-snug",
                            isChecked
                              ? "text-ink-faint line-through"
                              : "font-medium text-ink",
                          )}
                        >
                          {document}
                        </span>
                        {isChecked && (
                          <CheckCircle2
                            className="ml-auto h-4 w-4 shrink-0 text-brand-600"
                            aria-hidden="true"
                          />
                        )}
                      </label>
                    </li>
                  );
                })}
              </ul>

              {readiness === 100 && (
                <Callout tone="success" title="Semua dokumen tercentang" className="mt-5">
                  Sebelum kirim, pastikan format file dan penamaan sesuai
                  ketentuan program. Review dokumen bisa membantu mengecek
                  kelengkapan argumen dan struktur.
                </Callout>
              )}
            </div>

            <div className="animate-stage-in rounded-card border border-line bg-surface2 p-5 sm:p-7">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-brand-600 shadow-sm">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-ink">
                    Sumber dan verifikasi
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {isResmi
                      ? `Data terakhir dicek ${formatDate(opportunity.verifiedAt)}. Prototipe ini memakai data contoh, jadi selalu buka pengumuman resmi sebelum mendaftar.`
                      : "Baris ini masih data contoh: tanggal, tenggat, dan syarat belum dicek ke pengumuman penyelenggara."}
                  </p>
                  <a
                    href={opportunity.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2.5 inline-flex min-h-10 items-center gap-1.5 break-all text-xs font-semibold text-brand-700 hover:underline"
                  >
                    {opportunity.sourceUrl}
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 lg:sticky lg:top-24">
            <div className="animate-stage-in surface-card p-5">
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-wide text-ink-faint">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface2 text-ink-muted">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" />
                </span>
                Tenggat
              </div>

              {statusMeta && (
                <div className="mt-3">
                  <Badge tone={statusMeta.tone}>{statusMeta.label}</Badge>
                </div>
              )}

              {isClosed ? (
                <div className="mt-3 space-y-2">
                  {hasDeadline && (
                    <p className="font-display text-xl font-bold text-ink">
                      {formatDate(opportunity.deadline)}
                    </p>
                  )}
                  {!isResmi && hasDeadline && (
                    <p className="text-xs text-ink-faint">
                      Tanggal contoh, bukan pengumuman resmi.
                    </p>
                  )}
                  <p className="text-sm font-medium leading-relaxed text-ink-muted">
                    Tenggat terakhir yang diumumkan untuk siklus ini sudah
                    lewat.
                  </p>
                  {opportunity.nextCycle && (
                    <p className="text-sm leading-relaxed text-ink-muted">
                      {opportunity.nextCycle}
                    </p>
                  )}
                </div>
              ) : needsCheck || !hasDeadline ? (
                <div className="mt-3 space-y-2">
                  <p className="text-sm font-medium leading-relaxed text-ink-muted">
                    {isResmi
                      ? (statusMeta?.description ??
                        "Tanggal pasti belum diumumkan di pengumuman resmi.")
                      : "Tanggal pada baris contoh ini belum dicek ke pengumuman penyelenggara."}
                  </p>
                  <a
                    href={opportunity.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-10 items-center gap-1.5 break-all text-xs font-semibold text-brand-700 hover:underline"
                  >
                    {isResmi ? "Buka pengumuman resmi" : "Buka situs penyelenggara"}
                    <ExternalLink
                      className="h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              ) : (
                <>
                  <p className="mt-3 font-display text-xl font-bold text-ink">
                    {formatDate(opportunity.deadline)}
                  </p>
                  {!isResmi && (
                    <p className="text-xs text-ink-faint">
                      Tanggal contoh, bukan pengumuman resmi.
                    </p>
                  )}
                  <p
                    className={cn(
                      "mt-1 text-sm font-semibold",
                      deadlineTone(days),
                    )}
                  >
                    {pluralDays(days)}
                  </p>
                </>
              )}

              <div className="mt-5 space-y-2">
                {needsIdentity && (
                  <p className="rounded-card border border-brand-100 bg-brand-50 px-3 py-2 text-[11px] leading-relaxed text-brand-800">
                    Isi identitas tamu dulu sebelum menyimpan atau membuka review.
                  </p>
                )}
                <Button className="w-full" onClick={handleReview}>
                  Review dokumen
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={handleSave}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isAnonymous
                    ? isSaved
                      ? "Tersimpan di perangkat"
                      : "Simpan di perangkat"
                    : isSaved
                      ? "Tersimpan ke akun"
                      : "Simpan peluang"}
                </Button>
                {isAnonymous && (
                  <p className="text-center text-[11px] leading-relaxed text-ink-faint">
                    Hubungkan Google agar tersimpan lintas perangkat.
                  </p>
                )}
              </div>
              <p className="mt-3 text-center text-xs leading-relaxed text-ink-faint">
                Review AI Rp 39.000 · hasil hitungan menit (simulasi)
              </p>
            </div>

            <div className="animate-stage-in surface-card p-5">
              <h2 className="font-display text-sm font-bold text-ink">
                Ringkasan
              </h2>
              <dl className="mt-4 space-y-3 text-xs">
                <FactRow
                  label="Kategori"
                  value={CATEGORY_META[opportunity.category].short}
                />
                <FactRow label="Jenis" value={opportunity.type} />
                <FactRow label="Jenjang" value={opportunity.levels.join(", ")} />
                <FactRow label="Pendanaan" value={opportunity.funding} />
                <FactRow label="Negara" value={`${opportunity.flag} ${opportunity.country}`} />
                <FactRow label="Penyelenggara" value={opportunity.organizer} />
              </dl>
              <div className="mt-5 flex flex-wrap gap-1.5 border-t border-line pt-4">
                {opportunity.tags.map((tag) => (
                  <Badge key={tag} tone="slate">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="animate-stage-in rounded-card border border-warm-100 bg-warm-50 p-4 text-xs leading-relaxed text-warm-700">
              {dataOriginMeta(opportunity?.dataKind).notice}
            </div>
          </div>
        </div>

        {match && profile && (
          <div className="mt-12 border-t border-line pt-8">
            <RoadmapPanel
              opportunity={opportunity}
              profile={profile}
              match={match}
              action={
                <DownloadPdfButton
                  profile={profile}
                  opportunity={opportunity}
                  match={match}
                  checklist={checked}
                  recommendations={[
                    { opportunity, match },
                    ...related.map((item) => ({
                      opportunity: item,
                      match: evaluateOpportunity(profile, item),
                    })),
                  ]}
                  variant="secondary"
                  size="sm"
                />
              }
            />
          </div>
        )}

        {related.length > 0 && (
          <div className="mt-14">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <Eyebrow>Peluang lain</Eyebrow>
                <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-ink">
                  Yang mungkin juga relevan
                </h2>
              </div>
              <ButtonLink href="/opportunities" variant="secondary" size="sm" className="min-h-10">
                Semua peluang
              </ButtonLink>
            </div>
            <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {related.map((item, index) => (
                <div
                  key={item.id}
                  className="animate-stage-in"
                  style={{ animationDelay: `${Math.min(index, 3) * 45}ms` }}
                >
                  <OpportunityCard
                    opportunity={item}
                    match={profile ? evaluateOpportunity(profile, item) : null}
                    className="h-full"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </>
  );
}

function RequirementIcon({ state }: { state: RequirementState }) {
  if (state === "pass") {
    return (
      <CheckCircle2
        className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
        aria-label="Memenuhi"
      />
    );
  }
  if (state === "action") {
    return (
      <AlertTriangle
        className="mt-0.5 h-4 w-4 shrink-0 text-warm-700"
        aria-label="Perlu dilengkapi"
      />
    );
  }
  if (state === "fail") {
    return (
      <CircleX
        className="mt-0.5 h-4 w-4 shrink-0 text-rose-600"
        aria-label="Belum memenuhi"
      />
    );
  }
  return <Circle className="mt-0.5 h-4 w-4 shrink-0 text-ink-faint" aria-label="Belum dinilai" />;
}

function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3">
      <dt className="w-24 shrink-0 text-ink-faint">{label}</dt>
      <dd className="min-w-0 font-semibold text-ink">{value}</dd>
    </div>
  );
}
