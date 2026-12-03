"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { getSupabaseBrowser } from "@/lib/supabase-browser";
import { cn } from "@/lib/utils";

type AuthUser = { email: string };

export function AuthButton({ className }: { className?: string }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setAvailable(false);
      return;
    }

    let active = true;

    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        const email = data.user?.email ?? null;
        setUser(email ? { email } : null);
      })
      .catch(() => {
        if (active) setError("Gagal memuat status masuk.");
      });

    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      const email = session?.user?.email ?? null;
      setUser(email ? { email } : null);
    });

    return () => {
      active = false;
      data.subscription.unsubscribe();
    };
  }, []);

  async function handleSignIn() {
    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setError("Autentikasi belum tersedia");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const { error: signInError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/auth/callback` },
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

  async function handleSignOut() {
    const supabase = getSupabaseBrowser();
    if (!supabase) {
      setError("Autentikasi belum tersedia");
      return;
    }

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
      {user ? (
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="max-w-[160px] truncate text-xs font-medium text-ink-muted sm:max-w-[220px]"
            title={user.email}
          >
            {user.email}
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
