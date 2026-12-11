import { z } from "zod";
import { toOpportunity } from "@/lib/db/opportunities";
import { isValidIsoDay } from "@/lib/iso-date";
import type { ApplicationStatus, Opportunity } from "@/lib/types";

export type OpportunityStatus = "published" | "draft";

export interface AdminOpportunity extends Opportunity {
  status: OpportunityStatus;
  sortOrder: number;
  updatedAt?: string;
  verifiedBy?: string | null;
  /**
   * Nilai override mentah dari kolom `application_status`, atau null bila
   * status memang diturunkan dari tenggat. Dipisahkan dari
   * `Opportunity.applicationStatus` (yang sudah diturunkan) supaya form admin
   * tidak mengubah status otomatis menjadi override permanen setiap kali
   * disimpan.
   */
  applicationStatusOverride?: ApplicationStatus | null;
}

export interface VerificationLogEntry {
  id: number;
  opportunityId: string;
  changedBy: string | null;
  changedByLabel: string | null;
  changedAt: string;
  field: string;
  oldValue: string | null;
  newValue: string | null;
}

export const opportunityTypeSchema = z.enum([
  "Beasiswa",
  "Exchange",
  "Magang",
]);

export const opportunityCategorySchema = z.enum([
  "Beasiswa Nasional",
  "Beasiswa Internasional",
  "Beasiswa Swasta",
  "Exchange",
  "Magang",
]);

export const degreeLevelSchema = z.enum(["S1", "S2", "S3"]);
export const fundingSchema = z.enum(["Penuh", "Sebagian"]);
export const opportunityStatusSchema = z.enum(["published", "draft"]);
export const dataKindSchema = z.enum(["contoh", "resmi"]);

export const languageRequirementSchema = z.object({
  levelMin: z.union([z.literal(2), z.literal(3), z.literal(4)]),
  label: z.string().trim().min(1, "Label bahasa wajib diisi").max(120),
});

export const highSchoolCriteriaSchema = z.object({
  open: z.boolean(),
  raporMin: z.number().min(0).max(100).optional(),
  classRankPercentMax: z.number().min(1).max(100).optional(),
  ageMax: z.number().int().min(10).max(40).optional(),
  graduationYear: z.number().int().min(2026).max(2035).optional(),
  economicNeed: z.array(z.enum(["kip", "dtks", "sktm"])).max(3).optional(),
  iqMin: z.number().int().min(50).max(200).optional(),
  satMin: z.number().int().min(400).max(1600).optional(),
  note: z.string().trim().max(500).optional(),
});

export const opportunityRequirementsSchema = z
  .object({
    gpaMin: z.number().min(0).max(4),
    semesterMin: z.number().int().min(1).max(14),
    semesterMax: z.number().int().min(1).max(14),
    language: languageRequirementSchema.nullable(),
    nomination: z.boolean(),
    workYears: z.number().min(0).max(20),
    note: z.string().trim().max(500).optional(),
    highSchool: highSchoolCriteriaSchema.optional(),
  })
  .refine((val) => val.semesterMax >= val.semesterMin, {
    message: "Semester maksimal harus >= semester minimal",
    path: ["semesterMax"],
  });

export const opportunityRequirementsPatchSchema = z.object({
  gpaMin: z.number().min(0).max(4).optional(),
  semesterMin: z.number().int().min(1).max(14).optional(),
  semesterMax: z.number().int().min(1).max(14).optional(),
  language: languageRequirementSchema.nullable().optional(),
  nomination: z.boolean().optional(),
  workYears: z.number().min(0).max(20).optional(),
  note: z.string().trim().max(500).optional(),
  highSchool: highSchoolCriteriaSchema.optional(),
});

const httpUrlSchema = z
  .string()
  .trim()
  .url("URL sumber harus valid")
  .refine(
    (value) => value.startsWith("https://") || value.startsWith("http://"),
    "URL harus diawali http:// atau https://",
  );

const isoDateSchema = z
  .string()
  .trim()
  .refine(isValidIsoDay, "Format tanggal harus YYYY-MM-DD dan tanggalnya harus ada");

