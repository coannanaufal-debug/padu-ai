import { createClient } from "@supabase/supabase-js";
import { OPPORTUNITIES, getSeedOpportunities } from "@/lib/data";
import { applicationStatusFor } from "@/lib/application-status";
import type {
  ApplicationStatus,
  DataKind,
  DegreeLevel,
  EconomicStatus,
  Funding,
  HighSchoolCriteria,
  LanguageRequirement,
  Opportunity,
  OpportunityCategory,
  OpportunityRequirements,
  OpportunityType,
} from "@/lib/types";

export type OpportunitySource = "db" | "seed";

export interface OpportunitiesResult {
  opportunities: Opportunity[];
  source: OpportunitySource;
}

const OPPORTUNITY_TYPES: readonly OpportunityType[] = [
  "Beasiswa",
  "Exchange",
  "Magang",
];
const OPPORTUNITY_CATEGORIES: readonly OpportunityCategory[] = [
  "Beasiswa Nasional",
  "Beasiswa Internasional",
  "Beasiswa Swasta",
  "Exchange",
  "Magang",
];
const DEGREE_LEVELS: readonly DegreeLevel[] = ["S1", "S2", "S3"];
const FUNDINGS: readonly Funding[] = ["Penuh", "Sebagian"];
const LANGUAGE_LEVELS: readonly LanguageRequirement["levelMin"][] = [2, 3, 4];

function seedResult(): OpportunitiesResult {
  return { opportunities: getSeedOpportunities(), source: "seed" };
}

function asString(value: unknown): string {
  if (typeof value !== "string") throw new Error("Expected a string");
  return value;
}

function asOptionalString(value: unknown): string | undefined {
  if (value === null || value === undefined) return undefined;
  return asString(value);
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) {
    throw new Error("Expected an array of strings");
  }
  return value as string[];
}

function asNumber(value: unknown): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Expected a finite number");
  }
  return value;
}

function asBoolean(value: unknown): boolean {
  if (typeof value !== "boolean") throw new Error("Expected a boolean");
  return value;
}

function asOneOf<T>(value: unknown, allowed: readonly T[]): T {
  if (!allowed.some((item) => item === value)) {
    throw new Error("Unexpected enum value");
  }
  return value as T;
}

function asLanguage(value: unknown): LanguageRequirement | null {
  if (value === null || value === undefined) return null;
  if (typeof value !== "object" || Array.isArray(value)) {
    throw new Error("Expected a language requirement object");
  }
  const row = value as Record<string, unknown>;
  return {
    levelMin: asOneOf(row.levelMin, LANGUAGE_LEVELS),
    label: asString(row.label),
  };
}

const ECONOMIC_STATUSES: readonly Exclude<EconomicStatus, "tidak">[] = [
  "kip",
  "dtks",
  "sktm",
];

function asOptionalNumber(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  return value;
}

/**
 * Syarat SMA bersifat opsional. Baris lama tidak punya field ini dan harus
 * tetap terbaca; field yang bentuknya salah diabaikan alih-alih menjatuhkan
 * seluruh katalog.
 */
function asHighSchool(value: unknown): HighSchoolCriteria | undefined {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return undefined;
  }
  const row = value as Record<string, unknown>;
  const raporMin = asOptionalNumber(row.raporMin);
  const classRankPercentMax = asOptionalNumber(row.classRankPercentMax);
  const ageMax = asOptionalNumber(row.ageMax);
  const graduationYear = asOptionalNumber(row.graduationYear);
  const iqMin = asOptionalNumber(row.iqMin);
  const satMin = asOptionalNumber(row.satMin);
  const note = asOptionalString(row.note);
  const economicNeed = Array.isArray(row.economicNeed)
    ? row.economicNeed.filter(
        (item): item is Exclude<EconomicStatus, "tidak"> =>
          ECONOMIC_STATUSES.includes(item as Exclude<EconomicStatus, "tidak">),
      )
    : undefined;

  return {
    open: row.open === true,
    ...(raporMin !== undefined ? { raporMin } : {}),
    ...(classRankPercentMax !== undefined ? { classRankPercentMax } : {}),
    ...(ageMax !== undefined ? { ageMax } : {}),
    ...(graduationYear !== undefined ? { graduationYear } : {}),
    ...(economicNeed && economicNeed.length > 0 ? { economicNeed } : {}),
    ...(iqMin !== undefined ? { iqMin } : {}),
    ...(satMin !== undefined ? { satMin } : {}),
    ...(note !== undefined ? { note } : {}),
  };
}

function asRequirements(value: unknown): OpportunityRequirements {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Expected a requirements object");
  }
  const row = value as Record<string, unknown>;
  const note = asOptionalString(row.note);
  const highSchool = asHighSchool(row.highSchool);
  return {
    gpaMin: asNumber(row.gpaMin),
    semesterMin: asNumber(row.semesterMin),
    semesterMax: asNumber(row.semesterMax),
    language: asLanguage(row.language),
    nomination: asBoolean(row.nomination),
    workYears: asNumber(row.workYears),
    ...(note !== undefined ? { note } : {}),
    ...(highSchool !== undefined ? { highSchool } : {}),
  };
}

