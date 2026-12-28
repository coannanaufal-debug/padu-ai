"""Konten, sampul, ringkasan visual, dan halaman penutup PDF UDream AI."""

from __future__ import annotations

import html
from pathlib import Path

from md_engine import ConvertedDoc, TocEntry, inline

ROOT = Path(__file__).resolve().parents[2]
LOGO_URI = (ROOT / "public" / "brand" / "logo-mark.png").as_uri()

DATE_LONG = "28 Desember 2026"

DOCS: list[dict] = [
    {
        "num": "01",
        "slug": "sop",
        "code": "SOP",
        "title": "SOP Verifikasi Penawaran Beasiswa dan Magang",
        "short": "SOP Verifikasi Peluang",
        "eyebrow": "Standar Operasional Prosedur",
        "category": "Operasional",
        "filename": "01-SOP-Verifikasi-Peluang.pdf",
        "md_path": "docs/SOP-VERIFIKASI-PELUANG.md",
        "subtitle": (
            "Prosedur, peran, hierarki sumber, dan kontrol kualitas untuk menjaga "
            "setiap peluang di katalog tetap akurat dan dapat ditelusuri."
        ),
        "cover_stats": [
            ("100%", "peluang resmi bersumber Tier 1", "URL penyelenggara + verifiedAt"),
            ("2 orang", "verifikator ≠ reviewer", "Empat mata untuk publikasi baru"),
            ("0", "tenggat hasil tebakan", "Bila ragu, jangan tayang"),
        ],
    },
    {
        "num": "02",
        "slug": "modal",
        "code": "MODAL",
        "title": "Analisis Kecukupan Modal Kampus untuk UDream AI",
        "short": "Analisis Modal Kampus",
        "eyebrow": "Analisis Keuangan",
        "category": "Keuangan",
        "filename": "02-Analisis-Modal-Kampus.pdf",
        "md_path": "docs/ANALISIS-MODAL-KAMPUS.md",
        "subtitle": (
            "Kerangka keputusan untuk grant kampus Rp 7,5 juta selama ±6 bulan: "
            "batas belanja, runway, titik impas, gate, dan pembinaan non-tunai."
        ),
        "cover_stats": [
            ("Rp 7,5 jt", "grant kampus · ±6 bulan", "Belum cair; perkiraan Januari 2027"),
            ("Rp 1,25 jt", "batas aman belanja/bulan", "M ÷ 6 tanpa cadangan"),
            ("Rp 1,0–1,3 jt", "biaya tetap per bulan", "Rincian batas atas ±Rp 1,38 jt"),
        ],
    },
    {
        "num": "03",
        "slug": "monetisasi",
        "code": "MONETISASI",
        "title": "Strategi Monetisasi UDream AI",
        "short": "Strategi Monetisasi",
        "eyebrow": "Strategi Bisnis",
        "category": "Bisnis",
        "filename": "03-Strategi-Monetisasi.pdf",
        "md_path": "docs/STRATEGI-MONETISASI.md",
        "subtitle": (
            "Peta aliran pendapatan, penawaran prioritas, dan eksperimen 90 hari "
            "untuk membuktikan kesediaan pengguna membayar."
        ),
        "cover_stats": [
            ("Rp 39 rb", "harga uji review dokumen", "Paket 3 dokumen Rp 99 rb"),
            ("3 aliran", "prioritas utama", "Review, paket, pilot kampus"),
            ("90 hari", "validasi transaksi nyata", "Bukan survei minat"),
        ],
    },
    {
        "num": "04",
        "slug": "segmen",
        "code": "SEGMEN",
        "title": "Profil Segmen Target UDream AI",
        "short": "Profil Segmen Target",
        "eyebrow": "Riset Pasar",
        "category": "Pertumbuhan",
        "filename": "04-Profil-Segmen-Target.pdf",
        "md_path": "docs/PROFIL-SEGMEN-TARGET.md",
        "subtitle": (
            "Profil Demografis–Geografis–Psikografis–Behavioral satu segmen awal: "
            "mahasiswa aktif UMY semester 3–6."
        ),
        "cover_stats": [
            ("23.007", "mahasiswa aktif UMY", "TA 2025/2026"),
            ("50,1%", "mahasiswa perempuan", "Prioritas komunikasi, layanan untuk semua"),
            ("Semester 3–6", "fokus segmen awal", "Jenjang S1, semua fakultas"),
        ],
    },
]