// Tenggat boleh kosong untuk data resmi: pengumuman resmi kadang menyatakan
// pendaftaran sudah ditutup tanpa menyebut tanggalnya. Karangan tanggal lebih
// berbahaya daripada tanggal kosong, jadi kosong adalah nilai yang sah.
const optionalDeadlineSchema = z
  .string()
  .trim()
  .max(10)
  .refine(
    (value) => value === "" || isValidIsoDay(value),
    "Format tanggal harus YYYY-MM-DD atau kosong",
  );

const applicationStatusSchema = z.enum(["buka", "ditutup", "perlu-cek"]);

export const opportunityCreateSchema = z.object({
  id: z
    .string()
    .trim()
    .min(2, "ID minimal 2 karakter")
    .max(100)
    .regex(/^[a-z0-9-]+$/, "ID hanya boleh huruf kecil, angka, dan tanda hubung"),
  title: z.string().trim().min(2, "Judul minimal 2 karakter").max(200),
  organizer: z.string().trim().min(1).max(200).default("Penyelenggara resmi"),
  type: opportunityTypeSchema,
  category: opportunityCategorySchema,
  country: z.string().trim().min(1).max(100).default("Indonesia"),
  flag: z.string().trim().min(1).max(16).default("🇮🇩"),
  levels: z.array(degreeLevelSchema).min(1).default(["S1"]),
  funding: fundingSchema.default("Penuh"),
  deadline: optionalDeadlineSchema.default(""),
  fields: z.array(z.string().trim().min(1)).default(["Semua bidang"]),
  summary: z.string().trim().min(5, "Ringkasan minimal 5 karakter").max(600),
  description: z.string().trim().max(4000).default(""),
  benefits: z.array(z.string().trim().min(1)).default([]),
  requirements: opportunityRequirementsSchema,
  documents: z
    .array(z.string().trim().min(1))
    .default(["CV / Resume", "Transkrip nilai"]),
  sourceUrl: httpUrlSchema,
  // Tanggal verifikasi boleh kosong: baris `contoh` memang tidak diverifikasi.
  verifiedAt: isoDateSchema.optional(),
  tags: z.array(z.string().trim().min(1)).default([]),
  featured: z.boolean().default(false),
  status: opportunityStatusSchema.default("draft"),
  sortOrder: z.number().int().min(0).max(10000).default(100),
  dataKind: dataKindSchema.default("contoh"),
  applicationStatus: applicationStatusSchema.nullable().optional(),
  nextCycle: z.string().trim().max(200).optional(),
});

export const opportunityPatchSchema = z.object({
  title: z.string().trim().min(2, "Judul minimal 2 karakter").max(200).optional(),
  organizer: z.string().trim().min(1).max(200).optional(),
  type: opportunityTypeSchema.optional(),
  category: opportunityCategorySchema.optional(),
  country: z.string().trim().min(1).max(100).optional(),
  flag: z.string().trim().min(1).max(16).optional(),
  levels: z.array(degreeLevelSchema).min(1).optional(),
  funding: fundingSchema.optional(),
  deadline: optionalDeadlineSchema.optional(),
  fields: z.array(z.string().trim().min(1)).optional(),
  summary: z.string().trim().min(5, "Ringkasan minimal 5 karakter").max(600).optional(),
  description: z.string().trim().max(4000).optional(),
  benefits: z.array(z.string().trim().min(1)).optional(),
  requirements: opportunityRequirementsPatchSchema.optional(),
  documents: z.array(z.string().trim().min(1)).optional(),
  sourceUrl: httpUrlSchema.optional(),
  // Nullable supaya admin bisa mengosongkan tanggal verifikasi.
  verifiedAt: isoDateSchema.nullable().optional(),
  tags: z.array(z.string().trim().min(1)).optional(),
  featured: z.boolean().optional(),
  status: opportunityStatusSchema.optional(),
  sortOrder: z.number().int().min(0).max(10000).optional(),
  dataKind: dataKindSchema.optional(),
  applicationStatus: applicationStatusSchema.nullable().optional(),
  nextCycle: z.string().trim().max(200).optional(),
});

