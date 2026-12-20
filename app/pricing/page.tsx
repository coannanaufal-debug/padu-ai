import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  Clock,
  FileText,
  Lock,
  Minus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  Badge,
  ButtonLink,
  Callout,
  Eyebrow,
} from "@/components/ui";
import { formatRupiah } from "@/lib/utils";

const freeFeatures = [
  "1 roadmap gratis (pilih sekali)",
  "Profil kelayakan 4 langkah",
  "Rekomendasi dengan status dan alasan",
  "Direktori peluang dan checklist dokumen",
  "Simpan peluang dan tenggat",
  "Tautan sumber dan tanggal verifikasi",
];

const reviewFeatures = [
  "Satu dokumen, maksimal 5 halaman",
  "Skor 4 komponen rubric program",
  "Lima catatan prioritas",
  "Dua contoh perbaikan kalimat",
  "Hasil analisis AI dalam hitungan menit (simulasi)",
];

const bundleFeatures = [
  "Tiga dokumen dalam 60 hari",
  "Bisa kombinasi CV dan esai",
  "Semua isi paket review tunggal",
  "Hemat Rp 18.000",
];

const faqs = [
  {
    question: "Apakah harga ini sudah final?",
    answer:
      "Belum. Harga di halaman ini adalah hipotesis untuk pilot. Yang menentukan adalah pembayaran pertama dari pengguna nyata, bukan survei minat. Di prototipe ini tidak ada transaksi.",
  },
  {
    question: "Apakah hasil analisis AI selalu tepat?",
    answer:
      "Tidak. AI bisa keliru menilai dokumen, jadi hasilnya harus dibaca sebagai masukan, bukan keputusan akhir. Keputusan seleksi tetap ada di penyelenggara. Di prototipe ini analisis masih simulasi.",
  },
  {
    question: "Apakah review menjamin saya diterima?",
    answer:
      "Tidak. Review menilai kesiapan dokumen terhadap rubric program. Keputusan seleksi tetap ada di penyelenggara. Kami juga tidak menulis ulang dokumen atau membuat esai dari nol.",
  },
  {
    question: "Apakah ada langganan otomatis?",
    answer:
      "Tidak. Paket review adalah pembelian satu kali. Tidak ada tagihan berulang, dan tidak ada kartu yang disimpan di prototipe ini.",
  },
  {
    question: "Bagaimana roadmap belajar tambahan dibuka?",
    answer:
      "Di dashboard kamu memilih satu roadmap gratis sekali. Roadmap program lain terbuka otomatis setelah pembayaran review disimulasikan di browser — tanpa pembayaran terpisah dan tanpa langganan. Tidak ada transaksi nyata di prototipe ini.",
  },
];

const comparison = [
  { label: "Profil kelayakan", free: true, single: true, bundle: true },
  { label: "Direktori dan checklist", free: true, single: true, bundle: true },
  { label: "Roadmap belajar", free: "1 program", single: "Semua", bundle: "Semua" },
  { label: "Review dokumen", free: false, single: true, bundle: true },
  { label: "Skor rubric per komponen", free: false, single: true, bundle: true },
  { label: "Contoh perbaikan kalimat", free: false, single: true, bundle: true },
  { label: "Jumlah dokumen", free: "—", single: "1", bundle: "3" },
  { label: "Masa berlaku", free: "—", single: "30 hari", bundle: "60 hari" },
];

