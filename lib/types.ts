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
 * Tahap pendidikan pengguna. Profil lama tidak punya field ini; profil tanpa
 * `stage` diperlakukan sebagai mahasiswa agar perilakunya tidak berubah.
 */
export type ProfileStage = "sma" | "kuliah";

/** Bukti status ekonomi yang dipakai beasiswa berbasis kebutuhan. */
export type EconomicStatus = "kip" | "dtks" | "sktm" | "tidak";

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

/**
 * Syarat jalur SMA kelas 12. Disimpan di dalam `requirements` (JSONB) supaya
 * tidak perlu migrasi kolom baru. Program tanpa `highSchool.open` tidak masuk
 * hasil pencarian siswa SMA.
 */
export interface HighSchoolCriteria {
  open: boolean;
  /** Rata-rata rapor minimum, skala 0–100. */
  raporMin?: number;
  /** Peringkat kelas maksimum dalam persen, mis. 20 berarti top 20%. */
  classRankPercentMax?: number;
  /** Usia maksimum pada tahun mulai studi. */
  ageMax?: number;
  /** Tahun kelulusan yang diterima, mis. 2027 untuk kelas 12 tahun ajaran 2026/2027. */
  graduationYear?: number;
  /** Bukti ekonomi yang diterima. */
  economicNeed?: Exclude<EconomicStatus, "tidak">[];
  iqMin?: number;
  satMin?: number;
  note?: string;
}

export interface OpportunityRequirements {
  gpaMin: number;
  semesterMin: number;
  semesterMax: number;
  language: LanguageRequirement | null;
  nomination: boolean;
  workYears: number;
  note?: string;
  highSchool?: HighSchoolCriteria;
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
  /** Tidak ada pada profil lama; anggap "kuliah". */
  stage?: ProfileStage;

  // --- Jalur SMA kelas 12 ---
  schoolName?: string;
  graduationYear?: number;
  /** Rata-rata rapor semester 1–4, skala 0–100. */
  raporAvg?: number;
  /** Peringkat kelas dalam persen (top X%). Null bila belum diisi. */
  classRankPercent?: number | null;
  birthYear?: number | null;
  economicNeed?: EconomicStatus;
  iqScore?: number | null;
  satScore?: number | null;

  // --- Jalur mahasiswa ---
  campus: string;
  major: string;
  semester: number;
  gpa: number;
  workYears: number;

  englishTest: EnglishTest;
  englishScore: number | null;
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
