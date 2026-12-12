import { NextResponse } from "next/server";
import { handleAdminError, HttpError, requireAdmin } from "@/lib/admin-auth-server";

export const dynamic = "force-dynamic";

/** `data` dari jsonb tidak dijamin berbentuk objek atau berisi field yang benar. */
function asRecord(value: unknown): Record<string, unknown> {
  return value !== null &&
    typeof value === "object" &&
    !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function readString(data: Record<string, unknown>, key: string): string | null {
  const value = data[key];
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}

export async function GET(request: Request) {
  if (process.env.STATIC_EXPORT === "1") {
    return NextResponse.json(
      { error: "Tidak tersedia pada ekspor statis." },
      { status: 404 },
    );
  }
  try {
    const { client } = await requireAdmin(request);

    const { data, error } = await client
      .from("users")
      .select("id, email, full_name, role, created_at, origin")
      .order("created_at", { ascending: false })
      .limit(500);

    if (error) {
      throw new HttpError(500, "Gagal memuat daftar user.");
    }

    const { data: profileData, error: profileError } = await client
      .from("profiles")
      .select("user_id, updated_at, data");

    if (profileError) {
      throw new HttpError(500, "Gagal memuat profil user.");
    }

    type ProfileRow = {
      user_id: string;
      updated_at: string | null;
      data: unknown;
    };

    const profilesByUser = new Map<string, ProfileRow>();
    for (const row of (profileData ?? []) as ProfileRow[]) {
      if (row.user_id) profilesByUser.set(row.user_id, row);
    }

    const users = (
      (data ?? []) as Array<{
        id: string;
        email: string | null;
        full_name: string | null;
        role: string | null;
        created_at: string | null;
        origin: string | null;
      }>
    ).map((row) => {
      const profile = row.id ? profilesByUser.get(row.id) : undefined;
      const profileJson = asRecord(profile?.data);
      const stageValue = profileJson.stage;
      const stage = stageValue === "sma" || stageValue === "kuliah" ? stageValue : null;
      const targetFields = Array.isArray(profileJson.targetFields)
        ? profileJson.targetFields
            .filter((field): field is string => typeof field === "string")
            .map((field) => field.trim())
            .filter(Boolean)
            .slice(0, 3)
        : [];

      return {
        id: row.id,
        email: row.email ?? null,
        fullName: row.full_name ?? null,
        origin: row.origin ?? null,
        role: row.role ?? "user",
        createdAt: row.created_at ?? "",
        hasProfile: Boolean(profile),
        profileUpdatedAt: profile?.updated_at ?? null,
        stage,
        campus: readString(profileJson, stage === "sma" ? "schoolName" : "campus"),
        major: stage === "sma" ? null : readString(profileJson, "major"),
        targetFields,
      };
    });

    const summary = {
      total: users.length,
      filled: users.filter((user) => user.hasProfile).length,
    };

    return NextResponse.json({ users, summary });
  } catch (error) {
    return handleAdminError(error);
  }
}