MASTER = {
    "num": "00",
    "slug": "pack",
    "title": "UDream AI Company Pack 2026",
    "short": "Company Pack 2026",
    "eyebrow": "Paket Dokumen Strategis & Operasional",
    "category": "Edisi Internal",
    "filename": "00-UDream-AI-Company-Pack-2026.pdf",
    "subtitle": (
        "Empat dokumen inti dalam satu paket interaktif: verifikasi peluang, "
        "kecukupan modal, strategi monetisasi, dan profil segmen target."
    ),
    "cover_stats": [
        ("4 dokumen", "strategi & operasional", "SOP, modal, monetisasi, segmen"),
        ("3 formulir", "interaktif dapat diisi", "Log bukti, anggaran, eksperimen"),
        ("1 kampus", "fokus pilot awal", "UMY · semester 3–6"),
    ],
}

FORMS = [
    {
        "file": "form/Form-Log-Bukti-Verifikasi.pdf",
        "title": "Formulir Log Bukti Verifikasi",
        "desc": "Catat sumber Tier 1, kutipan, arsip, dan persetujuan reviewer.",
    },
    {
        "file": "form/Form-Anggaran-Pilot.pdf",
        "title": "Formulir Anggaran Pilot",
        "desc": "Hitung biaya tetap, saldo kas, batas belanja aman, dan runway.",
    },
    {
        "file": "form/Form-Eksperimen-Monetisasi.pdf",
        "title": "Formulir Eksperimen Monetisasi",
        "desc": "Rencanakan satu eksperimen harga beserta hasil dan keputusannya.",
    },
]


def esc(value: str) -> str:
    return html.escape(value, quote=True)


def _stat_cards(stats: list[tuple[str, str, str]], cls: str = "stat-grid") -> str:
    items = []
    for value, label, note in stats:
        vcls = "val sm" if len(value) > 10 else "val"
        items.append(
            f'<div class="stat"><div class="{vcls}">{esc(value)}</div>'
            f'<div class="lab">{esc(label)}</div>'
            f'<div class="note">{esc(note)}</div></div>'
        )
    return f'<div class="{cls}">{"".join(items)}</div>'


COVER_ORN = """
<svg class="cover-ornament" viewBox="0 0 600 600" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <circle cx="310" cy="300" r="240" stroke="rgba(143,213,255,0.14)" stroke-width="1.2"/>
  <circle cx="310" cy="300" r="196" stroke="rgba(143,213,255,0.10)" stroke-width="1"/>
  <circle cx="310" cy="300" r="138" stroke="rgba(41,176,255,0.20)" stroke-width="1.5"/>
  <circle cx="310" cy="300" r="82" stroke="rgba(143,213,255,0.22)" stroke-width="1.2"/>
  <circle cx="310" cy="300" r="5" fill="#29b0ff" fill-opacity="0.75"/>
  <path d="M70 300 H550" stroke="rgba(143,213,255,0.10)" stroke-width="1"/>
  <path d="M310 60 V540" stroke="rgba(143,213,255,0.10)" stroke-width="1"/>
  <circle cx="310" cy="60" r="4" fill="#8fd5ff" fill-opacity="0.55"/>
  <circle cx="550" cy="300" r="4" fill="#8fd5ff" fill-opacity="0.55"/>
  <circle cx="310" cy="540" r="4" fill="#8fd5ff" fill-opacity="0.45"/>
  <circle cx="70" cy="300" r="4" fill="#8fd5ff" fill-opacity="0.45"/>
</svg>
"""


def cover_html(doc: dict) -> str:
    stats = "".join(
        f'<div class="cov-stat"><div class="v">{esc(v)}</div>'
        f'<div class="l">{esc(l)}</div><div class="n">{esc(n)}</div></div>'
        for v, l, n in doc["cover_stats"]
    )
    ghost = doc["num"] if doc["num"] != "00" else "AI"
    code = f"DOKUMEN {doc['num']} / 04" if doc["num"] != "00" else "COMPANY PACK 2026"
    bottom_right = (
        "Klik daftar isi · Bookmark tersedia di panel PDF"
        if doc["num"] != "00"
        else "Paket interaktif · Bookmark & tautan aktif di dalam PDF"
    )
    return f"""
<div class="cover">
  {COVER_ORN}
  <div class="cover-num">{esc(ghost)}</div>
  <div class="cover-top">
    <div class="brand-lockup">
      <div class="logo-tile"><img src="{LOGO_URI}" alt="Logo UDream AI"></div>
      <div>
        <div class="brand-name">UDream AI</div>
        <div class="brand-sub">Platform Kesiapan Beasiswa &amp; Magang</div>
      </div>
    </div>
    <div class="cover-badge">Dokumen Internal · 2026</div>
  </div>
  <div class="cover-mid">
    <div class="cover-kicker"><span class="k-dot"></span>{esc(code)} · {esc(doc['eyebrow'])}</div>
    <div class="cover-title">{esc(doc['title'])}</div>
    <div class="cover-subtitle">{esc(doc['subtitle'])}</div>
  </div>
  <div class="cover-stats">{stats}</div>
  <div class="cover-bottom">
    <span>Disusun {DATE_LONG} · Versi 1.0</span>
    <span>{bottom_right}</span>
  </div>
</div>
"""


