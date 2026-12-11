import type { jsPDF } from "jspdf";
import type { UserOptions } from "jspdf-autotable";
import { isHighSchoolProfile } from "./profile";
import type {
  LearningRoadmap,
  MatchResult,
  Opportunity,
  Profile,
} from "./types";

export interface RoadmapPdfInput {
  profile: Profile;
  opportunity: Opportunity;
  match: MatchResult;
  roadmap: LearningRoadmap;
  checklist: string[];
  recommendations: { opportunity: Opportunity; match: MatchResult }[];
}

type PdfDoc = jsPDF;
type AutoTableFn = (doc: PdfDoc, options: UserOptions) => void;
type FontStyle = "normal" | "bold" | "italic" | "bolditalic";

const PAGE_WIDTH = 210;
const PAGE_HEIGHT = 297;
const MARGIN = 14;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;
const CONTENT_BOTTOM = PAGE_HEIGHT - 22;
const TABLE_MARGIN = {
  top: MARGIN,
  right: MARGIN,
  bottom: PAGE_HEIGHT - CONTENT_BOTTOM,
  left: MARGIN,
};

const COLORS = {
  ink: "#16212E",
  muted: "#526073",
  brand: "#0F588A",
  line: "#DAE4EC",
  notice: "#F2F6FA",
  white: "#FFFFFF",
} as const;

function setTextStyle(
  doc: PdfDoc,
  size: number,
  style: FontStyle,
  color: string,
) {
  doc.setFont("helvetica", style);
  doc.setFontSize(size);
  doc.setTextColor(color);
}

function ensureSpace(doc: PdfDoc, y: number, height: number): number {
  if (y + height <= CONTENT_BOTTOM) return y;
  doc.addPage();
  return MARGIN;
}

function writeText(
  doc: PdfDoc,
  text: string,
  x: number,
  y: number,
  width: number,
  options: {
    size?: number;
    style?: FontStyle;
    color?: string;
    lineHeight?: number;
    align?: "left" | "center" | "right";
  } = {},
): number {
  const {
    size = 9,
    style = "normal",
    color = COLORS.ink,
    lineHeight = 4.2,
    align = "left",
  } = options;

  setTextStyle(doc, size, style, color);
  const lines = doc.splitTextToSize(text, width) as string[];
  let cursor = y;

  for (const line of lines) {
    cursor = ensureSpace(doc, cursor, lineHeight);
    doc.text(line, x, cursor + lineHeight * 0.72, { align });
    cursor += lineHeight;
  }

  return cursor;
}

