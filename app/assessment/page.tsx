"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CircleCheck,
  Compass,
  GraduationCap,
  Languages,
  Lock,
  ShieldCheck,
  Sparkles,
  UserRound,
  Wallet,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import {
  Button,
  Callout,
  Chip,
  Eyebrow,
  Field,
  Input,
  Progress,
  Select,
} from "@/components/ui";
import { COUNTRIES, FIELDS, SAMPLE_PROFILE, SEMESTER_OPTIONS } from "@/lib/data";
import type {
  EnglishTest,
  Profile,
  TargetLevel,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface Draft {
  name: string;
  campus: string;
  major: string;
  semester: number;
  gpa: string;
  englishTest: EnglishTest;
  englishScore: string;
  workYears: string;
  targetLevel: TargetLevel;
  targetCountries: string[];
  targetFields: string[];
  fundingNeed: "Penuh" | "Sebagian" | "Fleksibel";
  startYear: 2027 | 2028;
  consent: boolean;
}

const DRAFT_KEY = "padu.draft.v1";

const blankDraft: Draft = {
  name: "",
  campus: "",
  major: "",
  semester: 5,
  gpa: "",
  englishTest: "Belum ada",
  englishScore: "",
  workYears: "0",
  targetLevel: "S1",
  targetCountries: [],
  targetFields: [],
  fundingNeed: "Penuh",
  startYear: 2027,
  consent: false,
};

const steps = [
  { label: "Akademik", icon: GraduationCap },
  { label: "Bahasa", icon: Languages },
  { label: "Preferensi", icon: Compass },
  { label: "Target", icon: Wallet },
];

const levelOptions: {
  value: TargetLevel;
  title: string;
  description: string;
}[] = [
  {
    value: "S1",
    title: "S1 / Sarjana",
    description: "Beasiswa dan pertukaran untuk mahasiswa S1 yang sedang aktif.",
  },
  {
    value: "S2",
    title: "S2 / Magister",
    description: "Beasiswa magister di dalam atau luar negeri setelah lulus S1.",
  },
  {
    value: "Exchange",
    title: "Pertukaran",
    description: "Satu semester di kampus mitra, tanpa gelar penuh.",
  },
];

function draftFromProfile(profile: Profile): Draft {
  return {
    name: profile.name,
    campus: profile.campus,
    major: profile.major,
    semester: profile.semester,
    gpa: String(profile.gpa),
    englishTest: profile.englishTest,
    englishScore:
      profile.englishScore === null ? "" : String(profile.englishScore),
    workYears: String(profile.workYears),
    targetLevel: profile.targetLevel,
    targetCountries: profile.targetCountries,
    targetFields: profile.targetFields,
    fundingNeed: profile.fundingNeed,
    startYear: profile.startYear,
    consent: profile.consent,
  };
}

export default function AssessmentPage() {
  const router = useRouter();
  const { profile, setProfile, hydrated } = useApp();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      if (raw) {
        setDraft({ ...blankDraft, ...(JSON.parse(raw) as Partial<Draft>) });
      } else if (profile) {
        setDraft(draftFromProfile(profile));
      }
    } catch {
      setDraft(profile ? draftFromProfile(profile) : blankDraft);
    }
    setReady(true);
  }, [hydrated, profile]);

  useEffect(() => {
    if (!ready) return;
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft, ready]);

  const progress = useMemo(() => ((step + 1) / steps.length) * 100, [step]);

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function toggleInArray(key: "targetCountries" | "targetFields", value: string) {
    setDraft((current) => {
      const list = current[key];
      return {
        ...current,
        [key]: list.includes(value)
          ? list.filter((item) => item !== value)
          : [...list, value],
      };
    });
    setErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  function validate() {
    const next: Record<string, string> = {};

    if (step === 0) {
      if (!draft.name.trim()) next.name = "Nama diperlukan untuk personalisasi.";
      if (!draft.campus.trim()) next.campus = "Isi kampus asal.";
      if (!draft.major.trim()) next.major = "Isi jurusan atau bidang studi.";
      const gpa = Number(draft.gpa);
      if (draft.gpa.trim() === "" || Number.isNaN(gpa)) {
        next.gpa = "Isi IPK dengan angka, contoh 3.42.";
      } else if (gpa < 0 || gpa > 4) {
        next.gpa = "IPK harus di antara 0 dan 4.";
      }
    }

    if (step === 1) {
      if (draft.englishTest !== "Belum ada") {
        const score = Number(draft.englishScore);
        const max =
          draft.englishTest === "IELTS"
            ? 9
            : draft.englishTest === "TOEFL iBT"
              ? 120
              : 160;
        if (draft.englishScore.trim() === "" || Number.isNaN(score)) {
          next.englishScore = "Isi skor tes bahasa.";
        } else if (score < 0 || score > max) {
          next.englishScore = `Skor ${draft.englishTest} harus 0–${max}.`;
        }
      }
      const years = Number(draft.workYears);
      if (
        draft.workYears.trim() === "" ||
        Number.isNaN(years) ||
        years < 0 ||
        years > 30
      ) {
        next.workYears = "Isi 0–30 tahun.";
      }
    }

    if (step === 2) {
      if (draft.targetCountries.length === 0) {
        next.targetCountries = "Pilih minimal satu negara atau Fleksibel.";
      }
      if (draft.targetFields.length === 0) {
        next.targetFields = "Pilih minimal satu bidang.";
      }
    }

    if (step === 3 && !draft.consent) {
      next.consent = "Persetujuan diperlukan untuk menyimpan profil.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function goNext() {
    if (!validate()) return;
    if (step < steps.length - 1) {
      setStep((current) => current + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    finish();
  }

  function finish() {
    const nextProfile: Profile = {
      name: draft.name.trim(),
      campus: draft.campus.trim(),
      major: draft.major.trim(),
      semester: draft.semester,
      gpa: Number(draft.gpa),
      englishTest: draft.englishTest,
      englishScore:
        draft.englishTest === "Belum ada"
          ? null
          : Number(draft.englishScore),
      workYears: Number(draft.workYears || 0),
      targetCountries: draft.targetCountries,
      targetFields: draft.targetFields,
      targetLevel: draft.targetLevel,
      fundingNeed: draft.fundingNeed,
      startYear: draft.startYear,
      consent: true,
      updatedAt: new Date().toISOString(),
    };
    setProfile(nextProfile);
    window.localStorage.removeItem(DRAFT_KEY);
    router.push("/dashboard");
  }

  function useSample() {
    setDraft(draftFromProfile(SAMPLE_PROFILE));
    setProfile(SAMPLE_PROFILE);
    window.localStorage.removeItem(DRAFT_KEY);
    router.push("/dashboard");
  }

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="container-page py-9 sm:py-11">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Eyebrow>Profil kelayakan</Eyebrow>
              <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Empat langkah, sekitar tiga menit.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                Kami menyaring syarat dan preferensi, bukan menilai bakat atau
                kepribadian. Data tersimpan di browser ini dan bisa dihapus
                kapan saja.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={useSample}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Coba data contoh
              </Button>
              <Link
                href="/"
                className="inline-flex h-10 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-ink-muted transition-colors hover:bg-surface2 hover:text-ink"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Beranda
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="stage animate-stage-in p-5 sm:p-8">
            <div className="hidden items-center gap-2 sm:flex">
              {steps.map((item, index) => {
                const Icon = item.icon;
                const active = index === step;
                const done = index < step;
                return (
                  <div key={item.label} className="flex flex-1 items-center gap-2">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition-colors",
                          active &&
                            "border-brand-600 bg-brand-600 text-white",
                          done &&
                            "border-emerald-200 bg-emerald-50 text-emerald-700",
                          !active &&
                            !done &&
                            "border-line bg-surface text-ink-faint",
                        )}
                      >
                        {done ? <Check className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                      </span>
                      <span
                        className={cn(
                          "text-xs font-semibold",
                          active ? "text-ink" : "text-ink-faint",
                        )}
                      >
                        {item.label}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <span
                        className={cn(
                          "h-px flex-1",
                          index < step ? "bg-emerald-200" : "bg-line",
                        )}
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 sm:hidden">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-ink-faint">
                <span>
                  Langkah {step + 1} dari {steps.length}
                </span>
                <span>{steps[step].label}</span>
              </div>
            </div>

            <Progress value={progress} className="mt-4" />

            <div className="mt-8">
              {step === 0 && (
                <div className="space-y-5">
                  <StepHeading
                    title="Data akademik"
                    description="Dipakai untuk menyaring IPK minimum, batas semester, dan jenjang."
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Nama panggilan" htmlFor="name" error={errors.name}>
                      <Input
                        id="name"
                        value={draft.name}
                        onChange={(event) => update("name", event.target.value)}
                        placeholder="Nadia"
                        autoComplete="name"
                      />
                    </Field>
                    <Field label="Kampus" htmlFor="campus" error={errors.campus}>
                      <Input
                        id="campus"
                        value={draft.campus}
                        onChange={(event) => update("campus", event.target.value)}
                        placeholder="Universitas Indonesia"
                      />
                    </Field>
                    <Field label="Jurusan" htmlFor="major" error={errors.major}>
                      <Input
                        id="major"
                        value={draft.major}
                        onChange={(event) => update("major", event.target.value)}
                        placeholder="Teknik Informatika"
                      />
                    </Field>
                    <Field label="Semester saat ini" htmlFor="semester">
                      <Select
                        id="semester"
                        value={draft.semester}
                        onChange={(event) =>
                          update("semester", Number(event.target.value))
                        }
                      >
                        {SEMESTER_OPTIONS.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </Select>
                    </Field>
                    <Field
                      label="IPK"
                      htmlFor="gpa"
                      hint="Skala 4.00. Contoh: 3.42"
                      error={errors.gpa}
                    >
                      <Input
                        id="gpa"
                        inputMode="decimal"
                        value={draft.gpa}
                        onChange={(event) => update("gpa", event.target.value)}
                        placeholder="3.42"
                      />
                    </Field>
                  </div>
                  <Callout tone="slate">
                    Kami tidak meminta nomor induk, KTP, atau tautan media
                    sosial. Untuk prototipe, data disimpan hanya di browser.
                  </Callout>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <StepHeading
                    title="Bahasa dan pengalaman"
                    description="Banyak program punya ambang bahasa dan pengalaman kerja yang keras. Kami pakai ini untuk menghindari rekomendasi yang tidak mungkin."
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Tes bahasa Inggris" htmlFor="englishTest">
                      <Select
                        id="englishTest"
                        value={draft.englishTest}
                        onChange={(event) => {
                          const value = event.target.value as EnglishTest;
                          update("englishTest", value);
                          if (value === "Belum ada") update("englishScore", "");
                        }}
                      >
                        <option value="Belum ada">Belum ada</option>
                        <option value="IELTS">IELTS</option>
                        <option value="TOEFL iBT">TOEFL iBT</option>
                        <option value="Duolingo">Duolingo</option>
                      </Select>
                    </Field>
                    <Field
                      label="Skor"
                      htmlFor="englishScore"
                      hint={
                        draft.englishTest === "IELTS"
                          ? "0–9"
                          : draft.englishTest === "TOEFL iBT"
                            ? "0–120"
                            : draft.englishTest === "Duolingo"
                              ? "10–160"
                              : "Pilih tes terlebih dahulu"
                      }
                      error={errors.englishScore}
                    >
                      <Input
                        id="englishScore"
                        inputMode="decimal"
                        value={draft.englishScore}
                        onChange={(event) =>
                          update("englishScore", event.target.value)
                        }
                        placeholder={
                          draft.englishTest === "IELTS" ? "6.5" : "Contoh: 90"
                        }
                        disabled={draft.englishTest === "Belum ada"}
                      />
                    </Field>
                    <Field
                      label="Pengalaman kerja"
                      htmlFor="workYears"
                      hint="Dalam tahun. Isi 0 kalau belum bekerja."
                      error={errors.workYears}
                    >
                      <Input
                        id="workYears"
                        inputMode="numeric"
                        value={draft.workYears}
                        onChange={(event) =>
                          update("workYears", event.target.value)
                        }
                        placeholder="0"
                      />
                    </Field>
                  </div>
                  <Callout tone="brand" title="Kenapa ditanya">
                    Beberapa beasiswa, seperti Chevening, mensyaratkan
                    pengalaman kerja. Tanpa data ini, kami bisa
                    merekomendasikan program yang tidak bisa kamu ikuti.
                  </Callout>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <StepHeading
                    title="Preferensi"
                    description="Preferensi memengaruhi urutan rekomendasi, bukan kelayakan. Kamu tetap bisa melihat semua peluang di direktori."
                  />

                  <div>
                    <p className="mb-2 text-sm font-semibold text-ink">
                      Jenjang yang kamu cari
                    </p>
                    <div className="grid gap-2 sm:grid-cols-3">
                      {levelOptions.map((option) => {
                        const selected = draft.targetLevel === option.value;
                        return (
                          <button
                            key={option.value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => update("targetLevel", option.value)}
                            className={cn(
                              "min-h-11 rounded-card border p-3.5 text-left transition-colors",
                              selected
                                ? "border-brand-600 bg-brand-50 ring-1 ring-brand-600"
                                : "border-line bg-surface hover:border-ink/25",
                            )}
                          >
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-sm font-bold text-ink">
                                {option.title}
                              </span>
                              {selected && (
                                <CircleCheck className="h-4 w-4 shrink-0 text-brand-600" />
                              )}
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-ink-faint">
                              {option.description}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <p className="mb-1 text-sm font-semibold text-ink">
                      Negara tujuan
                    </p>
                    <p className="mb-3 text-xs text-ink-faint">
                      Pilih beberapa, atau Fleksibel kalau belum menentukan.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {COUNTRIES.map((country) => (
                        <Chip
                          key={country}
                          selected={draft.targetCountries.includes(country)}
                          onClick={() => toggleInArray("targetCountries", country)}
                        >
                          {country}
                        </Chip>
                      ))}
                    </div>
                    {errors.targetCountries && (
                      <p className="mt-2 text-xs font-medium text-rose-700">
                        {errors.targetCountries}
                      </p>
                    )}
                  </div>

                  <div>
                    <p className="mb-1 text-sm font-semibold text-ink">
                      Bidang studi
                    </p>
                    <p className="mb-3 text-xs text-ink-faint">
                      Pilih “Semua bidang” kalau kamu terbuka untuk apa saja.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {FIELDS.map((field) => (
                        <Chip
                          key={field}
                          selected={draft.targetFields.includes(field)}
                          onClick={() => toggleInArray("targetFields", field)}
                        >
                          {field}
                        </Chip>
                      ))}
                    </div>
                    {errors.targetFields && (
                      <p className="mt-2 text-xs font-medium text-rose-700">
                        {errors.targetFields}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <StepHeading
                    title="Target dan persetujuan"
                    description="Satu langkah lagi. Periksa ringkasan sebelum melihat rekomendasi."
                  />

                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Kebutuhan pendanaan" htmlFor="fundingNeed">
                      <Select
                        id="fundingNeed"
                        value={draft.fundingNeed}
                        onChange={(event) =>
                          update(
                            "fundingNeed",
                            event.target.value as Draft["fundingNeed"],
                          )
                        }
                      >
                        <option value="Penuh">Butuh pendanaan penuh</option>
                        <option value="Sebagian">Cukup sebagian</option>
                        <option value="Fleksibel">Fleksibel</option>
                      </Select>
                    </Field>
                    <Field label="Target mulai" htmlFor="startYear">
                      <Select
                        id="startYear"
                        value={draft.startYear}
                        onChange={(event) =>
                          update("startYear", Number(event.target.value) as 2027 | 2028)
                        }
                      >
                        <option value={2027}>2027</option>
                        <option value={2028}>2028</option>
                      </Select>
                    </Field>
                  </div>

                  <div className="rounded-card border border-line bg-surface2 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm font-bold text-ink">
                        Ringkasan profil
                      </p>
                      <button
                        type="button"
                        onClick={() => setStep(0)}
                        className="-my-3 shrink-0 rounded-lg px-2 py-3 text-xs font-semibold text-brand-700 hover:bg-brand-50 hover:underline"
                      >
                        Ubah
                      </button>
                    </div>
                    <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                      <SummaryRow label="Nama" value={draft.name || "—"} />
                      <SummaryRow label="Kampus" value={draft.campus || "—"} />
                      <SummaryRow
                        label="Akademik"
                        value={`${draft.major || "—"} · semester ${draft.semester} · IPK ${draft.gpa || "—"}`}
                      />
                      <SummaryRow
                        label="Bahasa"
                        value={
                          draft.englishTest === "Belum ada"
                            ? "Belum ada skor"
                            : `${draft.englishTest} ${draft.englishScore}`
                        }
                      />
                      <SummaryRow
                        label="Jenjang"
                        value={draft.targetLevel}
                      />
                      <SummaryRow
                        label="Negara"
                        value={
                          draft.targetCountries.length
                            ? draft.targetCountries.join(", ")
                            : "—"
                        }
                      />
                      <SummaryRow
                        label="Bidang"
                        value={
                          draft.targetFields.length
                            ? draft.targetFields.join(", ")
                            : "—"
                        }
                      />
                      <SummaryRow
                        label="Pendanaan"
                        value={draft.fundingNeed}
                      />
                    </dl>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 rounded-card border border-line bg-surface p-4">
                    <input
                      type="checkbox"
                      checked={draft.consent}
                      onChange={(event) => update("consent", event.target.checked)}
                      className="mt-0.5 h-4 w-4 shrink-0 rounded border-line text-brand-600 focus:ring-brand-600"
                    />
                    <span className="text-sm leading-relaxed text-ink-muted">
                      Saya setuju profil ini disimpan di browser untuk
                      menampilkan rekomendasi. Saya bisa menghapusnya kapan saja
                      dari halaman profil.
                    </span>
                  </label>
                  {errors.consent && (
                    <p className="text-xs font-medium text-rose-700">
                      {errors.consent}
                    </p>
                  )}

                  <Callout tone="success" title="Yang terjadi setelah ini">
                    Kamu melihat peluang sesuai jenjang, status kelayakan, dan
                    alasan per komponen. Tidak ada email atau notifikasi yang
                    dikirim dari prototipe ini.
                  </Callout>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex gap-2">
                {step > 0 && (
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setStep((current) => Math.max(0, current - 1));
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    Kembali
                  </Button>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden text-xs text-ink-faint sm:block">
                  {ready ? "Draft tersimpan di browser" : "Memuat draft…"}
                </span>
                <Button onClick={goNext}>
                  {step === steps.length - 1 ? "Simpan & lihat hasil" : "Lanjut"}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div
              className="surface-card animate-fade-in p-5"
              style={{ animationDelay: "90ms" }}
            >
              <Eyebrow>Yang dinilai</Eyebrow>
              <ul className="mt-3 space-y-3">
                {[
                  {
                    icon: <GraduationCap className="h-4 w-4" />,
                    label: "Syarat akademik",
                    text: "IPK minimum dan batas semester.",
                  },
                  {
                    icon: <Languages className="h-4 w-4" />,
                    label: "Syarat bahasa",
                    text: "Ambang IELTS, TOEFL, atau Duolingo per program.",
                  },
                  {
                    icon: <Compass className="h-4 w-4" />,
                    label: "Preferensi",
                    text: "Negara, bidang, dan jenjang untuk mengurutkan hasil.",
                  },
                  {
                    icon: <Wallet className="h-4 w-4" />,
                    label: "Pendanaan",
                    text: "Apakah program menutup komponen yang kamu butuhkan.",
                  },
                ].map((item) => (
                  <li key={item.label} className="flex gap-2.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-surface2 text-brand-600 ring-1 ring-inset ring-line">
                      {item.icon}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-ink">
                        {item.label}
                      </p>
                      <p className="text-xs leading-relaxed text-ink-faint">
                        {item.text}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className="rounded-card border border-line bg-surface2 p-5 animate-fade-in"
              style={{ animationDelay: "150ms" }}
            >
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                <p className="text-sm font-bold text-ink">
                  Yang tidak kami tanya
                </p>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-ink-faint">
                <li>Tes kepribadian atau “minat bakat”.</li>
                <li>Nomor KTP, NISN, atau nomor induk mahasiswa.</li>
                <li>CV dan esai, sebelum kamu memilih review.</li>
              </ul>
            </div>

            <div
              className="flex items-start gap-2.5 rounded-card border border-emerald-200 bg-emerald-50 p-4 text-xs leading-relaxed text-emerald-800 animate-fade-in"
              style={{ animationDelay: "210ms" }}
            >
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Prototipe: data profil tidak dikirim ke server. Hapus kapan saja
              dari halaman profil.
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

function StepHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="font-display text-xl font-bold tracking-tight text-ink">
        {title}
      </h2>
      <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-muted">
        {description}
      </p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-24 shrink-0 text-xs font-medium text-ink-faint">
        {label}
      </dt>
      <dd className="min-w-0 break-words text-xs font-semibold text-ink">
        {value}
      </dd>
    </div>
  );
}