def _meta_items_html(metadata: list[tuple[str, str]]) -> str:
    items = []
    full_labels = {"cakupan", "dokumen terkait", "acuan", "pelacak eksperimen", "segmen"}
    for label, value in metadata:
        full = label.strip().lower() in full_labels or len(value) > 58
        cls = "meta-item full" if full else "meta-item"
        items.append(
            f'<div class="{cls}"><div class="ml">{esc(label)}</div>'
            f'<div class="mv">{inline(value)}</div></div>'
        )
    return "".join(items)


def toc_rows(entries: list[TocEntry]) -> str:
    rows = []
    for e in entries:
        lvl = e.level
        num = e.num
        if lvl == 0 and num.isdigit():
            num = num.zfill(2)
        if not num:
            num = "•"
        rows.append(
            f'<a class="toc-row lvl-{lvl}" href="#{e.anchor}" data-target="{e.anchor}">'
            f'<span class="tn">{esc(num)}</span>'
            f'<span class="tt">{inline(e.title)}</span>'
            f'<span class="tdots"></span>'
            f'<span class="tpage" data-ref="{e.anchor}">00</span></a>'
        )
    return "".join(rows)


def toc_page_html(doc: dict, converted: ConvertedDoc) -> str:
    return f"""
<div class="toc-page">
  <div class="toc-head">
    <div>
      <div class="eyebrow">Navigasi Dokumen</div>
      <div class="toc-title">Daftar Isi</div>
    </div>
    <div class="pdf-badge">PDF Interaktif</div>
  </div>
  <div class="interactive-strip">
    <span class="chip">Klik judul untuk melompat ke bagian</span>
    <span class="chip">Klik tautan sumber untuk membuka referensi</span>
    <span class="chip">Bookmark tersedia di panel PDF</span>
  </div>
  <div class="meta-grid">{_meta_items_html(converted.metadata)}</div>
  <div class="toc-list">{toc_rows(converted.toc)}</div>
  <div class="toc-note">Nomor halaman mengikuti urutan fisik PDF. Formulir interaktif untuk dokumen ini tersedia sebagai berkas terpisah di folder <code>docs/pdf/form/</code>.</div>
</div>
"""


def quick_nav_html(items: list[tuple[str, str]]) -> str:
    if not items:
        return ""
    links = "".join(
        f'<a href="#{anchor}" data-quick="{anchor}">{esc(label)}</a>' for label, anchor in items
    )
    return f'<div class="quick-nav"><span class="qn-label">Langsung ke</span>{links}</div>'


def _anchor(toc: list[TocEntry], number: str) -> str | None:
    for e in toc:
        if e.num == number:
            return e.anchor
    return None


def _nav_for(toc: list[TocEntry], specs: list[tuple[str, str]]) -> list[tuple[str, str]]:
    nav = []
    for label, num in specs:
        anchor = _anchor(toc, num)
        if anchor:
            nav.append((label, anchor))
    return nav


