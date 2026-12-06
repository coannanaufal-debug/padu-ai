import { NextResponse } from "next/server";
import { handleAdminError, HttpError, requireAdmin } from "@/lib/admin-auth-server";
import { checkCycleConsistency } from "@/lib/cycle-guard";
import {
  opportunityPatchSchema,
  opportunityRequirementsSchema,
  toAdminOpportunity,
  toOpportunityRow,
} from "@/lib/opportunity-schema";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return process.env.STATIC_EXPORT === "1" ? [{ id: "_static" }] : [];
}

function validId(id: string | undefined): string {
  const trimmed = id?.trim() ?? "";
  if (!trimmed || !/^[a-z0-9-]+$/i.test(trimmed)) {
    throw new HttpError(400, "ID peluang tidak valid.");
  }
  return trimmed;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { client, userId } = await requireAdmin(request);
    const { id: rawId } = await context.params;
    const id = validId(rawId);

    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      throw new HttpError(400, "Body JSON tidak valid.");
    }

    const parsed = opportunityPatchSchema.safeParse(body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      throw new HttpError(
        400,
        firstIssue?.message ?? "Data perubahan tidak valid.",
      );
    }

    const { data: existing, error: fetchError } = await client
      .from("opportunities")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (fetchError) {
      throw new HttpError(500, "Gagal memeriksa peluang.");
    }
    if (!existing) {
      throw new HttpError(404, "Peluang tidak ditemukan.");
    }

    const patchData = { ...parsed.data };
    if (patchData.requirements) {
      const existingReq =
        existing.requirements && typeof existing.requirements === "object"
          ? (existing.requirements as Record<string, unknown>)
          : {};
      const mergedReq = {
        ...existingReq,
        ...patchData.requirements,
      };
      const reqCheck = opportunityRequirementsSchema.safeParse(mergedReq);
      if (!reqCheck.success) {
        throw new HttpError(
          400,
          reqCheck.error.issues[0]?.message ?? "Syarat kelayakan tidak valid.",
        );
      }
      patchData.requirements = reqCheck.data;
    }

    const rowPatch = toOpportunityRow(patchData, userId);

    // Validasi gabungan: patch bisa hanya mengubah status, hanya tenggat, atau
    // keduanya. Yang diperiksa adalah hasil akhirnya, bukan isi patch.
    const merged = {
      deadline:
        patchData.deadline !== undefined
          ? patchData.deadline
          : typeof existing.deadline === "string"
            ? existing.deadline
            : "",
      applicationStatus:
        patchData.applicationStatus !== undefined
          ? patchData.applicationStatus
          : (existing.application_status as never),
      nextCycle:
        patchData.nextCycle !== undefined
          ? patchData.nextCycle
          : typeof existing.next_cycle === "string"
            ? existing.next_cycle
            : "",
    };

    const effectiveKind =
      patchData.dataKind !== undefined
        ? patchData.dataKind
        : typeof existing.data_kind === "string"
          ? existing.data_kind
          : "contoh";

    if (effectiveKind !== "contoh") {
      const problem = checkCycleConsistency(merged);
      if (problem) throw new HttpError(problem.status, problem.message);
    }

    const { data: updated, error: updateError } = await client
      .from("opportunities")
      .update(rowPatch)
      .eq("id", id)
      .select("*")
      .single();

    if (updateError || !updated) {
      throw new HttpError(500, "Gagal memperbarui peluang.");
    }

    return NextResponse.json({
      opportunity: toAdminOpportunity(
        updated as unknown as Record<string, unknown>,
      ),
    });
  } catch (error) {
    return handleAdminError(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { client } = await requireAdmin(request);
    const { id: rawId } = await context.params;
    const id = validId(rawId);

    const { data, error } = await client
      .from("opportunities")
      .delete()
      .eq("id", id)
      .select("id");

    if (error) {
      throw new HttpError(500, "Gagal menghapus peluang.");
    }
    if (!data || data.length === 0) {
      throw new HttpError(404, "Peluang tidak ditemukan.");
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleAdminError(error);
  }
}
