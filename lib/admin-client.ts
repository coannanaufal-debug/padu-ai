"use client";

import { getSupabaseBrowser } from "@/lib/supabase-browser";

export async function getAdminHeaders(): Promise<Record<string, string>> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return {};

  try {
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return {};
    return { Authorization: `Bearer ${token}` };
  } catch {
    return {};
  }
}

export async function isCurrentUserAdmin(): Promise<boolean> {
  const supabase = getSupabaseBrowser();
  if (!supabase) return false;

  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (!sessionData.session?.access_token) return false;

    const { data, error } = await supabase.rpc("is_admin");
    if (error) return false;
    return data === true;
  } catch {
    return false;
  }
}

export async function adminFetch<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  const url = path.startsWith("/") ? `${basePath}${path}` : path;
  const authHeaders = await getAdminHeaders();

  const headers = new Headers(init?.headers);
  for (const [k, v] of Object.entries(authHeaders)) {
    headers.set(k, v);
  }
  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(url, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const payload = (await response.json().catch(() => null)) as {
    error?: string;
    message?: string;
  } | null;

  if (!response.ok) {
    const msg =
      payload?.error ??
      payload?.message ??
      `Permintaan gagal (HTTP ${response.status})`;
    throw new Error(msg);
  }

  return payload as T;
}
