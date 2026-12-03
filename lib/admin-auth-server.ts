import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";

export class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export interface AdminContext {
  client: SupabaseClient;
  userId: string;
}

export async function requireAdmin(request: Request): Promise<AdminContext> {
  const authHeader = request.headers.get("authorization") ?? "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();

  if (!token) {
    throw new HttpError(401, "Autentikasi diperlukan.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!url || !key) {
    throw new HttpError(500, "Konfigurasi autentikasi server belum lengkap.");
  }

  const client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      headers: { Authorization: `Bearer ${token}` },
      fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
    },
  });

  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser(token);

  if (userError || !user) {
    throw new HttpError(401, "Sesi tidak valid atau telah berakhir.");
  }

  const { data: userRow, error: roleError } = await client
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (roleError || !userRow || userRow.role !== "admin") {
    throw new HttpError(403, "Akses ditolak: hanya admin yang diizinkan.");
  }

  return { client, userId: user.id };
}

export function handleAdminError(error: unknown): NextResponse {
  if (error instanceof HttpError) {
    return NextResponse.json({ error: error.message }, { status: error.status });
  }
  return NextResponse.json(
    { error: "Terjadi kesalahan pada server." },
    { status: 500 },
  );
}
