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
  "Balasan maksimal 48 jam kerja",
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
    question: "Apa yang terjadi kalau hasil review terlambat?",
    answer:
      "Kebijakan kompensasi belum ditetapkan dan tidak diklaim di prototipe. Untuk produk, target 48 jam kerja akan diukur dan ditampilkan sebagai statistik aktual, bukan janji tanpa data.",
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
];

const comparison = [
  { label: "Profil kelayakan", free: true, single: true, bundle: true },
  { label: "Direktori dan checklist", free: true, single: true, bundle: true },
  { label: "Review dokumen", free: false, single: true, bundle: true },
  { label: "Skor rubric per komponen", free: false, single: true, bundle: true },
  { label: "Contoh perbaikan kalimat", free: false, single: true, bundle: true },
  { label: "Jumlah dokumen", free: "—", single: "1", bundle: "3" },
  { label: "Masa berlaku", free: "—", single: "30 hari", bundle: "60 hari" },
];

export default function PricingPage() {
  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-12 sm:py-16">
          <div className="mx-auto max-w-3xl text-center">
            <Eyebrow>Harga</Eyebrow>
            <h1 className="mt-2 text-balance font-display text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
              Gratis untuk mencari. Bayar hanya saat butuh review.
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
              Tidak ada langganan otomatis. Harga di bawah adalah hipotesis
              pilot, bukan harga final.
            </p>
          </div>

          <div className="mt-10 grid gap-4 lg:grid-cols-3">
            <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
              <Badge tone="slate">Gratis</Badge>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                Mulai
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Untuk menyaring peluang dan menyiapkan dokumen sendiri.
              </p>
              <div className="mt-5 flex items-end gap-1">
                <span className="font-display text-3xl font-extrabold text-slate-900">
                  Rp 0
                </span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
                {freeFeatures.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/assessment" variant="secondary" className="mt-6 w-full">
                Mulai gratis
              </ButtonLink>
            </div>

            <div className="relative flex flex-col rounded-3xl border-2 border-brand-600 bg-white p-6 shadow-lift">
              <span className="absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-bold text-white">
                Inti produk
              </span>
              <Badge tone="brand">Sekali bayar</Badge>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                Review tunggal
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Satu dokumen, satu reviewer, rubric program.
              </p>
              <div className="mt-5 flex items-end gap-1.5">
                <span className="font-display text-3xl font-extrabold text-slate-900">
                  {formatRupiah(39_000)}
                </span>
                <span className="pb-1 text-xs text-slate-500">/ dokumen</span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
                {reviewFeatures.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/reviewer" className="mt-6 w-full">
                Mulai review
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-slate-500">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Pembayaran disimulasikan di prototipe
              </p>
            </div>

            <div className="flex flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-soft">
              <Badge tone="amber">Hemat</Badge>
              <h2 className="mt-4 font-display text-xl font-bold text-slate-900">
                Paket 3 dokumen
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Untuk satu siklus aplikasi dengan beberapa dokumen.
              </p>
              <div className="mt-5 flex items-end gap-1.5">
                <span className="font-display text-3xl font-extrabold text-slate-900">
                  {formatRupiah(99_000)}
                </span>
                <span className="pb-1 text-xs text-slate-500">/ 3 dokumen</span>
              </div>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-700">
                {bundleFeatures.map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <ButtonLink href="/reviewer" variant="secondary" className="mt-6 w-full">
                Pilih paket
              </ButtonLink>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              File dihapus maksimal 30 hari
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Balasan maksimal 48 jam kerja
            </span>
            <span className="inline-flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              PDF atau DOCX, maksimal 5 halaman
            </span>
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="mx-auto max-w-3xl text-center">
          <Eyebrow>Perbandingan</Eyebrow>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
            Apa yang berubah saat membayar.
          </h2>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-3.5 font-semibold">Fitur</th>
                  <th className="px-5 py-3.5 text-center font-semibold">Gratis</th>
                  <th className="bg-brand-50 px-5 py-3.5 text-center font-semibold text-brand-800">
                    Tunggal
                  </th>
                  <th className="px-5 py-3.5 text-center font-semibold">Paket 3</th>
                </tr>
              </thead>
              <tbody>
                {comparison.map((row) => (
                  <tr key={row.label} className="border-b border-slate-100 last:border-0">
                    <td className="px-5 py-3.5 font-medium text-slate-700">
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

      <section className="border-y border-slate-200 bg-white">
        <div className="container-page py-14">
          <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div>
              <Eyebrow>Untuk kampus</Eyebrow>
              <h2 className="mt-2 text-balance font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
                Lisensi kampus untuk kantor karier dan internasional.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-600">
                Kampus bisa memberi akses direktori dan review dokumen ke
                mahasiswa binaan, lalu melihat agregat kesiapan aplikasi tanpa
                membaca dokumen pribadi mahasiswa.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                {[
                  "Kuota review per semester",
                  "Dasbor agregat, bukan data pribadi",
                  "Materi onboarding untuk mahasiswa",
                  "Pilot satu kampus sebelum kontrak tahunan",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-brand-600 ring-1 ring-inset ring-slate-200">
                <Building2 className="h-5 w-5" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-lg font-bold text-slate-900">
                Paket pilot kampus
              </p>
              <p className="mt-1 text-sm leading-relaxed text-slate-500">
                Harga dan cakupan belum ditetapkan. Untuk prototipe, bagian ini
                menunjukkan arah model B2B, bukan penawaran komersial.
              </p>
              <div className="mt-4 flex items-center gap-2">
                <Badge tone="amber">Segera</Badge>
                <span className="text-xs text-slate-500">
                  Belum ada kontrak atau pembayaran
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-14">
        <div className="mx-auto max-w-3xl">
          <div className="text-center">
            <Eyebrow>Pertanyaan</Eyebrow>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl">
              Sebelum memutuskan.
            </h2>
          </div>

          <div className="mt-6 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white px-5 shadow-soft">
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

          <Callout tone="warning" className="mt-6">
            Harga, kebijakan refund, dan SLA final akan ditetapkan setelah uji
            pembayaran pertama. Semua transaksi di prototipe ini adalah simulasi.
          </Callout>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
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
    <td className={highlight ? "bg-brand-50/60 px-5 py-3.5" : "px-5 py-3.5"}>
      <div className="flex justify-center">
        {value === true ? (
          <Check className="h-4 w-4 text-emerald-600" aria-label="Termasuk" />
        ) : value === false ? (
          <Minus className="h-4 w-4 text-slate-300" aria-label="Tidak termasuk" />
        ) : (
          <span className="text-xs font-semibold text-slate-600">{value}</span>
        )}
      </div>
    </td>
  );
}
