import type { OpportunityCategory } from "./types";

export type CategoryTone = "brand" | "emerald" | "amber" | "rose" | "slate" | "sky";

export const OPPORTUNITY_CATEGORIES: OpportunityCategory[] = [
  "Beasiswa Nasional",
  "Beasiswa Internasional",
  "Beasiswa Swasta",
  "Exchange",
  "Magang",
];

export const CATEGORY_META: Record<
  OpportunityCategory,
  { short: string; description: string; tone: CategoryTone }
> = {
  "Beasiswa Nasional": {
    short: "Nasional",
    description: "Beasiswa dari pemerintah, kampus, atau perusahaan di Indonesia.",
    tone: "emerald",
  },
  "Beasiswa Internasional": {
    short: "Internasional",
    description: "Beasiswa penuh atau sebagian untuk studi di luar negeri.",
    tone: "brand",
  },
  "Beasiswa Swasta": {
    short: "Swasta",
    description:
      "Beasiswa dari yayasan, organisasi kemasyarakatan, atau perusahaan swasta Indonesia.",
    tone: "rose",
  },
  Exchange: {
    short: "Exchange",
    description: "Pertukaran mahasiswa satu semester atau program jangka pendek.",
    tone: "sky",
  },
  Magang: {
    short: "Magang",
    description: "Magang bersertifikat di lembaga, BUMN, atau perusahaan.",
    tone: "amber",
  },
};

export function categoryLabel(category: OpportunityCategory) {
  return CATEGORY_META[category].short;
}
