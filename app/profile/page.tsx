"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
} from "@/components/ui";
import { OPPORTUNITIES } from "@/lib/data";
import {
  daysUntil,
  deadlineTone,
  formatShortDate,
  pluralDays,
} from "@/lib/utils";

export default function ProfilePage() {
  const router = useRouter();
  const {
    hydrated,
    profile,
    saved,
    checklists,
    reviewOrder,
    resetAll,
  } = useApp();
  const [confirmOpen, setConfirmOpen] = useState(false);

  if (!hydrated) {
    return (
      <div className="container-page py-16">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="mt-6 h-64 animate-pulse rounded-3xl bg-white ring-1 ring-slate-200" />
      </div>
    );
  }

  if (!profile) {
    return (
      <section className="container-page py-16">
        <div className="mx-auto max-w-3xl">
          <Eyebrow>Profil</Eyebrow>
          <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-slate-950">
            Belum ada profil tersimpan.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Profil dipakai untuk menghitung kelayakan dan menyimpan preferensi.
            Di prototipe ini, semuanya hanya tersimpan di browser.
          </p>
          <div className="mt-6">
            <ButtonLink href="/assessment">
              Isi profil kelayakan
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
          <div className="mt-8">
            <EmptyState
              icon={<UserRound className="h-6 w-6" />}
              title="Tidak ada data pribadi yang dikirim"
              description="Tidak ada akun, email, atau unggahan dokumen di prototipe ini."
            />
          </div>
        </div>
      </section>
    );
  }

  const savedOpportunities = saved
    .map((id) => OPPORTUNITIES.find((opportunity) => opportunity.id === id))
    .filter((opportunity): opportunity is (typeof OPPORTUNITIES)[number] =>
      Boolean(opportunity),
    );

  const checkedDocuments = Object.values(checklists).reduce(
    (total, documents) => total + documents.length,
    0,
  );

  const reviewProgram = reviewOrder
    ? OPPORTUNITIES.find((item) => item.id === reviewOrder.opportunityId)
    : null;

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      prototype: true,
      profile,
      saved,
      checklists,
      reviewOrder,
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
    resetAll();
    setConfirmOpen(false);
    router.push("/");
  }

  return (
    <>
      <section className="border-b border-slate-200 bg-white">
        <div className="container-page py-9 sm:py-11">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-brand-600 font-display text-xl font-extrabold text-white">
                {profile.name.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <Eyebrow>Profil</Eyebrow>
                <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-slate-950">
                  {profile.name}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {profile.campus} · {profile.major}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <ButtonLink href="/assessment" variant="secondary" size="sm">
                <PencilLine className="h-4 w-4" aria-hidden="true" />
                Ubah profil
              </ButtonLink>
              <ButtonLink href="/dashboard" size="sm">
                Buka dashboard
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-8">
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Data profil
                </h2>
                <Badge tone="amber">Hanya di browser</Badge>
              </div>

              <div className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
                <ProfileGroup title="Akademik">
                  <ProfileRow label="Kampus" value={profile.campus} />
                  <ProfileRow label="Jurusan" value={profile.major} />
                  <ProfileRow label="Semester" value={String(profile.semester)} />
                  <ProfileRow label="IPK" value={profile.gpa.toFixed(2)} />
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
                  <ProfileRow
                    label="Pengalaman"
                    value={`${profile.workYears} tahun`}
                  />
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

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft sm:p-7">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Aktivitas
                </h2>
                <div className="flex gap-1.5">
                  <Badge tone="slate">{savedOpportunities.length} disimpan</Badge>
                  <Badge tone="slate">{checkedDocuments} dokumen</Badge>
                </div>
              </div>

              {savedOpportunities.length === 0 ? (
                <p className="mt-3 text-sm leading-relaxed text-slate-500">
                  Belum ada peluang yang disimpan. Tekan ikon simpan pada kartu
                  peluang untuk memantau tenggatnya di sini.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {savedOpportunities.map((opportunity) => {
                    const days = daysUntil(opportunity.deadline);
                    return (
                      <li key={opportunity.id}>
                        <Link
                          href={`/opportunities/${opportunity.id}`}
                          className="flex items-center gap-3 py-3"
                        >
                          <span className="text-lg" aria-hidden="true">
                            {opportunity.flag}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-slate-800">
                              {opportunity.title}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatShortDate(opportunity.deadline)}
                            </span>
                          </span>
                          <span
                            className={`text-xs font-semibold ${deadlineTone(days)}`}
                          >
                            {pluralDays(days)}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}

              {reviewOrder && reviewProgram && (
                <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-emerald-700">
                    Status review
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-800">
                    {reviewProgram.title} · {reviewOrder.documentType}
                  </p>
                  <p className="mt-1 text-xs text-slate-600">
                    {reviewOrder.paid
                      ? "Pembayaran diterima (simulasi). Estimasi hasil 48 jam."
                      : "Menunggu pembayaran."}
                  </p>
                  <ButtonLink
                    href="/reviewer"
                    variant="secondary"
                    size="sm"
                    className="mt-3"
                  >
                    Lihat detail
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
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <h2 className="font-display text-sm font-bold text-slate-900">
                  Kendali data
                </h2>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-500">
                Data disimpan di localStorage browser ini. Tidak ada server,
                akun, atau sinkronisasi perangkat.
              </p>
              <div className="mt-4 space-y-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="w-full"
                  onClick={exportData}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Unduh data saya
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                  onClick={() => setConfirmOpen(true)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Hapus semua data
                </Button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-slate-500" aria-hidden="true" />
                <p className="text-sm font-bold text-slate-800">
                  Untuk versi produk
                </p>
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-slate-500">
                <li>Login diperlukan untuk sinkronisasi antarperangkat.</li>
                <li>File review dihapus maksimal 30 hari setelah dikirim.</li>
                <li>Tidak ada pelatihan model dengan dokumen pengguna.</li>
                <li>Penghapusan akun menghapus profil dan dokumen.</li>
              </ul>
            </div>

            <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-800">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Ini prototipe. Jangan unggah dokumen pribadi yang sensitif.
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft">
              <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
                <Bookmark className="h-4 w-4 text-slate-500" aria-hidden="true" />
                Simpanan
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {savedOpportunities.length} peluang dipantau.
              </p>
              <ButtonLink
                href="/opportunities"
                variant="secondary"
                size="sm"
                className="mt-3 w-full"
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
        <p className="text-sm leading-relaxed text-slate-600">
          Profil, peluang yang disimpan, checklist dokumen, dan status review
          akan dihapus dari browser ini. Tindakan ini tidak bisa dibatalkan.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
            Batal
          </Button>
          <Button
            className="bg-rose-600 hover:bg-rose-700"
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
      <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
        {title}
      </p>
      <dl className="mt-2.5 space-y-2">{children}</dl>
    </div>
  );
}

function ProfileRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2 text-sm">
      <dt className="w-28 shrink-0 text-slate-500">{label}</dt>
      <dd className="min-w-0 font-semibold text-slate-700">{value}</dd>
    </div>
  );
}
