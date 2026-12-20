"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  FileText,
  ListChecks,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { HeroVisual } from "@/components/hero-visual";
import { OpportunityCard } from "@/components/opportunity-card";
import { SampleReview } from "@/components/sample-review";
import {
  Badge,
  ButtonLink,
  Callout,
  Card,
  Eyebrow,
  IconButton,
  MatchBadge,
  SectionHeading,
  Stage,
  StatusBadge,
} from "@/components/ui";
import {
  DATA_NOTICE,
  SAMPLE_PROFILE,
} from "@/lib/data";
import { evaluateOpportunity } from "@/lib/matching";
import type { EligibilityStatus, MatchLabel, Opportunity } from "@/lib/types";
import { useOpportunities } from "@/lib/use-opportunities";
import { formatShortDate, pluralDays } from "@/lib/utils";

gsap.registerPlugin(useGSAP);

const sampleIds = ["gks-2027", "iisma-2027", "stipendium-hungaricum-2027"];

const comparisonRows = [
  {
    label: "Menyaring syarat resmi per program",
    directory: "Sebagian",
    chat: false,
    padu: true,
  },
  {
    label: "Tanggal verifikasi dan tautan sumber",
    directory: "Jarang",
    chat: false,
    padu: true,
  },
  {
    label: "Alasan kelayakan per komponen",
    directory: false,
    chat: "Generik",
    padu: true,
  },
  {
    label: "Rubric review sesuai program",
    directory: false,
    chat: "Generik",
    padu: true,
  },
  {
    label: "Checklist dokumen per peluang",
    directory: "Sebagian",
    chat: false,
    padu: true,
  },
];

const faqs = [
  {
    question: "Apakah UDream AI situs resmi beasiswa?",
    answer:
      "Bukan. UDream AI merangkum informasi dari situs penyelenggara dan menautkan sumber aslinya. Keputusan akhir tetap mengikuti pengumuman resmi. Di versi prototipe ini, semua data peluang adalah contoh.",
  },
  {
    question: "Dari mana data peluangnya?",
    answer:
      "Rencananya dari kurasi manual situs resmi penyelenggara, dengan field wajib: syarat akademik, syarat bahasa, tenggat, tautan sumber, dan tanggal verifikasi. Data yang tidak bisa diverifikasi tidak ditampilkan.",
  },
  {
    question: "Apakah skor kecocokan memakai AI?",
    answer:
      "Tidak untuk penyaringan. Kelayakan dihitung dari aturan syarat yang eksplisit: nilai akademik, batas usia atau semester, bahasa, dan pengalaman. AI dipakai untuk menyusun penjelasan dan menganalisis dokumen dengan rubric program (simulasi di prototipe ini). Skor tidak ditampilkan sebagai persentase karena belum divalidasi.",
  },
  {
    question: "Apakah data CV dan esai saya aman?",
    answer:
      "Review dokumen memakai persetujuan eksplisit sebelum diunggah. File dikirim ke server, teksnya diekstrak untuk dianalisis, lalu teksnya tidak disimpan. Yang tersimpan hanya laporan hasil review, supaya bisa dibuka lagi setelah refresh atau menutup halaman, dan bisa dihapus kapan saja lewat halaman profil. File tidak dipakai untuk melatih model.",
  },
  {
    question: "Apakah harus bayar untuk mulai?",
    answer:
      "Tidak. Profil kelayakan, rekomendasi, direktori, dan checklist dokumen gratis. Yang berbayar adalah review dokumen oleh AI dengan rubric program, Rp 39.000 per dokumen (simulasi di prototipe ini).",
  },
];

