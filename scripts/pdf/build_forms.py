"""Bangun tiga formulir interaktif (AcroForm) pendamping dokumen UDream AI.

Latar belakang (label, kotak, panduan) dirender dengan Chrome headless memakai
tata letak absolut dalam milimeter. Widget isian (teks, area teks, dropdown,
kotak centang) ditambahkan dengan PyMuPDF pada koordinat milimeter yang sama,
sehingga berkas dapat diisi langsung di pembaca PDF.
"""

from __future__ import annotations

import csv
import html
import shutil
import sys
import tempfile
from datetime import datetime
from pathlib import Path

import pymupdf as fitz

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))

from build_docs import (  # noqa: E402
    BUILD_DIR,
    CSS,
    OUT_DIR,
    render_chrome,
)
from content import LOGO_URI  # noqa: E402

FORM_DIR = OUT_DIR / "form"
FORM_CSS = (
    CSS
    + """
@page {
  size: A4;
  margin: 10mm 14mm 12mm 14mm;
}
@page :first {
  margin: 10mm 14mm 12mm 14mm;
}
"""
)

PAGE_W_MM = 182.0
PAGE_H_MM = 268.0
MARGIN_L_MM = 14.0
MARGIN_T_MM = 10.0
MM = 72.0 / 25.4
INSET = 0.28  # mm, agar garis kotak latar tetap terlihat


def esc(value: str) -> str:
    return html.escape(value, quote=True)


class FormPage:
    def __init__(self, title: str, lead: str, badge: str, colophon: str):
        self.parts: list[str] = []
        self.widgets: list[tuple] = []
        self.title = title
        self.lead = lead
        self.badge = badge
        self.colophon = colophon

    # ---- primitives -------------------------------------------------------
    def absdiv(self, x, y, w, h, cls="", style="", inner=""):
        self.parts.append(
            f'<div class="{cls}" style="left:{x:.2f}mm;top:{y:.2f}mm;'
            f'width:{w:.2f}mm;height:{h:.2f}mm;{style}">{inner}</div>'
        )

    def text(self, x, y, w, inner, cls="f-label", style=""):
        self.parts.append(
            f'<div class="{cls}" style="left:{x:.2f}mm;top:{y:.2f}mm;'
            f'width:{w:.2f}mm;{style}">{inner}</div>'
        )

    def panel(self, x, y, w, h, cls="f-panel"):
        self.absdiv(x, y, w, h, cls)

    def section_title(self, x, y, label):
        self.text(x, y, 174, esc(label), cls="f-sec")

    def label(self, x, y, w, label):
        self.text(x, y, w, esc(label), cls="f-label")

    def add_widget(self, kind, name, x, y, w, h, **opts):
        self.widgets.append((kind, name, x, y, w, h, opts))

    def box_field(self, name, x, y, w, h=8.6, kind="text", **opts):
        inner = ""
        if kind == "combo":
            inner = (
                '<div style="position:absolute;right:1.8mm;top:0;height:100%;display:flex;'
                'align-items:center;font-size:8pt;color:#156fa8;line-height:1;">&#9662;</div>'
            )
        self.absdiv(x, y, w, h, "f-box", "", inner)
        self.add_widget(kind, name, x + INSET, y + INSET, w - 2 * INSET, h - 2 * INSET, **opts)

    def text_field(self, name, x, y, w, label=None, h=8.6, kind="text", **opts):
        if label:
            self.label(x, y - 4.5, w, label)
        self.box_field(name, x, y, w, h, kind=kind, **opts)

    def checkbox(self, name, x, y, size=4.4, checked=False):
        self.absdiv(x, y, size, size, "f-box", "border-radius:1.1mm;")
        self.add_widget(
            "checkbox", name, x + 0.45, y + 0.45, size - 0.9, size - 0.9, checked=checked
        )

    # ---- document chrome --------------------------------------------------
    def chrome(self):
        self.parts.append(
            f"""
<div class="f-header">
  <div class="form-brand">
    <div class="form-logo"><img src="{LOGO_URI}" alt="Logo UDream AI"></div>
    <div>
      <div class="form-brand-name">UDream AI</div>
      <div class="form-brand-sub">Formulir Interaktif &middot; Dokumen Internal 2026</div>
    </div>
  </div>
  <div class="f-badge">{esc(self.badge)}</div>
</div>
<div class="f-title">{esc(self.title)}</div>
<div class="f-lead">{esc(self.lead)}</div>
"""
        )

    def finish(self):
        self.parts.append(
            f'<div class="f-colophon" style="top:268.5mm">'
            f"{esc(self.colophon)} &middot; UDream AI &middot; Disusun 28 Desember 2026 &middot; Versi 1.0"
            f"</div>"
        )
        return "".join(self.parts)


