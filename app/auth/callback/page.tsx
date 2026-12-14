"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { useApp } from "@/components/app-provider";
import { Button, ButtonLink, Eyebrow, Skeleton } from "@/components/ui";
import { signInToExistingGoogleAccount } from "@/lib/auth-google";
import { getSupabaseBrowser } from "@/lib/supabase-browser";

function CallbackFallback() {
  return (
    <section className="container-page flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-stage border border-line bg-surface p-8 shadow-stage">
        <Skeleton className="h-3 w-20" />
        <Skeleton className="mt-5 h-8 w-48" />
        <Skeleton className="mt-4 h-4 w-full" />
      </div>
    </section>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<CallbackFallback />}>
      <CallbackContent />
    </Suspense>
  );
}

const ERROR_MESSAGES: Record<string, string> = {
  access_denied:
    "Kamu membatalkan izin di Google, jadi akun belum tertaut. Data di perangkat ini tetap ada.",
  identity_already_exists:
    "Akun Google itu sudah tertaut ke akun UDream lain. Gunakan tombol di bawah untuk masuk ke akun tersebut, atau pilih akun Google lain.",
  server_error: "Google sedang bermasalah. Coba lagi beberapa saat lagi.",
  temporarily_unavailable:
    "Layanan masuk sedang tidak bisa dihubungi. Coba lagi sebentar lagi.",
};

function describeOAuthError(code: string | null, description: string | null) {
  if (code && ERROR_MESSAGES[code]) return ERROR_MESSAGES[code];
  // Deskripsi dari penyedia bisa berbahasa Inggris; jangan ditampilkan mentah.
  if (description) return "Google tidak menyelesaikan proses masuk. Coba lagi.";
  return "Tautan masuk tidak valid atau sudah kedaluwarsa.";
}

function CallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { syncNow } = useApp();
  const code = searchParams.get("code");
  const errorCode =
    searchParams.get("error_code") ?? searchParams.get("error");
  const errorDescription = searchParams.get("error_description");
  const started = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    // Sekali per mount. Guard juga mencegah exchange dobel di StrictMode.
    if (started.current) return;
    started.current = true;

    // Google bisa mengembalikan penolakan (mis. pengguna menekan "Batal")
    // tanpa `code`. Tanpa cabang ini, pesannya akan salah: "tautan tidak valid".
    if (errorCode) {
      setError(describeOAuthError(errorCode, errorDescription));
      return;
    }

    if (!code) {
      setError(describeOAuthError(null, null));
      return;
    }

    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setError("Autentikasi belum tersedia.");
      return;
    }

    async function exchange() {
      try {
        const { error: exchangeError } =
          await supabase!.auth.exchangeCodeForSession(code!);
        if (exchangeError) {
          setError("Gagal masuk. Silakan coba lagi dari halaman utama.");
          return;
        }
        // Masuk sudah berhasil. Sinkronisasi gagal tidak membatalkan alur,
        // pengguna bisa mengulangnya nanti dari halaman profil.
        try {
          await syncNow();
        } catch {
          // Sengaja diabaikan: data lokal tetap dipakai sampai sinkron berikutnya.
        }
        router.replace("/dashboard");
      } catch {
        setError("Gagal masuk. Silakan coba lagi dari halaman utama.");
      }
    }

    void exchange();
  }, [code, errorCode, errorDescription, router, syncNow]);

  async function handleRecover() {
    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setError("Autentikasi belum tersedia.");
      return;
    }

    setRecovering(true);
    try {
      await signInToExistingGoogleAccount(supabase);
      // Browser dialihkan ke Google; biarkan tombol tetap memuat.
    } catch {
      setRecovering(false);
      setError("Gagal membuka masuk Google. Coba lagi dari halaman utama.");
    }
  }

  return (
    <section className="container-page flex min-h-[60vh] items-center justify-center py-16">
      <div className="w-full max-w-md rounded-stage border border-line bg-surface p-8 text-center shadow-stage">
        <Eyebrow>Masuk</Eyebrow>
        {error ? (
          <>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink">
              Masuk gagal
            </h1>
            <div className="mt-4 flex items-start gap-2 rounded-card border border-rose-200 bg-rose-50 p-3 text-left text-xs font-medium text-rose-700">
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
            {errorCode === "identity_already_exists" && (
              <Button
                onClick={handleRecover}
                disabled={recovering}
                className="mt-6 w-full"
              >
                {recovering ? "Membuka Google…" : "Masuk ke akun yang sudah tertaut"}
              </Button>
            )}
            <ButtonLink
              href="/"
              variant="secondary"
              className={
                errorCode === "identity_already_exists" ? "mt-3 w-full" : "mt-6"
              }
            >
              Kembali ke beranda
            </ButtonLink>
          </>
        ) : (
          <>
            <h1 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-ink">
              Memproses masuk...
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Menunggu konfirmasi dari Google.
            </p>
            <div className="mx-auto mt-6 h-2 w-40 overflow-hidden rounded-full bg-line">
              <div
                className="h-full w-1/2 animate-pulse rounded-full bg-brand-600"
                aria-hidden="true"
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
}