def visual_page_html(doc: dict, converted: ConvertedDoc) -> str:
    toc = converted.toc
    slug = doc["slug"]
    if slug == "sop":
        nav = _nav_for(toc, [("Alur kerja", "6"), ("Hierarki sumber", "5"), ("Aturan siklus", "8"), ("Checklist", "7")])
        steps = [
            ("Intake &amp; deduplikasi", "Kumpulkan kandidat, cek duplikat, simpan sebagai draft."),
            ("Kumpulkan bukti", "URL final Tier 1, kutipan persis, arsip, dan waktu akses ISO 8601."),
            ("Isi draf", "Field sesuai skema; bahasa netral; ketidakpastian ditulis terbuka."),
            ("Review independen", "Cocokkan 100% field berisiko tinggi; setujui, revisi, atau tolak."),
            ("Putuskan &amp; publikasikan", "Jalankan <code>data:check</code> dan <code>test:status</code>; catat persetujuan reviewer."),
            ("Pantau &amp; perbarui", "Cek ulang sesuai kedekatan tenggat; perbarui <code>verifiedAt</code>."),
        ]
        flow = "".join(
            f'<div class="flow-step"><div class="n">{idx + 1}</div>'
            f'<div class="t">{title}</div><div class="d">{desc}</div></div>'
            for idx, (title, desc) in enumerate(steps)
        )
        tiers = [
            ("tier-1", "Tier 1 — resmi penyelenggara", "Halaman program, portal pendaftaran, panduan PDF resmi, pengumuman, dan halaman karier resmi.", "Boleh — dasar publikasi"),
            ("tier-2", "Tier 2 — pendukung", "Halaman resmi kampus atau lembaga yang ikut mengelola program.", "Konteks &amp; verifikasi silang"),
            ("tier-3", "Tier 3 — bukan bukti", "Blog, media massa, akun info beasiswa, repost poster, screenshot tanpa URL, hasil AI.", "Tidak boleh"),
        ]
        tier_html = "".join(
            f'<div class="tier {cls}"><div class="lv">{esc(lv)}</div>'
            f'<div class="desc">{desc}</div><div class="verdict">{verdict}</div></div>'
            for cls, lv, desc, verdict in tiers
        )
        content = f"""
<div class="visual-page">
  <div class="visual-head">
    <div class="eyebrow">Ringkasan Visual · Dokumen {doc['num']}</div>
    <div class="visual-title">Verifikasi berlapis, dari sumber primer ke katalog</div>
    <div class="visual-lead">Enam langkah kerja yang memastikan setiap peluang resmi dapat ditelusuri, ditinjau dua orang, dan diperbarui sebelum tenggat bergerak.</div>
    {quick_nav_html(nav)}
  </div>
  {_stat_cards([
      ("100%", "peluang resmi bersumber Tier 1", "URL penyelenggara + verifiedAt"),
      ("2 orang", "verifikator ≠ reviewer", "Empat mata untuk publikasi baru"),
      ("0", "tenggat hasil tebakan", "Bila sumber tidak menyebut, kosongkan"),
      ("≤24 jam", "koreksi kesalahan", "Setelah laporan pengguna masuk"),
  ])}
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Alur kerja inti</div><div class="panel-sub">Bagian 6 · Dari intake sampai pemantauan berkala</div></div>
    <div class="flow-grid">{flow}</div>
  </div>
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Hierarki sumber</div><div class="panel-sub">Hanya Tier 1 yang boleh menjadi dasar publikasi</div></div>
    {tier_html}
  </div>
</div>"""
        return content

    if slug == "modal":
        nav = _nav_for(toc, [("Komponen biaya", "2"), ("Titik impas", "3"), ("Gate pilot", "5"), ("Pertanyaan kunci", "6")])
        content = f"""
<div class="visual-page">
  <div class="visual-head">
    <div class="eyebrow">Ringkasan Visual · Dokumen {doc['num']}</div>
    <div class="visual-title">Batas aman belanja dari grant Rp 7,5 juta</div>
    <div class="visual-lead">Grant kampus Rp 7,5 juta untuk ±6 bulan, belum cair (perkiraan Januari 2027), dengan pendampingan dosen FEB UMY. Kas grant dipisahkan dari dukungan non-tunai dan dari pendapatan review.</div>
    {quick_nav_html(nav)}
  </div>
  {_stat_cards([
      ("Rp 7,5 jt", "grant kampus · ±6 bulan", "Belum cair; perkiraan Januari 2027"),
      ("Rp 6,0–7,8 jt", "kebutuhan 6 bulan", "Biaya tetap Rp 1,0–1,3 jt/bln"),
      ("Rp 1,25 jt", "batas aman per bulan", "M ÷ 6; ±Rp 1,07 jt bila cadangan 1 bln"),
      ("43–136", "review/bulan untuk impas", "Grant = penyangga waktu, bukan pendapatan"),
  ])}
  <div class="formula">
    <div><div class="fl">Rumus runway</div><div class="fm" style="font-size:12.2pt">Batas belanja aman = M ÷ (6 + cadangan)</div></div>
    <div class="fn">M = Rp 7.500.000 (grant kampus, belum cair). Cadangan 0–2 bulan. Runway = M ÷ rata-rata belanja bulanan.</div>
  </div>
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Batas belanja bulanan dari grant Rp 7,5 juta</div><div class="panel-sub">Kebutuhan 6 bln Rp 6,0–7,8 jt · defisit maks Rp 300 rb</div></div>
    <div class="bars">
      <div class="bar-row"><div class="bar-label">Tanpa cadangan · M ÷ 6</div><div class="bar-track"><div class="bar-fill" style="width:100%"></div></div><div class="bar-val">Rp 1,25 jt/bln</div></div>
      <div class="bar-row"><div class="bar-label">Cadangan 1 bulan · M ÷ 7</div><div class="bar-track"><div class="bar-fill" style="width:86%"></div></div><div class="bar-val">±Rp 1,07 jt/bln</div></div>
      <div class="bar-row"><div class="bar-label">Cadangan 2 bulan · M ÷ 8</div><div class="bar-track"><div class="bar-fill soft" style="width:75%"></div></div><div class="bar-val">Rp 0,94 jt/bln</div></div>
    </div>
  </div>
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Titik impas biaya tetap dari review tunggal</div><div class="panel-sub">Review per bulan pada tiga skenario</div></div>
    <div class="bars">
      <div class="bar-row"><div class="bar-label">Optimis · biaya Rp 1,0 jt<br><span style="font-weight:400;color:#71869a">margin Rp 23.700</span></div><div class="bar-track"><div class="bar-fill warm" style="width:32%"></div></div><div class="bar-val">±43 review/bln</div></div>
      <div class="bar-row"><div class="bar-label">Menengah · biaya Rp 1,15 jt<br><span style="font-weight:400;color:#71869a">margin Rp 16.000</span></div><div class="bar-track"><div class="bar-fill warm" style="width:53%"></div></div><div class="bar-val">±72 review/bln</div></div>
      <div class="bar-row"><div class="bar-label">Konservatif · biaya Rp 1,3 jt<br><span style="font-weight:400;color:#71869a">margin Rp 9.600</span></div><div class="bar-track"><div class="bar-fill warm" style="width:100%"></div></div><div class="bar-val">±136 review/bln</div></div>
    </div>
  </div>
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Alokasi indikatif grant Rp 7,5 juta</div><div class="panel-sub">Iklan &amp; gaji tim Rp 0 di fase awal · aturan resmi perlu konfirmasi</div></div>
    <div class="alloc-grid">
      <div class="alloc"><div class="p">83–86%</div><div class="l">Infrastruktur inti<br>Rp 6,2–6,5 jt</div></div>
      <div class="alloc"><div class="p">14–17%</div><div class="l">Cadangan kas<br>Rp 1,0–1,3 jt</div></div>
      <div class="alloc"><div class="p">0%</div><div class="l">Konten &amp; legal<br>ditunda</div></div>
      <div class="alloc"><div class="p">0%</div><div class="l">Honor reviewer<br>dari pendapatan</div></div>
      <div class="alloc"><div class="p">Non-tunai</div><div class="l">Pembinaan FEB UMY<br>tidak menambah kas</div></div>
    </div>
  </div>
</div>"""
        return content

    if slug == "monetisasi":
        nav = _nav_for(toc, [("Peta aliran", "4"), ("Eksperimen 90 hari", "6"), ("Unit economics", "7"), ("Risiko", "8")])
        content = f"""
<div class="visual-page">
  <div class="visual-head">
    <div class="eyebrow">Ringkasan Visual · Dokumen {doc['num']}</div>
    <div class="visual-title">Tiga aliran prioritas, satu disiplin validasi</div>
    <div class="visual-lead">Fokus pada penawaran yang bisa dijual dalam 90 hari, diuji dengan pembayaran nyata, sambil menahan fitur dan aliran yang belum terbukti.</div>
    {quick_nav_html(nav)}
  </div>
  {_stat_cards([
      ("Rp 39 rb", "harga uji review dokumen", "Paket 3 dokumen Rp 99 rb"),
      ("3 aliran", "prioritas utama", "Review, paket, pilot kampus"),
      ("90 hari", "eksperimen & validasi", "Target pembelajaran, bukan janji"),
      ("43–136", "review/bulan untuk impas", "Tergantung biaya tetap & margin"),
  ])}
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Peta prioritas aliran pendapatan</div><div class="panel-sub">Bagian 4 · Fokus sebelum melebar</div></div>
    <div class="prio-grid">
      <div class="prio">
        <div class="ph">Prioritas 1 · Jual sekarang</div>
        <ul>
          <li><b>Review dokumen</b> — Rp 39.000, reviewer manusia + rubrik</li>
          <li><b>Paket 3 dokumen</b> — Rp 99.000 setelah review pertama</li>
          <li><b>Pilot kampus</b> — per cakupan, jangan di bawah biaya langsung</li>
        </ul>
      </div>
      <div class="prio p2">
        <div class="ph">Prioritas 2 · Sumber kas cepat</div>
        <ul>
          <li><b>Workshop 90 menit</b> — tiket uji Rp 19.000–29.000</li>
          <li><b>Sponsor / CSR</b> — konten atau seri edukasi bersponsor</li>
          <li>Wajib label sponsor; katalog tetap netral</li>
        </ul>
      </div>
      <div class="prio p3">
        <div class="ph">Prioritas 3 · Tunda sampai terbukti</div>
        <ul>
          <li><b>Langganan premium</b> — butuh pengingat &amp; pelacak nyata</li>
          <li><b>Afiliasi</b> — hanya mitra terpercaya dan transparan</li>
          <li><b>Laporan agregat</b> — butuh volume dan pagar privasi</li>
        </ul>
      </div>
    </div>
  </div>
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Eksperimen 90 hari</div><div class="panel-sub">Bagian 6 · Validasi bertahap</div></div>
    <div class="timeline">
      <div class="tl-item"><div class="ph">Hari 1–14</div><div class="tt">Siapkan operasi</div><div class="td">Rubrik, reviewer, SLA, kebijakan refund, pembayaran nyata, kuitansi, halaman harga.</div></div>
      <div class="tl-item"><div class="ph">Hari 15–30</div><div class="tt">10 pembayaran pertama</div><div class="td">Jual ke pengguna hangat; kirim review tepat waktu; kumpulkan umpan balik.</div></div>
      <div class="tl-item"><div class="ph">Hari 31–60</div><div class="tt">Paket &amp; kanal kampus</div><div class="td">Tawarkan paket 3 dokumen; 5 percakapan kampus; jalankan 1 workshop.</div></div>
      <div class="tl-item"><div class="ph">Hari 61–90</div><div class="tt">Bukti model</div><div class="td">Tutup 1 pilot kampus atau sponsor; uji harga tahap kedua setelah 20 review.</div></div>
    </div>
  </div>
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Unit economics</div><div class="panel-sub">Mengacu analisis modal kampus</div></div>
    <div class="alloc-grid four">
      <div class="alloc"><div class="p">±Rp 9.600–23.700</div><div class="l">margin per review tunggal</div></div>
      <div class="alloc"><div class="p">±Rp 19.600–53.300</div><div class="l">margin per paket 3 dokumen</div></div>
      <div class="alloc"><div class="p">±Rp 1,0–1,3 jt</div><div class="l">biaya tetap per bulan</div></div>
      <div class="alloc"><div class="p">19–67 paket</div><div class="l">setara impas per bulan</div></div>
    </div>
  </div>
</div>"""
        return content

    # segmen
    nav = _nav_for(toc, [("Keputusan segmen", "1"), ("Profil DGPB", "3"), ("Validasi 2 minggu", "5"), ("Batasan data", "6")])
    content = f"""
<div class="visual-page">
  <div class="visual-head">
    <div class="eyebrow">Ringkasan Visual · Dokumen {doc['num']}</div>
    <div class="visual-title">Satu kampus dulu, diperluas setelah terbukti</div>
    <div class="visual-lead">Mahasiswa aktif UMY semester 3–6 menjadi segmen awal. Data empiris, bukti pendukung, dan hipotesis dipisahkan agar keputusan tidak berpijak pada asumsi.</div>
    {quick_nav_html(nav)}
  </div>
  {_stat_cards([
      ("23.007", "mahasiswa aktif UMY", "TA 2025/2026"),
      ("50,1%", "mahasiswa perempuan", "Prioritas komunikasi, layanan untuk semua"),
      ("Semester 3–6", "fokus segmen awal", "Jenjang S1, semua fakultas"),
      ("658.259", "mahasiswa PTMA", "Pasar perluasan · Maret 2025"),
  ])}
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Peta pasar</div><div class="panel-sub">Target awal → lingkungan → pasar perluasan</div></div>
    <div class="market-row"><div class="mk-l">UMY · target awal</div><div class="bar-track"><div class="bar-fill" style="width:4%"></div></div><div class="mk-v">23.007</div></div>
    <div class="market-row"><div class="mk-l">DIY · lingkungan</div><div class="bar-track"><div class="bar-fill soft" style="width:33%"></div></div><div class="mk-v">218.814 · 2026</div></div>
    <div class="market-row"><div class="mk-l">PTMA · perluasan</div><div class="bar-track"><div class="bar-fill"></div></div><div class="mk-v">658.259 · Mar 2025</div></div>
  </div>
  <div class="panel">
    <div class="panel-head"><div class="panel-title">Profil Demografis–Geografis–Psikografis–Behavioral</div><div class="panel-sub">Bagian 3 · Status bukti ditandai</div></div>
    <div class="dgp-grid">
      <div class="dgp">
        <div class="head"><div class="letter">D</div><div class="name">Demografis</div></div>
        <ul>
          <li>Mahasiswa aktif UMY, semester 3–6, jenjang S1</li>
          <li>Perempuan 50,1% · laki-laki 49,9% <span class="tag tag-emp">Empiris</span></li>
          <li>Prioritas ekonomi menengah-bawah &amp; calon KIP-Kuliah <span class="tag tag-hip">Hipotesis</span></li>
        </ul>
      </div>
      <div class="dgp">
        <div class="head"><div class="letter">G</div><div class="name">Geografis</div></div>
        <ul>
          <li>Kampus di Kasihan, Bantul, D.I. Yogyakarta <span class="tag tag-emp">Empiris</span></li>
          <li>DIY: 218.814 mahasiswa pada 2026, data semester LLDIKTI V</li>
          <li>Instagram Indonesia: 108 juta pengguna akhir 2025 <span class="tag tag-emp">Empiris</span></li>
        </ul>
      </div>
      <div class="dgp">
        <div class="head"><div class="letter">P</div><div class="name">Psikografis</div></div>
        <ul>
          <li>Ingin naik level: studi lanjut, pengalaman, karier <span class="tag tag-hip">Hipotesis</span></li>
          <li>73% pelajar di studi pembanding berekspektasi rendah <span class="tag tag-bukti">Sampel lain</span></li>
          <li>86% dengar KIP Kuliah, hanya 38% punya info lengkap <span class="tag tag-bukti">Sampel lain</span></li>
        </ul>
      </div>
      <div class="dgp">
        <div class="head"><div class="letter">B</div><div class="name">Behavioral</div></div>
        <ul>
          <li>Mencari info dari media sosial, kampus, senior, grup chat <span class="tag tag-hip">Hipotesis</span></li>
          <li>Simpan atau bagikan konten dulu, buka tautan saat butuh</li>
          <li>Tenggat dekat memicu tindakan; kesediaan bayar wajib diuji</li>
        </ul>
      </div>
    </div>
    <div class="legend">
      <span class="lg-label">Status bukti</span>
      <span class="legend-item"><span class="tag tag-emp">Data empiris</span> sumber dapat ditelusuri</span>
      <span class="legend-item"><span class="tag tag-bukti">Bukti pendukung</span> sampel lain, bukan UMY</span>
      <span class="legend-item"><span class="tag tag-hip">Hipotesis</span> wajib diuji</span>
    </div>
  </div>
</div>"""
    return content


