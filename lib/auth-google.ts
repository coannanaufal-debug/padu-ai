import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Pindah dari sesi tamu ke akun Google yang sudah ada.
 *
 * `linkIdentity()` tidak bisa dipakai di sini: Supabase menolaknya dengan
 * `identity_already_exists` bila akun Google sudah terikat ke user lain.
 * Sesi anonim harus dilepas dulu, lalu OAuth dijalankan sebagai masuk biasa.
 */
export async function signInToExistingGoogleAccount(
  supabase: SupabaseClient,
): Promise<void> {
  // `local` supaya sesi di perangkat / tab lain tidak ikut terputus.
  const { error: signOutError } = await supabase.auth.signOut({
    scope: "local",
  });
  if (signOutError) throw signOutError;

  const { error: signInError } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
      // Paksa pemilih akun muncul, jangan diam-diam pakai sesi Google terakhir.
      queryParams: { prompt: "select_account" },
    },
  });
  if (signInError) throw signInError;
}
