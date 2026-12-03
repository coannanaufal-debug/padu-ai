import { NextResponse } from "next/server";
import { handleAdminError, HttpError, requireAdmin } from "@/lib/admin-auth-server";
import type { VerificationLogEntry } from "@/lib/opportunity-schema";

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
    const { searchParams } = new URL(request.url);
    const opportunityId = searchParams.get("opportunityId")?.trim();

    let query = client
      .from("verification_logs")
      .select("id, opportunity_id, changed_by, changed_at, field, old_value, new_value")
      .order("changed_at", { ascending: false })
      .limit(50);

    if (opportunityId) {
      query = query.eq("opportunity_id", opportunityId);
    }

    const { data, error } = await query;

    if (error) {
      throw new HttpError(500, "Gagal memuat riwayat verifikasi.");
    }

    const rows = (data ?? []) as Array<{
      id: number;
      opportunity_id: string | null;
      changed_by: string | null;
      changed_at: string;
      field: string | null;
      old_value: string | null;
      new_value: string | null;
    }>;

    const actorIds = Array.from(
      new Set(rows.map((r) => r.changed_by).filter((v): v is string => Boolean(v))),
    );

    const actorLabels = new Map<string, string>();
    if (actorIds.length > 0) {
      const { data: actors } = await client
        .from("users")
        .select("id, full_name, email")
        .in("id", actorIds);
      for (const actor of actors ?? []) {
        const label =
          (actor.full_name && actor.full_name.trim()) ||
          actor.email ||
          actor.id;
        actorLabels.set(actor.id, label);
      }
    }

    const logs: VerificationLogEntry[] = rows.map((row) => ({
      id: row.id,
      opportunityId: row.opportunity_id ?? "",
      changedBy: row.changed_by,
      changedByLabel: row.changed_by
        ? actorLabels.get(row.changed_by) ?? row.changed_by
        : "Sistem",
      changedAt: row.changed_at,
      field: row.field ?? "record",
      oldValue: row.old_value,
      newValue: row.new_value,
    }));

    return NextResponse.json({ logs });
  } catch (error) {
    return handleAdminError(error);
  }
}
