import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleAlert,
  FileCheck2,
  FileText,
  ListChecks,
  Lock,
  Search,
  ShieldCheck,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { OpportunityCard } from "@/components/opportunity-card";
import { SampleReview } from "@/components/sample-review";
import {
  Badge,
  ButtonLink,
  Callout,
  Eyebrow,
  MatchBadge,
  StatusBadge,
} from "@/components/ui";
import {
  DATA_NOTICE,
  OPPORTUNITIES,
  SAMPLE_PROFILE,
} from "@/lib/data";
import { evaluateOpportunity } from "@/lib/matching";
import type { EligibilityStatus, MatchLabel } from "@/lib/types";
import { formatShortDate, pluralDays } from "@/lib/utils";

const sampleIds = ["gks-2027", "iisma-2027", "stipendium-hungaricum-2027"];

const sampleMatches = sampleIds
  .map((id) => OPPORTUNITIES.find((opportunity) => opportunity.id === id))
  .filter((opportunity): opportunity is (typeof OPPORTUNITIES)[number] =>
    Boolean(opportunity),
  )
  .map((opportunity) => ({
    opportunity,
    match: evaluateOpportunity(SAMPLE_PROFILE, opportunity),
  }));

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
    question: "Apakah Padu.ai situs resmi beasiswa?",
    answer:
      "Bukan. Padu.ai merangkum informasi dari situs penyelenggara dan menautkan sumber aslinya. Keputusan akhir tetap mengikuti pengumuman resmi. Di versi prototipe ini, semua data peluang adalah contoh.",
  },
  {
    question: "Dari mana data peluangnya?",
    answer:
      "Rencananya dari kurasi manual situs resmi penyelenggara, dengan field wajib: syarat akademik, syarat bahasa, tenggat, tautan sumber, dan tanggal verifikasi. Data yang tidak bisa diverifikasi tidak ditampilkan.",
  },
  {
    question: "Apakah skor kecocokan memakai AI?",
    answer:
      "Tidak untuk penyaringan. Kelayakan dihitung dari aturan syarat yang eksplisit: IPK, semester, bahasa, dan pengalaman. AI dipakai untuk menyusun penjelasan dan membantu review dokumen. Skor tidak ditampilkan sebagai persentase karena belum divalidasi.",
  },
  {
    question: "Apakah data CV dan esai saya aman?",
    answer:
      "Di prototipe ini file tidak diunggah ke server. Untuk versi produk, rencananya: persetujuan eksplisit sebelum unggah, file disimpan maksimal 30 hari, tidak dipakai untuk melatih model, dan bisa dihapus kapan saja.",
  },
  {
    question: "Apakah harus bayar untuk mulai?",
    answer:
      "Tidak. Profil kelayakan, rekomendasi, direktori, dan checklist dokumen gratis. Yang berbayar adalah review dokumen oleh reviewer dengan rubric program, Rp 39.000 per dokumen.",
  },
];

