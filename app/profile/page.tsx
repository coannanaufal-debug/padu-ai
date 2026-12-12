"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bookmark,
  Download,
  FileText,
  PencilLine,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import { useApp } from "@/components/app-provider";
import {
  Badge,
  Button,
  ButtonLink,
  Callout,
  EmptyState,
  Eyebrow,
  Modal,
  Skeleton,
} from "@/components/ui";
import { isHighSchoolProfile } from "@/lib/profile";
import { readLastResult, clientIdHeader, type StoredResult } from "@/lib/review/client";
import type { Opportunity } from "@/lib/types";
import { useOpportunities } from "@/lib/use-opportunities";
import {
  daysUntil,
  deadlineTone,
  formatShortDate,
  formatTimestamp,
  hasValidDeadline,
  pluralDays,
} from "@/lib/utils";

export default function ProfilePage() {
  const router = useRouter();
  const { opportunities } = useOpportunities();
  const {
    hydrated,
    profile,
    saved,
    checklists,
    reviewOrder,
    cloudState,
    guestIdentity,
    syncNow,
    resetAll,
  } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastResult, setLastResult] = useState<StoredResult | null>(null);

  // Ringkasan hasil disimpan di localStorage, jadi dibaca setelah mount.
  useEffect(() => {
    setLastResult(readLastResult());
  }, []);

  if (!hydrated) {
    return (
      <div className="container-page py-16">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="mt-6 h-64 w-full rounded-stage" />
      </div>
    );
  }

  if (!profile) {
    return (
      <section className="container-page py-16">
        <div className="animate-fade-in mx-auto max-w-3xl">
          <Eyebrow>Profil</Eyebrow>
          <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink">
            Belum ada profil tersimpan.
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
            Profil dipakai untuk menghitung kelayakan dan menyimpan preferensi.
            Data tersimpan di perangkat ini dan tersinkron ke akun bila kamu
            masuk atau menghubungkan Google.
          </p>
          <div className="mt-6">
            <ButtonLink href="/assessment">
              Isi profil kelayakan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="mt-9">
            <EmptyState
              icon={<UserRound className="h-6 w-6" />}
              title="Belum ada profil kelayakan"
              description={
                guestIdentity
                  ? "Identitas tamu sudah tersimpan dan bisa diubah di bawah. Isi assessment untuk melihat kecocokan peluang."
                  : "Profil dan preferensi tersimpan di perangkat ini, lalu tersinkron ke akun bila kamu masuk atau menghubungkan Google."
              }
            />
          </div>
          <div className="mt-8 max-w-md">
            <GuestIdentityCard />
          </div>
        </div>
      </section>
    );
  }

  const isSma = isHighSchoolProfile(profile);

  const savedOpportunities = saved
    .map((id) => opportunities.find((opportunity) => opportunity.id === id))
    .filter((opportunity): opportunity is Opportunity =>
      Boolean(opportunity),
    );

  const checkedDocuments = Object.values(checklists).reduce(
    (total, documents) => total + documents.length,
    0,
  );

  const reviewProgram = reviewOrder
    ? opportunities.find((item) => item.id === reviewOrder.opportunityId)
    : null;

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      prototype: true,
      profile,
      saved,
      checklists,
      reviewOrder,
      lastResult,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "padu-data-prototipe.json";
    anchor.click();
    URL.revokeObjectURL(url);
  }

  function deleteAll() {
    // Riwayat review ada di server, jadi harus dihapus lewat API juga.
    // Kegagalan di sini tidak boleh menghalangi pembersihan lokal.
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    void fetch(`${basePath}/api/review/history`, {
      method: "DELETE",
      headers: clientIdHeader(),
    }).catch(() => undefined);

    resetAll();
    setConfirmOpen(false);
    router.push("/");
  }

  async function retrySync() {
    setSyncing(true);
    try {
      await syncNow();
    } catch {
      // Status error tetap tampil supaya pengguna bisa mencoba lagi.
    }
    setSyncing(false);
  }

  return (
    <>
      <section className="container-page pt-9 sm:pt-11">
        <div className="animate-fade-in flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-brand-600 font-display text-xl font-extrabold text-white shadow-sm ring-4 ring-brand-50">
              {profile.name.slice(0, 1).toUpperCase()}
            </span>
            <div>
              <Eyebrow>Profil</Eyebrow>
              <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink">
                {profile.name}
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                {isSma
                  ? `${profile.schoolName || "SMA"} · kelas 12${
                      profile.graduationYear
                        ? ` · lulus ${profile.graduationYear}`
                        : ""
                    }`
                  : `${profile.campus} · ${profile.major}`}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <ButtonLink href="/assessment" variant="secondary" size="sm" className="min-h-10">
              <PencilLine className="h-4 w-4" aria-hidden="true" />
              Ubah profil
            </ButtonLink>
            <ButtonLink href="/dashboard" size="sm" className="min-h-10">
              Buka dashboard
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>
      </section>

      <section className="container-page py-8">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <div className="animate-stage-in surface-card p-5 sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-ink">
                  Data profil
                </h2>
                <Badge
                  tone={
                    cloudState === "synced"
                      ? "emerald"
                      : cloudState === "error"
                        ? "rose"
                        : "amber"
                  }
                >
                  {cloudState === "synced"
                    ? "Tersinkron"
                    : cloudState === "error"
                      ? "Sinkron gagal"
                      : "Di perangkat ini"}
                </Badge>
              </div>

              <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
                <ProfileGroup title="Akademik">
                  {isSma ? (
                    <>
                      <ProfileRow
                        label="Sekolah"
                        value={profile.schoolName || "—"}
                      />
                      <ProfileRow
                        label="Peminatan"
                        value={profile.major || "—"}
                      />
                      <ProfileRow
                        label="Rata-rata rapor"
                        value={
                          typeof profile.raporAvg === "number"
                            ? profile.raporAvg.toFixed(1)
                            : "—"
                        }
                      />
                      <ProfileRow
                        label="Peringkat"
                        value={
                          typeof profile.classRankPercent === "number"
                            ? `Top ${profile.classRankPercent}%`
                            : "—"
                        }
                      />
                      <ProfileRow
                        label="Tahun lulus"
                        value={
                          profile.graduationYear
                            ? String(profile.graduationYear)
                            : "—"
                        }
                      />
                    </>
                  ) : (
                    <>
                      <ProfileRow label="Kampus" value={profile.campus} />
                      <ProfileRow label="Jurusan" value={profile.major} />
                      <ProfileRow
                        label="Semester"
                        value={String(profile.semester)}
                      />
                      <ProfileRow label="IPK" value={profile.gpa.toFixed(2)} />
                    </>
                  )}
                </ProfileGroup>

                <ProfileGroup title="Bahasa & pengalaman">
                  <ProfileRow
                    label="Tes bahasa"
                    value={profile.englishTest}
                  />
                  <ProfileRow
                    label="Skor"
                    value={
                      profile.englishScore === null
                        ? "Belum ada"
                        : String(profile.englishScore)
                    }
                  />
                  {isSma ? (
                    <>
                      <ProfileRow
                        label="Skor IQ"
                        value={
                          typeof profile.iqScore === "number"
                            ? String(profile.iqScore)
                            : "Belum ada"
                        }
                      />
                      <ProfileRow
                        label="Skor SAT"
                        value={
                          typeof profile.satScore === "number"
                            ? String(profile.satScore)
                            : "Belum ada"
                        }
                      />
                      <ProfileRow
                        label="Status ekonomi"
                        value={
                          profile.economicNeed === "kip"
                            ? "Punya KIP"
                            : profile.economicNeed === "dtks"
                              ? "Terdata DTKS"
                              : profile.economicNeed === "sktm"
                                ? "Punya SKTM"
                                : "Tidak ada"
                        }
                      />
                    </>
                  ) : (
                    <ProfileRow
                      label="Pengalaman"
                      value={`${profile.workYears} tahun`}
                    />
                  )}
                </ProfileGroup>

                <ProfileGroup title="Preferensi">
                  <ProfileRow label="Jenjang" value={profile.targetLevel} />
                  <ProfileRow
                    label="Negara"
                    value={profile.targetCountries.join(", ") || "—"}
                  />
                  <ProfileRow
                    label="Bidang"
                    value={profile.targetFields.join(", ") || "—"}
                  />
                  <ProfileRow label="Pendanaan" value={profile.fundingNeed} />
                  <ProfileRow
                    label="Target mulai"
                    value={String(profile.startYear)}
                  />
                </ProfileGroup>

                <ProfileGroup title="Persetujuan">
                  <ProfileRow
                    label="Persetujuan data"
                    value={profile.consent ? "Diberikan" : "Belum"}
                  />
                  <ProfileRow
                    label="Terakhir diubah"
                    value={new Date(profile.updatedAt).toLocaleDateString(
                      "id-ID",
                      { day: "numeric", month: "long", year: "numeric" },
                    )}
                  />
                </ProfileGroup>
              </div>
            </div>

            <div className="animate-stage-in surface-card p-5 sm:p-7" style={{ animationDelay: "80ms" }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg font-bold text-ink">
                  Aktivitas
                </h2>
                <div className="flex flex-wrap gap-1.5">
                  <Badge tone="slate">{savedOpportunities.length} disimpan</Badge>
                  <Badge tone="slate">{checkedDocuments} dokumen</Badge>
                </div>
              </div>

              {savedOpportunities.length === 0 ? (
                <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                  Belum ada peluang yang disimpan. Tekan ikon simpan pada kartu
                  peluang untuk memantau tenggatnya di sini.
                </p>
              ) : (
                <ul className="mt-5 divide-y divide-line">
                  {savedOpportunities.map((opportunity) => {
                    const valid = hasValidDeadline(opportunity.deadline);
                    const days = valid ? daysUntil(opportunity.deadline) : 0;
                    return (
                      <li key={opportunity.id}>
                        <Link
                          href={`/opportunities/${opportunity.id}`}
                          className="flex min-h-14 items-center gap-3 py-3"
                        >
                          <span className="text-xl" aria-hidden="true">
                            {opportunity.flag}
                          </span>
                          <span className="min-w-0 flex-1 pr-2">
                            <span className="block text-sm font-semibold leading-snug text-ink">
                              {opportunity.title}
                            </span>
                            <span className="mt-0.5 block text-xs text-ink-faint">
                              {valid
                                ? formatShortDate(opportunity.deadline)
                                : "Tanggal belum diumumkan"}
                            </span>
                          </span>
                          <span
                            className={`shrink-0 whitespace-nowrap text-xs font-semibold ${valid ? deadlineTone(days) : "text-ink-faint"}`}
                          >
                            {valid ? pluralDays(days) : "Belum pasti"}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              {reviewOrder && reviewProgram && (
                <div className="mt-5 rounded-card border border-brand-100 bg-brand-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-brand-700">
                    Review terakhir
                  </p>
                  <p className="mt-1.5 text-sm font-semibold text-ink">
                    {reviewProgram.title} · {reviewOrder.documentType}
                  </p>
                  {lastResult ? (
                    <>
                      <div className="mt-2 flex flex-wrap items-center gap-2">
                        <Badge
                          tone={
                            lastResult.overall === "kuat"
                              ? "emerald"
                              : lastResult.overall === "cukup"
                                ? "amber"
                                : "rose"
                          }
                        >
                          {lastResult.overall === "kuat"
                            ? "Kuat"
                            : lastResult.overall === "cukup"
                              ? "Cukup"
                              : "Lemah"}
                        </Badge>
                        <span className="text-xs font-semibold text-ink-muted">
                          Rata-rata {lastResult.averageScore}/100
                        </span>
                        <span className="text-xs text-ink-faint">
                          {formatTimestamp(lastResult.savedAt)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                        {lastResult.fileName}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">
                      {reviewOrder.paid
                        ? "Review sedang diproses di server. Kamu bisa menutup halaman ini; hasilnya tetap tersimpan dan bisa dibuka lagi."
                        : "Menunggu pembayaran."}
                    </p>
                  )}
                  <ButtonLink
                    href="/reviewer"
                    variant="secondary"
                    size="sm"
                    className="mt-4 min-h-10"
                  >
                    Buka halaman review
                  </ButtonLink>
                </div>
              )}
            </div>

            <Callout tone="slate" title="Kenapa data ini minim">
              Untuk menyaring kelayakan, kami hanya perlu data akademik,
              bahasa, dan preferensi. Prototipe ini tidak meminta KTP, nomor
              induk, atau akun media sosial. Dokumen hanya diminta saat kamu
              memilih review.
            </Callout>
          </div>

          <aside className="space-y-4 lg:sticky lg:top-24">
            <div className="animate-stage-in surface-card p-5">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <h2 className="font-display text-sm font-bold text-ink">
                  Kendali data
                </h2>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-ink-faint">
                Data tersimpan di perangkat ini dan akan tersinkron ke akun
                saat kamu masuk atau menghubungkan Google.
                {cloudState === "synced" && " Data kamu sudah tersinkron."}
              </p>
              {cloudState === "error" && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-card border border-rose-200 bg-rose-50 p-3 text-xs leading-relaxed text-rose-700">
                  <span className="min-w-0 flex-1">
                    Sinkronisasi gagal. Coba lagi sekarang.
                  </span>
                  <Button
                    variant="secondary"
                    size="sm"
                    className="min-h-10"
                    onClick={retrySync}
                    disabled={syncing}
                  >
                    {syncing ? "Menyinkron..." : "Coba lagi"}
                  </Button>
                </div>
              )}
              <div className="mt-5 space-y-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full min-h-10"
                  onClick={exportData}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Unduh data saya
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full min-h-10 text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Hapus semua data
                </Button>
              </div>
            </div>

            <GuestIdentityCard />

            <div className="animate-stage-in rounded-card border border-line bg-surface2 p-5" style={{ animationDelay: "80ms" }}>
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink-muted shadow-sm">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="text-sm font-bold text-ink">
                  Untuk versi produk
                </p>
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-ink-muted">
                <li>Login diperlukan untuk sinkronisasi antarperangkat.</li>
                <li>File review dihapus maksimal 30 hari setelah dikirim.</li>
                <li>Tidak ada pelatihan model dengan dokumen pengguna.</li>
                <li>Penghapusan akun menghapus profil dan dokumen.</li>
              </ul>
            </div>

            <div className="animate-stage-in flex items-start gap-2.5 rounded-card border border-warm-100 bg-warm-50 p-4 text-xs leading-relaxed text-warm-700" style={{ animationDelay: "160ms" }}>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-warm-700 shadow-sm">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              </span>
              Ini prototipe. Jangan unggah dokumen pribadi yang sensitif.
            </div>

            <div className="animate-stage-in surface-card p-5" style={{ animationDelay: "240ms" }}>
              <p className="flex items-center gap-2.5 text-sm font-bold text-ink">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface2 text-ink-muted">
                  <Bookmark className="h-4 w-4" aria-hidden="true" />
                </span>
                Simpanan
              </p>
              <p className="mt-2 text-xs text-ink-faint">
                {savedOpportunities.length} peluang dipantau.
              </p>
              <ButtonLink
                href="/opportunities"
                variant="secondary"
                size="sm"
                className="mt-4 w-full min-h-10"
              >
                Buka direktori
              </ButtonLink>
            </div>
          </aside>
        </div>
      </section>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Hapus semua data?"
        size="sm"
      >
        <p className="text-sm leading-relaxed text-ink-muted">
          Profil, peluang yang disimpan, checklist dokumen, dan status review
          akan dihapus dari perangkat ini. Data akun yang terhubung juga ikut
          dihapus. Tindakan ini tidak bisa dibatalkan.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" className="min-h-10" onClick={() => setConfirmOpen(false)}>
            Batal
          </Button>
          <Button
            className="min-h-10 bg-rose-600 hover:bg-rose-700"
            onClick={deleteAll}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Hapus semua data
          </Button>
        </div>
      </Modal>
    </>
  );
}

function ProfileGroup({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-ink-faint">
        {title}
      </p>
      <dl className="mt-3 space-y-2.5">{children}</dl>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-3 text-sm">
      <dt className="w-28 shrink-0 text-ink-faint">{label}</dt>
      <dd className="min-w-0 break-words font-semibold text-ink">{value}</dd>
    </div>
  );
}

function GuestIdentityCard() {
  const { guestIdentity, openIdentityGate } = useApp();
  if (!guestIdentity) return null;

  return (
    <div
      className="animate-stage-in surface-card p-5"
      style={{ animationDelay: "40ms" }}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
            <UserRound className="h-4 w-4" aria-hidden="true" />
          </span>
          <h2 className="font-display text-sm font-bold text-ink">
            Identitas tamu
          </h2>
        </div>
        <Button
          variant="secondary"
          size="sm"
          className="min-h-10"
          onClick={openIdentityGate}
        >
          <PencilLine className="h-4 w-4" aria-hidden="true" />
          Ubah
        </Button>
      </div>
      <dl className="mt-4 space-y-2.5 text-sm">
        <div className="flex gap-3">
          <dt className="w-28 shrink-0 text-ink-faint">Nama</dt>
          <dd className="min-w-0 break-words font-semibold text-ink">
            {guestIdentity.name}
          </dd>
        </div>
        <div className="flex gap-3">
          <dt className="w-28 shrink-0 text-ink-faint">Asal kampus/sekolah</dt>
          <dd className="min-w-0 break-words font-semibold text-ink">
            {guestIdentity.origin}
          </dd>
        </div>
      </dl>
      <p className="mt-3 text-[11px] leading-relaxed text-ink-faint">
        Dipakai supaya admin mengenali tamu dan tampil di profil ini.
      </p>
    </div>
  );
}