/** Map a Supabase `opportunities` row (snake_case) to the app's `Opportunity` type. */
export function toOpportunity(row: Record<string, unknown>): Opportunity {
  const featured = asOptionalBoolean(row.featured);
  const dataKind: DataKind = row.data_kind === "resmi" ? "resmi" : "contoh";
  // `deadline` dan `next_cycle` boleh NULL di database. Memakai asString akan
  // melempar error dan menggagalkan SELURUH katalog (fallback ke data contoh) —
  // satu kolom kosong tidak boleh menjatuhkan semuanya.
  const deadline = asOptionalString(row.deadline) ?? "";
  const override = asApplicationStatus(row.application_status);
  const applicationStatus = applicationStatusFor(deadline, dataKind, new Date(), override);
  const nextCycle = asOptionalString(row.next_cycle) ?? "";
  return {
    id: asString(row.id),
    title: asString(row.title),
    organizer: asString(row.organizer),
    type: asOneOf(row.type, OPPORTUNITY_TYPES),
    category: asOneOf(row.category, OPPORTUNITY_CATEGORIES),
    country: asString(row.country),
    flag: asString(row.flag),
    levels: asStringArray(row.levels).map((level) => asOneOf(level, DEGREE_LEVELS)),
    funding: asOneOf(row.funding, FUNDINGS),
    deadline,
    fields: asStringArray(row.fields),
    summary: asString(row.summary),
    description: asString(row.description),
    benefits: asStringArray(row.benefits),
    requirements: asRequirements(row.requirements),
    documents: asStringArray(row.documents),
    sourceUrl: asString(row.source_url),
    // `verified_at` boleh NULL (baris contoh tidak diverifikasi). Memakai
    // asString akan melempar error dan menjatuhkan seluruh katalog.
    verifiedAt: asOptionalString(row.verified_at) ?? "",
    tags: asStringArray(row.tags),
    ...(featured !== undefined ? { featured } : {}),
    dataKind,
    ...(applicationStatus !== undefined ? { applicationStatus } : {}),
    ...(nextCycle ? { nextCycle } : {}),
  };
}

function asApplicationStatus(
  value: unknown,
): Opportunity["applicationStatus"] | null {
  if (value === "buka" || value === "ditutup" || value === "perlu-cek") {
    return value;
  }
  return null;
}

function asOptionalBoolean(value: unknown): boolean | undefined {
  if (value === null || value === undefined) return undefined;
  return asBoolean(value);
}

/**
 * Fetch catalogue opportunities from Supabase when public env vars are present.
 * Any missing config, error, empty result, or bad row silently falls back to the
 * bundled seed data so callers never have to handle a rejection.
 *
 * Semua baris `published` diambil, apa pun `data_kind`-nya. Program resmi yang
 * siklusnya sudah tutup tetap terbit dengan label "Ditutup": menyembunyikannya
 * membuat pengguna tidak tahu program itu ada. Visibilitas hanya soal kolom
 * `status`; asal data hanya soal `data_kind`.
 *
 * Urutan: yang masih buka lebih dulu, lalu yang belum pasti, lalu yang sudah
 * ditutup. `sort_order` hanya penentu terakhir, supaya program yang bisa
 * dilamar hari ini tidak tenggelam di bawah program yang sudah tutup.
 */
export async function getOpportunities(): Promise<OpportunitiesResult> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return seedResult();

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        // Next.js meng-cache fetch default; admin edit harus langsung tampil.
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    });
    const { data, error } = await supabase
      .from("opportunities")
      .select("*")
      .eq("status", "published")
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return seedResult();

    // Konversi per baris: satu baris yang bentuknya rusak tidak boleh
    // menjatuhkan seluruh katalog. Kalau itu terjadi, semua pengguna
    // dialihkan ke data contoh tanpa penjelasan — kegagalan yang jauh lebih
    // besar daripada kehilangan satu program.
    const rows = data as unknown as Record<string, unknown>[];
    const opportunities: Opportunity[] = [];
    for (const row of rows) {
      try {
        opportunities.push(toOpportunity(row));
      } catch (rowError) {
        console.warn(
          `[opportunities] melewati baris rusak ${String(row.id ?? "?")}:`,
          rowError instanceof Error ? rowError.message : rowError,
        );
      }
    }
    opportunities.sort(compareForCatalogue);
    if (opportunities.length === 0) return seedResult();
    return { opportunities, source: "db" };
  } catch {
    return seedResult();
  }
}

const STATUS_ORDER: Record<ApplicationStatus, number> = {
  buka: 0,
  "perlu-cek": 1,
  ditutup: 2,
};

function compareForCatalogue(a: Opportunity, b: Opportunity): number {
  // Data contoh tidak punya status siklus; taruh setelah yang masih buka tapi
  // sebelum program resmi yang sudah tutup, karena tenggatnya ilustratif.
  const rank = (o: Opportunity): number => {
    if (o.applicationStatus) return STATUS_ORDER[o.applicationStatus];
    return o.dataKind === "resmi" ? 3 : 1;
  };
  const diff = rank(a) - rank(b);
  if (diff !== 0) return diff;
  return 0;
}

/**
 * Fetch a single published opportunity by ID from Supabase, falling back to
 * bundled seed data only when Supabase is unconfigured or unreachable.
 */
export async function getOpportunityById(
  id: string,
): Promise<{ opportunity: Opportunity | null; source: OpportunitySource }> {
  const seedMatch = getSeedOpportunities().find((item) => item.id === id) ?? null;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!url || !key) return { opportunity: seedMatch, source: "seed" };

  try {
    const supabase = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
      global: {
        fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }),
      },
    });
    const { data, error } = await supabase
      .from("opportunities")
      .select("*")
      .eq("id", id)
      .eq("status", "published")
      .maybeSingle();

    if (error) return { opportunity: seedMatch, source: "seed" };
    if (!data) return { opportunity: null, source: "db" };
    return {
      opportunity: toOpportunity(data as unknown as Record<string, unknown>),
      source: "db",
    };
  } catch {
    return { opportunity: seedMatch, source: "seed" };
  }
}