def render_form(page: FormPage, pdf_path: Path, work_name: str, subject: str, keywords: str):
    page.chrome()
    body = '<div class="form-page">' + page.finish() + "</div>"
    doc_html = (
        '<!doctype html><html lang="id"><head><meta charset="utf-8">'
        f"<title>{esc(page.title)}</title><style>{FORM_CSS}</style></head>"
        f"<body>{body}</body></html>"
    )
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    html_path = BUILD_DIR / f"{work_name}.html"
    bg_pdf = BUILD_DIR / f"{work_name}-bg.pdf"
    html_path.write_text(doc_html, encoding="utf-8")
    if bg_pdf.exists():
        bg_pdf.unlink()
    render_chrome(html_path, bg_pdf)

    doc = fitz.open(bg_pdf)
    if len(doc) != 1:
        doc.close()
        raise RuntimeError(f"Formulir {work_name} harus 1 halaman, hasil render {len(doc)} halaman")
    pdf_page = doc[0]

    for kind, name, x, y, w, h, opts in page.widgets:
        rect = fitz.Rect(
            (MARGIN_L_MM + x) * MM,
            (MARGIN_T_MM + y) * MM,
            (MARGIN_L_MM + x + w) * MM,
            (MARGIN_T_MM + y + h) * MM,
        )
        widget = fitz.Widget()
        widget.field_name = name
        widget.rect = rect
        widget.border_width = 0
        if kind == "combo":
            # latar transparan agar panah dropdown pada latar HTML tetap terlihat
            widget.fill_color = None
        else:
            widget.fill_color = [1, 1, 1]
        if kind == "text":
            widget.field_type = fitz.PDF_WIDGET_TYPE_TEXT
            widget.text_font = "Helv"
            widget.text_fontsize = opts.get("fontsize", 8.4)
            widget.text_color = (0.10, 0.16, 0.24)
        elif kind == "multiline":
            widget.field_type = fitz.PDF_WIDGET_TYPE_TEXT
            widget.field_flags = fitz.PDF_TX_FIELD_IS_MULTILINE
            widget.text_font = "Helv"
            widget.text_fontsize = opts.get("fontsize", 8.0)
            widget.text_color = (0.10, 0.16, 0.24)
        elif kind == "combo":
            widget.field_type = fitz.PDF_WIDGET_TYPE_COMBOBOX
            widget.choice_values = opts["choices"]
            widget.field_value = opts["default"]
            widget.text_font = "Helv"
            widget.text_fontsize = opts.get("fontsize", 8.2)
            widget.text_color = (0.10, 0.16, 0.24)
        elif kind == "checkbox":
            widget.field_type = fitz.PDF_WIDGET_TYPE_CHECKBOX
            widget.field_value = bool(opts.get("checked", False))
        else:
            raise ValueError(f"Jenis widget tidak dikenal: {kind}")
        pdf_page.add_widget(widget)

    now = datetime.now().strftime("D:%Y%m%d%H%M%S+07'00'")
    doc.set_metadata(
        {
            "title": f"{page.title} — UDream AI",
            "author": "UDream AI",
            "subject": subject,
            "keywords": keywords,
            "creator": "UDream AI",
            "producer": "UDream AI · Chromium Skia/PDF + PyMuPDF",
            "creationDate": now,
            "modDate": now,
        }
    )
    doc.set_toc([[1, page.title, 1]])
    pdf_path.parent.mkdir(parents=True, exist_ok=True)
    tmp_out = BUILD_DIR / f"{work_name}-final.pdf"
    doc.save(tmp_out, garbage=3, deflate=True)
    doc.close()
    shutil.copyfile(tmp_out, pdf_path)

    # Verifikasi dengan membuka ulang berkas final
    check = fitz.open(pdf_path)
    widgets = list(check[0].widgets())
    names = [w.field_name for w in widgets]
    text_n = sum(1 for w in widgets if w.field_type == fitz.PDF_WIDGET_TYPE_TEXT)
    combo_n = sum(1 for w in widgets if w.field_type == fitz.PDF_WIDGET_TYPE_COMBOBOX)
    check_n = sum(1 for w in widgets if w.field_type == fitz.PDF_WIDGET_TYPE_CHECKBOX)
    check.close()
    return {
        "file": pdf_path.name,
        "path": str(pdf_path.relative_to(OUT_DIR)),
        "fields": len(widgets),
        "text": text_n,
        "combo": combo_n,
        "checkbox": check_n,
        "names": names,
    }