def divider_page_html(doc: dict, converted: ConvertedDoc) -> str:
    h2_items = [e for e in converted.toc if e.level == 0]
    toc_html = "".join(
        f'<div class="dd-toc-item"><span class="n">{esc((e.num.zfill(2) if e.num.isdigit() else e.num) or "•")}</span>'
        f'<span>{inline(e.title)}</span></div>'
        for e in h2_items
    )
    meta_bits = " · ".join(f"{esc(k)}: {inline(v)}" for k, v in converted.metadata[:3])
    return f"""
<div class="doc-divider" id="doc-{doc['slug']}">
  <div class="dd-num">{esc(doc['num'])}</div>
  <div class="dd-top">
    <div class="dd-kicker">Dokumen {doc['num']} / 04 · {esc(doc['eyebrow'])}</div>
    <div class="dd-cat">{esc(doc['category'])}</div>
  </div>
  <div class="dd-mid">
    <div class="dd-rule"></div>
    <h1 class="dd-title" id="doc-{doc['slug']}-title">{esc(doc['title'])}</h1>
    <p class="dd-desc">{esc(doc['subtitle'])}</p>
  </div>
  <div class="dd-toc-label">Dalam dokumen ini</div>
  <div class="dd-toc">{toc_html}</div>
  <div class="dd-meta">{meta_bits}</div>
</div>
"""


