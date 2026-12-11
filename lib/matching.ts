import type {
  EconomicStatus,
  MatchResult,
  Opportunity,
  Profile,
  TargetLevel,
} from "./types";
import { daysUntil, englishLevel } from "./utils";
import { highSchoolAge, isHighSchoolProfile } from "./profile";

const WEIGHTS = {
  field: 25,
  country: 30,
  language: 20,
  academic: 25,
};

const ECONOMIC_LABELS: Record<EconomicStatus, string> = {
  kip: "KIP",
  dtks: "DTKS",
  sktm: "SKTM",
  tidak: "tidak ada",
};

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}

export function fieldMatches(profile: Profile, opportunity: Opportunity) {
  if (profile.targetFields.includes("Semua bidang")) return true;
  if (opportunity.fields.includes("Semua bidang")) return true;
  return opportunity.fields.some((field) => profile.targetFields.includes(field));
}

export function countryMatches(profile: Profile, opportunity: Opportunity) {
  if (profile.targetCountries.includes("Fleksibel")) return true;
  return profile.targetCountries.includes(opportunity.country);
}

interface PreferenceFeedback {
  fieldOk: boolean;
  countryOk: boolean;
  reasons: string[];
  cautions: string[];
}

/** Preferensi (bidang & negara) sama untuk jalur SMA maupun mahasiswa. */
function preferenceFeedback(
  profile: Profile,
  opportunity: Opportunity,
): PreferenceFeedback {
  const reasons: string[] = [];
  const cautions: string[] = [];

  const fieldOk = fieldMatches(profile, opportunity);
  if (fieldOk) {
    const matched = opportunity.fields.includes("Semua bidang")
      ? "semua bidang"
      : opportunity.fields
          .filter((field) => profile.targetFields.includes(field))
          .join(", ");
    reasons.push(`Bidang cocok: ${matched || "semua bidang"}`);
  } else {
    cautions.push(`Bidang di luar preferensi: ${opportunity.fields.join(", ")}`);
  }

  const countryOk = countryMatches(profile, opportunity);
  if (countryOk) {
    reasons.push(`Negara sesuai preferensi: ${opportunity.country}`);
  } else {
    cautions.push(`Negara di luar preferensi: ${opportunity.country}`);
  }

  return { fieldOk, countryOk, reasons, cautions };
}

function languageComponent(
  profile: Profile,
  opportunity: Opportunity,
): number {
  if (!opportunity.requirements.language) return WEIGHTS.language;
  const level = englishLevel(profile.englishTest, profile.englishScore);
  const min = opportunity.requirements.language.levelMin;
  if (level >= min + 1) return WEIGHTS.language;
  if (level >= min) return 17;
  if (level === 1) return 3;
  return 6;
}

function languageFeedback(
  profile: Profile,
  opportunity: Opportunity,
  reasons: string[],
  gaps: string[],
): void {
  const { language } = opportunity.requirements;
  const level = englishLevel(profile.englishTest, profile.englishScore);

  if (!language) {
    reasons.push("Tidak ada syarat skor bahasa khusus");
    return;
  }

  if (level < language.levelMin) {
    const current =
      profile.englishTest === "Belum ada"
        ? "belum ada skor"
        : `${profile.englishTest} ${profile.englishScore}`;
    gaps.push(`Butuh ${language.label}. Skor kamu: ${current}`);
  } else {
    reasons.push(`Skor bahasa memenuhi syarat ${language.label}`);
  }
}

function cycleCautions(
  opportunity: Opportunity,
  cautions: string[],
): boolean {
  const isClosed = opportunity.applicationStatus === "ditutup";
  if (isClosed) {
    cautions.push(
      "Siklus pendaftaran sudah ditutup; siapkan diri untuk siklus berikutnya",
    );
  }
  if (opportunity.applicationStatus === "perlu-cek") {
    cautions.push("Tanggal pendaftaran belum diumumkan resmi");
  }
  return isClosed;
}

function fundingFeedback(
  profile: Profile,
  opportunity: Opportunity,
  gaps: string[],
): void {
  if (profile.fundingNeed === "Penuh" && opportunity.funding === "Sebagian") {
    gaps.push("Pendanaan hanya sebagian, cek komponen biaya yang tertutup");
  }
}

