import { createClient } from "@supabase/supabase-js";
import { OPPORTUNITIES } from "@/lib/data";
import type {
  DataKind,
  DegreeLevel,
  Funding,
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
  return { opportunities: OPPORTUNITIES, source: "seed" };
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

function asRequirements(value: unknown): OpportunityRequirements {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new Error("Expected a requirements object");
  }
  const row = value as Record<string, unknown>;
  const note = asOptionalString(row.note);
  return {
    gpaMin: asNumber(row.gpaMin),
    semesterMin: asNumber(row.semesterMin),
    semesterMax: asNumber(row.semesterMax),
    language: asLanguage(row.language),
    nomination: asBoolean(row.nomination),
    workYears: asNumber(row.workYears),
    ...(note !== undefined ? { note } : {}),
  };
}

/** Map a Supabase `opportunities` row (snake_case) to the app's `Opportunity` type. */
export function toOpportunity(row: Record<string, unknown>): Opportunity {
  const featured = asOptionalBoolean(row.featured);
  const dataKind: DataKind = row.data_kind === "resmi" ? "resmi" : "contoh";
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
    deadline: asString(row.deadline),
    fields: asStringArray(row.fields),
    summary: asString(row.summary),
    description: asString(row.description),
    benefits: asStringArray(row.benefits),
    requirements: asRequirements(row.requirements),
    documents: asStringArray(row.documents),
    sourceUrl: asString(row.source_url),
    verifiedAt: asString(row.verified_at),
    tags: asStringArray(row.tags),
    ...(featured !== undefined ? { featured } : {}),
    dataKind,
  };
}

function asOptionalBoolean(value: unknown): boolean | undefined {
  if (value === null || value === undefined) return undefined;
  return asBoolean(value);
}

/**
 * Fetch published opportunities from Supabase when public env vars are present.
 * Any missing config, error, empty result, or bad row silently falls back to the
 * bundled seed data so callers never have to handle a rejection.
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

    const rows = data as unknown as Record<string, unknown>[];
    const opportunities = rows.map((row) => toOpportunity(row));
    if (opportunities.length === 0) return seedResult();
    return { opportunities, source: "db" };
  } catch {
    return seedResult();
  }
}

/**
 * Fetch a single published opportunity by ID from Supabase, falling back to
 * bundled seed data only when Supabase is unconfigured or unreachable.
 */
export async function getOpportunityById(
  id: string,
): Promise<{ opportunity: Opportunity | null; source: OpportunitySource }> {
  const seedMatch = OPPORTUNITIES.find((item) => item.id === id) ?? null;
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
