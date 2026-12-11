"use client";

import type { Profile } from "@/lib/types";
import type { ReviewRequestBody } from "./types";

const CLIENT_ID_KEY = "padu.review.clientId.v1";

/** ID acak stabil per browser, dipakai untuk pembatas laju di server. */
export function reviewClientId(): string {
  if (typeof window === "undefined") return "server";
  try {
    const existing = window.localStorage.getItem(CLIENT_ID_KEY);
    if (existing && existing.length >= 8) return existing;
    const generated = `c_${crypto.randomUUID()}`;
    window.localStorage.setItem(CLIENT_ID_KEY, generated);
    return generated;
  } catch {
    return `c_${crypto.randomUUID()}`;
  }
}

/**
 * Ringkas profil menjadi payload yang dikirim ke API. Field yang tidak
 * relevan dengan jenjang tidak dikirim, supaya rubric tidak tercampur.
 */
export function reviewProfilePayload(
  profile: Profile | null,
  fallbackStage: "sma" | "kuliah",
): ReviewRequestBody["profile"] {
  if (!profile) {
    return { stage: fallbackStage, name: "Pelamar" };
  }

  const stage: "sma" | "kuliah" = profile.stage === "sma" ? "sma" : "kuliah";
  const base = {
    stage,
    name: profile.name || "Pelamar",
    targetFields: profile.targetFields ?? [],
    targetLevel: profile.targetLevel,
  };

  if (stage === "sma") {
    return {
      ...base,
      schoolName: profile.schoolName,
      graduationYear: profile.graduationYear,
      raporAvg: profile.raporAvg,
      classRankPercent: profile.classRankPercent ?? undefined,
      birthYear: profile.birthYear ?? undefined,
      economicNeed: profile.economicNeed,
      iqScore: profile.iqScore ?? undefined,
      satScore: profile.satScore ?? undefined,
    };
  }

  return {
    ...base,
    campus: profile.campus,
    major: profile.major,
    semester: profile.semester,
    gpa: profile.gpa,
    workYears: profile.workYears,
    englishTest: profile.englishTest,
    englishScore: profile.englishScore ?? undefined,
  };
}