export default function PricingPage() {
  return (
    <>
      <section className="container-page pt-12 sm:pt-16">
        <div className="animate-fade-in mx-auto max-w-3xl text-center">
          <Eyebrow>Harga</Eyebrow>
          <h1 className="mt-3 text-balance font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Gratis untuk mencari. Bayar hanya saat butuh review.
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Tidak ada langganan otomatis. Harga di bawah adalah hipotesis
            pilot, bukan harga final.
          </p>
        </div>

        <div className="mt-11 grid gap-5 lg:grid-cols-3">
          <div className="animate-stage-in flex flex-col rounded-stage border border-line bg-surface p-6 shadow-soft sm:p-7">
            <Badge tone="slate">Gratis</Badge>
            <h2 className="mt-5 font-display text-xl font-bold text-ink">
              Mulai
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Untuk menyaring peluang dan menyiapkan dokumen sendiri.
            </p>
            <div className="mt-6 flex items-end gap-1">
              <span className="font-display text-3xl font-extrabold text-ink">
                Rp 0
              </span>
            </div>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-ink-muted">
              {freeFeatures.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink href="/assessment" variant="secondary" className="mt-7 w-full">
              Mulai gratis
            </ButtonLink>
          </div>

          <div className="animate-stage-in relative flex flex-col rounded-stage border-2 border-brand-600 bg-surface p-6 shadow-lift sm:p-7" style={{ animationDelay: "80ms" }}>
            <span className="absolute -top-3 left-6 inline-flex items-center gap-1.5 rounded-full bg-brand-600 px-3 py-1.5 text-xs font-bold text-white shadow-sm">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Inti produk
            </span>
            <Badge tone="brand">Sekali bayar</Badge>
            <h2 className="mt-5 font-display text-xl font-bold text-ink">
              Review tunggal
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Satu dokumen, dianalisis AI dengan rubric program.
            </p>
            <div className="mt-6 flex items-end gap-1.5">
              <span className="font-display text-3xl font-extrabold text-ink">
                {formatRupiah(39_000)}
              </span>
              <span className="pb-1 text-xs text-ink-faint">/ dokumen</span>
            </div>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-ink-muted">
              {reviewFeatures.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink href="/reviewer" className="mt-7 w-full">
              Mulai review
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-ink-faint">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              Pembayaran disimulasikan di prototipe
            </p>
          </div>

          <div className="animate-stage-in flex flex-col rounded-stage border border-line bg-surface p-6 shadow-soft sm:p-7" style={{ animationDelay: "160ms" }}>
            <Badge tone="amber">Hemat</Badge>
            <h2 className="mt-5 font-display text-xl font-bold text-ink">
              Paket 3 dokumen
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Untuk satu siklus aplikasi dengan beberapa dokumen.
            </p>
            <div className="mt-6 flex items-end gap-1.5">
              <span className="font-display text-3xl font-extrabold text-ink">
                {formatRupiah(99_000)}
              </span>
              <span className="pb-1 text-xs text-ink-faint">/ 3 dokumen</span>
            </div>
            <ul className="mt-6 flex-1 space-y-3 text-sm text-ink-muted">
              {bundleFeatures.map((item) => (
                <li key={item} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <ButtonLink href="/reviewer" variant="secondary" className="mt-7 w-full">
              Pilih paket
            </ButtonLink>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-medium text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-brand-600" aria-hidden="true" />
            File dihapus maksimal 30 hari
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4 text-ink-faint" aria-hidden="true" />
            Hasil analisis AI dalam hitungan menit (simulasi)
          </span>
          <span className="inline-flex items-center gap-2">
            <FileText className="h-4 w-4 text-ink-faint" aria-hidden="true" />
            PDF atau DOCX, maksimal 5 halaman
          </span>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="animate-fade-in mx-auto max-w-3xl text-center">
          <Eyebrow>Perbandingan</Eyebrow>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Apa yang berubah saat membayar.
          </h2>
        </div>

        <div className="animate-stage-in mt-8 overflow-hidden rounded-stage border border-line bg-surface shadow-soft">
          <div
            className="overflow-x-auto [contain:paint]"
            role="region"
            aria-label="Tabel perbandingan paket"
            tabIndex={0}
          >
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-line bg-surface2 text-xs uppercase tracking-wide text-ink-faint">
                  <th className="px-5 py-4 font-semibold">Fitur</th>
                  <th className="px-5 py-4 text-center font-semibold">Gratis</th>
                  <th className="bg-brand-50 px-5 py-4 text-center font-semibold text-brand-700">
                    Tunggal
                  </th>
                  <th className="px-5 py-4 text-center font-semibold">Paket 3</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.label} className="border-b border-line last:border-0">
                    <td className="px-5 py-4 font-medium text-ink">
                      {row.label}
                    </td>
                    <Cell value={row.free} />
                    <Cell value={row.single} highlight />
                    <Cell value={row.bundle} />
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="container-page pb-14">
        <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div>
            <Eyebrow>Untuk kampus</Eyebrow>
            <h2 className="mt-3 text-balance font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Lisensi kampus untuk kantor karier dan internasional.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-muted">
              Kampus bisa memberi akses direktori dan review dokumen ke
              mahasiswa binaan, lalu melihat agregat kesiapan aplikasi tanpa
              membaca dokumen pribadi mahasiswa.
            </p>
            <ul className="mt-6 space-y-3 text-sm text-ink-muted">
              {[
                "Kuota review per semester",
                "Dasbor agregat, bukan data pribadi",
                "Materi onboarding untuk mahasiswa",
                "Pilot satu kampus sebelum kontrak tahunan",
              ].map((item) => (
                <li key={item} className="flex gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="stage animate-slide-in p-6 sm:p-7">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-600 ring-1 ring-inset ring-brand-100">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </span>
            <p className="mt-5 font-display text-lg font-bold text-ink">
              Paket pilot kampus
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
              Harga dan cakupan belum ditetapkan. Untuk prototipe, bagian ini
              menunjukkan arah model B2B, bukan penawaran komersial.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Badge tone="amber">Segera</Badge>
              <span className="text-xs text-ink-faint">
                Belum ada kontrak atau pembayaran
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pb-16">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <Eyebrow>Pertanyaan</Eyebrow>
            <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Sebelum memutuskan.
            </h2>
          </div>

          <div className="animate-stage-in mt-7 divide-y divide-line rounded-stage border border-line bg-surface px-5 shadow-soft sm:px-6">
            {faqs.map((faq) => (
              <details key={faq.question} className="group py-4">
                <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-2.5 text-sm leading-relaxed text-ink-muted">
                  {faq.answer}
                </p>
              </details>
            ))}
          </div>

          <Callout tone="warning" className="mt-7">
            Harga, kebijakan refund, dan SLA final akan ditetapkan setelah uji
            pembayaran pertama. Semua transaksi di prototipe ini adalah simulasi.
          </Callout>

          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/assessment" size="lg">
              Mulai dari profil kelayakan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink href="/reviewer" variant="secondary" size="lg">
              Lihat alur review
            </ButtonLink>
          </div>
        </div>
      </section>
    </>
  );
}

function Cell({
  value,
  highlight = false,
}: {
  value: boolean | string;
  highlight?: boolean;
}) {
  return (
    <td className={highlight ? "bg-brand-50 px-5 py-4" : "px-5 py-4"}>
      <div className="flex justify-center">
        {value === true ? (
          <Check className="h-4 w-4 text-brand-600" aria-label="Termasuk" />
        ) : value === false ? (
          <Minus className="h-4 w-4 text-ink-faint" aria-label="Tidak termasuk" />
        ) : (
          <span className="text-xs font-semibold text-ink-muted">{value}</span>
        )}
      </div>
    </td>
  );
}