def back_cover_html(current_doc: dict | None = None, master: bool = False) -> str:
    rows = []
    for d in DOCS:
        is_current = current_doc is not None and d["slug"] == current_doc["slug"]
        suffix = "Dokumen ini" if is_current else d["category"]
        rows.append(
            f'<div class="bc-doc"><span class="n">{esc(d["num"])}</span>'
            f'<span class="t">{esc(d["title"])}</span><span class="s">{esc(suffix)}</span></div>'
        )
    forms_rows = "".join(
        f'<div class="bc-doc"><span class="n">F{idx + 1}</span>'
        f'<span class="t">{esc(f["title"])}</span><span class="s">Formulir interaktif</span></div>'
        for idx, f in enumerate(FORMS)
    )
    kicker = "UDream AI Company Pack 2026" if master else "UDream AI · Dokumen Internal"
    text = (
        "Paket ini menggabungkan empat dokumen inti UDream AI untuk keputusan operasional, "
        "keuangan, dan pertumbuhan. Seluruh tautan, daftar isi, dan bookmark aktif di dalam PDF."
        if master
        else "Dokumen ini adalah bagian dari paket strategi dan operasional UDream AI 2026. "
        "Seluruh tautan sumber, daftar isi, dan bookmark aktif di dalam PDF."
    )
    return f"""
<div class="backcover">
  <div class="bc-top">
    <div class="brand-lockup">
      <div class="logo-tile"><img src="{LOGO_URI}" alt="Logo UDream AI"></div>
      <div>
        <div class="brand-name">UDream AI</div>
        <div class="brand-sub">Platform Kesiapan Beasiswa &amp; Magang</div>
      </div>
    </div>
    <div class="bc-label">Dokumen Internal · 2026</div>
  </div>
  <div class="bc-mid">
    <div class="bc-kicker">{esc(kicker)}</div>
    <div class="bc-title">Membantu mahasiswa menemukan, memahami, dan mengejar peluang yang tepat.</div>
    <div class="bc-text">{esc(text)}</div>
  </div>
  <div class="bc-docs">
    <div class="bc-docs-title">Dokumen dalam paket</div>
    {''.join(rows)}
    {forms_rows if master else ''}
  </div>
  <div class="bc-bottom">
    <span class="bc-site">udream-ai-swart.vercel.app</span>
    <span>Disusun {DATE_LONG} · Versi 1.0</span>
  </div>
</div>"""