function buildResult(
  profile: Profile,
  opportunity: Opportunity,
  parts: {
    blockers: string[];
    gaps: string[];
    cautions: string[];
    reasons: string[];
    fieldOk: boolean;
    countryOk: boolean;
    academic: number;
  },
): MatchResult {
  const { blockers, gaps, cautions, reasons, fieldOk, countryOk } = parts;
  const isClosed = cycleCautions(opportunity, cautions);

  const components = {
    field: fieldOk ? WEIGHTS.field : 6,
    country: countryOk ? WEIGHTS.country : 6,
    language: languageComponent(profile, opportunity),
    academic: parts.academic,
  };

  const score =
    components.field +
    components.country +
    components.language +
    components.academic;
  const status =
    blockers.length > 0
      ? "not-eligible"
      : gaps.length > 0
        ? "needs-action"
        : "eligible";

  // Label "Kuat" menyiratkan "kejar sekarang". Untuk program yang sudah tutup,
  // label itu menyesatkan, jadi diturunkan satu tingkat meski skornya tinggi.
  const rawLabel =
    status === "not-eligible"
      ? null
      : score >= 80
        ? "Kuat"
        : score >= 60
          ? "Cukup"
          : "Lemah";
  const label = isClosed && rawLabel === "Kuat" ? "Cukup" : rawLabel;

  return {
    status,
    label,
    score,
    reasons,
    gaps,
    cautions,
    blockers,
    components,
    daysLeft: daysUntil(opportunity.deadline),
    closed: isClosed,
  };
}

export function evaluateOpportunity(
  profile: Profile,
  opportunity: Opportunity,
): MatchResult {
  return isHighSchoolProfile(profile)
    ? evaluateHighSchool(profile, opportunity)
    : evaluateCollege(profile, opportunity);
}

function evaluateCollege(
  profile: Profile,
  opportunity: Opportunity,
): MatchResult {
  const { requirements } = opportunity;
  const isInternship = opportunity.category === "Magang";
  const gpaPreferenceFloor =
    Math.round((requirements.gpaMin - 0.3) * 100) / 100;
  const blockers: string[] = [];
  const gaps: string[] = [];
  const cautions: string[] = [];
  const reasons: string[] = [];
  const { fieldOk, countryOk, reasons: prefReasons, cautions: prefCautions } =
    preferenceFeedback(profile, opportunity);
  reasons.push(...prefReasons);
  cautions.push(...prefCautions);

  if (profile.gpa < requirements.gpaMin) {
    if (isInternship) {
      cautions.push(
        `IPK di bawah preferensi ${requirements.gpaMin.toFixed(2)}; CV dan portofolio ikut dinilai`,
      );
    } else {
      blockers.push(
        `IPK minimum ${requirements.gpaMin.toFixed(2)}, IPK kamu ${profile.gpa.toFixed(2)}`,
      );
    }
  }

  if (
    profile.semester < requirements.semesterMin ||
    profile.semester > requirements.semesterMax
  ) {
    blockers.push(
      `Dibuka untuk semester ${requirements.semesterMin}–${requirements.semesterMax}, kamu semester ${profile.semester}`,
    );
  }

  if (requirements.workYears > profile.workYears) {
    blockers.push(
      `Butuh ${requirements.workYears} tahun pengalaman kerja, kamu ${profile.workYears} tahun`,
    );
  }

  languageFeedback(profile, opportunity, reasons, gaps);
  fundingFeedback(profile, opportunity, gaps);

  if (requirements.nomination) {
    gaps.push("Butuh nominasi atau rekomendasi kampus");
    cautions.push("Seleksi dimulai dari kampus, bukan pendaftaran langsung");
  }

  if (profile.gpa >= requirements.gpaMin) {
    reasons.push(
      `IPK ${profile.gpa.toFixed(2)} memenuhi minimum ${requirements.gpaMin.toFixed(2)}`,
    );
  }

  if (isInternship) {
    reasons.push("Seleksi magang menilai CV, portofolio, dan pengalaman");
  }

  const academic = isInternship
    ? profile.gpa >= requirements.gpaMin
      ? WEIGHTS.academic
      : profile.gpa >= gpaPreferenceFloor
        ? 18
        : 10
    : profile.gpa >= requirements.gpaMin + 0.3
      ? WEIGHTS.academic
      : profile.gpa >= requirements.gpaMin
        ? 20
        : 0;

  return buildResult(profile, opportunity, {
    blockers,
    gaps,
    cautions,
    reasons,
    fieldOk,
    countryOk,
    academic,
  });
}

/**
 * Jalur SMA kelas 12.
 *
 * Syarat IPK, semester, dan pengalaman kerja tidak relevan dan tidak boleh
 * muncul sebagai blocker. Yang dinilai: rapor, peringkat kelas, usia, tahun
 * lulus, bukti ekonomi, IQ/SAT bila program memintanya, bahasa, dan preferensi.
 */