export type OpportunityCreateInput = z.infer<typeof opportunityCreateSchema>;
export type OpportunityPatchInput = z.infer<typeof opportunityPatchSchema>;

export function toOpportunityRow(
  input: Partial<OpportunityCreateInput> | OpportunityPatchInput,
  verifiedBy?: string,
): Record<string, unknown> {
  const row: Record<string, unknown> = {};

  if ("id" in input && input.id !== undefined) row.id = input.id;
  if (input.title !== undefined) row.title = input.title;
  if (input.organizer !== undefined) row.organizer = input.organizer;
  if (input.type !== undefined) row.type = input.type;
  if (input.category !== undefined) row.category = input.category;
  if (input.country !== undefined) row.country = input.country;
  if (input.flag !== undefined) row.flag = input.flag;
  if (input.levels !== undefined) row.levels = input.levels;
  if (input.funding !== undefined) row.funding = input.funding;
  if (input.deadline !== undefined) row.deadline = input.deadline;
  if (input.fields !== undefined) row.fields = input.fields;
  if (input.summary !== undefined) row.summary = input.summary;
  if (input.description !== undefined) row.description = input.description;
  if (input.benefits !== undefined) row.benefits = input.benefits;
  if (input.requirements !== undefined) row.requirements = input.requirements;
  if (input.documents !== undefined) row.documents = input.documents;
  if (input.sourceUrl !== undefined) row.source_url = input.sourceUrl;
  if (input.verifiedAt !== undefined) row.verified_at = input.verifiedAt;
  if (input.tags !== undefined) row.tags = input.tags;
  if (input.featured !== undefined) row.featured = input.featured;
  if (input.status !== undefined) row.status = input.status;
  if (input.sortOrder !== undefined) row.sort_order = input.sortOrder;
  if (input.dataKind !== undefined) row.data_kind = input.dataKind;
  if (input.applicationStatus !== undefined) {
    row.application_status = input.applicationStatus;
  }
  if (input.nextCycle !== undefined) row.next_cycle = input.nextCycle;
  if (verifiedBy !== undefined) row.verified_by = verifiedBy;

  // Baris `contoh` tidak boleh membawa tanggal karangan. Tenggat dan tanggal
  // verifikasi wajib kosong, apa pun yang dikirim pemanggil — kalau tidak,
  // UI akan menampilkan label "Diverifikasi" untuk data yang tidak pernah
  // diverifikasi. `resmi` tidak diubah.
  //
  // DataKind yang tidak disebut memakai default skema/kolom (`contoh`). Itu
  // hanya berlaku untuk input lengkap (yang membawa `id`); patch tanpa
  // `dataKind` berarti "jangan ubah jenis data", jadi baris resmi tetap utuh.
  const effectiveDataKind =
    input.dataKind ?? ("id" in input && input.id !== undefined ? "contoh" : undefined);
  if (effectiveDataKind === "contoh") {
    row.deadline = "";
    row.verified_at = null;
  }

  return row;
}

export function toAdminOpportunity(
  row: Record<string, unknown>,
): AdminOpportunity {
  const base = toOpportunity(row);
  const status = row.status === "draft" ? "draft" : "published";
  const sortOrder =
    typeof row.sort_order === "number" && Number.isFinite(row.sort_order)
      ? row.sort_order
      : 0;
  const updatedAt =
    typeof row.updated_at === "string" ? row.updated_at : undefined;
  const verifiedBy =
    typeof row.verified_by === "string" ? row.verified_by : null;

  return {
    ...base,
    status,
    sortOrder,
    ...(updatedAt ? { updatedAt } : {}),
    verifiedBy,
    applicationStatusOverride: asStatus(row.application_status),
  };
}

function asStatus(value: unknown): ApplicationStatus | null {
  if (value === "buka" || value === "ditutup" || value === "perlu-cek") {
    return value;
  }
  return null;
}
