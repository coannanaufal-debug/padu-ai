import type { SupabaseClient } from "@supabase/supabase-js";

import type { Profile } from "@/lib/types";

/** Bentuk data lokal yang ikut disinkronkan (reviewOrder sengaja tidak ikut). */
export interface UserSyncState {
  profile: Profile | null;
  saved: string[];
  checklists: Record<string, string[]>;
}

const FK_VIOLATION = "23503";

/**
 * Dorong data lokal milik satu user ke Supabase.
 * Operasi per baris sengaja dipisah agar kegagalan FK (id opportunity tidak
 * ada di tabel opportunities) tidak menggagalkan seluruh sinkronisasi.
 */
export async function pushLocalToCloud(
  sb: SupabaseClient,
  userId: string,
  state: UserSyncState,
): Promise<void> {
  const now = new Date().toISOString();

  if (state.profile) {
    const { error } = await sb
      .from("profiles")
      .upsert(
        { user_id: userId, data: state.profile, updated_at: now },
        { onConflict: "user_id" },
      )
      .eq("user_id", userId);
    if (error) throw new Error("Gagal menyimpan profil ke cloud");
  } else {
    const { error } = await sb.from("profiles").delete().eq("user_id", userId);
    if (error) throw new Error("Gagal menghapus profil di cloud");
  }

  const savedResult = await sb
    .from("saved_opportunities")
    .select("opportunity_id")
    .eq("user_id", userId);
  if (savedResult.error) throw new Error("Gagal membaca saved di cloud");

  const remoteSaved: string[] = (savedResult.data ?? []).map(
    (row) => row.opportunity_id as string,
  );
  const toDeleteSaved = remoteSaved.filter((id) => !state.saved.includes(id));
  if (toDeleteSaved.length) {
    const { error } = await sb
      .from("saved_opportunities")
      .delete()
      .eq("user_id", userId)
      .in("opportunity_id", toDeleteSaved);
    if (error) throw new Error("Gagal menghapus saved di cloud");
  }

  const toInsertSaved = state.saved.filter((id) => !remoteSaved.includes(id));
  await Promise.all(
    toInsertSaved.map(async (opportunityId) => {
      const { error } = await sb
        .from("saved_opportunities")
        .upsert(
          { user_id: userId, opportunity_id: opportunityId },
          { onConflict: "user_id,opportunity_id" },
        )
        .eq("user_id", userId);
      // FK violation berarti id tidak ada di opportunities: lewati saja.
      if (error && error.code !== FK_VIOLATION) {
        throw new Error("Gagal menyimpan saved ke cloud");
      }
    }),
  );

  const checklistResult = await sb
    .from("document_checklist")
    .select("opportunity_id")
    .eq("user_id", userId);
  if (checklistResult.error) throw new Error("Gagal membaca checklist di cloud");

  const remoteChecklists: string[] = (checklistResult.data ?? []).map(
    (row) => row.opportunity_id as string,
  );
  const toDeleteChecklists = remoteChecklists.filter(
    (id) => !(id in state.checklists),
  );
  if (toDeleteChecklists.length) {
    const { error } = await sb
      .from("document_checklist")
      .delete()
      .eq("user_id", userId)
      .in("opportunity_id", toDeleteChecklists);
    if (error) throw new Error("Gagal menghapus checklist di cloud");
  }

  await Promise.all(
    Object.entries(state.checklists).map(async ([opportunityId, items]) => {
      const { error } = await sb
        .from("document_checklist")
        .upsert(
          {
            user_id: userId,
            opportunity_id: opportunityId,
            items,
            updated_at: now,
          },
          { onConflict: "user_id,opportunity_id" },
        )
        .eq("user_id", userId);
      // Sama seperti saved: id tanpa baris opportunities tidak bisa disimpan.
      if (error && error.code !== FK_VIOLATION) {
        throw new Error("Gagal menyimpan checklist ke cloud");
      }
    }),
  );
}

/**
 * Tarik data cloud milik satu user. `updatedAt` profil diambil dari kolom
 * `profiles.updated_at` supaya pemanggil bisa membandingkan versi lokal/cloud.
 */
export async function pullCloudToLocal(
  sb: SupabaseClient,
  userId: string,
): Promise<UserSyncState> {
  const [profileResult, savedResult, checklistResult] = await Promise.all([
    sb
      .from("profiles")
      .select("data, updated_at")
      .eq("user_id", userId)
      .maybeSingle(),
    sb.from("saved_opportunities").select("opportunity_id").eq("user_id", userId),
    sb
      .from("document_checklist")
      .select("opportunity_id, items")
      .eq("user_id", userId),
  ]);

  if (profileResult.error) throw new Error("Gagal membaca profil dari cloud");
  if (savedResult.error) throw new Error("Gagal membaca saved dari cloud");
  if (checklistResult.error) throw new Error("Gagal membaca checklist dari cloud");

  const row = profileResult.data;
  const rawProfile = row?.data;
  const profile: Profile | null =
    rawProfile && typeof rawProfile === "object"
      ? { ...(rawProfile as Profile), updatedAt: (row.updated_at as string) ?? (rawProfile as Profile).updatedAt }
      : null;

  const saved: string[] = (savedResult.data ?? []).map(
    (item) => item.opportunity_id as string,
  );

  const checklists: Record<string, string[]> = {};
  for (const item of checklistResult.data ?? []) {
    checklists[item.opportunity_id as string] = (item.items ?? []) as string[];
  }

  return { profile, saved, checklists };
}

/** Hapus semua data milik user di empat tabel user-scoped. */
export async function deleteCloudData(
  sb: SupabaseClient,
  userId: string,
): Promise<void> {
  const tables = [
    "profiles",
    "saved_opportunities",
    "document_checklist",
    "learning_plans",
  ] as const;

  await Promise.all(
    tables.map(async (table) => {
      const { error } = await sb.from(table).delete().eq("user_id", userId);
      if (error) throw new Error(`Gagal menghapus data ${table} di cloud`);
    }),
  );
}
