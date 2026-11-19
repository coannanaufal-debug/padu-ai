"use client";

import Link from "next/link";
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
import { OpportunityCard } from "@/components/opportunity-card";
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
import { DATA_NOTICE, OPPORTUNITIES, SAMPLE_PROFILE } from "@/lib/data";
import { evaluateOpportunity } from "@/lib/matching";
import type { MatchResult, Opportunity, Profile } from "@/lib/types";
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

function requirementRows(
  opportunity: Opportunity,
  profile: Profile | null,
): RequirementRow[] {
  const { requirements } = opportunity;
  const rows: RequirementRow[] = [];

  const gpaState: RequirementState = !profile
    ? "neutral"
    : profile.gpa >= requirements.gpaMin
      ? "pass"
      : "fail";
  rows.push({
    label: "IPK minimum",
    required: requirements.gpaMin.toFixed(2),
    state: gpaState,
    note: profile
      ? profile.gpa >= requirements.gpaMin
        ? `IPK kamu ${profile.gpa.toFixed(2)}`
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

  if (requirements.language) {
    const level = profile
      ? englishLevel(profile.englishTest, profile.englishScore)
      : 0;
    const languageState: RequirementState = !profile
      ? "neutral"
      : level >= requirements.language.levelMin
        ? "pass"
        : "action";
    rows.push({
      label: "Bahasa Inggris",
      required: requirements.language.label,
      state: languageState,
      note: profile
        ? profile.englishTest === "Belum ada"
          ? "Belum ada skor. Kamu masih bisa mengambil tes."
          : `Skor kamu ${profile.englishTest} ${profile.englishScore}`
        : undefined,
    });
  } else {
    rows.push({
      label: "Bahasa Inggris",
      required: "Tidak ada syarat khusus",
      state: profile ? "pass" : "neutral",
    });
  }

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

  const fundingState: RequirementState = !profile
    ? "neutral"
    : profile.fundingNeed === "Penuh" && opportunity.funding === "Sebagian"
      ? "action"
      : "pass";
  rows.push({
    label: "Pendanaan",
    required: opportunity.funding,
    state: fundingState,
    note:
      profile && profile.fundingNeed === "Penuh" && opportunity.funding === "Sebagian"
        ? "Kamu butuh pendanaan penuh. Cek komponen biaya yang tertutup."
        : undefined,
  });

  return rows;
}

export function OpportunityDetail({ id }: { id: string }) {
  const {
    profile,
    setProfile,
    hydrated,
    saved,
    toggleSaved,
    checklists,
    toggleDocument,
  } = useApp();

  const opportunity = OPPORTUNITIES.find((item) => item.id === id);

  const match = useMemo<MatchResult | null>(
    () => (profile && opportunity ? evaluateOpportunity(profile, opportunity) : null),
    [profile, opportunity],
  );

  const related = useMemo(() => {
    if (!opportunity) return [];
    return OPPORTUNITIES.filter(
      (item) =>
        item.id !== opportunity.id &&
        (item.type === opportunity.type || item.country === opportunity.country),
    ).slice(0, 3);
  }, [opportunity]);

  if (!opportunity) {
    return (
      <section className="container-page py-20">
        <div className="mx-auto max-w-lg text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <FileText className="h-6 w-6" />
          </span>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">
            Peluang tidak ditemukan
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500">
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
  const rows = requirementRows(opportunity, profile);

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-8 sm:py-10">
          <Link
            href="/opportunities"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Direktori peluang
          </Link>

          <div className="mt-5 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-3xl" aria-hidden="true">
                  {opportunity.flag}
                </span>
                <Badge tone={opportunity.type === "Beasiswa" ? "brand" : "sky"}>
                  {opportunity.type}
                </Badge>
                <Badge tone="slate">{opportunity.funding}</Badge>
                {opportunity.levels.map((level) => (
                  <Badge key={level} tone="slate">
                    {level}
                  </Badge>
                ))}
                <Badge tone="amber">Data contoh</Badge>
              </div>
              <h1 className="mt-3 max-w-3xl text-balance font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                {opportunity.title}
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                {opportunity.organizer} · {opportunity.country}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <VerifiedStamp date={opportunity.verifiedAt} />
                <span className="text-slate-200">|</span>
                <a
                  href={opportunity.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline"
                >
                  Sumber resmi
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            {match && (
              <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3">
                <StatusBadge status={match.status} />
                {match.label && <MatchBadge label={match.label} />}
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">
          <div className="space-y-6">
            {match ? (
              <div
                className={cn(
                  "rounded-2xl border p-5 sm:p-6",
                  match.status === "eligible" && "border-emerald-200 bg-emerald-50",
                  match.status === "needs-action" && "border-amber-200 bg-amber-50",
                  match.status === "not-eligible" && "border-rose-200 bg-rose-50",
                )}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={match.status} />
                  {match.label && <MatchBadge label={match.label} />}
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-slate-900">
                  {match.status === "eligible" &&
                    "Syarat keras terpenuhi. Tinggal siapkan dokumen."}
                  {match.status === "needs-action" &&
                    "Bisa dikejar, tapi ada langkah yang belum selesai."}
                  {match.status === "not-eligible" &&
                    "Belum memenuhi syarat untuk periode ini."}
                </h2>

                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  {match.reasons.length > 0 && (
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Yang sudah cocok
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {match.reasons.map((reason) => (
                          <li
                            key={reason}
                            className="flex gap-2 text-xs leading-relaxed text-slate-700"
                          >
                            <CheckCircle2
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600"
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
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Yang perlu diselesaikan
                      </p>
                      <ul className="mt-2 space-y-1.5">
                        {match.blockers.map((blocker) => (
                          <li
                            key={blocker}
                            className="flex gap-2 text-xs leading-relaxed text-rose-700"
                          >
                            <CircleX
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
                              aria-hidden="true"
                            />
                            {blocker}
                          </li>
                        ))}
                        {match.gaps.map((gap) => (
                          <li
                            key={gap}
                            className="flex gap-2 text-xs leading-relaxed text-amber-800"
                          >
                            <CircleAlert
                              className="mt-0.5 h-3.5 w-3.5 shrink-0"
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
                  <p className="mt-4 flex gap-2 border-t border-slate-900/10 pt-3 text-xs leading-relaxed text-slate-600">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {match.cautions.join(" · ")}
                  </p>
                )}
              </div>
            ) : (
              <div className="rounded-2xl border border-brand-200 bg-brand-50 p-5 sm:p-6">
                <div className="flex items-start gap-3">
                  <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                  <div>
                    <h2 className="font-display text-lg font-bold text-brand-950">
                      Lihat status kelayakanmu untuk program ini.
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-brand-800">
                      Isi profil tiga menit untuk tahu apakah IPK, semester, dan
                      skor bahasamu memenuhi syarat. Atau pakai data contoh untuk
                      melihat tampilan hasilnya.
                    </p>
                    {hydrated && (
                      <div className="mt-4 flex flex-wrap gap-2">
                        <ButtonLink href="/assessment" size="sm">
                          Isi profil
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </ButtonLink>
                        <Button
                          variant="secondary"
                          size="sm"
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

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
              <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
                Tentang program
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {opportunity.description}
              </p>

              <div className="mt-5">
                <h3 className="text-sm font-bold text-slate-800">Yang kamu dapat</h3>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {opportunity.benefits.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex gap-2 text-sm leading-relaxed text-slate-600"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                        aria-hidden="true"
                      />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-slate-800">
                    Syarat utama
                  </h3>
                  {!profile && (
                    <span className="text-[11px] font-medium text-slate-500">
                      Status menyesuaikan profil
                    </span>
                  )}
                </div>
                <div className="mt-3 overflow-hidden rounded-xl border border-slate-200">
                  {rows.map((row, index) => (
                    <div
                      key={row.label}
                      className={cn(
                        "flex items-start gap-3 px-4 py-3",
                        index !== rows.length - 1 && "border-b border-slate-100",
                      )}
                    >
                      <RequirementIcon state={row.state} />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <p className="text-sm font-semibold text-slate-800">
                            {row.label}
                          </p>
                          <p className="text-xs font-bold text-slate-500">
                            {row.required}
                          </p>
                        </div>
                        {row.note && (
                          <p className="mt-0.5 text-xs leading-relaxed text-slate-500">
                            {row.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                {opportunity.requirements.note && (
                  <p className="mt-2 flex gap-1.5 text-xs leading-relaxed text-slate-500">
                    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {opportunity.requirements.note}
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">
                    Dokumen yang perlu disiapkan
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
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
                className="mt-4"
              />

              <ul className="mt-4 divide-y divide-slate-100">
                {opportunity.documents.map((document) => {
                  const isChecked = checked.includes(document);
                  return (
                    <li key={document}>
                      <label className="flex cursor-pointer items-center gap-3 py-3">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() =>
                            toggleDocument(opportunity.id, document)
                          }
                          className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                        />
                        <span
                          className={cn(
                            "text-sm",
                            isChecked
                              ? "text-slate-500 line-through"
                              : "font-medium text-slate-700",
                          )}
                        >
                          {document}
                        </span>
                        {isChecked && (
                          <CheckCircle2
                            className="ml-auto h-4 w-4 text-emerald-600"
                            aria-hidden="true"
                          />
                        )}
                      </label>
                    </li>
                  );
                })}
              </ul>

              {readiness === 100 && (
                <Callout tone="success" title="Semua dokumen tercentang" className="mt-4">
                  Sebelum kirim, pastikan format file dan penamaan sesuai
                  ketentuan program. Review dokumen bisa membantu mengecek
                  kelengkapan argumen dan struktur.
                </Callout>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">
                    Sumber dan verifikasi
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Data terakhir dicek {formatDate(opportunity.verifiedAt)}.
                    Prototipe ini memakai data contoh, jadi selalu buka
                    pengumuman resmi sebelum mendaftar.
                  </p>
                  <a
                    href={opportunity.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 break-all text-xs font-semibold text-brand-700 hover:underline"
                  >
                    {opportunity.sourceUrl}
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <CalendarDays className="h-4 w-4" aria-hidden="true" />
                Tenggat
              </div>
              <p className="mt-2 font-display text-xl font-bold text-slate-900">
                {formatDate(opportunity.deadline)}
              </p>
              <p className={cn("mt-1 text-sm font-semibold", deadlineTone(days))}>
                {pluralDays(days)}
              </p>
              <div className="mt-4 space-y-2">
                <ButtonLink href={`/reviewer?opportunity=${opportunity.id}`} className="w-full">
                  Review dokumen
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => toggleSaved(opportunity.id)}
                >
                  {isSaved ? (
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  )}
                  {isSaved ? "Tersimpan" : "Simpan peluang"}
                </Button>
              </div>
              <p className="mt-3 text-center text-[11px] leading-relaxed text-slate-500">
                Review Rp 39.000 · balasan maksimal 48 jam
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <h2 className="font-display text-sm font-bold text-slate-900">
                Ringkasan
              </h2>
              <dl className="mt-3 space-y-2.5 text-xs">
                <FactRow label="Jenis" value={opportunity.type} />
                <FactRow label="Jenjang" value={opportunity.levels.join(", ")} />
                <FactRow label="Pendanaan" value={opportunity.funding} />
                <FactRow label="Negara" value={`${opportunity.flag} ${opportunity.country}`} />
                <FactRow label="Penyelenggara" value={opportunity.organizer} />
              </dl>
              <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
                {opportunity.tags.map((tag) => (
                  <Badge key={tag} tone="slate">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
              {DATA_NOTICE}
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <div className="mt-12">
            <div className="flex items-end justify-between gap-3">
              <div>
                <Eyebrow>Peluang lain</Eyebrow>
                <h2 className="mt-1 font-display text-2xl font-bold tracking-tight text-slate-900">
                  Yang mungkin juga relevan
                </h2>
              </div>
              <ButtonLink href="/opportunities" variant="secondary" size="sm">
                Semua peluang
              </ButtonLink>
            </div>
            <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {related.map((item) => (
                <OpportunityCard
                  key={item.id}
                  opportunity={item}
                  match={profile ? evaluateOpportunity(profile, item) : null}
                />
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
        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
        aria-label="Memenuhi"
      />
    );
  }
  if (state === "action") {
    return (
      <AlertTriangle
        className="mt-0.5 h-4 w-4 shrink-0 text-amber-500"
        aria-label="Perlu dilengkapi"
      />
    );
  }
  if (state === "fail") {
    return (
      <CircleX
        className="mt-0.5 h-4 w-4 shrink-0 text-rose-500"
        aria-label="Belum memenuhi"
      />
    );
  }
  return <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-label="Belum dinilai" />;
}

function FactRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 text-slate-500">{label}</dt>
      <dd className="min-w-0 font-semibold text-slate-700">{value}</dd>
    </div>
  );
}
