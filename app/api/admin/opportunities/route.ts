import { NextResponse } from "next/server";
import { handleAdminError, HttpError, requireAdmin } from "@/lib/admin-auth-server";
import { checkCycleConsistency } from "@/lib/cycle-guard";
import {
  opportunityCreateSchema,
  toAdminOpportunity,
  toOpportunityRow,
} from "@/lib/opportunity-schema";

export const dynamic =
  process.env.STATIC_EXPORT === "1" ? "force-static" : "force-dynamic";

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
      .from("opportunities")
      .select("*")
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error) {
      throw new HttpError(500, "Gagal memuat daftar peluang.");
    }

    const opportunities = (data ?? []).map((row) =>
      toAdminOpportunity(row as unknown as Record<string, unknown>),
    );

    return NextResponse.json({ opportunities });
  } catch (error) {
    return handleAdminError(error);
  }
}

export async function POST(request: Request) {
  try {
    const { client, userId } = await requireAdmin(request);

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      throw new HttpError(400, "Body JSON tidak valid.");
    }

    const parsed = opportunityCreateSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new HttpError(
        400,
        firstIssue?.message ?? "Data peluang tidak valid.",
      );
    }

    const row = toOpportunityRow(parsed.data, userId);

    if (parsed.data.dataKind !== "contoh") {
      const problem = checkCycleConsistency(parsed.data);
      if (problem) throw new HttpError(problem.status, problem.message);
    }

    const { data, error } = await client
      .from("opportunities")
      .insert(row)
      .select("*")
      .single();

    if (error) {
      if (error.code === "23505") {
        throw new HttpError(409, "ID peluang sudah digunakan.");
      }
      throw new HttpError(500, "Gagal menyimpan peluang baru.");
    }

    return NextResponse.json(
      {
        opportunity: toAdminOpportunity(
          data as unknown as Record<string, unknown>,
        ),
      },
      { status: 201 },
    );
  } catch (error) {
    return handleAdminError(error);
  }
}
