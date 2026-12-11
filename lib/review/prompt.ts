import type { Opportunity } from "@/lib/types";
import type {
  ReviewDocumentType,
  ReviewRequestBody,
  ReviewVerdict,
} from "./types";

export const REVIEW_SYSTEM_PROMPT = `Kamu adalah reviewer dokumen beasiswa untuk pelajar dan mahasiswa Indonesia.
Tugasmu menilai dokumen pendaftaran terhadap rubric program yang diberikan.

Aturan:
- Nilai HANYA berdasarkan isi dokumen yang dikirim. Jangan mengarang kutipan.
- Setiap kriteria harus menyertakan "evidence" berupa kutipan pendek (maksimal 30 kata) yang benar-benar ada di dokumen. Jika tidak ada bukti, evidence harus "tidak ditemukan di dokumen".
- Jangan menulis ulang seluruh dokumen. Beri catatan yang bisa langsung dipakai.
- Bahasa Indonesia, ringkas, tanpa pujian kosong.
- Jangan pernah menyebut bahwa kamu model AI atau menyebut nama model.

Balas HANYA dengan objek JSON, tanpa markdown, tanpa teks tambahan, dengan bentuk:
{
  "overall": "kuat" | "cukup" | "lemah",
  "summary": string (2–3 kalimat),
  "criteria": [
    {
      "key": string (kebab-case, mis. "motivasi"),
      "label": string (Bahasa Indonesia),
      "score": number (0–100),
      "verdict": "kuat" | "cukup" | "lemah",
      "evidence": string,
      "suggestion": string
    }
  ],
  "strengths": string[] (2–4 poin),
  "improvements": string[] (3–5 poin, prioritas dari yang paling penting),
  "note": string (catatan batasan analisis, mis. dokumen terpotong)
}`;

const DOCUMENT_TYPE_LABEL: Record<ReviewDocumentType, string> = {
  CV: "CV / riwayat hidup",
  Esai: "esai / motivation letter",
  Keduanya: "CV dan esai dalam satu dokumen",
};