export default function LandingPage() {
  const { opportunities } = useOpportunities();
  const rootRef = useRef<HTMLDivElement>(null);
  const carouselRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  const sampleMatches = useMemo(
    () =>
      sampleIds
        .map((id) => opportunities.find((opportunity) => opportunity.id === id))
        .filter((opportunity): opportunity is Opportunity =>
          Boolean(opportunity),
        )
        .map((opportunity) => ({
          opportunity,
          match: evaluateOpportunity(SAMPLE_PROFILE, opportunity),
        })),
    [opportunities],
  );

  const sampleHasContoh = sampleMatches.some(
    ({ opportunity }) => opportunity.dataKind !== "resmi",
  );

  // Kartu peluang di sekitar globe hero (deterministik dari data program).
  const heroCards = useMemo(() => {
    const fromSample = sampleMatches.map(({ opportunity, match }) => ({
      title: opportunity.title,
      country: opportunity.country,
      flag: opportunity.flag,
      status:
        match.status === "eligible"
          ? ("Layak" as const)
          : ("Perlu dilengkapi" as const),
    }));
    if (fromSample.length >= 4) return fromSample.slice(0, 4);

    const usedTitles = new Set(fromSample.map((card) => card.title));
    const extra = opportunities
      .filter((opportunity) => !usedTitles.has(opportunity.title))
      .slice(0, 4 - fromSample.length)
      .map((opportunity) => ({
        title: opportunity.title,
        country: opportunity.country,
        flag: opportunity.flag,
        status: "Perlu dilengkapi" as const,
      }));
    return [...fromSample, ...extra];
  }, [sampleMatches, opportunities]);

  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
      tl.from(".hero-badge", { y: 12, opacity: 0, duration: 0.45 })
        .from(".hero-title", { y: 22, opacity: 0, duration: 0.7 }, "-=0.2")
        .from(".hero-copy", { y: 16, opacity: 0, duration: 0.6 }, "-=0.35")
        .from(
          ".hero-stage",
          { y: 26, opacity: 0, scale: 0.98, duration: 0.8 },
          "-=0.55",
        );
    });
    return () => mm.revert();
  }, { scope: rootRef });

  function goTo(index: number) {
    const next = (index + sampleMatches.length) % sampleMatches.length;
    setActive(next);
    const node = carouselRef.current?.children[next] as HTMLElement | undefined;
    node?.scrollIntoView({
      behavior: "smooth",
      block: "nearest",
      inline: "start",
    });
  }

  return (
    <div ref={rootRef}>
      <section className="relative overflow-hidden border-b border-line">
        <div className="hero-glow absolute inset-0" aria-hidden="true" />
        <div className="dot-grid absolute inset-0 opacity-70" aria-hidden="true" />
        <div className="container-page relative py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
            <div className="min-w-0">
              <span className="hero-badge inline-flex items-center gap-2 rounded-full border border-line bg-surface/80 px-3.5 py-1.5 text-xs font-semibold text-ink-muted shadow-sm backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-warm-500" />
                Prototipe frontend · data contoh
              </span>

              <h1 className="hero-title mt-6 max-w-xl text-balance font-display text-[2rem] font-extrabold leading-[1.08] tracking-[-0.03em] text-ink sm:text-5xl lg:text-[3.4rem]">
                Peluang mana yang{" "}
                <span className="relative whitespace-nowrap text-brand-600">
                  layak kamu kejar?
                  <svg
                    className="absolute -bottom-2 left-0 w-full text-accent-300"
                    viewBox="0 0 300 12"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M3 9c60-5 120-7 294-4"
                      stroke="currentColor"
                      strokeWidth="5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="hero-copy mt-8 max-w-lg text-base leading-relaxed text-ink-muted sm:text-lg">
                Isi profil kelayakan dalam tiga menit. UDream AI menyaring syarat
                resmi, menjelaskan alasan kecocokan, dan menunjukkan dokumen
                yang masih kurang.
              </p>

              <div className="hero-cta animate-stage-in mt-8 flex flex-col gap-3 sm:flex-row" style={{ animationDelay: "220ms" }}>
                <ButtonLink href="/assessment" size="lg" className="rounded-full">
                  Cek kelayakan saya
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink
                  href="#contoh"
                  variant="secondary"
                  size="lg"
                  className="rounded-full"
                >
                  Lihat contoh hasil
                </ButtonLink>
              </div>

              <div className="hero-trust animate-stage-in mt-8 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-ink-faint" style={{ animationDelay: "320ms" }}>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                  Gratis untuk mulai
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Tanpa kartu kredit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                  Data bisa dihapus
                </span>
              </div>
            </div>

            <div className="hero-stage relative min-w-0 lg:pl-4">
              <HeroVisual
                cards={heroCards}
                poster={
                  <div className="relative mt-6">
                    <Stage className="p-4 sm:p-6">
                      <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wide text-ink-faint">
                            Profil kelayakan
                          </p>
                          <p className="mt-1 font-display text-sm font-bold text-ink">
                            Nadia · S1, semester 5
                          </p>
                        </div>
                        <Badge tone="emerald">Siap</Badge>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-b border-line py-4 sm:grid-cols-4">
                        <PreviewFact label="IPK" value="3.42" />
                        <PreviewFact label="Bahasa" value="IELTS 6.5" />
                        <PreviewFact label="Target" value="S1" />
                        <PreviewFact label="Dana" value="Penuh" />
                      </div>

                      <div className="mt-4 space-y-2">
                        <MiniMatch
                          title="GKS 2027"
                          flag="🇰🇷"
                          status="eligible"
                          label="Kuat"
                          note="Negara dan bahasa sesuai"
                          deadline=""
                        />
                        <MiniMatch
                          title="IISMA 2027"
                          flag="🌏"
                          status="needs-action"
                          label="Kuat"
                          note="Butuh nominasi kampus"
                          deadline=""
                        />
                        <MiniMatch
                          title="Stipendium Hungaricum"
                          flag="🇭🇺"
                          status="eligible"
                          label="Cukup"
                          note="Bidang cocok, negara di luar preferensi"
                          deadline=""
                        />
                      </div>
                    </Stage>

                    <div
                      className="absolute -bottom-5 -left-2 hidden animate-pop-in rounded-2xl border border-line bg-surface p-3 shadow-float sm:block"
                      style={{ animationDelay: "350ms" }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        </span>
                        <div>
                          <p className="text-xs font-bold text-ink">
                            Contoh tampilan
                          </p>
                          <p className="text-[10px] text-ink-faint">
                            Bukan data resmi
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                }
              />
              <p className="sr-only">
                Contoh kartu peluang di sekitar ilustrasi bola dunia: GKS 2027,
                IISMA 2027, Stipendium Hungaricum 2027, dan Global UGRAD 2027,
                masing-masing dengan status kelayakan.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page -mt-1 py-6 sm:py-8">
        <Stage className="grid gap-5 p-5 sm:grid-cols-3 sm:divide-x sm:divide-line sm:p-6">
          <TrustItem
            icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            title="Syarat resmi, bukan tebakan"
            text="IPK, semester, bahasa, dan pengalaman disaring sebelum skor."
          />
          <TrustItem
            icon={<CalendarCheck2 className="h-4 w-4" aria-hidden="true" />}
            title="Tahu mana yang sudah dicek"
            text="Program berlabel Resmi mencantumkan tautan pengumuman dan tanggal pengecekan. Data contoh diberi label sendiri."
          />
          <TrustItem
            icon={<FileCheck2 className="h-4 w-4" aria-hidden="true" />}
            title="Review dengan rubric program"
            text="Bukan komentar generik. AI menilai sesuai rubric yang dipakai penyelenggara."
          />
        </Stage>
      </section>

      <section className="container-page py-12 sm:py-20">
        <SectionHeading
          eyebrow="Masalahnya"
          title="Bukan kekurangan informasi. Kekurangan cara menyaring dan menyelesaikan."
          description="Siswa kelas 12 dan mahasiswa dapat menemukan berbagai peluang beasiswa dalam satu platform. Informasi persyaratan, ketentuan pendaftaran, hingga tenggat waktu disajikan secara terpusat sehingga lebih mudah mencari, membandingkan, dan mempersiapkan kebutuhan pendaftaran."
        />
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          <ProblemCard
            icon={<Search className="h-5 w-5" aria-hidden="true" />}
            title="Informasi tersebar dan cepat basi"
            text="Satu peluang bisa muncul di lima tempat dengan tanggal berbeda. Tidak ada yang menunjukkan versi mana yang masih berlaku."
          />
          <ProblemCard
            icon={<ListChecks className="h-5 w-5" aria-hidden="true" />}
            title="Syarat tersembunyi di dokumen panjang"
            text="IPK atau rapor minimum, batas usia atau semester, nomor induk, surat izin kampus. Satu syarat terlewat bisa menggugurkan aplikasi sebelum dinilai."
          />
          <ProblemCard
            icon={<FileText className="h-5 w-5" aria-hidden="true" />}
            title="Umpan balik dokumen terlalu umum"
            text="“Perjelas motivasi” tidak memberi tahu bagian mana yang lemah, rubric apa yang dipakai, dan bagaimana perbaikan yang konkret."
          />
        </div>
      </section>

      <section id="cara-kerja" className="border-y border-line bg-surface">
        <div className="container-page py-12 sm:py-20">
          <SectionHeading
            eyebrow="Cara kerja"
            title="Tiga langkah, satu alur yang bisa diselesaikan."
            description="Mulai dari profil, bukan dari daftar tautan. Setiap langkah menghasilkan keputusan yang bisa dipakai."
          />
          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            <StepCard
              step="Langkah 1"
              icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
              title="Isi profil kelayakan"
              text="Empat layar: akademik, bahasa, preferensi, dan target. Tersimpan otomatis, bisa diubah kapan saja."
              footer="± 3 menit"
            >
              <div className="space-y-2 rounded-xl bg-surface2 p-3 text-xs">
                {[
                  ["Jenjang", "S1 · Semester 5"],
                  ["Akademik", "Teknik Informatika · IPK 3.42"],
                  ["Bahasa", "IELTS 6.5"],
                  ["Target", "Jepang, Korea, multi-negara"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <span className="text-ink-faint">{label}</span>
                    <span className="text-right font-semibold text-ink">{value}</span>
                  </div>
                ))}
              </div>
            </StepCard>

            <StepCard
              step="Langkah 2"
              icon={<ListChecks className="h-5 w-5" aria-hidden="true" />}
              title="Lihat yang layak, bukan semua"
              text="Peluang yang tidak memenuhi syarat keras disaring keluar dari rekomendasi utama. Yang perlu dilengkapi tetap terlihat, beserta alasannya."
              footer="Status + alasan"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5">
                  <span className="text-xs font-semibold text-emerald-900">
                    GKS 2027
                  </span>
                  <StatusBadge status="eligible" />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-warm-200 bg-warm-50 px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-warm-900">IISMA 2027</p>
                    <p className="text-[10px] text-warm-700">Butuh nominasi kampus</p>
                  </div>
                  <MatchBadge label="Kuat" />
                </div>
                <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface2 px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-ink">LPDP 2027</p>
                    <p className="text-[10px] text-ink-faint">Butuh ijazah S1</p>
                  </div>
                  <StatusBadge status="not-eligible" />
                </div>
              </div>
            </StepCard>

            <StepCard
              step="Langkah 3"
              icon={<Upload className="h-5 w-5" aria-hidden="true" />}
              title="Lengkapi, review, kirim"
              text="Checklist dokumen per peluang, lalu review oleh AI dengan rubric program. Hasil dalam hitungan menit (simulasi)."
              footer="Rp 39.000 per dokumen"
            >
              <div className="space-y-2">
                {[
                  ["Transkrip nilai", true],
                  ["Sertifikat bahasa", true],
                  ["Esai motivasi", false],
                  ["Surat rekomendasi", false],
                ].map(([label, done]) => (
                  <div key={String(label)} className="flex items-center gap-2 text-xs">
                    <span
                      className={
                        done
                          ? "flex h-4 w-4 items-center justify-center rounded-full bg-brand-600 text-white"
                          : "h-4 w-4 rounded-full border border-line bg-white"
                      }
                    >
                      {done ? <Check className="h-2.5 w-2.5" /> : null}
                    </span>
                    <span
                      className={
                        done ? "text-ink-faint line-through" : "font-medium text-ink"
                      }
                    >
                      {label}
                    </span>
                  </div>
                ))}
                <div className="mt-2 rounded-lg bg-surface2 px-3 py-2 text-[11px] font-medium text-ink-faint">
                  Kesiapan dokumen: 2 dari 4
                </div>
              </div>
            </StepCard>
          </div>
        </div>
      </section>

      <section id="contoh" className="container-page py-12 sm:py-20">
        <SectionHeading
          eyebrow="Contoh hasil"
          title="Tiga peluang, tiga alasan yang berbeda."
          description="Contoh untuk profil Nadia: S1 semester 5, IPK 3.42, IELTS 6.5, target Jepang, Korea, dan multi-negara."
          action={
            <div className="flex items-center gap-2">
              <IconButton
                label="Contoh sebelumnya"
                onClick={() => goTo(active - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </IconButton>
              <IconButton label="Contoh berikutnya" onClick={() => goTo(active + 1)}>
                <ChevronRight className="h-4 w-4" />
              </IconButton>
            </div>
          }
        />

        <div className="mt-8 flex items-center justify-between gap-4">
          <div className="flex gap-1.5" aria-hidden="true">
            {sampleMatches.map(({ opportunity }, index) => (
              <span
                key={opportunity.id}
                className={`h-1 rounded-full transition-all duration-300 ${
                  index === active ? "w-8 bg-ink" : "w-3 bg-line"
                }`}
              />
            ))}
          </div>
          <Link
            href="/opportunities"
            className="text-xs font-semibold text-brand-700 hover:text-brand-800"
          >
            Lihat semua peluang →
          </Link>
        </div>

        <div
          ref={carouselRef}
          className="no-scrollbar mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto pb-3"
        >
          {sampleMatches.map(({ opportunity, match }) => (
            <div
              key={opportunity.id}
              className="w-[86%] shrink-0 snap-start sm:w-[48%] lg:w-[32%]"
            >
              <OpportunityCard opportunity={opportunity} match={match} showReasons />
            </div>
          ))}
        </div>

        <Callout tone={sampleHasContoh ? "warning" : "success"} className="mt-4">
          {sampleHasContoh
            ? DATA_NOTICE
            : "Program di atas memakai sumber resmi penyelenggara. Cek tautan sumber untuk tanggal terbaru."}
        </Callout>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="container-page py-12 sm:py-20">
          <Stage className="grid items-center gap-8 p-5 sm:p-8 lg:grid-cols-2 lg:gap-12">
            <div>
              <Eyebrow>Review dokumen</Eyebrow>
              <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Umpan balik yang menyebut bagian mana dan rubric apa.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-ink-muted">
                AI menilai dengan rubric program, bukan kesan umum. Kamu
                mendapat skor per komponen, catatan prioritas, dan contoh
                perbaikan kalimat.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  "Analisis AI, hitungan menit (simulasi)",
                  "Rubric mengikuti program yang dipilih",
                  "Contoh perbaikan, bukan hanya kritik",
                  "File dihapus maksimal 30 hari setelah review",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm text-ink">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href="/reviewer" className="rounded-full">
                  Review dokumen saya
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <span className="text-sm font-semibold text-ink-faint">
                  Rp 39.000 per dokumen
                </span>
              </div>
            </div>
            <SampleReview compact />
          </Stage>
        </div>
      </section>

      <section className="container-page py-12 sm:py-20">
        <SectionHeading
          eyebrow="Perbandingan"
          title="Kenapa bukan direktori biasa atau chat AI generik."
        />
        <Stage className="mt-8 overflow-hidden">
          <div
            className="overflow-x-auto [contain:paint]"
            role="region"
            aria-label="Tabel perbandingan"
            tabIndex={0}
          >
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface2 text-xs uppercase tracking-wide text-ink-faint">
                  <th className="px-5 py-3.5 font-semibold">Yang penting</th>
                  <th className="px-5 py-3.5 text-center font-semibold">
                    Direktori beasiswa
                  </th>
                  <th className="px-5 py-3.5 text-center font-semibold">
                    Chat AI generik
                  </th>
                  <th className="bg-brand-50 px-5 py-3.5 text-center font-semibold text-brand-800">
                    UDream AI
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="border-b border-line last:border-0">
                    <td className="px-5 py-3.5 font-medium text-ink">{row.label}</td>
                    <ComparisonCell value={row.directory} />
                    <ComparisonCell value={row.chat} />
                    <ComparisonCell value={row.padu} highlight />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Stage>
      </section>

      <section className="container-page py-4 sm:py-8">
        <Stage className="grid gap-4 overflow-hidden p-5 sm:p-8 lg:grid-cols-2">
          <Card className="border-line bg-surface2 p-6 sm:p-7">
            <Badge tone="slate">Gratis</Badge>
            <h2 className="mt-4 font-display text-2xl font-bold text-ink">
              Mulai dari profil kelayakan
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Untuk tahu peluang mana yang layak dikejar dan apa yang masih
              kurang.
            </p>
            <ul className="mt-5 space-y-2.5 text-sm text-ink">
              {[
                "Profil kelayakan 4 langkah",
                "Rekomendasi dengan alasan",
                "Direktori dan checklist dokumen",
                "Tautan sumber dan tanggal verifikasi",
              ].map((item) => (
                <li key={item} className="flex gap-2">
                  <Check
                    className="mt-0.5 h-4 w-4 shrink-0 text-brand-600"
                    aria-hidden="true"
                  />
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink
              href="/assessment"
              variant="secondary"
              className="mt-6 w-full rounded-full"
            >
              Cek kelayakan
            </ButtonLink>
          </Card>

          <div className="relative overflow-hidden rounded-card bg-ink p-6 text-white shadow-lift sm:p-7">
            <div
              className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-brand-500/20"
              aria-hidden="true"
            />
            <div className="relative">
              <Badge tone="amber">Paling relevan</Badge>
              <h2 className="mt-4 font-display text-2xl font-bold">
                Review dokumen
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-100">
                Satu dokumen, analisis AI, rubric program, hasil dalam hitungan
                menit (simulasi).
              </p>
              <div className="mt-5 flex items-end gap-2">
                <span className="font-display text-4xl font-extrabold">
                  Rp 39.000
                </span>
                <span className="pb-1 text-sm text-brand-100">/ dokumen</span>
              </div>
              <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-300">
                Termasuk setelah bayar
              </p>
              <ul className="mt-2.5 space-y-2.5 text-sm text-brand-100">
                {[
                  "Skor 4 komponen rubric dan catatan prioritas",
                  "Contoh perbaikan kalimat",
                  "PDF hasil review, diunduh dari hasil atau riwayat",
                  "Semua roadmap belajar terbuka (1 gratis, sisanya ikut pembayaran review)",
                  "Riwayat hasil review tersimpan; paket 3 dokumen tersedia",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-accent-300"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] leading-relaxed text-brand-100/80">
                Pembayaran masih simulasi; akses roadmap tersimpan lokal di
                browser.
              </p>
              <ButtonLink
                href="/pricing"
                variant="accent"
                className="mt-6 w-full rounded-full"
              >
                Lihat paket review
              </ButtonLink>
            </div>
          </div>
        </Stage>
      </section>

      <section className="container-page py-12 sm:py-20">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <Eyebrow>Pertanyaan</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink">
              Hal yang biasanya ditanya lebih dulu.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-faint">
              Kalau ada yang belum terjawab, bagian ini yang pertama kami
              perbarui.
            </p>
          </div>

          <Stage className="divide-y divide-line px-5">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </Stage>
        </div>
      </section>

      <section className="container-page pb-6 sm:pb-10">
        <div className="relative overflow-hidden rounded-stage bg-ink px-6 py-14 text-center shadow-stage sm:px-12 sm:py-20">
          <div
            className="absolute inset-0 opacity-50"
            style={{
              background:
                "radial-gradient(ellipse 50% 70% at 50% 0%, rgba(41,176,255,0.32), transparent), radial-gradient(ellipse 30% 50% at 85% 100%, rgba(183,183,183,0.16), transparent)",
            }}
            aria-hidden="true"
          />
          <div className="relative">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-brand-300">
              Mulai sekarang
            </p>
            <h2 className="mx-auto mt-3 max-w-2xl text-balance font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Mulai dari profil, bukan dari daftar seratus tautan.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-brand-100">
              Tiga menit untuk tahu peluang mana yang layak dikejar, dan apa
              yang masih perlu disiapkan.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/assessment" variant="accent" size="lg" className="rounded-full">
                Cek kelayakan saya
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink
                href="/opportunities"
                variant="secondary"
                size="lg"
                className="rounded-full border-white/20 bg-white/10 text-white hover:border-white/30 hover:bg-white/15"
              >
                Lihat direktori
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function PreviewFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-ink-faint">
        {label}
      </p>
      <p className="mt-0.5 text-xs font-bold text-ink">{value}</p>
    </div>
  );
}

function MiniMatch({
  title,
  flag,
  status,
  label,
  note,
  deadline,
}: {
  title: string;
  flag: string;
  status: EligibilityStatus;
  label: MatchLabel;
  note: string;
  deadline: string;
}) {
  const hasDeadline = /^\d{4}-\d{2}-\d{2}$/.test(deadline.trim());
  const days = hasDeadline
    ? Math.max(
        0,
        Math.ceil(
          (new Date(`${deadline}T00:00:00`).getTime() - Date.now()) /
            86_400_000,
        ),
      )
    : 0;
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
      <span className="text-xl" aria-hidden="true">
        {flag}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="truncate text-xs font-bold text-ink">{title}</p>
          <MatchBadge label={label} />
        </div>
        <p className="mt-0.5 truncate text-[11px] text-ink-faint">{note}</p>
      </div>
      <div className="shrink-0 text-right">
        <StatusBadge status={status} className="px-2 py-0.5 text-[10px]" />
        <p className="mt-1 text-[10px] font-medium text-ink-faint">
          {hasDeadline
            ? `${formatShortDate(deadline)} · ${pluralDays(days)}`
            : "Tanggal belum diumumkan"}
        </p>
      </div>
    </div>
  );
}

function TrustItem({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-3 sm:px-2">
      <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-ink">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{text}</p>
      </div>
    </div>
  );
}

function ProblemCard({
  icon,
  title,
  text,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
}) {
  return (
    <Card className="p-6">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        {icon}
      </span>
      <h3 className="mt-5 font-display text-lg font-bold text-ink">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-ink-muted">{text}</p>
    </Card>
  );
}

function StepCard({
  step,
  icon,
  title,
  text,
  footer,
  children,
}: {
  step: string;
  icon: React.ReactNode;
  title: string;
  text: string;
  footer: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          {icon}
        </span>
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-ink-faint">
          {step}
        </span>
      </div>
      <h3 className="mt-5 font-display text-lg font-bold text-ink">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-muted">{text}</p>
      <div className="mt-5">{children}</div>
      <p className="mt-4 border-t border-line pt-3 text-xs font-semibold text-brand-700">
        {footer}
      </p>
    </Card>
  );
}

function ComparisonCell({
  value,
  highlight = false,
}: {
  value: string | boolean;
  highlight?: boolean;
}) {
  return (
    <td
      className={`px-5 py-3.5 text-center ${
        highlight ? "bg-brand-50/60 font-semibold text-brand-700" : "text-ink-muted"
      }`}
    >
      {value === true ? (
        <>
          <CheckCircle2 className="mx-auto h-4 w-4 text-brand-600" aria-hidden="true" />
          <span className="sr-only">Ya</span>
        </>
      ) : value === false ? (
        <>
          <span aria-hidden="true" className="text-ink-faint">
            —
          </span>
          <span className="sr-only">Tidak</span>
        </>
      ) : (
        value
      )}
    </td>
  );
}