def master_toc_page_html(entries: list[TocEntry], per_doc: list[tuple[dict, ConvertedDoc]]) -> str:
    sections = []
    for doc, converted in per_doc:
        h2s = [e for e in converted.toc if e.level == 0]
        children = "".join(
            f'<a class="toc-row lvl-0" href="#{e.anchor}" data-target="{e.anchor}">'
            f'<span class="tn">{esc(e.num.zfill(2) if e.num.isdigit() else (e.num or "•"))}</span>'
            f'<span class="tt">{inline(e.title)}</span><span class="tdots"></span>'
            f'<span class="tpage" data-ref="{e.anchor}">00</span></a>'
            for e in h2s
        )
        sections.append(
            f'<div class="toc-doc">'
            f'<a class="toc-link-main" href="#doc-{doc["slug"]}" data-target="doc-{doc["slug"]}">'
            f'<span class="tn">Dokumen {esc(doc["num"])}</span>'
            f'<span class="tt">{esc(doc["title"])}</span><span class="tdots"></span>'
            f'<span class="tpage" data-ref="doc-{doc["slug"]}">00</span></a>'
            f'<div class="tsub">{esc(doc["category"])} · {esc(doc["short"])}</div>'
            f'<div class="toc-doc-children">{children}</div></div>'
        )
    forms = "".join(
        f'<div class="bc-doc" style="border-top:1px solid #e3edf5;padding:2mm 0">'
        f'<span class="n" style="color:#156fa8;flex:0 0 8mm;font-size:7pt;font-weight:800">F{idx + 1}</span>'
        f'<span class="t" style="font-size:8.1pt;font-weight:700;color:#1e2d3d">{esc(f["title"])}</span>'
        f'<span class="s" style="margin-left:auto;font-size:6.8pt;color:#71869a">{esc(f["desc"])}</span></div>'
        for idx, f in enumerate(FORMS)
    )
    return f"""
<div class="toc-page">
  <div class="toc-head">
    <div>
      <div class="eyebrow">Navigasi Paket</div>
      <div class="toc-title">Daftar Isi</div>
    </div>
    <div class="pdf-badge">Company Pack 2026 · Interaktif</div>
  </div>
  <div class="interactive-strip">
    <span class="chip">Klik dokumen atau bagian untuk melompat</span>
    <span class="chip">Bookmark tiga tingkat di panel PDF</span>
    <span class="chip">Tautan sumber aktif di setiap dokumen</span>
  </div>
  {''.join(sections)}
  <div class="toc-section-label">Formulir Interaktif Pendukung</div>
  <div style="border:1px solid #dbe7f1;border-radius:2.4mm;padding:1mm 3mm 2mm">{forms}</div>
  <div class="toc-note">Company Pack menggabungkan Dokumen 01–04 beserta ringkasan visual masing-masing. Formulir di atas tersedia sebagai PDF terpisah yang dapat diisi langsung di folder <code>docs/pdf/form/</code>.</div>
  <div class="pack-guide">
    <div class="pg-head">Cara memakai paket ini</div>
    <div class="pg-grid">
      <div class="pg-step"><div class="pg-n">01</div><div><div class="pg-t">Mulai dari ringkasan visual</div><div class="pg-d">Setiap dokumen dibuka dengan satu halaman angka kunci, grafik, dan kerangka keputusan.</div></div></div>
      <div class="pg-step"><div class="pg-n">02</div><div><div class="pg-t">Telusuri bagian lewat tautan</div><div class="pg-d">Gunakan daftar isi, bookmark, atau tautan “Daftar Isi” di footer untuk berpindah cepat.</div></div></div>
      <div class="pg-step"><div class="pg-n">03</div><div><div class="pg-t">Eksekusi dengan formulir</div><div class="pg-d">Isi formulir interaktif untuk log verifikasi, anggaran pilot, dan eksperimen monetisasi.</div></div></div>
    </div>
  </div>
</div>
"""
