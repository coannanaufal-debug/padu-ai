import type {
  LearningRoadmap,
  MatchResult,
  Opportunity,
  Profile,
  RoadmapPhase,
  RoadmapStep,
} from "./types";

type PhaseId = RoadmapPhase["id"];

interface StepDraft extends Omit<RoadmapStep, "id"> {
  key: string;
}

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

const DOC_KEYWORDS: Record<Opportunity["type"], string[]> = {
  Beasiswa: [
    "esai",
    "motivation",
    "personal statement",
    "rencana studi",
    "rekomendasi",
    "ijazah",
    "transkrip",
    "bahasa",
  ],
  Exchange: ["transkrip", "bahasa", "rekomendasi", "esai", "izin"],
  Magang: ["cv", "portofolio", "transkrip", "aktif kuliah", "rekomendasi"],
};

function formatDeadline(iso: string): string {
  // Pengumuman resmi bisa tidak menyebut tanggal sama sekali. Dalam keadaan
  // itu kita tidak mengarang tanggal; kalimatnya menunjuk ke pengumuman.
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso.trim())) return "belum diumumkan resmi";
  const parts = iso.split("-").map((part) => Number(part));
  const year = parts[0];
  const month = parts[1];
  const day = parts[2];
  if (!year || !month || !day || month < 1 || month > 12) return iso;
  return `${day} ${MONTHS[month - 1]} ${year}`;
}

function currentEnglish(profile: Profile): string {
  if (profile.englishTest === "Belum ada" || profile.englishScore === null) {
    return "belum ada skor";
  }
  return `${profile.englishTest} ${profile.englishScore}`;
}

function priorityDocuments(opportunity: Opportunity): string[] {
  const selected: string[] = [];
  const add = (document: string) => {
    if (selected.length < 3 && !selected.includes(document)) {
      selected.push(document);
    }
  };

  DOC_KEYWORDS[opportunity.type].forEach((keyword) => {
    opportunity.documents.forEach((document) => {
      if (document.toLowerCase().includes(keyword)) add(document);
    });
  });

  opportunity.documents.forEach(add);
  return selected;
}

function mentionsSksConversion(opportunity: Opportunity): boolean {
  const corpus = [
    opportunity.summary,
    opportunity.description,
    ...opportunity.benefits,
    ...opportunity.documents,
    ...opportunity.tags,
    opportunity.requirements.note ?? "",
  ]
    .join(" ")
    .toLowerCase();

  return (
    corpus.includes("konversi sks") ||
    corpus.includes("pengakuan sks") ||
    corpus.includes("transfer sks")
  );
}

function step(
  key: string,
  title: string,
  detail: string,
  doneWhen: string,
  relatedGap?: string,
): StepDraft {
  return { key, title, detail, doneWhen, relatedGap };
}

