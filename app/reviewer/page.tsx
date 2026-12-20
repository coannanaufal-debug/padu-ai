"use client";

import {
  Suspense,
  useEffect,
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
import { DownloadReviewPdfButton } from "@/components/download-review-pdf-button";
import { IdentityInvite } from "@/components/guest-identity-gate";
import { PaymentModal } from "@/components/payment-modal";
import { ReviewResult } from "@/components/review-result";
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
import {
  clientIdHeader,
  fetchReviewHistory,
  readLastJob,
  reviewClientId,
  reviewProfilePayload,
  writeLastJob,
  writeLastResult,
  type StoredJob,
} from "@/lib/review/client";
import type {
  ReviewHistoryItem,
  ReviewJobResponse,
  ReviewResponse,
} from "@/lib/review/types";
import { useOpportunities } from "@/lib/use-opportunities";
import { cn, formatRupiah, formatTimestamp } from "@/lib/utils";

const PRICE = 39_000;

type DocumentType = "CV" | "Esai" | "Keduanya";

interface SelectedFile {
  file: File;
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
    needsIdentity,
    unlockRoadmaps,
  } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialProgram = searchParams.get("opportunity");
  const [programId, setProgramId] = useState(initialProgram || "iisma-2027");
  const [documentType, setDocumentType] = useState<DocumentType>("Esai");
  const [file, setFile] = useState<SelectedFile | null>(null);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [consent, setConsent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<ReviewResponse | null>(null);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  /** Id yang sedang ditampilkan di panel hasil; dipakai untuk highlight riwayat. */
  const [openJobId, setOpenJobId] = useState<string | null>(null);
  const [queued, setQueued] = useState<StoredJob | null>(null);
  const [history, setHistory] = useState<ReviewHistoryItem[]>([]);
  const resultRef = useRef<HTMLDivElement | null>(null);

  // Panel hasil berada jauh di bawah form; gulir ke sana supaya pengguna
  // melihat status "sedang dianalisis" tanpa harus mencari sendiri.
  useEffect(() => {
    if (!submitting && !result && !queued) return;
    resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [submitting, result, queued]);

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
    setFile({ file: nextFile, name: nextFile.name, size: nextFile.size });
  }

  function resetOrder() {
    setReviewOrder(null);
    setFile(null);
    setNotes("");
    setError("");
    setResult(null);
    setConsent(false);
    setActiveJobId(null);
    setQueued(null);
    setOpenJobId(null);
    writeLastJob(null);
  }

  /**
   * Buka satu item riwayat. Laporan lengkap tidak disimpan di daftar, jadi
   * kita memakai jalur GET yang sama seperti polling: set id, biarkan efek
   * pengambilan status mengisi hasilnya.
   */
  function openHistoryItem(item: ReviewHistoryItem) {
    setError("");
    setResult(null);
    setSubmitting(false);
    setOpenJobId(item.id);
    setReviewOrder({
      opportunityId: item.programId,
      documentType: item.documentType,
      fileName: item.fileName,
      notes: "",
      paid: true,
      submittedAt: item.createdAt,
    });
    setQueued({
      id: item.id,
      programId: item.programId,
      documentType: item.documentType,
      fileName: item.fileName,
      startedAt: item.createdAt,
    });
    // Simpan juga supaya refresh setelah membuka riwayat tetap menampilkan item.
    writeLastJob({
      id: item.id,
      programId: item.programId,
      documentType: item.documentType,
      fileName: item.fileName,
      startedAt: item.createdAt,
    });
    setActiveJobId(item.id);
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
    if (!consent) {
      setError("Centang izin pengiriman dokumen sebelum melanjutkan.");
      return;
    }
    setError("");
    setPaymentOpen(true);
  }

  async function submitReview() {
    if (!file || !program) return;
    setSubmitting(true);
    setError("");

    const started: StoredJob = {
      id: "",
      programId: program.id,
      documentType,
      fileName: file.name,
      startedAt: new Date().toISOString(),
    };

    // Tampilkan panel status segera; hasil menyusul saat respons tiba.
    setReviewOrder({
      opportunityId: program.id,
      documentType,
      fileName: file.name,
      notes,
      paid: true,
      submittedAt: started.startedAt,
    });
    setQueued({ ...started, id: "pending" });

    try {
      const payload = {
        programId: program.id,
        documentType,
        profile: reviewProfilePayload(profile, profile?.stage === "sma" ? "sma" : "kuliah"),
        consent: true as const,
        clientId: reviewClientId(),
        notes: notes.trim() || undefined,
      };

      const formData = new FormData();
      formData.append("payload", JSON.stringify(payload));
      formData.append("file", file.file, file.name);

      const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
      const response = await fetch(`${basePath}/api/review`, {
        method: "POST",
        body: formData,
      });

      const body = (await response.json()) as
        | ReviewJobResponse
        | ReviewResponse
        | { error?: string; code?: string };

      if (!response.ok) {
        setReviewOrder(null);
        setQueued(null);
        const failure =
          "error" in body && typeof body.error === "string" ? body.error : null;
        setError(failure ?? "Analisis gagal. Coba lagi sebentar lagi.");
        return;
      }

      // Mode cadangan (tanpa penyimpanan): hasil sudah lengkap di respons.
      if ("report" in body && body.report) {
        setResult(body as ReviewResponse);
        setOpenJobId((body as ReviewResponse).id);
        setQueued(null);
        return;
      }

      const job = body as ReviewJobResponse;
      const stored: StoredJob = { ...started, id: job.id };
      setActiveJobId(job.id);
      setOpenJobId(job.id);
      setQueued(stored);
      writeLastJob(stored);
    } catch {
      setReviewOrder(null);
      setQueued(null);
      setError(
        "Tidak bisa menghubungi server. Periksa koneksi lalu coba lagi.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  /**
   * Ambil hasil dari server dan tunggu sampai selesai.
   *
   * Dipakai dua situasi: setelah POST mengembalikan id job, dan saat halaman
   * dimuat ulang dengan job tersimpan. Karena hasilnya di server, refresh di
   * tengah proses tidak lagi membuang pekerjaan yang sudah berjalan.
   */
  useEffect(() => {
    if (!activeJobId) return;
    let cancelled = false;
    let timer: number | undefined;

    const poll = async () => {
      try {
        const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
        const response = await fetch(
          `${basePath}/api/review/${activeJobId}`,
          { headers: clientIdHeader(), cache: "no-store" },
        );
        if (cancelled) return;

        if (!response.ok) {
          writeLastJob(null);
          setActiveJobId(null);
          setQueued(null);
          setOpenJobId(null);
          setError("Hasil review tidak bisa dibaca. Coba ajukan ulang.");
          return;
        }

        const job = (await response.json()) as ReviewJobResponse;
        if (cancelled) return;

        if (job.status === "selesai" && job.report) {
          const finished: ReviewResponse = {
            id: job.id,
            status: "selesai",
            programId: job.programId,
            documentType: job.documentType,
            fileName: job.fileName,
            model: job.model ?? "mock",
            createdAt: job.createdAt,
            report: job.report,
          };
          setResult(finished);
          setActiveJobId(null);
          setOpenJobId(job.id);
          setQueued(null);
          writeLastResult({
            programTitle:
              opportunities.find((value) => value.id === job.programId)?.title ??
              job.programId,
            fileName: job.fileName,
            documentType: job.documentType,
            savedAt: new Date().toISOString(),
            model: finished.model,
            overall: job.report.overall,
            averageScore: Math.round(
              job.report.criteria.reduce((sum, item) => sum + item.score, 0) /
                Math.max(1, job.report.criteria.length),
            ),
          });
          setHistoryVersion((version) => version + 1);
          return;
        }

        if (job.status === "gagal") {
          writeLastJob(null);
          setActiveJobId(null);
          setQueued(null);
          setOpenJobId(null);
          setReviewOrder(null);
          setError(job.error?.message ?? "Analisis dokumen gagal.");
          return;
        }

        timer = window.setTimeout(poll, 2500);
      } catch {
        if (cancelled) return;
        // Jaringan putus sesaat: ulangi beberapa kali sebelum menyerah.
        timer = window.setTimeout(poll, 4000);
      }
    };

    void poll();

    return () => {
      cancelled = true;
      if (timer) window.clearTimeout(timer);
    };
  }, [activeJobId, setReviewOrder, opportunities]);

  // Pulihkan job yang masih berjalan setelah refresh atau membuka ulang tab.
  useEffect(() => {
    if (hydrated && !activeJobId && !result) {
      const stored = readLastJob();
      if (stored?.id) {
        setQueued(stored);
        setOpenJobId(stored.id);
        setActiveJobId(stored.id);
      }
    }
  }, [hydrated, activeJobId, result]);

  // Ingatkan sebelum meninggalkan halaman saat model masih bekerja.
  useEffect(() => {
    if (!activeJobId) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [activeJobId]);

  /**
   * Muat riwayat dari server. Dimuat ulang setiap kali sebuah review selesai
   * (`historyVersion` bertambah) supaya daftar tidak perlu di-refresh manual.
   */
  const [historyVersion, setHistoryVersion] = useState(0);
  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;
    void fetchReviewHistory().then((items) => {
      if (cancelled) return;
      setHistory(items);
    });
    return () => {
      cancelled = true;
    };
  }, [hydrated, historyVersion]);

  if (!hydrated) {
    return <ReviewerSkeleton />;
  }

  if (needsIdentity) {
    return (
      <section className="container-page py-12 sm:py-16">
        <IdentityInvite variant="page" nextStep="Review dokumen" />
      </section>
    );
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
                Hasil dalam hitungan detik
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-surface2 px-3 py-1.5 text-ink-muted ring-1 ring-inset ring-line">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                File hanya dipakai untuk review ini
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-8 sm:py-10">
        {paid && reviewOrder && paidProgram && (submitting || result || queued) ? (
          <div
            ref={resultRef}
            className="mx-auto max-w-3xl scroll-mt-24 space-y-4"
          >
            <div className="animate-stage-in overflow-hidden rounded-stage border border-line bg-surface shadow-stage">
              <div className="flex flex-col gap-3 border-b border-line p-6 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                    <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                      Permintaan diterima
                    </p>
                    <h2 className="mt-1 font-display text-2xl font-bold text-ink">
                      {result ? "Analisis selesai." : "Dokumen sedang dianalisis."}
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-ink-muted">
                      {result
                        ? "Hasil di bawah disusun dari isi dokumen yang kamu kirim, mengikuti rubric program yang dipilih."
                        : "Kamu boleh menutup atau me-refresh halaman ini. Analisis tetap berjalan di server dan bisa dibuka lagi kapan saja."}
                    </p>
                  </div>
                </div>
                <Badge tone="emerald">Demo · tidak ditagih</Badge>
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
                    <OrderRow label="Harga" value={`${formatRupiah(PRICE)} · belum ditagih`} />
                  </dl>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wide text-ink-faint">
                    Status
                  </p>
                  <ol className="mt-3 space-y-3">
                    <TimelineItem done label="Dokumen dikirim" />
                    <TimelineItem done={Boolean(result)} label="AI mencocokkan rubric" />
                    <TimelineItem
                      done={Boolean(result)}
                      label={result ? "Hasil siap" : "Menyusun hasil"}
                    />
                  </ol>
                </div>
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

            {result ? (
              <ReviewResult
                report={result.report}
                fileName={result.fileName}
                programTitle={paidProgram.title}
                model={result.model}
                isMock={result.model === "mock"}
                documentType={result.documentType}
                createdAt={result.createdAt}
              />
            ) : null}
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
                    PDF atau DOCX, maksimal 5 MB. Teks dokumen diekstrak di
                    server untuk dicocokkan dengan rubric program.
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

                <label className="flex cursor-pointer items-start gap-2.5 rounded-card border border-line bg-surface2 p-3.5 text-[11px] leading-relaxed text-ink-muted">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(event) => setConsent(event.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-brand-600"
                  />
                  <span>
                    Saya setuju dokumen ini dikirim ke server untuk dianalisis
                    oleh model AI. Teks dokumen tidak disimpan; yang tersimpan
                    hanya laporan hasilnya, supaya bisa dibuka lagi setelah
                    refresh.
                  </span>
                </label>

                <Button
                  className="w-full"
                  size="lg"
                  onClick={handlePay}
                  disabled={submitting}
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                  {submitting
                    ? "Menganalisis dokumen…"
                    : `Lanjut ke pembayaran · ${formatRupiah(PRICE)}`}
                </Button>

                <div className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-faint">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
                  Pembayaran masih simulasi, jadi review saat ini gratis dan
                  dibatasi 3 per jam per browser. Teks dokumen tidak dipakai
                  untuk melatih model.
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
                    AI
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
                    "Hasil analisis AI dalam hitungan detik",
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

      {history.length > 0 && (
        <section className="border-t border-line bg-surface">
          <div className="container-page py-8 sm:py-10">
            <div className="mx-auto max-w-3xl">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <Eyebrow>Riwayat</Eyebrow>
                  <h2 className="mt-2 font-display text-xl font-bold text-ink">
                    Review sebelumnya
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                    Tersimpan di server, jadi tetap ada setelah browser ditutup.
                    Bekas review bisa dibuka lagi tanpa kirim ulang dokumen.
                  </p>
                </div>
                <span className="text-xs font-semibold text-ink-faint">
                  {history.length} review
                </span>
              </div>

              <ul className="mt-4 space-y-2.5">
                {history.map((item) => (
                  <li key={item.id}>
                    <HistoryRow
                      item={item}
                      programTitle={
                        opportunities.find((value) => value.id === item.programId)
                          ?.title ?? item.programId
                      }
                      active={openJobId === item.id}
                      onClick={() => openHistoryItem(item)}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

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
          // Pembayaran di prototipe ini simulasi: akses roadmap dibuka lokal
          // di browser, tanpa transaksi nyata.
          unlockRoadmaps();
          setPaymentOpen(false);
          void submitReview();
        }}
      />
    </>
  );
}

function HistoryRow({
  item,
  programTitle,
  active,
  onClick,
}: {
  item: ReviewHistoryItem;
  programTitle: string;
  active: boolean;
  onClick: () => void;
}) {
  const verdict =
    item.overall === "kuat"
      ? { label: "Kuat", tone: "emerald" as const }
      : item.overall === "cukup"
        ? { label: "Cukup", tone: "amber" as const }
        : item.overall === "lemah"
          ? { label: "Lemah", tone: "rose" as const }
          : null;

  const statusLabel =
    item.status === "menunggu"
      ? "Sedang dianalisis"
      : item.status === "gagal"
        ? "Gagal"
        : null;

  return (
    <div
      className={cn(
        "flex w-full flex-col gap-2 rounded-card border px-4 py-3 transition-colors sm:flex-row sm:items-center sm:gap-3",
        active
          ? "border-brand-600 bg-brand-50"
          : "border-line bg-surface hover:border-ink/25 hover:bg-surface2",
      )}
    >
      <button
        type="button"
        onClick={onClick}
        aria-current={active ? "true" : undefined}
        aria-label={`Buka review ${item.fileName}`}
        className="flex min-w-0 flex-1 items-start gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface2 text-ink-muted ring-1 ring-inset ring-line">
          <FileText className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-ink">
            {item.fileName}
          </span>
          <span className="mt-0.5 block truncate text-xs text-ink-faint">
            {programTitle}
          </span>
          <span className="mt-0.5 block text-xs text-ink-faint">
            {item.documentType} · {formatTimestamp(item.createdAt)}
          </span>
        </span>
      </button>

      <div className="flex shrink-0 flex-wrap items-center gap-2 pl-12 sm:pl-0">
        <button
          type="button"
          onClick={onClick}
          aria-label={`Buka hasil review ${item.fileName}`}
          className="flex flex-wrap items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 focus-visible:ring-offset-2"
        >
          {statusLabel ? (
            <Badge tone={item.status === "gagal" ? "rose" : "slate"}>
              {statusLabel}
            </Badge>
          ) : verdict ? (
            <>
              <Badge tone={verdict.tone}>{verdict.label}</Badge>
              {item.averageScore !== null && (
                <span className="text-xs font-semibold text-ink-muted">
                  {item.averageScore}/100
                </span>
              )}
            </>
          ) : null}
          <ArrowRight className="h-4 w-4 text-ink-faint" aria-hidden="true" />
        </button>

        {item.status === "selesai" && (
          <div onClick={(event) => event.stopPropagation()}>
            <DownloadReviewPdfButton
              jobId={item.id}
              programTitle={programTitle}
              label="PDF"
              ariaLabel={`Unduh PDF review ${item.fileName}`}
              variant="secondary"
              size="sm"
              compact
            />
          </div>
        )}
      </div>
    </div>
  );
}

function OrderRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5 sm:flex-row sm:gap-2">
      <dt className="shrink-0 text-ink-faint sm:w-20">{label}</dt>
      <dd className="min-w-0 break-words font-semibold text-ink sm:flex-1 sm:truncate sm:text-right">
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