function evaluateHighSchool(
  profile: Profile,
  opportunity: Opportunity,
): MatchResult {
  const hs = opportunity.requirements.highSchool;
  const blockers: string[] = [];
  const gaps: string[] = [];
  const cautions: string[] = [];
  const reasons: string[] = [];
  const { fieldOk, countryOk, reasons: prefReasons, cautions: prefCautions } =
    preferenceFeedback(profile, opportunity);
  reasons.push(...prefReasons);
  cautions.push(...prefCautions);

  let academicBlocked = false;
  let academicGap = false;

  if (!hs?.open) {
    blockers.push("Program ini tidak membuka jalur untuk siswa SMA kelas 12");
    academicBlocked = true;
  } else {
    const hasRaporMin = typeof hs.raporMin === "number";
    const hasRankMax = typeof hs.classRankPercentMax === "number";
    const rapor =
      typeof profile.raporAvg === "number" ? profile.raporAvg : null;
    const rank =
      typeof profile.classRankPercent === "number"
        ? profile.classRankPercent
        : null;

    // Bila program menulis "rapor ≥ X atau peringkat top Y%", keduanya adalah
    // alternatif. Salah satu terpenuhi sudah cukup; keduanya gagal baru blocker.
    if (hasRaporMin && hasRankMax) {
      const raporPass = rapor !== null && rapor >= (hs.raporMin as number);
      const rankPass = rank !== null && rank <= (hs.classRankPercentMax as number);
      if (raporPass || rankPass) {
        if (raporPass) {
          reasons.push(
            `Rapor ${formatNumber(rapor as number)} memenuhi minimum ${hs.raporMin}`,
          );
        }
        if (rankPass) {
          reasons.push(
            `Peringkat top ${formatNumber(rank as number)}% memenuhi batas top ${hs.classRankPercentMax}%`,
          );
        }
      } else if (rapor !== null && rank !== null) {
        blockers.push(
          `Butuh rapor ≥${hs.raporMin} atau peringkat top ${hs.classRankPercentMax}%; rapor kamu ${formatNumber(rapor)}, peringkat top ${formatNumber(rank)}%`,
        );
        academicBlocked = true;
      } else {
        gaps.push(
          `Lengkapi rapor atau peringkat kelas: minimal ${hs.raporMin} atau top ${hs.classRankPercentMax}%`,
        );
        academicGap = true;
      }
    } else if (hasRaporMin) {
      if (rapor === null) {
        gaps.push(
          `Isi rata-rata rapor di profil untuk dicek (minimum ${hs.raporMin})`,
        );
        academicGap = true;
      } else if (rapor < (hs.raporMin as number)) {
        blockers.push(
          `Rapor rata-rata minimum ${hs.raporMin}, rapor kamu ${formatNumber(rapor)}`,
        );
        academicBlocked = true;
      } else {
        reasons.push(
          `Rapor ${formatNumber(rapor)} memenuhi minimum ${hs.raporMin}`,
        );
      }
    } else if (hasRankMax) {
      if (rank === null) {
        gaps.push(
          `Isi peringkat kelas di profil untuk dicek (top ${hs.classRankPercentMax}%)`,
        );
        academicGap = true;
      } else if (rank > (hs.classRankPercentMax as number)) {
        blockers.push(
          `Peringkat kelas harus top ${hs.classRankPercentMax}%, kamu top ${formatNumber(rank)}%`,
        );
        academicBlocked = true;
      } else {
        reasons.push(
          `Peringkat top ${formatNumber(rank)}% memenuhi batas top ${hs.classRankPercentMax}%`,
        );
      }
    }

    if (typeof hs.graduationYear === "number") {
      if (typeof profile.graduationYear !== "number") {
        gaps.push(`Isi tahun lulus di profil (program untuk lulusan ${hs.graduationYear})`);
        academicGap = true;
      } else if (profile.graduationYear !== hs.graduationYear) {
        blockers.push(
          `Program untuk lulusan ${hs.graduationYear}, tahun lulus kamu ${profile.graduationYear}`,
        );
        academicBlocked = true;
      } else {
        reasons.push(`Tahun lulus ${profile.graduationYear} sesuai`);
      }
    }

    if (typeof hs.ageMax === "number") {
      const age = highSchoolAge(profile);
      if (age === null) {
        gaps.push(`Isi tahun lahir di profil (batas usia ${hs.ageMax} tahun)`);
        academicGap = true;
      } else if (age > hs.ageMax) {
        blockers.push(
          `Batas usia ${hs.ageMax} tahun pada ${profile.startYear}, usia kamu ${age}`,
        );
        academicBlocked = true;
      } else {
        reasons.push(`Usia ${age} tahun memenuhi batas ${hs.ageMax} tahun`);
      }
    }

    if (hs.economicNeed && hs.economicNeed.length > 0) {
      const labels = hs.economicNeed
        .map((item) => ECONOMIC_LABELS[item])
        .join(" / ");
      const status = profile.economicNeed;
      if (!status || status === "tidak") {
        blockers.push(`Butuh bukti ekonomi ${labels}`);
        academicBlocked = true;
      } else if (hs.economicNeed.includes(status)) {
        reasons.push(`Bukti ekonomi ${ECONOMIC_LABELS[status]} memenuhi`);
      } else {
        blockers.push(
          `Bukti ekonomi harus ${labels}, yang kamu miliki ${ECONOMIC_LABELS[status]}`,
        );
        academicBlocked = true;
      }
    }

    if (typeof hs.iqMin === "number") {
      if (typeof profile.iqScore !== "number") {
        gaps.push(
          `Butuh skor IQ ≥${hs.iqMin}. Isi skor IQ di profil bila sudah tes resmi.`,
        );
        academicGap = true;
      } else if (profile.iqScore < hs.iqMin) {
        blockers.push(`Skor IQ minimum ${hs.iqMin}, skor kamu ${profile.iqScore}`);
        academicBlocked = true;
      } else {
        reasons.push(`Skor IQ ${profile.iqScore} memenuhi minimum ${hs.iqMin}`);
      }
    }

    if (typeof hs.satMin === "number") {
      if (typeof profile.satScore !== "number") {
        gaps.push(
          `Butuh skor SAT ≥${hs.satMin}. Isi skor SAT di profil bila sudah tes.`,
        );
        academicGap = true;
      } else if (profile.satScore < hs.satMin) {
        blockers.push(
          `Skor SAT minimum ${hs.satMin}, skor kamu ${profile.satScore}`,
        );
        academicBlocked = true;
      } else {
        reasons.push(`Skor SAT ${profile.satScore} memenuhi minimum ${hs.satMin}`);
      }
    }

    if (
      !hasRaporMin &&
      !hasRankMax &&
      typeof hs.graduationYear !== "number" &&
      typeof hs.ageMax !== "number" &&
      (!hs.economicNeed || hs.economicNeed.length === 0) &&
      typeof hs.iqMin !== "number" &&
      typeof hs.satMin !== "number"
    ) {
      reasons.push("Jalur SMA kelas 12 terbuka tanpa ambang angka khusus");
    }
  }

  languageFeedback(profile, opportunity, reasons, gaps);
  fundingFeedback(profile, opportunity, gaps);

  const academic = academicBlocked ? 0 : academicGap ? 15 : WEIGHTS.academic;

  return buildResult(profile, opportunity, {
    blockers,
    gaps,
    cautions,
    reasons,
    fieldOk,
    countryOk,
    academic,
  });
}