function describeStage(profile: ReviewRequestBody["profile"]): string {
  if (profile.stage === "sma") {
    const age = profile.birthYear ? new Date().getFullYear() - profile.birthYear : null;
    return [
      "- Jalur: siswa SMA kelas 12 (belum kuliah).",
      profile.schoolName ? `- Sekolah: ${profile.schoolName}` : null,
      profile.graduationYear ? `- Tahun lulus: ${profile.graduationYear}` : null,
      typeof profile.raporAvg === "number"
        ? `- Rata-rata rapor: ${profile.raporAvg}`
        : null,
      typeof profile.classRankPercent === "number"
        ? `- Peringkat kelas: top ${profile.classRankPercent}%`
        : null,
      age ? `- Usia: sekitar ${age} tahun` : null,
      profile.economicNeed ? `- Bukti ekonomi: ${profile.economicNeed}` : null,
      typeof profile.iqScore === "number" ? `- Skor IQ: ${profile.iqScore}` : null,
      typeof profile.satScore === "number" ? `- Skor SAT: ${profile.satScore}` : null,
      "- JANGAN menilai IPK, semester, atau pengalaman kerja. Syarat itu tidak berlaku untuk jalur SMA.",
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    "- Jalur: mahasiswa.",
    profile.campus ? `- Kampus: ${profile.campus}` : null,
    profile.major ? `- Jurusan: ${profile.major}` : null,
    typeof profile.semester === "number" ? `- Semester: ${profile.semester}` : null,
    typeof profile.gpa === "number" ? `- IPK: ${profile.gpa}` : null,
    typeof profile.workYears === "number"
      ? `- Pengalaman kerja: ${profile.workYears} tahun`
      : null,
    profile.englishTest && profile.englishScore
      ? `- Skor bahasa: ${profile.englishTest} ${profile.englishScore}`
      : null,
  ]
    .filter(Boolean)
    .join("\n");
}

function describeOpportunity(opportunity: Opportunity): string {
  const { requirements } = opportunity;
  const lines: string[] = [
    `Program: ${opportunity.title}`,
    `Penyelenggara: ${opportunity.organizer}`,
    `Jenjang: ${opportunity.levels.join(", ")}`,
    `Bidang: ${opportunity.fields.join(", ")}`,
    "",
    `Ringkasan: ${opportunity.summary}`,
    "",
    "Deskripsi:",
    opportunity.description,
    "",
    "Dokumen yang diminta program:",
    ...(opportunity.documents.length > 0
      ? opportunity.documents.map((doc) => `- ${doc}`)
      : ["- Tidak dirinci"]),
    "",
    "Syarat formal program:",
    `- IPK minimum: ${requirements.gpaMin}`,
    `- Semester: ${requirements.semesterMin}–${requirements.semesterMax}`,
    `- Pengalaman kerja minimum: ${requirements.workYears} tahun`,
    `- Syarat bahasa: ${
      requirements.language?.label ?? "tidak ada syarat khusus"
    }`,
    requirements.nomination ? "- Butuh nominasi kampus" : null,
    requirements.note ? `- Catatan syarat: ${requirements.note}` : null,
  ].filter((line): line is string => line !== null);

  if (requirements.highSchool) {
    const hs = requirements.highSchool;
    lines.push("", "Syarat jalur SMA kelas 12:");
    lines.push(hs.open ? "- Jalur SMA dibuka" : "- Jalur SMA tidak dibuka");
    if (typeof hs.raporMin === "number") lines.push(`- Rapor minimum: ${hs.raporMin}`);
    if (typeof hs.classRankPercentMax === "number")
      lines.push(`- Peringkat maksimum: top ${hs.classRankPercentMax}%`);
    if (typeof hs.ageMax === "number")
      lines.push(`- Usia maksimum: ${hs.ageMax} tahun`);
    if (typeof hs.graduationYear === "number")
      lines.push(`- Tahun lulus yang diterima: ${hs.graduationYear}`);
    if (hs.economicNeed && hs.economicNeed.length > 0)
      lines.push(`- Bukti ekonomi: ${hs.economicNeed.join(", ")}`);
    if (typeof hs.iqMin === "number") lines.push(`- Skor IQ minimum: ${hs.iqMin}`);
    if (typeof hs.satMin === "number") lines.push(`- Skor SAT minimum: ${hs.satMin}`);
    if (hs.note) lines.push(`- Catatan: ${hs.note}`);
  }

  return lines.join("\n");
}

export interface PromptInput {
  opportunity: Opportunity;
  payload: ReviewRequestBody;
  document: {
    fileName: string;
    text: string;
    truncated: boolean;
  };
  notes?: string;
}

export function buildReviewMessages(input: PromptInput) {
  const { opportunity, payload, document, notes } = input;
  const profile = payload.profile;

  const rubricHint =
    profile.stage === "sma"
      ? `Rubric yang dipakai: kesesuaian dengan bidang ${opportunity.fields.join(
          "/",
        )}, kualitas bukti akademik (rapor/peringkat), motivasi, kontribusi, kejelasan rencana studi, dan kualitas penulisan. Nilai juga apakah dokumen menyebut bukti ekonomi bila program mensyaratkannya.`
      : `Rubric yang dipakai: kesesuaian dengan bidang ${opportunity.fields.join(
          "/",
        )}, kualitas bukti akademik (IPK/prestasi), motivasi, kontribusi, kejelasan rencana, dan kualitas penulisan.`;

  const user = [
    "PROGRAM YANG DITUJU",
    describeOpportunity(opportunity),
    "",
    "PROFIL PELAMAR",
    describeStage(profile),
    profile.targetFields && profile.targetFields.length > 0
      ? `- Bidang yang diincar: ${profile.targetFields.join(", ")}`
      : null,
    "",
    "JENIS DOKUMEN",
    DOCUMENT_TYPE_LABEL[payload.documentType],
    notes ? `\nCATATAN PELAMAR: ${notes}` : null,
    "",
    "RUBRIC",
    rubricHint,
    "",
    document.truncated
      ? `CATATAN: dokumen lebih panjang dari batas dan sudah dipotong. Nilai hanya bagian yang tersedia, dan sebutkan pemotongan ini di "note".`
      : "",
    "",
    `ISI DOKUMEN (${document.fileName})`,
    "<<<DOKUMEN",
    document.text,
    "DOKUMEN>>>",
    "",
    'Balas dengan JSON sesuai bentuk yang diminta. "criteria" berisi 4–6 komponen.',
  ]
    .filter((line): line is string => typeof line === "string" && line.length > 0)
    .join("\n");

  return [
    { role: "system" as const, content: REVIEW_SYSTEM_PROMPT },
    { role: "user" as const, content: user },
  ];
}

export function verdictFor(score: number): ReviewVerdict {
  if (score >= 75) return "kuat";
  if (score >= 55) return "cukup";
  return "lemah";
}