def first_col_widths(total=182):
    return total


# ==========================================================================
# Formulir F1 — Log Bukti Verifikasi
# ==========================================================================

def build_form_log() -> dict:
    p = FormPage(
        title="Formulir Log Bukti Verifikasi",
        lead=(
            "Isi satu lembar untuk setiap perubahan data peluang. Semua bukti harus berasal dari sumber Tier 1 "
            "(halaman resmi penyelenggara) dan diputuskan oleh reviewer yang berbeda dari verifikator."
        ),
        badge="Formulir F1 · Pendamping Dokumen 01",
        colophon="Formulir ini mendampingi Dokumen 01 — SOP Verifikasi Penawaran Beasiswa dan Magang.",
    )
    p.chrome()

    # --- A. Identitas pemeriksaan -----------------------------------------
    p.panel(0, 38, 182, 44)
    p.section_title(4, 42, "A · Identitas Pemeriksaan")
    p.text_field("tanggal_verifikasi", 4, 54, 40, "Tanggal verifikasi (DD/MM/YYYY)")
    p.text_field("opportunity_id", 47, 54, 44, "Peluang (opportunity_id)")
    p.text_field("nama_program", 94, 54, 84, "Nama program")
    p.text_field("verifikator", 4, 71, 54, "Verifikator (nama / inisial)")
    p.text_field("reviewer", 61, 71, 54, "Reviewer (berbeda dari verifikator)")
    p.text_field(
        "status_review", 118, 71, 60, "Status review", kind="combo",
        choices=["Draft", "Perlu review", "Disetujui", "Revisi", "Ditolak"],
        default="Perlu review",
    )

    # --- B. Perubahan data ------------------------------------------------
    p.panel(0, 86, 182, 86)
    p.section_title(4, 90, "B · Perubahan Data & Bukti Sumber Tier 1")
    p.text_field("field", 4, 102, 56, "Field yang diubah")
    p.text_field("nilai_lama", 63, 102, 56, "Nilai lama")
    p.text_field("nilai_baru", 122, 102, 56, "Nilai baru")
    p.text_field("url_sumber", 4, 119, 174, "URL sumber resmi penyelenggara (Tier 1 · tanpa shortlink)")
    p.label(4, 131.5, 174, "Kutipan persis dari sumber (jangan diparafrase; sertakan kalimat yang memuat data yang diubah)")
    p.box_field("kutipan_sumber", 4, 136, 174, 16, kind="multiline")
    p.text_field("arsip_bukti", 4, 160, 86, "Arsip bukti (nama berkas / tautan arsip)")
    p.text_field("diakses_pada", 93, 160, 85, "Diakses pada (ISO 8601 · contoh 2026-12-28T10:00:00+07:00)")

    # --- C. Keputusan & persetujuan ---------------------------------------
    p.panel(0, 176, 182, 59)
    p.section_title(4, 180, "C · Keputusan, Persetujuan & Catatan")
    p.text_field(
        "keputusan_review", 4, 192, 52, "Keputusan review", kind="combo",
        choices=["Perlu ditinjau", "Setujui untuk publikasi", "Kembalikan untuk revisi", "Tolak"],
        default="Perlu ditinjau",
    )
    p.text_field("tanggal_keputusan", 59, 192, 48, "Tanggal keputusan (DD/MM/YYYY)")
    p.text_field("kode_arsip", 110, 192, 68, "Kode / lokasi arsip log")
    p.checkbox("pernyataan_verifikator", 4, 205.6)
    p.text(
        10.2, 205.2, 167,
        "Saya menyatakan bukti telah dicocokkan 100% pada field berisiko tinggi (tenggat, status, pembiayaan, "
        "manfaat, syarat utama, sourceUrl).",
        cls="f-label", style="font-weight:600;color:#2e4b63;line-height:1.35;",
    )
    p.label(4, 212.5, 174, "Catatan verifikasi / reviewer (tulis ketidakpastian secara terbuka)")
    p.box_field("catatan", 4, 217, 174, 13, kind="multiline")

    # --- D. Panduan cepat --------------------------------------------------
    p.panel(0, 238, 182, 28, cls="f-panel tint")
    p.section_title(4, 241.5, "Panduan Cepat")
    guide = [
        ("1 · Sumber", "Hanya halaman resmi penyelenggara (Tier 1). Blog, agregator, poster tanpa URL, atau hasil AI bukan bukti."),
        ("2 · Dua orang", "Verifikator mengisi draf; reviewer berbeda memeriksa dan memutuskan. Verifikator tidak boleh menyetujui revisinya sendiri."),
        ("3 · Jejak bukti", "Simpan URL final, kutipan persis, arsip PDF/screenshot, dan waktu akses ISO 8601. Bila ragu, jangan tayang."),
    ]
    gx = [4, 62.5, 121]
    gw = [55, 55, 57]
    for (head, body), x, w in zip(guide, gx, gw):
        p.text(
            x, 247.5, w,
            f'<b style="color:#0a3452">{esc(head)}.</b> {esc(body)}',
            cls="f-note", style="font-size:6.5pt;",
        )

    info = render_form(
        p, FORM_DIR / "Form-Log-Bukti-Verifikasi.pdf", "form-log-bukti",
        subject="Formulir log bukti verifikasi peluang UDream AI",
        keywords="UDream AI, formulir, log bukti verifikasi, SOP, Tier 1",
    )
    info["title"] = "Formulir Log Bukti Verifikasi"
    return info