export function buildRoadmap(
  profile: Profile,
  opportunity: Opportunity,
  match: MatchResult,
): LearningRoadmap {
  const { requirements } = opportunity;
  const isSma = profile.stage === "sma";
  const highSchool = requirements.highSchool;
  const deadline = formatDeadline(opportunity.deadline);
  const documents = priorityDocuments(opportunity);
  const documentCount = documents.length;
  const documentList =
    documents.length > 0
      ? documents.join(", ")
      : "transkrip nilai, CV, dan surat motivasi";
  const fieldFocus = opportunity.fields.includes("Semua bidang")
    ? "semua bidang"
    : opportunity.fields.slice(0, 2).join(", ");

  const languageGap = requirements.language
    ? match.gaps.find((gap) => gap.includes(requirements.language!.label))
    : undefined;
  const nominationGap = match.gaps.find((gap) => /nominasi/i.test(gap));
  const fundingGap = match.gaps.find((gap) => /pendanaan|biaya/i.test(gap));
  const gpaNote = isSma
    ? undefined
    : [...match.blockers, ...match.cautions].find((note) => /ipk/i.test(note));
  const semesterNote = isSma
    ? undefined
    : match.blockers.find((note) => /semester/i.test(note));
  const highSchoolGap = isSma
    ? match.gaps.find((note) =>
        /rapor|peringkat|usia|ekonomi|skor iq|skor sat|tahun lulus/i.test(note),
      )
    : undefined;
  const hasSksConversion = mentionsSksConversion(opportunity);

  const requirementSummary = isSma
    ? [
        typeof highSchool?.raporMin === "number"
          ? `rapor rata-rata minimal ${highSchool.raporMin}`
          : null,
        typeof highSchool?.classRankPercentMax === "number"
          ? `peringkat top ${highSchool.classRankPercentMax}%`
          : null,
        typeof highSchool?.ageMax === "number"
          ? `usia maksimal ${highSchool.ageMax} tahun`
          : null,
        typeof highSchool?.graduationYear === "number"
          ? `lulusan ${highSchool.graduationYear}`
          : null,
        typeof highSchool?.iqMin === "number"
          ? `skor IQ minimal ${highSchool.iqMin}`
          : null,
        typeof highSchool?.satMin === "number"
          ? `skor SAT minimal ${highSchool.satMin}`
          : null,
        highSchool?.economicNeed?.length
          ? `bukti ekonomi ${highSchool.economicNeed
              .map((item) => item.toUpperCase())
              .join("/")}`
          : null,
        requirements.language
          ? `skor bahasa ${requirements.language.label}`
          : "tanpa skor bahasa khusus",
      ]
        .filter(Boolean)
        .join(", ")
    : `IPK minimum ${requirements.gpaMin.toFixed(
        2,
      )}, semester ${requirements.semesterMin}–${requirements.semesterMax}, ${
        requirements.language
          ? `skor bahasa ${requirements.language.label}`
          : "tanpa skor bahasa khusus"
      }${requirements.nomination ? ", dan nominasi kampus" : ""}`;

  const fondasi: StepDraft[] = [
    step(
      "syarat",
      "Petakan syarat dan tenggat",
      `Program ${opportunity.organizer} menetapkan ${requirementSummary}. Tenggat program ${deadline}. Tandai mana yang sudah terpenuhi.`,
      "Daftar syarat tertulis lengkap dan setiap baris punya status: terpenuhi, perlu tindakan, atau belum bisa diubah.",
    ),
  ];

  if (opportunity.type === "Beasiswa") {
    fondasi.push(
      step(
        "tema-esai",
        "Tentukan tema esai dan rencana studi",
        `Ambil satu pengalaman dari ${isSma ? "peminatan" : "jurusan"} ${profile.major} yang tersambung dengan tujuan ${opportunity.title}. Tulis kerangka: motivasi, kontribusi yang bisa kamu berikan, dan rencana setelah lulus.`,
        "Kerangka esai dan rencana studi satu halaman selesai dan sudah dibaca satu orang.",
      ),
    );
  } else if (opportunity.type === "Exchange") {
    fondasi.push(
      step(
        "alur-kampus",
        "Pelajari alur seleksi internal kampus",
        `Cek kuota, syarat internal, dan tenggat seleksi kampus untuk ${opportunity.title}. Tenggat internal biasanya lebih awal dari ${deadline}; catat nama kontak kantor internasional.`,
        "Alur, kuota, dan tenggat internal kampus tercatat, dan satu nama kontak kantor internasional sudah didapat.",
      ),
    );
  } else {
    fondasi.push(
      step(
        "cv",
        "Rapikan CV satu halaman",
        `Tulis ulang CV dengan 3 pengalaman paling relevan untuk ${fieldFocus}. Pakai pola: aksi yang kamu lakukan, alat yang dipakai, dan hasil yang bisa diukur.`,
        "CV satu halaman selesai dan memuat 3 pengalaman dengan hasil terukur.",
      ),
    );
  }

  if (languageGap && requirements.language) {
    fondasi.push(
      step(
        "bahasa",
        `Ambil tes bahasa dengan target ${requirements.language.label}`,
        `Target resmi program: ${requirements.language.label}. Skor kamu sekarang ${currentEnglish(
          profile,
        )}. Pilih tanggal tes seawal mungkin, idealnya 8 minggu sebelum tenggat ${deadline}, supaya ada ruang untuk mengulang.`,
        `Sertifikat dengan skor memenuhi ${requirements.language.label} sudah diunggah ke pendaftaran.`,
        languageGap,
      ),
    );
  }

  if (highSchoolGap) {
    fondasi.push(
      step(
        "syarat-sma",
        "Lengkapi syarat khusus jalur SMA",
        `Syarat yang belum lengkap: ${highSchoolGap}. Lengkapi data di profil bila hanya belum diisi; bila memang belum memenuhi (mis. skor IQ/SAT atau bukti ekonomi), catat tanggal tes atau pengurusan dokumen yang paling realistis sebelum tenggat ${deadline}.`,
        "Setiap syarat khusus sudah terpenuhi atau punya tanggal penyelesaian yang jelas.",
        highSchoolGap,
      ),
    );
  }

  if (gpaNote) {
    fondasi.push(
      step(
        "ipk",
        "Konsultasi dosen wali soal IPK",
        `IPK kamu ${profile.gpa.toFixed(2)}, minimum program ${requirements.gpaMin.toFixed(
          2,
        )}. Minta dosen wali memetakan mata kuliah yang bisa diperbaiki dan beban SKS yang realistis untuk semester ini.`,
        `Target IPK minimal ${requirements.gpaMin.toFixed(
          2,
        )} dan daftar mata kuliah perbaikan sudah tertulis serta disepakati dengan dosen wali.`,
        gpaNote,
      ),
    );
  }

  const persiapan: StepDraft[] = [
    step(
      "dokumen",
      "Siapkan dokumen prioritas",
      `Mulai dari ${documentCount > 0 ? documentCount : 3} dokumen: ${documentList}. Simpan versi final dalam PDF dengan nama file yang konsisten, lalu catat dokumen yang masih menunggu tanda tangan atau terjemahan.`,
      `${documentCount > 0 ? documentCount : 3} dokumen prioritas tersedia dalam format final dan nama filenya sesuai ketentuan.`,
    ),
  ];

  if (opportunity.type === "Beasiswa") {
    persiapan.push(
      step(
        "draf-esai",
        "Tulis draf esai dan rencana studi",
        "Kerjakan draf penuh mengikuti batas karakter di panduan resmi. Untuk rencana studi, sebut 2–3 mata kuliah atau topik yang ingin diperdalam beserta alasannya.",
        "Draf penuh selesai dan minimal satu orang sudah memberi catatan.",
      ),
      step(
        "rekomendasi",
        "Kunci surat rekomendasi",
        `Hubungi ${isSma ? "2 guru atau pembimbing" : "2 dosen atau atasan"} minimal 3 minggu sebelum tenggat. Kirim CV, poin yang ingin ditonjolkan, dan tanggal paling lambat pengiriman.`,
        "Dua surat rekomendasi sudah dikonfirmasi atau diterima.",
      ),
    );
  } else if (opportunity.type === "Exchange") {
    if (requirements.nomination) {
      persiapan.push(
        step(
          "nominasi-ajukan",
          "Ajukan nominasi lewat kantor internasional",
          `Serahkan berkas nominasi ke kantor internasional kampus sebelum tenggat internal, jangan menunggu tenggat program ${deadline}. Tanyakan kuota dan format seleksi internal.`,
          "Berkas nominasi diterima kantor internasional dan tanggal seleksi internal tercatat.",
          nominationGap,
        ),
      );
    } else {
      persiapan.push(
        step(
          "berkas-exchange",
          "Ajukan berkas pertukaran lewat kantor internasional",
          `Lengkapi berkas pertukaran dan serahkan ke kantor internasional sebelum tenggat ${deadline}. Minta konfirmasi tertulis bahwa berkas sudah diterima.`,
          "Berkas pertukaran diterima kantor internasional dan bukti penerimaan tersimpan.",
        ),
      );
    }

    persiapan.push(
      step(
        "sks",
        "Urus pengakuan SKS ke prodi",
        "Siapkan daftar 3–4 mata kuliah yang ingin dikonversi, silabus, dan formulir persetujuan. Bahas dengan ketua program studi sebelum berangkat agar tidak ada SKS yang terbuang.",
        "Rencana konversi SKS disetujui prodi atau minimal sudah diterima untuk diproses.",
      ),
    );
  } else {
    persiapan.push(
      step(
        "portofolio",
        "Susun portofolio proyek",
        `Pilih 2–3 proyek paling dekat dengan ${fieldFocus}. Tulis konteks, peranmu, alat yang dipakai, dan hasil. Sertakan tautan repositori atau studi kasus.`,
        "Portofolio berisi 2–3 proyek dengan peran dan hasil yang jelas.",
      ),
    );

    if (hasSksConversion) {
      persiapan.push(
        step(
          "konversi-sks",
          "Urus konversi SKS magang",
          "Tanyakan skema konversi SKS ke program studi: jumlah SKS, syarat laporan, dan bentuk penilaian. Minta persetujuan awal sebelum masa magang dimulai.",
          "Skema konversi SKS dan persetujuan awal prodi sudah tertulis.",
        ),
      );
    } else {
      persiapan.push(
        step(
          "lamaran",
          "Kirim lamaran ke 3 target",
          `Bandingkan 5 lowongan ${opportunity.type.toLowerCase()}; pilih 3 yang syaratnya paling dekat. Sesuaikan CV dan surat lamaran untuk setiap posisi.`,
          "Tiga lamaran terkirim dan status masing-masing tercatat.",
        ),
      );
    }
  }

  if (requirements.nomination && opportunity.type !== "Exchange") {
    persiapan.push(
      step(
        "nominasi",
        "Hubungi kantor internasional kampus",
        `Tanyakan alur nominasi, kuota, dan tenggat internal kampus untuk ${opportunity.title}. Tenggat internal biasanya lebih awal dari ${deadline}; minta daftar berkas dan nama kontak.`,
        "Nama kontak, daftar berkas, dan tenggat internal tercatat, lalu berkas nominasi diajukan.",
        nominationGap,
      ),
    );
  }

  const final: StepDraft[] = [
    step(
      "review",
      "Review akhir dokumen dan penamaan berkas",
      `Periksa ${documentCount > 0 ? documentCount : 3} dokumen prioritas: format PDF, ukuran file, dan nama sesuai panduan. Minta satu orang membaca ulang untuk menangkap bagian yang kurang jelas.`,
      "Semua dokumen final ada di satu folder dan lolos cek format.",
    ),
    step(
      "kirim",
      "Kirim pendaftaran sebelum tenggat",
      `Tenggat ${deadline}. Kirim minimal 3 hari kerja lebih awal, simpan email konfirmasi dan nomor pendaftaran. Jangan menunggu hari terakhir.`,
      "Bukti pengiriman dan nomor pendaftaran tersimpan.",
    ),
  ];

  if (semesterNote) {
    final.push(
      step(
        "periode-berikutnya",
        "Cek periode pendaftaran berikutnya",
        `Program dibuka untuk semester ${requirements.semesterMin}–${requirements.semesterMax}, sedangkan kamu semester ${profile.semester}. Catat tanggal buka-tutup periode berikutnya dari ${opportunity.sourceUrl} dan cek apakah syarat semester berubah. Sambil menunggu, lanjutkan langkah persiapan yang bisa dikerjakan sekarang.`,
        "Tanggal periode berikutnya dan syarat semester sudah tercatat di kalender.",
        semesterNote,
      ),
    );
  }

  if (profile.fundingNeed === "Penuh" && opportunity.funding === "Sebagian") {
    const fundingStep = step(
      "pendanaan",
      "Hitung biaya dan cari sumber tambahan",
      "Program hanya menanggung sebagian biaya. Buat rincian biaya kuliah, hidup, visa, dan asuransi; kurangi dengan dana yang sudah pasti. Cari minimal satu sumber tambahan: beasiswa pelengkap, sponsor kampus, atau dukungan keluarga.",
      "Rincian biaya dan minimal satu sumber dana tambahan sudah tertulis dan dikonfirmasi.",
      fundingGap,
    );

    if (fondasi.length < 4) {
      fondasi.push(fundingStep);
    } else if (persiapan.length < 4) {
      persiapan.push(fundingStep);
    } else {
      // Sebelum kirim, pastikan sumber dana sudah jelas.
      final.splice(1, 0, fundingStep);
    }
  }

  const fallbacks: Record<PhaseId, StepDraft> = {
    fondasi: step(
      "jadwal",
      "Susun jadwal 12 minggu",
      "Blok 3 sesi per minggu, masing-masing 45–60 menit, untuk bahasa, dokumen, dan latihan. Pasang di kalender supaya pekerjaan tidak menumpuk di minggu terakhir.",
      "Jadwal mingguan tertulis dan sudah masuk kalender.",
    ),
    persiapan: step(
      "cerita-wawancara",
      "Buat bank cerita untuk wawancara",
      "Siapkan 4 cerita singkat: motivasi, kontribusi, tantangan yang pernah dihadapi, dan rencana setelah program. Latih 10 menit setiap hari.",
      "Empat cerita tertulis dan sudah dilatih minimal satu kali.",
    ),
    final: step(
      "cadangan",
      "Siapkan satu jalur cadangan",
      "Pilih satu program serupa dengan syarat yang lebih dekat, catat tenggatnya, dan siapkan berkas yang bisa dipakai ulang. Ini supaya rencana studi tidak bergantung pada satu hasil.",
      "Satu program cadangan dan tenggatnya tercatat.",
    ),
  };

  const phaseMap: Record<PhaseId, StepDraft[]> = { fondasi, persiapan, final };
  const usedFallback = new Set<PhaseId>();
  const phaseOrder: PhaseId[] = ["fondasi", "persiapan", "final"];

  const totalSteps = () =>
    phaseOrder.reduce((sum, id) => sum + phaseMap[id].length, 0);

  const needsMore = () =>
    totalSteps() < 10 || phaseOrder.some((id) => phaseMap[id].length < 3);

  while (needsMore()) {
    const target = phaseOrder
      .filter((id) => !usedFallback.has(id) && phaseMap[id].length < 4)
      .sort((a, b) => phaseMap[a].length - phaseMap[b].length)[0];

    if (!target) break;
    phaseMap[target].push(fallbacks[target]);
    usedFallback.add(target);
  }

  const phaseMeta: Record<
    PhaseId,
    { title: string; window: string; goal: string }
  > = {
    fondasi: {
      title: "Fondasi",
      window: "0–4 minggu",
      goal: "Pastikan syarat terbaca dan mulai dari hal yang paling menentukan.",
    },
    persiapan: {
      title: "Persiapan",
      window: "5–8 minggu",
      goal: "Kerjakan dokumen inti dan hal yang hanya bisa diselesaikan lewat orang lain.",
    },
    final: {
      title: "Final & review",
      window: "9–12 minggu",
      goal: "Rapikan berkas, kirim lebih awal, dan siapkan jalur cadangan.",
    },
  };

  const phases: RoadmapPhase[] = phaseOrder.map((id) => ({
    id,
    title: phaseMeta[id].title,
    window: phaseMeta[id].window,
    goal: phaseMeta[id].goal,
    steps: phaseMap[id].map((item) => ({
      id: `${id}-${item.key}`,
      title: item.title,
      detail: item.detail,
      doneWhen: item.doneWhen,
      ...(item.relatedGap ? { relatedGap: item.relatedGap } : {}),
    })),
  }));

  const focusGaps = Array.from(
    new Set([...match.blockers, ...match.gaps]),
  ).slice(0, 4);

  return {
    opportunityId: opportunity.id,
    opportunityTitle: opportunity.title,
    generatedAt: new Date().toISOString(),
    phases,
    focusGaps,
  };
}
