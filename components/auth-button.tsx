"use client";

import { useEffect, useState } from "react";
import { useApp } from "@/components/app-provider";
import { Button } from "@/components/ui";
import { signInToExistingGoogleAccount } from "@/lib/auth-google";
import { getSupabaseBrowser } from "@/lib/supabase-browser";
import { cn } from "@/lib/utils";

export function AuthButton({ className }: { className?: string }) {
  const { session, isAnonymous, profile, saved, checklists } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    if (!getSupabaseBrowser()) setAvailable(false);
  }, []);

  const email = session?.user?.email ?? null;

  function requireSupabase() {
    const supabase = getSupabaseBrowser();
    if (!supabase) setError("Autentikasi belum tersedia");
    return supabase;
  }

  async function handleSignIn() {
    const supabase = requireSupabase();
    if (!supabase) return;

    setLoading(true);
    setError(null);
    try {
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          // Selalu minta pilih akun: jangan diam-diam memakai sesi Google
          // terakhir di browser, karena akun itu bisa saja sudah terikat.
          queryParams: { prompt: "select_account" },
        },
      });
      if (signInError) {
        setError("Gagal membuka masuk Google. Coba lagi.");
        setLoading(false);
      }
      // Saat berhasil browser dialihkan ke Google; biarkan tombol tetap loading.
    } catch {
      setError("Gagal membuka masuk Google. Coba lagi.");
      setLoading(false);
    }
  }

  async function handleLinkIdentity() {
    const supabase = requireSupabase();
    if (!supabase) return;

    setLoading(true);
    setError(null);
    try {
      // Akun tamu harus ditautkan, bukan masuk ulang: signInWithOAuth akan
      // membuat user baru dan kehilangan data lokal.
      const { error: linkError } = await supabase.auth.linkIdentity({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
          // Paksa Google menampilkan pemilih akun. Tanpa ini browser bisa
          // langsung memakai akun tersimpan yang sudah tertaut di tempat lain,
          // lalu linkIdentity gagal dengan identity_already_exists.
          queryParams: { prompt: "select_account" },
        },
      });
      if (linkError) {
        setError("Gagal menghubungkan Google. Coba lagi.");
        setLoading(false);
      }
      // Saat berhasil browser dialihkan ke Google; biarkan tombol tetap loading.
    } catch {
      setError("Gagal menghubungkan Google. Coba lagi.");
      setLoading(false);
    }
  }

  async function handleSignInExisting() {
    const supabase = requireSupabase();
    if (!supabase) return;

    // Masuk ke akun yang sudah ada mengganti data tamu di perangkat ini.
    if (
      profile &&
      !window.confirm(
        "Data yang kamu isi sebagai tamu di perangkat ini akan diganti dengan data akun Google-mu. Lanjutkan masuk?",
      )
    ) {
      return;
    }
    const hasLocalData =
      !profile &&
      (saved.length > 0 || Object.keys(checklists).length > 0);
    if (
      hasLocalData &&
      !window.confirm(
        "Data tamu di perangkat ini akan diganti dengan data akun Google-mu. Lanjutkan masuk?",
      )
    ) {
      return;
    }

    setLoading(true);
    setError(null);
    try {
      await signInToExistingGoogleAccount(supabase);
      // Browser dialihkan ke Google; biarkan tombol tetap loading.
    } catch {
      setError("Gagal membuka masuk Google. Coba lagi.");
      setLoading(false);
    }
  }

  async function handleSignOut() {
    const supabase = requireSupabase();
    if (!supabase) return;

    setLoading(true);
    setError(null);
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) setError("Gagal keluar. Coba lagi.");
    } catch {
      setError("Gagal keluar. Coba lagi.");
    }
    setLoading(false);
  }

  const message = error ?? (available ? null : "Autentikasi belum tersedia");

  return (
    <div className={cn("flex flex-col items-end gap-1", className)}>
      {isAnonymous ? (
        <div className="flex min-w-0 flex-col items-end gap-1">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="max-w-[160px] truncate text-xs font-medium text-ink-muted sm:max-w-[220px]"
              title="Akun tamu"
            >
              Akun tamu
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleLinkIdentity}
              disabled={loading || !available}
            >
              Hubungkan Google
            </Button>
          </div>
          <button
            type="button"
            onClick={handleSignInExisting}
            disabled={loading || !available}
            className="text-[11px] font-medium text-brand-700 underline decoration-brand-200 underline-offset-2 transition hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Sudah punya akun? Masuk
          </button>
        </div>
      ) : email ? (
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="max-w-[140px] truncate text-xs font-medium text-ink-muted sm:max-w-[220px] lg:hidden xl:block xl:max-w-[100px]"
            title={email}
          >
            {email}
          </span>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleSignOut}
            disabled={loading || !available}
          >
            Keluar
          </Button>
        </div>
      ) : (
        <Button
          variant="primary"
          size="sm"
          onClick={handleSignIn}
          disabled={loading || !available}
        >
          Masuk dengan Google
        </Button>
      )}
      {message && (
        <span className="text-[11px] font-medium text-rose-700" role="alert">
          {message}
        </span>
      )}
    </div>
  );
}