# ==========================================================================
# Formulir F2 — Anggaran Pilot
# ==========================================================================

def load_budget_rows() -> list[dict]:
    rows = []
    with (ROOT / "docs" / "template-anggaran-pilot.csv").open(encoding="utf-8", newline="") as fh:
        for row in csv.DictReader(fh):
            if row["kategori"].strip().lower() == "total":
                continue
            rows.append(row)
    return rows


def build_form_anggaran() -> dict:
    p = FormPage(
        title="Formulir Anggaran Pilot",
        lead=(
            "Hitung kebutuhan dana pilot dari bawah ke atas: biaya tetap bulanan, saldo kas tersedia, durasi program, cadangan, "
            "batas belanja aman, dan runway. Rujuk Dokumen 02 — Analisis Kecukupan Modal Kampus untuk asumsi dan sumber harga."
        ),
        badge="Formulir F2 · Pendamping Dokumen 02",
        colophon="Formulir ini mendampingi Dokumen 02 — Analisis Kecukupan Modal Kampus untuk UDream AI.",
    )
    p.chrome()

    # --- Ringkasan ---------------------------------------------------------
    cards = [
        ("BIAYA TETAP / BULAN (RP)", "total_biaya_tetap"),
        ("SALDO KAS TERSEDIA · M (RP)", "saldo_kas"),
        ("DURASI PROGRAM (BULAN)", "durasi_bulan"),
        ("CADANGAN KAS (BULAN)", "cadangan_bulan"),
        ("BATAS AMAN = M ÷ (D + C) (RP)", "batas_belanja_aman"),
        ("RUNWAY = M ÷ BIAYA (BLN)", "runway_bulan"),
    ]
    for idx, (label, field) in enumerate(cards):
        x = idx * 30.8
        p.panel(x, 38, 28, 22, cls="f-panel tint")
        p.text(
            x + 2.6, 41.2, 22.8, esc(label), cls="f-card-label",
            style="font-size:5.5pt;letter-spacing:0.03em;line-height:1.22;",
        )
        p.box_field(field, x + 2.6, 49.2, 22.8, 8.6)

    # --- Tabel rincian -----------------------------------------------------
    rows = load_budget_rows()
    cols = [
        ("Kategori", 20),
        ("Item", 46),
        ("Sifat", 20),
        ("Nilai bulanan (Rp)", 26),
        ("Nilai tahunan (Rp)", 26),
        ("Catatan / acuan", 44),
    ]
    xoff = [0]
    for _, w in cols:
        xoff.append(xoff[-1] + w)

    table_x = 0
    head_y = 68
    head_h = 7
    row_h = 10.9
    rows_y = head_y + head_h
    total_h = 9.6
    table_end = rows_y + row_h * len(rows)

    p.section_title(0, 63.2, "RINCIAN ANGGARAN")
    p.text(110, 63.5, 72, "Batas aman = M ÷ (durasi + cadangan) · Rupiah tanpa titik pemisah", cls="f-note", style="text-align:right;font-size:5.9pt;")

    # border belakang tabel
    p.absdiv(table_x, head_y, 182, rows_y + row_h * len(rows) + total_h - head_y,
             "f-box", "border-radius:1.8mm;")
    p.absdiv(table_x, head_y, 182, head_h, "f-head-bg")
    for (label, w), x in zip(cols, xoff):
        align = "left"
        tx = x + 2
        tw = w - 3
        p.text(tx, head_y + 2.2, tw, esc(label), cls="f-head-label")
    for i, row in enumerate(rows):
        y = rows_y + i * row_h
        alt = " alt" if i % 2 == 1 else ""
        p.absdiv(0, y, 182, row_h, f"f-row-bg{alt}")
        p.text(2, y + 2.0, 16, esc(row["kategori"]), cls="f-cell cat")
        p.text(22, y + 1.6, 42, esc(row["item"]), cls="f-cell item")
        p.text(68, y + 2.0, 16, esc(row["sifat"]), cls="f-cell")
        p.text(140, y + 1.3, 40, esc(row["catatan"]), cls="f-cell note")
        p.box_field(f"bulanan_{i + 1:02d}", 87.6, y + 1.7, 22.8, 7.2)
        p.box_field(f"tahunan_{i + 1:02d}", 113.6, y + 1.7, 22.8, 7.2)

    # baris total
    ty = table_end
    p.absdiv(0, ty, 182, total_h, "f-total-bg", "border-radius:0;")
    p.text(4, ty + 2.9, 24, "TOTAL", cls="f-total-label")
    p.text(27, ty + 3.1, 58, "Jumlahkan seluruh nilai bulanan dan tahunan", cls="f-note", style="font-size:5.9pt;")
    p.box_field("total_bulanan", 87.6, ty + 1.2, 22.8, 7.2)
    p.box_field("total_tahunan", 113.6, ty + 1.2, 22.8, 7.2)

    # --- Panduan -----------------------------------------------------------
    panel_y = ty + total_h + 4
    panel_h = 264.5 - panel_y
    p.panel(0, panel_y, 182, panel_h, cls="f-panel")
    p.section_title(4, panel_y + 3.5, "Cara Menghitung & Mengisi")
    tips = [
        (
            "1 · Biaya tetap bulanan",
            "Vercel Pro + Supabase Pro + domain (÷12) + email/tooling + cadangan kurs 10–15%. Honor reviewer dan payment gateway dibayar dari pendapatan, bukan dari kas kampus.",
        ),
        (
            "2 · Durasi, cadangan & nilai tahunan",
            "Isi durasi program (6 bulan untuk grant kampus) dan cadangan kas dalam bulan (0–2). Nilai tahunan untuk biaya sekali bayar atau 12 × nilai bulanan. Cadangan 1–2 bulan realistis hanya bila biaya ditekan.",
        ),
        (
            "3 · Batas aman & runway",
            "Batas aman = saldo kas ÷ (durasi + cadangan). Contoh: Rp 7,5 jt ÷ (6 + 1) ≈ Rp 1,07 jt/bulan. Runway = saldo kas ÷ total biaya tetap bulanan. Bila belanja melewati batas, hentikan pengeluaran baru.",
        ),
    ]
    tx = [4, 62.5, 121]
    tw = [55, 55, 57]
    for (head, body), x, w in zip(tips, tx, tw):
        p.text(
            x, panel_y + 9.5, w,
            f'<b style="color:#0a3452">{esc(head)}.</b> {esc(body)}',
            cls="f-note", style="font-size:6.3pt;",
        )
    p.text(
        4, 264.5 - 5.2, 174,
        "Acuan harga Desember 2026; cek ulang saat membayar. Formulir ini alat bantu perencanaan, bukan laporan keuangan resmi.",
        cls="f-note", style="font-size:6pt;color:#71869a;",
    )

    info = render_form(
        p, FORM_DIR / "Form-Anggaran-Pilot.pdf", "form-anggaran",
        subject="Formulir anggaran pilot UDream AI",
        keywords="UDream AI, formulir, anggaran pilot, biaya tetap, runway, batas aman",
    )
    info["title"] = "Formulir Anggaran Pilot"
    return info


