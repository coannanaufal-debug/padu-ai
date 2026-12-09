"use client";

import {
  Suspense,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Lock,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import { PaymentModal } from "@/components/payment-modal";
import { SampleReview } from "@/components/sample-review";
import {
  Badge,
  Button,
  ButtonLink,
  Callout,
  Eyebrow,
  IconButton,
  Select,
  Skeleton,
  StatusBadge,
  Textarea,
} from "@/components/ui";
import { DATA_NOTICE } from "@/lib/data";
import { evaluateOpportunity } from "@/lib/matching";
import { useOpportunities } from "@/lib/use-opportunities";
import { cn, formatRupiah } from "@/lib/utils";

const PRICE = 39_000;

type DocumentType = "CV" | "Esai" | "Keduanya";

interface SelectedFile {
  name: string;
  size: number;
}

function formatBytes(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function ReviewerSkeleton() {
  return (
    <div className="container-page py-16">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="mt-4 h-4 w-80" />
      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <Skeleton className="h-96 rounded-stage" />
        <Skeleton className="h-72 rounded-stage" />
      </div>
    </div>
  );
}

export default function ReviewerPage() {
  return (
    <Suspense fallback={<ReviewerSkeleton />}>
      <ReviewerContent />
    </Suspense>
  );
}

function ReviewerContent() {
  const searchParams = useSearchParams();
  const { opportunities } = useOpportunities();
  const {
    profile,
    reviewOrder,
    setReviewOrder,
    hydrated,
  } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialProgram = searchParams.get("opportunity");
  const [programId, setProgramId] = useState(initialProgram || "iisma-2027");
  const [documentType, setDocumentType] = useState<DocumentType>("Esai");
  const [file, setFile] = useState<SelectedFile | null>(null);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);

  const program =
    opportunities.find((item) => item.id === programId) ?? opportunities[0];
  const match = useMemo(
    () => (profile && program ? evaluateOpportunity(profile, program) : null),
    [profile, program],
  );

  function acceptFile(nextFile: File | undefined) {
    if (!nextFile) return;
    if (!/\.(pdf|docx)$/i.test(nextFile.name)) {
      setError("Format harus PDF atau DOCX.");
      return;
    }
    if (nextFile.size > 5 * 1024 * 1024) {
      setError("Ukuran file maksimal 5 MB.");
      return;
    }
    setError("");
    setFile({ name: nextFile.name, size: nextFile.size });
  }

  function resetOrder() {
    setReviewOrder(null);
    setFile(null);
    setNotes("");
    setError("");
  }

  function handlePay() {
    if (!file) {
      setError("Pilih file CV atau esai terlebih dahulu.");
      return;
    }
    if (!program) {
      setError("Pilih program yang akan dituju.");
      return;
    }
    setError("");
    setPaymentOpen(true);
  }

  const paid = reviewOrder?.paid;
  const paidProgram = reviewOrder
    ? opportunities.find((item) => item.id === reviewOrder.opportunityId)
    : null;

  return (
    <>
      <section className="border-b border-line bg-surface">
        <div className="container-page py-9 sm:py-11">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Eyebrow>Review dokumen</Eyebrow>
                <Badge tone="amber">Prototipe</Badge>
                <Badge tone="brand" className="font-bold">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Ditenagai AI
                </Badge>
              </div>
              <h1 className="mt-2 max-w-2xl text-balance font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Satu dokumen, analisis AI, rubric program.
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
                Bukan penulisan ulang dan bukan jaminan diterima. Kamu mendapat
                penilaian per komponen, catatan prioritas, dan contoh perbaikan
                yang bisa langsung dipakai.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-emerald-700 ring-1 ring-inset ring-emerald-200">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                Hitungan menit (simulasi)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface2 px-3 py-1.5 text-ink-muted ring-1 ring-inset ring-line">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                File tidak diunggah di prototipe
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        {paid && reviewOrder && paidProgram ? (
          <div className="mx-auto max-w-3xl">
            <div className="animate-stage-in overflow-hidden rounded-stage border border-emerald-200 bg-surface shadow-stage">
              <div className="flex flex-col gap-3 border-b border-line p-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                      Pembayaran diterima
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-ink">
                      AI sedang menganalisis dokumen.
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      Di prototipe ini statusnya simulasi: tidak ada model AI
                      yang berjalan dan file tidak dianalisis. Di produk, hasil
                      tersedia dalam hitungan menit.
                    </p>
                  </div>
                </div>
                <Badge tone="emerald">Lunas · simulasi</Badge>
              </div>

              <div className="grid gap-6 p-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                    Pesanan
                  </p>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <OrderRow label="Program" value={paidProgram.title} />
                    <OrderRow label="Dokumen" value={reviewOrder.documentType} />
                    <OrderRow label="File" value={reviewOrder.fileName} />
                    <OrderRow label="Harga" value={formatRupiah(PRICE)} />
                  </dl>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                    Status
                  </p>
                  <ol className="mt-3 space-y-3">
                    <TimelineItem done label="Pembayaran diterima" />
                    <TimelineItem active label="AI mencocokkan rubric" />
                    <TimelineItem label="Hasil tersedia dalam hitungan menit (simulasi)" />
                  </ol>
                </div>
              </div>

              <div className="border-t border-line bg-brand-50/40 px-6 py-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="flex items-center gap-2 text-xs font-semibold text-brand-700">
                    <Sparkles
                      className="h-4 w-4 animate-pulse"
                      aria-hidden="true"
                    />
                    Analisis AI (simulasi)
                  </p>
                  <span className="text-[11px] font-medium text-ink-faint">
                    Ilustrasi, bukan progres nyata
                  </span>
                </div>
                <div
                  className="mt-3 h-2 w-full overflow-hidden rounded-full bg-line"
                  aria-hidden="true"
                >
                  <div className="h-full w-2/5 animate-shimmer rounded-full bg-gradient-to-r from-brand-200 via-brand-500 to-brand-200 bg-[length:200%_100%]" />
                </div>
                <p className="mt-2 text-[11px] leading-relaxed text-ink-faint">
                  Bar ini hanya ilustrasi. File yang dipilih tidak dikirim atau
                  diproses di prototipe.
                </p>
              </div>

              <div className="flex flex-col gap-2 border-t border-line p-6 sm:flex-row">
                <ButtonLink href="#contoh-review" variant="secondary">
                  Lihat contoh keluaran
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
                <Button variant="ghost" onClick={resetOrder}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Ajukan review baru
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="stage animate-stage-in p-5 sm:p-7">
              <div className="space-y-6">
                <div>
                  <p className="text-sm font-bold text-ink">
                    1. Unggah dokumen
                  </p>
                  <p className="mt-1 text-xs text-ink-faint">
                    PDF atau DOCX, maksimal 5 MB. Di prototipe ini file tidak
                    dikirim ke server.
                  </p>

                  {file ? (
                    <div className="mt-3 flex items-center gap-3 rounded-card border border-line bg-surface2 p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-surface text-brand-600 ring-1 ring-inset ring-line">
                        <FileText className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">
                          {file.name}
                        </p>
                        <p className="text-xs text-ink-faint">
                          {formatBytes(file.size)} · siap direview
                        </p>
                      </div>
                      <IconButton label="Hapus file" onClick={() => setFile(null)}>
                        <X className="h-4 w-4" />
                      </IconButton>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={(event) => {
                        event.preventDefault();
                        acceptFile(event.dataTransfer.files?.[0]);
                      }}
                      className="mt-3 flex min-h-40 w-full flex-col items-center justify-center rounded-card border-2 border-dashed border-line bg-surface2/60 px-6 py-10 text-center transition-colors hover:border-brand-600 hover:bg-brand-50/50"
                    >
                      <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-brand-600 shadow-sm ring-1 ring-inset ring-line">
                        <UploadCloud className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="mt-3 text-sm font-semibold text-ink">
                        Klik atau tarik file ke sini
                      </span>
                      <span className="mt-1 text-xs text-ink-faint">
                        PDF atau DOCX · maksimal 5 MB
                      </span>
                    </button>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={(event) => acceptFile(event.target.files?.[0])}
                    className="sr-only"
                    aria-label="Unggah dokumen"
                  />
                </div>

                <div>
                  <p className="text-sm font-bold text-ink">
                    2. Pilih jenis dokumen
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {(["CV", "Esai", "Keduanya"] as DocumentType[]).map(
                      (option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setDocumentType(option)}
                          aria-pressed={documentType === option}
                          className={cn(
                            "min-h-11 min-w-0 rounded-card border px-2 py-3 text-xs transition-colors sm:px-3 sm:text-sm",
                            documentType === option
                              ? "border-brand-600 bg-brand-50 font-semibold text-brand-700 ring-1 ring-brand-600"
                              : "border-line bg-surface font-semibold text-ink-muted hover:border-ink/25",
                          )}
                        >
                          {option}
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-sm font-bold text-ink">
                    3. Pilih program tujuan
                  </p>
                  <p className="mt-1 text-xs text-ink-faint">
                    Rubric review mengikuti program yang dipilih.
                  </p>
                  <Select
                    value={programId}
                    onChange={(event) => setProgramId(event.target.value)}
                    className="mt-3"
                    aria-label="Pilih program tujuan"
                  >
                    {opportunities.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.flag} {item.title}
                      </option>
                    ))}
                  </Select>

                  {match && program && (
                    <div className="mt-3 flex flex-wrap items-center gap-2 rounded-card bg-surface2 p-3 text-xs text-ink-muted">
                      <StatusBadge
                        status={match.status}
                        className="px-2 py-0.5 text-[10px]"
                      />
                      <span className="min-w-0 flex-1 break-words">
                        {match.status === "eligible"
                          ? "Syarat keras profilmu terpenuhi untuk program ini."
                          : match.gaps[0] ?? match.blockers[0]}
                      </span>
                    </div>
                  )}

                  {!profile && hydrated && (
                    <p className="mt-2 text-xs text-ink-faint">
                      Belum ada profil. Status kelayakan tidak dihitung, tapi
                      review tetap bisa dilakukan.
                    </p>
                  )}
                </div>

                <div>
                  <p className="text-sm font-bold text-ink">
                    4. Tambahkan catatan{" "}
                    <span className="font-normal text-ink-faint">(opsional)</span>
                  </p>
                  <Textarea
                    value={notes}
                    onChange={(event) => setNotes(event.target.value)}
                    placeholder="Contoh: saya ingin fokus pada paragraf motivasi dan bukti kontribusi."
                    className="mt-3"
                    maxLength={500}
                  />
                  <p className="mt-1 text-right text-[11px] text-ink-faint">
                    {notes.length}/500
                  </p>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-card border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-700">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {error}
                  </div>
                )}

                <Button className="w-full" size="lg" onClick={handlePay}>
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  Lanjut ke pembayaran · {formatRupiah(PRICE)}
                </Button>

                <div className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-faint">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  Prototipe: tidak ada file yang dikirim, tidak ada transaksi
                  nyata. Di produk, file disimpan maksimal 30 hari dan tidak
                  dipakai untuk melatih model.
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:sticky lg:top-24">
              <div
                className="surface-card animate-fade-in overflow-hidden"
                style={{ animationDelay: "30ms" }}
              >
                <div className="flex items-center gap-2.5 border-b border-brand-100 bg-brand-50 px-5 py-3.5">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-surface text-brand-600 ring-1 ring-inset ring-brand-200">
                    <Sparkles className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <p className="font-display text-sm font-bold text-ink">
                    Cara AI menilai
                  </p>
                  <Badge
                    tone="slate"
                    className="ml-auto shrink-0 px-2 py-0.5 text-[10px]"
                  >
                    Simulasi
                  </Badge>
                </div>
                <ol className="space-y-3 p-5">
                  {[
                    "AI membaca dokumen",
                    "AI mencocokkan rubric program",
                    "Hasil: skor per komponen, catatan prioritas, dan contoh perbaikan",
                  ].map((step, index) => (
                    <li key={step} className="flex gap-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-50 text-[11px] font-bold text-brand-700 ring-1 ring-inset ring-brand-200">
                        {index + 1}
                      </span>
                      <span className="text-xs leading-relaxed text-ink-muted">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
                <p className="border-t border-line bg-surface2/70 px-5 py-3 text-[11px] leading-relaxed text-ink-faint">
                  AI bisa salah. Keputusan akhir tetap di penyedia beasiswa.
                </p>
              </div>

              <div
                className="surface-card animate-fade-in p-5"
                style={{ animationDelay: "90ms" }}
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-display text-sm font-bold text-ink">
                    Ringkasan pesanan
                  </p>
                  <CreditCard className="h-4 w-4 shrink-0 text-ink-faint" aria-hidden="true" />
                </div>
                <dl className="mt-3 space-y-2.5 text-xs">
                  <OrderRow
                    label="Dokumen"
                    value={file ? file.name : "Belum dipilih"}
                  />
                  <OrderRow label="Jenis" value={documentType} />
                  <OrderRow label="Program" value={program?.title ?? "—"} />
                </dl>
                <div className="mt-4 flex items-end justify-between border-t border-line pt-3">
                  <span className="text-xs font-medium text-ink-faint">
                    Total
                  </span>
                  <span className="font-display text-2xl font-extrabold text-ink">
                    {formatRupiah(PRICE)}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-ink-faint">
                  Satu dokumen · maksimal 5 halaman
                </p>
              </div>

              <div
                className="surface-card animate-fade-in p-5"
                style={{ animationDelay: "150ms" }}
              >
                <p className="font-display text-sm font-bold text-ink">
                  Yang kamu dapat
                </p>
                <ul className="mt-3 space-y-2.5">
                  {[
                    "Skor per komponen rubric program",
                    "Lima catatan prioritas",
                    "Dua contoh perbaikan kalimat",
                    "Hasil analisis AI dalam hitungan menit (simulasi)",
                  ].map((item) => (
                    <li key={item} className="flex gap-2 text-xs leading-relaxed text-ink-muted">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 rounded-card bg-surface2 p-3 text-[11px] leading-relaxed text-ink-faint">
                  <p className="font-semibold text-ink-muted">Bukan yang kamu dapat</p>
                  <p className="mt-1">
                    Penulisan ulang dokumen, jaminan lolos seleksi, atau
                    konsultasi visa.
                  </p>
                </div>
              </div>

              <div
                className="flex animate-fade-in items-start gap-2.5 rounded-card border border-warm-200 bg-warm-50 p-4 text-[11px] leading-relaxed text-warm-700"
                style={{ animationDelay: "210ms" }}
              >
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {DATA_NOTICE}
              </div>
            </div>
          </div>
        )}
      </section>

      <section id="contoh-review" className="border-t border-line bg-surface2">
        <div className="container-page py-14 sm:py-16">
          <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start">
            <div className="min-w-0">
              <Eyebrow>Contoh keluaran</Eyebrow>
              <h2 className="mt-2 text-balance font-display text-3xl font-extrabold tracking-tight text-ink">
                Ini bentuk hasilnya, bukan testimoni.
              </h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
                Contoh di samping memakai rubric IISMA untuk esai motivasi.
                Setiap catatan menyebut komponen, alasan, dan perbaikan yang
                bisa dicoba.
              </p>
              <ul className="mt-5 space-y-2.5 text-sm text-ink">
                {[
                  "Skor 4 komponen, bukan satu angka tanpa penjelasan",
                  "Catatan menyebut bagian dokumen",
                  "Contoh sebelum–sesudah",
                  "Tidak menghapus suara penulis",
                ].map((item) => (
                  <li key={item} className="flex gap-2">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
              <Callout tone="slate" className="mt-6">
                Dokumen contoh tidak berasal dari pengguna. Kami tidak
                menampilkan testimoni yang belum ada.
              </Callout>
            </div>
            <div className="min-w-0 animate-stage-in">
              <SampleReview />
            </div>
          </div>
        </div>
      </section>

      <PaymentModal
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        amount={PRICE}
        title={`${documentType} · ${program?.title ?? "Program"}`}
        onPaid={() => {
          if (!file || !program) return;
          setReviewOrder({
            opportunityId: program.id,
            documentType,
            fileName: file.name,
            notes,
            paid: true,
            submittedAt: new Date().toISOString(),
          });
        }}
      />
    </>
  );
}

function OrderRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <dt className="w-20 shrink-0 text-ink-faint">{label}</dt>
      <dd className="min-w-0 flex-1 truncate text-right font-semibold text-ink">
        {value}
      </dd>
    </div>
  );
}

function TimelineItem({
  label,
  done = false,
  active = false,
}: {
  label: string;
  done?: boolean;
  active?: boolean;
}) {
  return (
    <li className="flex items-center gap-2.5 text-xs">
      <span
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full border",
          done && "border-emerald-200 bg-emerald-50 text-emerald-600",
          active && "border-brand-200 bg-brand-50 text-brand-700",
          !done && !active && "border-line bg-surface text-ink-faint",
        )}
      >
        {done ? (
          <Check className="h-3.5 w-3.5" />
        ) : active ? (
          <span className="h-2 w-2 animate-pulse rounded-full bg-brand-600" />
        ) : (
          <Clock className="h-3.5 w-3.5" />
        )}
      </span>
      <span
        className={cn(
          "font-medium",
          done && "text-ink",
          active && "font-semibold text-brand-700",
          !done && !active && "text-ink-faint",
        )}
      >
        {label}
      </span>
    </li>
  );
}
