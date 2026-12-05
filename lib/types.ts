export type OpportunityType = "Beasiswa" | "Exchange" | "Magang";
export type OpportunityCategory =
  | "Beasiswa Nasional"
  | "Beasiswa Internasional"
  | "Beasiswa Swasta"
  | "Exchange"
  | "Magang";
export type Funding = "Penuh" | "Sebagian";
export type DegreeLevel = "S1" | "S2" | "S3";
export type EnglishTest = "IELTS" | "TOEFL iBT" | "Duolingo" | "Belum ada";
export type TargetLevel = "S1" | "S2" | "Exchange";
export type EligibilityStatus = "eligible" | "needs-action" | "not-eligible";
export type MatchLabel = "Kuat" | "Cukup" | "Lemah";
export type DataKind = "contoh" | "resmi";

/**
 * Status siklus pendaftaran sebuah program.
 * - `buka`        : tenggat belum lewat, pelamar bisa langsung mendaftar
 * - `ditutup`     : siklus sudah lewat, menunggu siklus berikutnya
 * - `perlu-cek`   : belum ada tanggal pasti di pengumuman resmi
 */
export type ApplicationStatus = "buka" | "ditutup" | "perlu-cek";

export interface LanguageRequirement {
  levelMin: 2 | 3 | 4;
  label: string;
}

export interface OpportunityRequirements {
  gpaMin: number;
  semesterMin: number;
  semesterMax: number;
  language: LanguageRequirement | null;
  nomination: boolean;
  workYears: number;
  note?: string;
}

export interface Opportunity {
  id: string;
  title: string;
  organizer: string;
  type: OpportunityType;
  category: OpportunityCategory;
  country: string;
  flag: string;
  levels: DegreeLevel[];
  funding: Funding;
  deadline: string;
  fields: string[];
  summary: string;
  description: string;
  benefits: string[];
  requirements: OpportunityRequirements;
  documents: string[];
  sourceUrl: string;
  verifiedAt: string;
  tags: string[];
  featured?: boolean;
  dataKind?: DataKind;
  /**
   * Status siklus pendaftaran, diturunkan dari `deadline` lewat
   * `applicationStatusOf`. Tidak pernah disimpan di database: tenggat adalah
   * satu-satunya sumber kebenaran, karena status yang disimpan terpisah bisa
   * berbeda dari kenyataan dan menyesatkan pengguna.
   */
  applicationStatus?: ApplicationStatus;
  /** Perkiraan siklus berikutnya, bila pengumuman menyebutnya. */
  nextCycle?: string;
}

export interface Profile {
  name: string;
  campus: string;
  major: string;
  semester: number;
  gpa: number;
  englishTest: EnglishTest;
  englishScore: number | null;
  workYears: number;
  targetCountries: string[];
  targetFields: string[];
  targetLevel: TargetLevel;
  fundingNeed: "Penuh" | "Sebagian" | "Fleksibel";
  startYear: 2027 | 2028;
  consent: boolean;
  updatedAt: string;
}

export interface MatchComponents {
  field: number;
  country: number;
  language: number;
  academic: number;
}

export interface MatchResult {
  status: EligibilityStatus;
  label: MatchLabel | null;
  score: number;
  reasons: string[];
  gaps: string[];
  cautions: string[];
  blockers: string[];
  components: MatchComponents;
  daysLeft: number;
  /** Siklus pendaftaran sudah ditutup; jangan ditampilkan sebagai peluang aktif. */
  closed?: boolean;
}

export interface RoadmapStep {
  id: string;
  title: string;
  detail: string;
  doneWhen: string;
  relatedGap?: string;
}

export interface RoadmapPhase {
  id: "fondasi" | "persiapan" | "final";
  title: string;
  window: string;
  goal: string;
  steps: RoadmapStep[];
}

export interface LearningRoadmap {
  opportunityId: string;
  opportunityTitle: string;
  generatedAt: string;
  phases: RoadmapPhase[];
  focusGaps: string[];
}

export interface ReviewOrder {
  opportunityId: string;
  documentType: "CV" | "Esai" | "Keduanya";
  fileName: string;
  notes: string;
  paid: boolean;
  submittedAt: string;
}