# ==========================================================================
# Formulir F3 — Eksperimen Monetisasi
# ==========================================================================

def build_form_eksperimen() -> dict:
    p = FormPage(
        title="Formulir Eksperimen Monetisasi",
        lead=(
            "Rencanakan satu eksperimen harga untuk satu penawaran dan satu segmen. Isi hasil hanya dari transaksi nyata; "
            "jangan gunakan survei minat sebagai bukti pendapatan."
        ),
        badge="Formulir F3 · Pendamping Dokumen 03",
        colophon="Formulir ini mendampingi Dokumen 03 — Strategi Monetisasi UDream AI.",
    )
    p.chrome()

    # --- A. Hipotesis & rancangan -----------------------------------------
    p.panel(0, 38, 182, 62)
    p.section_title(4, 42, "A · Hipotesis & Rancangan Eksperimen")
    p.text_field("hipotesis", 4, 54, 174, "Hipotesis (jika … maka … karena …)")
    p.text_field(
        "aliran", 4, 71, 54, "Aliran pendapatan", kind="combo",
        choices=["Review dokumen", "Paket 3 dokumen", "Pilot kampus", "Workshop", "Sponsor / CSR", "Lainnya"],
        default="Review dokumen",
    )
    p.text_field("penawaran", 61, 71, 56, "Penawaran (nama paket & isi)")
    p.text_field("segmen", 120, 71, 58, "Segmen sasaran (spesifik)")
    p.text_field("harga_uji_rp", 4, 88, 42, "Harga uji (Rp)")
    p.text_field("tanggal_mulai", 49, 88, 41, "Tanggal mulai (DD/MM/YYYY)")
    p.text_field("tanggal_selesai", 93, 88, 41, "Tanggal selesai (DD/MM/YYYY)")
    p.text_field("target_transaksi", 137, 88, 41, "Target transaksi (jumlah)")

    # --- B. Hasil aktual ---------------------------------------------------
    p.panel(0, 104, 182, 46)
    p.section_title(4, 108, "B · Hasil Aktual (isi setelah transaksi nyata)")
    p.text_field("transaksi_aktual", 4, 120, 36, "Transaksi aktual (jumlah)")
    p.text_field("pendapatan_rp", 42, 120, 44, "Pendapatan (Rp)")
    p.text_field("biaya_reviewer_rp", 88, 120, 44, "Biaya reviewer (Rp)")
    p.text_field("biaya_pembayaran_rp", 134, 120, 44, "Biaya pembayaran (Rp)")
    p.text_field("biaya_lain_rp", 4, 137, 42, "Biaya lain (Rp)")
    p.text_field("margin_rp", 49, 137, 42, "Margin bersih (Rp)")
    p.text_field("margin_persen", 94, 137, 40, "Margin (%)")
    p.text_field("bukti_pembayaran", 137, 137, 41, "Bukti pembayaran (ID / tautan)")

    # --- C. Keputusan & catatan -------------------------------------------
    p.panel(0, 154, 182, 59)
    p.section_title(4, 158, "C · Status, Keputusan & Catatan")
    p.text_field(
        "status", 4, 169, 44, "Status eksperimen", kind="combo",
        choices=["Direncanakan", "Berjalan", "Selesai", "Dihentikan"],
        default="Direncanakan",
    )
    p.text_field(
        "keputusan", 51, 169, 64, "Keputusan", kind="combo",
        choices=["Belum diputuskan", "Lanjutkan", "Ubah harga", "Ubah penawaran", "Hentikan"],
        default="Belum diputuskan",
    )
    p.text_field("tanggal_keputusan", 118, 169, 60, "Tanggal keputusan (DD/MM/YYYY)")
    p.label(4, 182.5, 174, "Catatan: apa yang dipelajari, apa yang akan diubah pada eksperimen berikutnya")
    p.box_field("catatan", 4, 187, 174, 22, kind="multiline")

    # --- D. Rubrik keputusan ----------------------------------------------
    p.panel(0, 217, 182, 45, cls="f-panel tint")
    p.section_title(4, 221, "Rubrik Keputusan")
    rules = [
        ("LANJUTKAN JIKA", "#0b6b3a",
         "Target transaksi tercapai; margin bersih positif setelah biaya reviewer dan pembayaran; pembeli bersedia membayar harga penuh."),
        ("UBAH JIKA", "#9c6b12",
         "Ada minat dan transaksi awal, tetapi harga, paket, atau kanal belum menghasilkan konversi berulang. Catat perubahan sebagai eksperimen baru."),
        ("HENTIKAN JIKA", "#a33a2b",
         "Tidak ada transaksi nyata setelah 14 hari kanal aktif. Jangan menambah biaya iklan atau fitur; alihkan ke aliran prioritas lain."),
    ]
    rx = [4, 62.5, 121]
    rw = [55, 55, 57]
    for (head, color, body), x, w in zip(rules, rx, rw):
        p.text(x, 227, w, esc(head), cls="f-card-label", style=f"color:{color};")
        p.text(x, 231, w, esc(body), cls="f-note", style="font-size:6.5pt;")
    p.text(
        4, 252.5, 174,
        "Survei minat bukan bukti pendapatan. Hanya pembayaran nyata yang dihitung. Jangan menjual AI atau pembayaran yang masih simulasi sebagai layanan final.",
        cls="f-note", style="font-size:6.2pt;color:#5e4a1d;background:#fff8e7;border-left:2.5px solid #c99322;padding:2mm 2.6mm;width:174mm;",
    )

    info = render_form(
        p, FORM_DIR / "Form-Eksperimen-Monetisasi.pdf", "form-eksperimen",
        subject="Formulir eksperimen monetisasi UDream AI",
        keywords="UDream AI, formulir, eksperimen monetisasi, harga uji, margin",
    )
    info["title"] = "Formulir Eksperimen Monetisasi"
    return info


def main() -> list[dict]:
    FORM_DIR.mkdir(parents=True, exist_ok=True)
    results = [build_form_log(), build_form_anggaran(), build_form_eksperimen()]
    print(f"Output formulir: {FORM_DIR}\n")
    for info in results:
        print(
            f"OK  {info['path']}: 1 hal · {info['fields']} field "
            f"({info['text']} teks · {info['combo']} dropdown · {info['checkbox']} centang)"
        )
    print(f"\nSelesai {len(results)} formulir interaktif.")
    return results


if __name__ == "__main__":
    main()