export default function LandingPage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div className="hero-glow absolute inset-0" aria-hidden="true" />
        <div className="dot-grid absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="container-page relative py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr]">
            <div className="animate-fade-up">
              <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Prototipe frontend · data contoh
              </div>

              <h1 className="mt-5 max-w-xl text-balance font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-[3.4rem]">
                Peluang mana yang{" "}
                <span className="relative whitespace-nowrap text-brand-600">
                  layak kamu kejar
                  <svg
                    className="absolute -bottom-2 left-0 w-full text-accent-400"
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
                ?
              </h1>

              <p className="mt-7 max-w-lg text-base leading-relaxed text-slate-600 sm:text-lg">
                Isi profil kelayakan dalam tiga menit. Padu.ai menyaring syarat
                resmi, menjelaskan alasan kecocokan, dan menunjukkan dokumen
                yang masih kurang.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink href="/assessment" size="lg">
                  Cek kelayakan saya
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <ButtonLink href="#contoh" variant="secondary" size="lg">
                  Lihat contoh hasil
                </ButtonLink>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Gratis untuk mulai
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                  Tanpa kartu kredit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  Data bisa dihapus
                </span>
              </div>
            </div>

            <div className="relative animate-fade-up lg:pl-4">
              <div className="rounded-3xl border border-slate-200 bg-white p-4 shadow-lift sm:p-5">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Profil kelayakan
                    </p>
                    <p className="mt-0.5 font-display text-sm font-bold text-slate-900">
                      Nadia · S1, semester 5
                    </p>
                  </div>
                  <Badge tone="emerald">Siap</Badge>
                </div>

                <div className="grid grid-cols-2 gap-2 border-b border-slate-100 py-3 text-xs sm:grid-cols-4">
                  <PreviewFact label="IPK" value="3.42" />
                  <PreviewFact label="Bahasa" value="IELTS 6.5" />
                  <PreviewFact label="Target" value="S1" />
                  <PreviewFact label="Dana" value="Penuh" />
                </div>

                <div className="mt-3 space-y-2">
                  <MiniMatch
                    title="GKS 2027"
                    flag="🇰🇷"
                    status="eligible"
                    label="Kuat"
                    note="Negara dan bahasa sesuai"
                    deadline="2027-03-15"
                  />
                  <MiniMatch
                    title="IISMA 2027"
                    flag="🌏"
                    status="needs-action"
                    label="Kuat"
                    note="Butuh nominasi kampus"
                    deadline="2027-01-15"
                  />
                  <MiniMatch
                    title="Stipendium Hungaricum"
                    flag="🇭🇺"
                    status="eligible"
                    label="Cukup"
                    note="Bidang cocok, negara di luar preferensi"
                    deadline="2027-01-15"
                  />
                </div>
              </div>

              <div className="absolute -bottom-5 -left-3 hidden rounded-2xl border border-slate-200 bg-white p-3 shadow-lift sm:block">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      Sumber terverifikasi
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Diperbarui 12 Nov 2026
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-slate-50/70">
        <div className="container-page grid gap-4 py-5 sm:grid-cols-3">
          <TrustItem
            icon={<ShieldCheck className="h-4 w-4" aria-hidden="true" />}
            title="Syarat resmi, bukan tebakan"
            text="IPK, semester, bahasa, dan pengalaman disaring sebelum skor."
          />
          <TrustItem
            icon={<CalendarCheck2 className="h-4 w-4" aria-hidden="true" />}
            title="Tanggal verifikasi terlihat"
            text="Setiap peluang menampilkan tautan sumber dan kapan terakhir dicek."
          />
          <TrustItem
            icon={<FileCheck2 className="h-4 w-4" aria-hidden="true" />}
            title="Review dengan rubric program"
            text="Bukan komentar generik. Rubric mengikuti yang dinilai penyelenggara."
          />
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="max-w-2xl">
          <Eyebrow>Masalahnya</Eyebrow>
          <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Bukan kekurangan informasi. Kekurangan cara menyaring dan
            menyelesaikan.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Mahasiswa bisa menemukan puluhan tautan beasiswa dalam satu malam.
            Yang tidak selesai: menilai mana yang benar-benar terbuka, membaca
            semua syarat, dan menyiapkan dokumen sebelum tenggat.
          </p>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          <ProblemCard
            icon={<Search className="h-5 w-5" aria-hidden="true" />}
            title="Informasi tersebar dan cepat basi"
            text="Satu peluang bisa muncul di lima tempat dengan tanggal berbeda. Tidak ada yang menunjukkan versi mana yang masih berlaku."
          />
          <ProblemCard
            icon={<ListChecks className="h-5 w-5" aria-hidden="true" />}
            title="Syarat tersembunyi di dokumen panjang"
            text="IPK minimum, batas semester, nomor induk, surat izin kampus. Satu syarat terlewat bisa menggugurkan aplikasi sebelum dinilai."
          />
          <ProblemCard
            icon={<FileText className="h-5 w-5" aria-hidden="true" />}
            title="Umpan balik dokumen terlalu umum"
            text="“Perjelas motivasi” tidak memberi tahu bagian mana yang lemah, rubric apa yang dipakai, dan bagaimana perbaikan yang konkret."
          />
        </div>
      </section>

      <section id="cara-kerja" className="border-y border-slate-200 bg-white">
        <div className="container-page py-16 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <Eyebrow>Cara kerja</Eyebrow>
              <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Tiga langkah, satu alur yang bisa diselesaikan.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-slate-500">
              Mulai dari profil, bukan dari daftar tautan. Setiap langkah
              menghasilkan keputusan yang bisa dipakai.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            <StepCard
              step="Langkah 1"
              icon={<Sparkles className="h-5 w-5" aria-hidden="true" />}
              title="Isi profil kelayakan"
              text="Empat layar: akademik, bahasa, preferensi, dan target. Tersimpan otomatis, bisa diubah kapan saja."
              footer="± 3 menit"
            >
              <div className="space-y-2 rounded-xl bg-slate-50 p-3 text-xs">
                {[
                  ["Jenjang", "S1 · Semester 5"],
                  ["Akademik", "Teknik Informatika · IPK 3.42"],
                  ["Bahasa", "IELTS 6.5"],
                  ["Target", "Jepang, Korea, multi-negara"],
                ].map(([label, value]) => (
                  <div key={label} className="flex justify-between gap-3">
                    <span className="text-slate-500">{label}</span>
                    <span className="text-right font-semibold text-slate-700">
                      {value}
                    </span>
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
                <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-amber-900">
                      IISMA 2027
                    </p>
                    <p className="text-[10px] text-amber-700">
                      Butuh nominasi kampus
                    </p>
                  </div>
                  <MatchBadge label="Kuat" />
                </div>
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5">
                  <div>
                    <p className="text-xs font-semibold text-slate-700">
                      LPDP 2027
                    </p>
                    <p className="text-[10px] text-slate-500">
                      Butuh ijazah S1
                    </p>
                  </div>
                  <StatusBadge status="not-eligible" />
                </div>
              </div>
            </StepCard>

            <StepCard
              step="Langkah 3"
              icon={<Upload className="h-5 w-5" aria-hidden="true" />}
              title="Lengkapi, review, kirim"
              text="Checklist dokumen per peluang, lalu review oleh reviewer dengan rubric program. Hasil dalam 48 jam."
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
                          ? "flex h-4 w-4 items-center justify-center rounded-full bg-emerald-600 text-white"
                          : "h-4 w-4 rounded-full border border-slate-300 bg-white"
                      }
                    >
                      {done ? <Check className="h-2.5 w-2.5" /> : null}
                    </span>
                    <span
                      className={
                        done
                          ? "text-slate-500 line-through"
                          : "font-medium text-slate-700"
                      }
                    >
                      {label}
                    </span>
                  </div>
                ))}
                <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-[11px] font-medium text-slate-500">
                  Kesiapan dokumen: 2 dari 4
                </div>
              </div>
            </StepCard>
          </div>
        </div>
      </section>

      <section id="contoh" className="border-b border-slate-200 bg-slate-50">
        <div className="container-page py-16 sm:py-20">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <Eyebrow>Contoh hasil</Eyebrow>
              <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Tiga peluang, tiga alasan yang berbeda.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Contoh untuk profil Nadia: S1 semester 5, IPK 3.42, IELTS 6.5,
                target Jepang, Korea, dan multi-negara.
              </p>
            </div>
            <ButtonLink href="/opportunities" variant="secondary" size="sm">
              Lihat semua peluang
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          <div className="mt-8 grid gap-4 lg:grid-cols-3">
            {sampleMatches.map(({ opportunity, match }) => (
              <OpportunityCard
                key={opportunity.id}
                opportunity={opportunity}
                match={match}
                showReasons
              />
            ))}
          </div>

          <Callout tone="warning" className="mt-6">
            {DATA_NOTICE}
          </Callout>
        </div>
      </section>

      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-16 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <Eyebrow>Review dokumen</Eyebrow>
              <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Umpan balik yang menyebut bagian mana dan rubric apa.
              </h2>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-slate-600">
                Reviewer menilai dengan rubric program, bukan kesan umum. Kamu
                mendapat skor per komponen, catatan prioritas, dan contoh
                perbaikan kalimat.
              </p>

              <ul className="mt-6 space-y-3">
                {[
                  "Satu reviewer, maksimal 48 jam kerja",
                  "Rubric mengikuti program yang dipilih",
                  "Contoh perbaikan, bukan hanya kritik",
                  "File dihapus maksimal 30 hari setelah review",
                ].map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm text-slate-700">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <ButtonLink href="/reviewer">
                  Review dokumen saya
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <span className="text-sm font-semibold text-slate-500">
                  Rp 39.000 per dokumen
                </span>
              </div>
            </div>

            <SampleReview compact />
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="max-w-2xl">
          <Eyebrow>Perbandingan</Eyebrow>
          <h2 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
            Kenapa bukan direktori biasa atau chat AI generik.
          </h2>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5 font-semibold">Yang penting</th>
                  <th className="px-5 py-3.5 text-center font-semibold">
                    Direktori beasiswa
                  </th>
                  <th className="px-5 py-3.5 text-center font-semibold">
                    Chat AI generik
                  </th>
                  <th className="bg-brand-50 px-5 py-3.5 text-center font-semibold text-brand-800">
                    Padu.ai
                  </th>
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row) => (
                  <tr key={row.label} className="border-b border-slate-100 last:border-0">
                    <td className="px-5 py-3.5 font-medium text-slate-700">
                      {row.label}
                    </td>
                    <ComparisonCell value={row.directory} />
                    <ComparisonCell value={row.chat} />
                    <ComparisonCell value={row.padu} highlight />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="container-page py-16 sm:py-20">
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
              <Badge tone="slate">Gratis</Badge>
              <h2 className="mt-4 font-display text-2xl font-bold text-slate-900">
                Mulai dari profil kelayakan
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Untuk tahu peluang mana yang layak dikejar dan apa yang masih
                kurang.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                {[
                  "Profil kelayakan 4 langkah",
                  "Rekomendasi dengan alasan",
                  "Direktori dan checklist dokumen",
                  "Tautan sumber dan tanggal verifikasi",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/assessment" variant="secondary" className="mt-6 w-full">
                Cek kelayakan
              </ButtonLink>
            </div>

            <div className="relative overflow-hidden rounded-3xl border border-brand-200 bg-brand-600 p-6 text-white shadow-lift sm:p-8">
              <div
                className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-white/10"
                aria-hidden="true"
              />
              <Badge tone="amber">Paling relevan</Badge>
              <h2 className="mt-4 font-display text-2xl font-bold">
                Review dokumen
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-brand-50">
                Satu dokumen, satu reviewer, rubric program, balasan maksimal 48
                jam.
              </p>
              <div className="mt-5 flex items-end gap-2">
                <span className="font-display text-4xl font-extrabold">
                  Rp 39.000
                </span>
                <span className="pb-1 text-sm text-brand-50">/ dokumen</span>
              </div>
              <ul className="mt-4 space-y-2.5 text-sm text-brand-50">
                {[
                  "Skor per komponen rubric",
                  "Lima catatan prioritas",
                  "Contoh perbaikan kalimat",
                  "Bisa tambah review ke-2 dan ke-3",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent-300" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/pricing" variant="accent" className="mt-6 w-full">
                Lihat paket review
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-16 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <Eyebrow>Pertanyaan</Eyebrow>
            <h2 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-950">
              Hal yang biasanya ditanya lebih dulu.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-500">
              Kalau ada yang belum terjawab, bagian ini yang pertama kami
              perbarui.
            </p>
          </div>

          <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 shadow-soft">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-800 [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page pb-4">
        <div className="relative overflow-hidden rounded-3xl bg-slate-950 px-6 py-12 text-center shadow-lift sm:px-12 sm:py-16">
          <div
            className="absolute inset-0 opacity-40"
            style={{
              background:
                "radial-gradient(ellipse 50% 70% at 50% 0%, rgba(37,99,235,0.5), transparent), radial-gradient(ellipse 30% 50% at 85% 100%, rgba(245,158,11,0.25), transparent)",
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
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              Tiga menit untuk tahu peluang mana yang layak dikejar, dan apa
              yang masih perlu disiapkan.
            </p>
            <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href="/assessment" variant="accent" size="lg">
                Cek kelayakan saya
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink
                href="/opportunities"
                variant="secondary"
                size="lg"
                className="border-white/20 bg-white/10 text-white hover:border-white/30 hover:bg-white/15"
              >
                Lihat direktori
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function PreviewFact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </p>
      <p className="mt-0.5 text-xs font-bold text-slate-800">{value}</p>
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
  const days = Math.max(
    0,
    Math.ceil(
      (new Date(`${deadline}T00:00:00`).getTime() - Date.now()) / 86_400_000,
    ),
  );
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-3">
      <span className="text-xl" aria-hidden="true">
        {flag}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <p className="truncate text-xs font-bold text-slate-900">{title}</p>
          <MatchBadge label={label} />
        </div>
        <p className="mt-0.5 truncate text-[11px] text-slate-500">{note}</p>
      </div>
      <div className="shrink-0 text-right">
        <StatusBadge status={status} className="px-2 py-0.5 text-[10px]" />
        <p className="mt-1 text-[10px] font-medium text-slate-500">
          {pluralDays(days)}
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
    <div className="flex gap-3">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-brand-600 ring-1 ring-inset ring-slate-200">
        {icon}
      </span>
      <div>
        <p className="text-sm font-bold text-slate-800">{title}</p>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-500">{text}</p>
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
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
        {icon}
      </span>
      <h3 className="mt-5 font-display text-lg font-bold text-slate-900">
        {title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
    </div>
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
    <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-soft">
      <div className="flex items-center justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          {icon}
        </span>
        <span className="text-xs font-bold uppercase tracking-[0.12em] text-slate-500">
          {step}
        </span>
      </div>
      <h3 className="mt-4 font-display text-lg font-bold text-slate-900">
        {title}
      </h3>
      <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
      <div className="mt-4 flex-1">{children}</div>
      <p className="mt-4 border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500">
        {footer}
      </p>
    </div>
  );
}

function ComparisonCell({
  value,
  highlight = false,
}: {
  value: boolean | string;
  highlight?: boolean;
}) {
  return (
    <td className={highlight ? "bg-brand-50/60 px-5 py-3.5" : "px-5 py-3.5"}>
      <div className="flex justify-center">
        {value === true ? (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Ya
          </span>
        ) : value === false ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500">
            <X className="h-4 w-4" aria-hidden="true" /> Tidak
          </span>
        ) : (
          <span className="text-xs font-medium text-amber-700">{value}</span>
        )}
      </div>
    </td>
  );
}
