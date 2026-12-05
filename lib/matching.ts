import type {
  MatchResult,
  Opportunity,
  Profile,
  TargetLevel,
} from "./types";
import { daysUntil, englishLevel } from "./utils";

const WEIGHTS = {
  field: 25,
  country: 30,
  language: 20,
  academic: 25,
};

export function fieldMatches(profile: Profile, opportunity: Opportunity) {
  if (profile.targetFields.includes("Semua bidang")) return true;
  if (opportunity.fields.includes("Semua bidang")) return true;
  return opportunity.fields.some((field) => profile.targetFields.includes(field));
}

export function countryMatches(profile: Profile, opportunity: Opportunity) {
  if (profile.targetCountries.includes("Fleksibel")) return true;
  return profile.targetCountries.includes(opportunity.country);
}

export function evaluateOpportunity(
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

  const level = englishLevel(profile.englishTest, profile.englishScore);

  if (requirements.language && level < requirements.language.levelMin) {
    const current =
      profile.englishTest === "Belum ada"
        ? "belum ada skor"
        : `${profile.englishTest} ${profile.englishScore}`;
    gaps.push(`Butuh ${requirements.language.label}. Skor kamu: ${current}`);
  }

  if (requirements.nomination) {
    gaps.push("Butuh nominasi atau rekomendasi kampus");
  }

  if (profile.fundingNeed === "Penuh" && opportunity.funding === "Sebagian") {
    gaps.push("Pendanaan hanya sebagian, cek komponen biaya yang tertutup");
  }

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

  if (!requirements.language) {
    reasons.push("Tidak ada syarat skor bahasa khusus");
  } else if (level >= requirements.language.levelMin) {
    reasons.push(
      `Skor bahasa memenuhi syarat ${requirements.language.label}`,
    );
  }

  if (profile.gpa >= requirements.gpaMin) {
    reasons.push(
      `IPK ${profile.gpa.toFixed(2)} memenuhi minimum ${requirements.gpaMin.toFixed(2)}`,
    );
  }

  if (isInternship) {
    reasons.push("Seleksi magang menilai CV, portofolio, dan pengalaman");
  }

  if (requirements.nomination) {
    cautions.push("Seleksi dimulai dari kampus, bukan pendaftaran langsung");
  }

  // Program yang siklusnya sudah tutup tidak boleh tampak seperti peluang yang
  // bisa dikejar sekarang. Skor kecocokan tetap dihitung (berguna untuk
  // membandingkan program), tetapi statusnya diberi peringatan eksplisit.
  const isClosed = opportunity.applicationStatus === "ditutup";
  if (isClosed) {
    cautions.push(
      "Siklus pendaftaran sudah ditutup; siapkan diri untuk siklus berikutnya",
    );
  }
  if (opportunity.applicationStatus === "perlu-cek") {
    cautions.push("Tanggal pendaftaran belum diumumkan resmi");
  }

  const components = {
    field: fieldOk ? WEIGHTS.field : 6,
    country: countryOk ? WEIGHTS.country : 6,
    language: requirements.language
      ? level >= requirements.language.levelMin + 1
        ? WEIGHTS.language
        : level >= requirements.language.levelMin
          ? 17
          : level === 1
            ? 3
            : 6
      : WEIGHTS.language,
    academic: isInternship
      ? profile.gpa >= requirements.gpaMin
        ? WEIGHTS.academic
        : profile.gpa >= gpaPreferenceFloor
          ? 18
          : 10
      : profile.gpa >= requirements.gpaMin + 0.3
        ? WEIGHTS.academic
        : profile.gpa >= requirements.gpaMin
          ? 20
          : 0,
  };

  const score = components.field + components.country + components.language + components.academic;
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
  const label =
    isClosed && rawLabel === "Kuat"
      ? "Cukup"
      : rawLabel;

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

export function targetLevelMatches(
  profile: Profile,
  opportunity: Opportunity,
) {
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
      const closedDiff = Number(Boolean(a.match.closed)) - Number(Boolean(b.match.closed));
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
 * halamannya ia akan menemukan tenggat yang sudah lewat. Program tutup dihitung
 * terpisah supaya bisa disebutkan dengan jujur.
 */
export function countMatches(
  results: ReturnType<typeof getMatches>,
) {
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