export function targetLevelMatches(
  profile: Profile,
  opportunity: Opportunity,
) {
  if (isHighSchoolProfile(profile)) {
    return Boolean(opportunity.requirements.highSchool?.open);
  }
  const target: TargetLevel = profile.targetLevel;
  if (target === "Exchange") return opportunity.type === "Exchange";
  return opportunity.levels.includes(target);
}

export function getMatches(profile: Profile, opportunities: Opportunity[]) {
  return opportunities
    .filter((opportunity) => targetLevelMatches(profile, opportunity))
    .map((opportunity) => ({
      opportunity,
      match: evaluateOpportunity(profile, opportunity),
    }))
    .sort((a, b) => {
      const order = { eligible: 0, "needs-action": 1, "not-eligible": 2 };
      // Program yang sudah tutup selalu di bawah yang masih bisa dilamar,
      // sekuat apa pun kecocokannya.
      const closedDiff =
        Number(Boolean(a.match.closed)) - Number(Boolean(b.match.closed));
      if (closedDiff !== 0) return closedDiff;
      const statusDiff = order[a.match.status] - order[b.match.status];
      if (statusDiff !== 0) return statusDiff;
      if (b.match.score !== a.match.score) return b.match.score - a.match.score;
      return a.match.daysLeft - b.match.daysLeft;
    });
}

/**
 * Hitungan untuk ringkasan dashboard.
 *
 * Program yang siklusnya sudah tutup TIDAK dihitung sebagai "layak": label itu
 * menyiratkan peluang yang bisa diambil sekarang, dan begitu pengguna membuka
 * halaman programnya ia akan menemukan tenggat yang sudah lewat. Program tutup
 * dihitung terpisah supaya bisa disebutkan dengan jujur.
 */
export function countMatches(results: ReturnType<typeof getMatches>) {
  const live = results.filter(({ match }) => !match.closed);
  const closed = results.length - live.length;
  return {
    eligible: live.filter(({ match }) => match.status === "eligible").length,
    needsAction: live.filter(({ match }) => match.status === "needs-action")
      .length,
    notEligible: live.filter(({ match }) => match.status === "not-eligible")
      .length,
    closed,
    total: results.length,
  };
}