function formatDateId(value: string): string {
  if (!value) return "—";
  const normalized = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T00:00:00`
    : value;
  const date = new Date(normalized);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

function languageSummary(profile: Profile): string {
  if (profile.englishTest === "Belum ada" || profile.englishScore === null) {
    return "Belum ada skor";
  }
  return `${profile.englishTest} ${profile.englishScore}`;
}

function statusText(match: MatchResult): string {
  const base =
    match.status === "eligible"
      ? "Layak"
      : match.status === "needs-action"
        ? "Perlu dilengkapi"
        : "Belum layak";
  return match.label ? `${base} · ${match.label}` : base;
}

function getFinalY(doc: PdfDoc): number {
  const withTable = doc as PdfDoc & {
    lastAutoTable?: { finalY?: number };
  };
  const finalY = withTable.lastAutoTable?.finalY;
  return typeof finalY === "number" ? finalY : CONTENT_BOTTOM;
}

function drawHeader(doc: PdfDoc): number {
  const top = MARGIN + 4;

  setTextStyle(doc, 20, "bold", COLORS.ink);
  doc.text("UDream AI", MARGIN, top);

  setTextStyle(doc, 10, "normal", COLORS.muted);
  doc.text("Rencana belajar & rekomendasi", MARGIN, top + 6.2);

  doc.setDrawColor(COLORS.brand);
  doc.setLineWidth(0.9);
  doc.line(MARGIN, top + 9.4, PAGE_WIDTH - MARGIN, top + 9.4);

  return top + 15;
}

function drawNotice(doc: PdfDoc, y: number): number {
  const text = "PROTOTIPE · DATA CONTOH — bukan pengumuman resmi";
  setTextStyle(doc, 8.5, "bold", COLORS.ink);
  const lines = doc.splitTextToSize(text, CONTENT_WIDTH - 8) as string[];
  const height = Math.max(9.5, lines.length * 3.9 + 5.6);
  const start = ensureSpace(doc, y, height + 2);

  doc.setFillColor(COLORS.notice);
  doc.roundedRect(MARGIN, start, CONTENT_WIDTH, height, 1.5, 1.5, "F");

  setTextStyle(doc, 8.5, "bold", COLORS.ink);
  lines.forEach((line, index) => {
    doc.text(line, MARGIN + 4, start + 5.4 + index * 3.9);
  });

  return start + height + 7;
}

function drawSectionTitle(doc: PdfDoc, title: string, y: number): number {
  const start = ensureSpace(doc, y, 12);

  setTextStyle(doc, 9, "bold", COLORS.brand);
  doc.setCharSpace(0.25);
  doc.text(title.toUpperCase(), MARGIN, start + 3.6);
  doc.setCharSpace(0);

  doc.setDrawColor(COLORS.line);
  doc.setLineWidth(0.3);
  doc.line(MARGIN, start + 6, PAGE_WIDTH - MARGIN, start + 6);

  return start + 10.5;
}

function drawIdentityTable(
  doc: PdfDoc,
  autoTable: AutoTableFn,
  profile: Profile,
  y: number,
): number {
  const isSma = isHighSchoolProfile(profile);
  autoTable(doc, {
    startY: y,
    margin: TABLE_MARGIN,
    theme: "grid",
    body: isSma
      ? [
          [
            "Nama",
            profile.name,
            "Tahun lulus",
            profile.graduationYear ? String(profile.graduationYear) : "—",
          ],
          [
            "Sekolah",
            profile.schoolName || "—",
            "Rata-rata rapor",
            typeof profile.raporAvg === "number"
              ? profile.raporAvg.toFixed(1)
              : "—",
          ],
          [
            "Peminatan",
            profile.major || "—",
            "Peringkat",
            typeof profile.classRankPercent === "number"
              ? `Top ${profile.classRankPercent}%`
              : "—",
          ],
          [
            "Skor bahasa",
            languageSummary(profile),
            "Kebutuhan dana",
            profile.fundingNeed,
          ],
        ]
      : [
          ["Nama", profile.name, "Semester", String(profile.semester)],
          ["Kampus", profile.campus, "IPK", profile.gpa.toFixed(2)],
          ["Jurusan", profile.major, "Skor bahasa", languageSummary(profile)],
          [
            "Target jenjang",
            profile.targetLevel,
            "Kebutuhan dana",
            profile.fundingNeed,
          ],
        ],
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 2,
      textColor: COLORS.ink,
      lineColor: COLORS.line,
      lineWidth: 0.1,
      valign: "top",
      overflow: "linebreak",
    },
    columnStyles: {
      0: { cellWidth: 30, fontStyle: "bold", textColor: COLORS.muted },
      1: { cellWidth: 61 },
      2: { cellWidth: 30, fontStyle: "bold", textColor: COLORS.muted },
      3: { cellWidth: 61 },
    },
  });

  return getFinalY(doc) + 8;
}

function drawBulletList(
  doc: PdfDoc,
  title: string,
  items: string[],
  y: number,
): number {
  const entries = items.filter((item) => item.trim().length > 0);
  if (!entries.length) return y;

  const start = ensureSpace(doc, y, 11);
  setTextStyle(doc, 9, "bold", COLORS.ink);
  doc.text(title, MARGIN, start + 3.4);

  let cursor = start + 6.4;

  for (const item of entries) {
    const lines = doc.splitTextToSize(item, CONTENT_WIDTH - 6) as string[];
    cursor = ensureSpace(doc, cursor, 4.1);

    setTextStyle(doc, 9, "bold", COLORS.brand);
    doc.text("•", MARGIN, cursor + 3);

    setTextStyle(doc, 9, "normal", COLORS.muted);
    for (let index = 0; index < lines.length; index += 1) {
      if (index > 0) cursor = ensureSpace(doc, cursor, 4.1);
      doc.text(lines[index], MARGIN + 4, cursor + 3);
      cursor += 4.1;
    }

    cursor += 0.7;
  }

  return cursor + 1.5;
}

function drawProgram(
  doc: PdfDoc,
  autoTable: AutoTableFn,
  opportunity: Opportunity,
  match: MatchResult,
  y: number,
): number {
  let cursor = drawSectionTitle(doc, "Program", y);

  cursor = writeText(doc, opportunity.title, MARGIN, cursor, CONTENT_WIDTH, {
    size: 14,
    style: "bold",
    lineHeight: 5.8,
  });
  cursor += 2;

  autoTable(doc, {
    startY: cursor,
    margin: TABLE_MARGIN,
    theme: "grid",
    body: [
      ["Penyelenggara", opportunity.organizer],
      ["Kategori", opportunity.category],
      ["Negara", opportunity.country],
      ["Tenggat", formatDateId(opportunity.deadline)],
      ["Sumber", opportunity.sourceUrl],
      [
        "Verifikasi",
        opportunity.dataKind === "resmi"
          ? formatDateId(opportunity.verifiedAt)
          : "Data contoh, belum diverifikasi",
      ],
      ["Status kelayakan", statusText(match)],
    ],
    styles: {
      font: "helvetica",
      fontSize: 9,
      cellPadding: 2,
      textColor: COLORS.ink,
      lineColor: COLORS.line,
      lineWidth: 0.1,
      valign: "top",
      overflow: "linebreak",
    },
    columnStyles: {
      0: { cellWidth: 34, fontStyle: "bold", textColor: COLORS.muted },
      1: { cellWidth: 148 },
    },
  });

  cursor = getFinalY(doc) + 6;
  cursor = drawBulletList(
    doc,
    "Alasan yang sudah cocok",
    match.reasons,
    cursor,
  );
  cursor = drawBulletList(doc, "Gap yang perlu ditutup", match.gaps, cursor);
  cursor = drawBulletList(doc, "Blocker", match.blockers, cursor);

  return cursor;
}

function drawRoadmap(
  doc: PdfDoc,
  autoTable: AutoTableFn,
  roadmap: LearningRoadmap,
  y: number,
): number {
  let cursor = drawSectionTitle(doc, "Roadmap belajar", y);

  if (!roadmap.phases.length) {
    return (
      writeText(
        doc,
        "Roadmap belum tersedia untuk program ini.",
        MARGIN,
        cursor,
        CONTENT_WIDTH,
        { size: 9, color: COLORS.muted },
      ) + 2
    );
  }

  for (const phase of roadmap.phases) {
    cursor = ensureSpace(doc, cursor, 30);

    setTextStyle(doc, 11, "bold", COLORS.brand);
    doc.text(phase.title, MARGIN, cursor + 4);

    setTextStyle(doc, 8.5, "normal", COLORS.muted);
    doc.text(phase.window, PAGE_WIDTH - MARGIN, cursor + 4, {
      align: "right",
    });

    cursor += 7;
    cursor = writeText(doc, phase.goal, MARGIN, cursor, CONTENT_WIDTH, {
      size: 9,
      style: "italic",
      color: COLORS.muted,
      lineHeight: 4.2,
    });
    cursor += 2.5;

    if (!phase.steps.length) {
      cursor =
        writeText(
          doc,
          "Belum ada langkah pada fase ini.",
          MARGIN,
          cursor,
          CONTENT_WIDTH,
          { size: 8.5, color: COLORS.muted },
        ) + 4;
      continue;
    }

    autoTable(doc, {
      startY: cursor,
      margin: TABLE_MARGIN,
      theme: "grid",
      head: [["#", "Langkah", "Detail", "Selesai bila"]],
      body: phase.steps.map((step, index) => [
        String(index + 1),
        step.title,
        step.relatedGap
          ? `${step.detail}\nGap terkait: ${step.relatedGap}`
          : step.detail,
        step.doneWhen,
      ]),
      styles: {
        font: "helvetica",
        fontSize: 8.5,
        cellPadding: 2,
        textColor: COLORS.ink,
        lineColor: COLORS.line,
        lineWidth: 0.1,
        valign: "top",
        overflow: "linebreak",
      },
      headStyles: {
        fillColor: COLORS.brand,
        textColor: COLORS.white,
        fontStyle: "bold",
        fontSize: 8.5,
        cellPadding: 2,
        lineWidth: 0,
      },
      columnStyles: {
        0: { cellWidth: 8, halign: "center", textColor: COLORS.muted },
        1: { cellWidth: 50, fontStyle: "bold" },
        2: { cellWidth: 80 },
        3: { cellWidth: 44, textColor: COLORS.muted },
      },
    });

    cursor = getFinalY(doc) + 8;
  }

  return cursor;
}

function drawChecklist(
  doc: PdfDoc,
  opportunity: Opportunity,
  checklist: string[],
  y: number,
): number {
  let cursor = drawSectionTitle(doc, "Checklist dokumen", y);

  const documents = [...opportunity.documents];
  for (const item of checklist) {
    if (!documents.includes(item)) documents.push(item);
  }

  if (!documents.length) {
    return (
      writeText(
        doc,
        "Belum ada dokumen yang tercatat untuk program ini.",
        MARGIN,
        cursor,
        CONTENT_WIDTH,
        { size: 9, color: COLORS.muted },
      ) + 2
    );
  }

  const checkedCount = documents.filter((document) =>
    checklist.includes(document),
  ).length;

  cursor = writeText(
    doc,
    `${checkedCount} dari ${documents.length} dokumen sudah dicentang.`,
    MARGIN,
    cursor,
    CONTENT_WIDTH,
    { size: 8.5, color: COLORS.muted, lineHeight: 3.9 },
  );
  cursor += 1.5;

  for (const document of documents) {
    const isChecked = checklist.includes(document);
    const lines = doc.splitTextToSize(document, CONTENT_WIDTH - 11) as string[];
    const height = Math.max(1, lines.length) * 4.3;

    cursor = ensureSpace(doc, cursor, height + 0.8);

    setTextStyle(doc, 9, "bold", isChecked ? COLORS.brand : COLORS.muted);
    doc.text(isChecked ? "[x]" : "[ ]", MARGIN, cursor + 3.1);

    setTextStyle(doc, 9, "normal", isChecked ? COLORS.muted : COLORS.ink);
    let lineY = cursor;
    for (const line of lines) {
      doc.text(line, MARGIN + 10, lineY + 3.1);
      lineY += 4.3;
    }

    cursor = lineY + 0.9;
  }

  return cursor + 2;
}

function drawRecommendations(
  doc: PdfDoc,
  autoTable: AutoTableFn,
  recommendations: { opportunity: Opportunity; match: MatchResult }[],
  y: number,
): number {
  const items = recommendations.slice(0, 6);
  if (!items.length) return y;

  const cursor = drawSectionTitle(doc, "Rekomendasi peluang", y);

  autoTable(doc, {
    startY: cursor,
    margin: TABLE_MARGIN,
    theme: "grid",
    head: [["Program", "Kategori", "Status", "Tenggat", "Sumber"]],
    body: items.map(({ opportunity, match }) => [
      opportunity.title,
      opportunity.category,
      statusText(match),
      formatDateId(opportunity.deadline),
      opportunity.sourceUrl,
    ]),
    styles: {
      font: "helvetica",
      fontSize: 8,
      cellPadding: 1.8,
      textColor: COLORS.ink,
      lineColor: COLORS.line,
      lineWidth: 0.1,
      valign: "top",
      overflow: "linebreak",
    },
    headStyles: {
      fillColor: COLORS.brand,
      textColor: COLORS.white,
      fontStyle: "bold",
      fontSize: 8,
      cellPadding: 1.8,
      lineWidth: 0,
    },
    columnStyles: {
      0: { cellWidth: 58, fontStyle: "bold" },
      1: { cellWidth: 30 },
      2: { cellWidth: 32, textColor: COLORS.muted },
      3: { cellWidth: 24, textColor: COLORS.muted },
      4: { cellWidth: 38, textColor: COLORS.muted },
    },
  });

  return getFinalY(doc) + 6;
}

function drawFooters(doc: PdfDoc): void {
  const pageCount = doc.getNumberOfPages();
  const createdAt = formatDateId(new Date().toISOString());

  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);

    doc.setDrawColor(COLORS.line);
    doc.setLineWidth(0.3);
    doc.line(MARGIN, PAGE_HEIGHT - 18, PAGE_WIDTH - MARGIN, PAGE_HEIGHT - 18);

    setTextStyle(doc, 7.5, "normal", COLORS.muted);
    doc.text(
      `UDream AI · Prototipe data contoh · dibuat ${createdAt}`,
      MARGIN,
      PAGE_HEIGHT - 12,
    );
    doc.text(
      `Halaman ${page} dari ${pageCount}`,
      PAGE_WIDTH - MARGIN,
      PAGE_HEIGHT - 12,
      { align: "right" },
    );
  }
}

export function roadmapPdfFileName(opportunity: Opportunity): string {
  const id = opportunity.id
    .trim()
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `padu-roadmap-${id || "program"}.pdf`;
}

export async function downloadRoadmapPdf(
  input: RoadmapPdfInput,
): Promise<void> {
  const [{ jsPDF }, { autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
    compress: true,
  });

  doc.setProperties({
    title: `UDream AI — ${input.opportunity.title}`,
    subject: "Rencana belajar & rekomendasi",
    author: "UDream AI",
    creator: "UDream AI",
  });

  let y = drawHeader(doc);
  y = drawNotice(doc, y);
  y = drawSectionTitle(doc, "Identitas", y);
  y = drawIdentityTable(doc, autoTable, input.profile, y);
  y = drawProgram(doc, autoTable, input.opportunity, input.match, y);
  y = drawRoadmap(doc, autoTable, input.roadmap, y);
  y = drawChecklist(doc, input.opportunity, input.checklist, y);
  drawRecommendations(doc, autoTable, input.recommendations, y);
  drawFooters(doc);

  doc.save(roadmapPdfFileName(input.opportunity));
}
