import type { Profile } from "./types";

/**
 * Profil lama tidak menyimpan `stage`. Semua pembacaan mode harus lewat helper
 * ini supaya profil lama tetap berjalan sebagai mahasiswa.
 */
export function isHighSchoolProfile(
  profile: Profile | null | undefined,
): boolean {
  return profile?.stage === "sma";
}

/**
 * Usia pada tahun mulai studi. Program seperti GKS-U dan Türkiye Bursları
 * memakai batas usia saat mendaftar; tahun mulai adalah perkiraan yang stabil
 * dan tidak berubah seiring waktu berjalan.
 */
export function highSchoolAge(profile: Profile): number | null {
  if (typeof profile.birthYear !== "number" || !profile.birthYear) return null;
  return profile.startYear - profile.birthYear;
}

export function highSchoolGradeLabel(profile: Profile): string {
  return profile.graduationYear
    ? `Kelas 12 · lulus ${profile.graduationYear}`
    : "Siswa SMA kelas 12";
}
