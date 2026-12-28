"""Bangun PDF interaktif UDream AI: dokumen individu + Company Pack.

Alur:
1. Markdown -> HTML bertema perusahaan (sampul, daftar isi, ringkasan visual, isi, tutup).
2. Render dengan Chrome headless (print-to-pdf) sambil membawa tautan & outline.
3. Dua-pass untuk mengisi nomor halaman daftar isi dari target tautan internal.
4. Stempel footer bernomor + tautan "Daftar Isi", metadata, dan bookmark final
   dengan PyMuPDF.
"""

from __future__ import annotations

import html
import os
import re
import shutil
import subprocess
import sys
import tempfile
from datetime import datetime
from pathlib import Path

import pymupdf as fitz

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))

from content import (  # noqa: E402
    DATE_LONG,
    DOCS,
    MASTER,
    back_cover_html,
    cover_html,
    divider_page_html,
    esc,
    master_toc_page_html,
    toc_page_html,
    visual_page_html,
)
from md_engine import ConvertedDoc, convert_markdown  # noqa: E402

CSS = (HERE / "style.css").read_text(encoding="utf-8")
OUT_DIR = ROOT / "docs" / "pdf"
BUILD_DIR = Path(tempfile.gettempdir()) / "udream-pdf-build"

CHROME_CANDIDATES = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]
FONT_REG = Path(r"C:\Windows\Fonts\segoeui.ttf")
FONT_SEMI = Path(r"C:\Windows\Fonts\seguisb.ttf")
FONT_REG_OBJ = fitz.Font(fontfile=str(FONT_REG))
FONT_SEMI_OBJ = fitz.Font(fontfile=str(FONT_SEMI))

MARGIN_LR = 16 * 72 / 25.4  # 16 mm
FOOTER_COLOR_LEFT = (0.40, 0.46, 0.53)
FOOTER_COLOR_RIGHT = (0.086, 0.337, 0.51)
FOOTER_RULE = (0.855, 0.90, 0.94)


def find_chrome() -> str:
    for candidate in CHROME_CANDIDATES:
        if Path(candidate).exists():
            return candidate
    raise RuntimeError("Chrome/Edge tidak ditemukan untuk render PDF.")


CHROME = find_chrome()


def wrap_html(title: str, body: str) -> str:
    return (
        "<!doctype html><html lang=\"id\"><head><meta charset=\"utf-8\">"
        f"<title>{esc(title)}</title><style>{CSS}</style></head>"
        f"<body>{body}</body></html>"
    )


def render_chrome(html_path: Path, pdf_path: Path) -> None:
    cmd = [
        CHROME,
        "--headless=new",
        "--disable-gpu",
        "--disable-extensions",
        "--hide-scrollbars",
        "--no-pdf-header-footer",
        "--generate-pdf-document-outline",
        "--virtual-time-budget=4000",
        f"--print-to-pdf={pdf_path}",
        html_path.as_uri(),
    ]
    proc = subprocess.run(cmd, capture_output=True, timeout=180)
    if proc.returncode != 0 or not pdf_path.exists():
        err = proc.stderr.decode("utf-8", errors="replace")[-2000:]
        raise RuntimeError(f"Chrome gagal merender {html_path.name}: {err}")


def extract_toc_targets(doc: fitz.Document, expected_count: int) -> tuple[list[int], int]:
    """Ambil target halaman (1-based) dari tautan daftar isi, berurutan.

    Mulai dari halaman 2 (indeks 1). Berhenti setelah expected_count tautan
    internal ditemukan, sehingga tautan quick-nav di halaman ringkasan visual
    tidak ikut terhitung.
    """
    targets: list[int] = []
    last_page = 1
    for pno in range(1, len(doc)):
        links = doc[pno].get_links()
        gotos = [
            lnk
            for lnk in links
            if lnk.get("kind") in (fitz.LINK_GOTO, fitz.LINK_NAMED, 4)
            and "page" in lnk
            and lnk.get("page", -1) >= 0
        ]
        gotos.sort(key=lambda l: (round(l["from"].y0, 1), l["from"].x0))
        for lnk in gotos:
            targets.append(int(lnk["page"]) + 1)
            last_page = pno
            if len(targets) == expected_count:
                return targets, last_page
    raise RuntimeError(
        f"Jumlah tautan daftar isi tidak sesuai: dapat {len(targets)}, harus {expected_count}"
    )


def inject_page_numbers(base_html: str, page_map: dict[str, int]) -> str:
    out = base_html
    for anchor, page in page_map.items():
        old = f'data-ref="{anchor}">00</span>'
        new = f'data-ref="{anchor}">{page:02d}</span>'
        if old not in out:
            raise KeyError(f"Placeholder nomor halaman tidak ditemukan untuk {anchor}")
        out = out.replace(old, new, 1)
    return out


def render_multipass(
    base_html: str,
    anchors: list[str],
    work_name: str,
) -> tuple[Path, dict[str, int], int]:
    """Render berulang sampai nomor halaman daftar isi stabil."""
    page_map = {anchor: 0 for anchor in anchors}
    pass_pdf: Path | None = None
    toc_last_page = 1
    for attempt in range(1, 5):
        html_text = inject_page_numbers(base_html, page_map)
        html_path = BUILD_DIR / f"{work_name}.html"
        pass_pdf = BUILD_DIR / f"{work_name}-pass.pdf"
        html_path.write_text(html_text, encoding="utf-8")
        render_chrome(html_path, pass_pdf)
        doc = fitz.open(pass_pdf)
        targets, toc_last_page = extract_toc_targets(doc, len(anchors))
        doc.close()
        new_map = dict(zip(anchors, targets))
        if new_map == page_map:
            return pass_pdf, page_map, toc_last_page
        page_map = new_map
    raise RuntimeError(f"Nomor halaman daftar isi tidak stabil untuk {work_name}")


def build_outline(
    raw_outline: list[list],
    expected: list[tuple[int, str]],
    prepend: list[list],
) -> list[list]:
    if len(raw_outline) != len(expected):
        preview_raw = [t[1] for t in raw_outline[:8]]
        preview_exp = [t[1] for t in expected[:8]]
        raise RuntimeError(
            f"Outline Chrome tidak cocok: raw={len(raw_outline)} expected={len(expected)}\n"
            f"raw: {preview_raw}\nexp: {preview_exp}"
        )
    result = [list(item) for item in prepend]
    for (level, title), raw in zip(expected, raw_outline):
        result.append([level, title, int(raw[2])])
    return result


def stamp_footer(
    doc: fitz.Document,
    short_title: str,
    toc_pages: set[int],
) -> int:
    total = len(doc)
    added_links = 0
    for idx in range(1, total - 1):  # lewati sampul (0) dan tutup belakang (terakhir)
        page = doc[idx]
        w, h = page.rect.width, page.rect.height
        left = MARGIN_LR
        right = w - MARGIN_LR
        rule_y = h - 39.5
        text_y = h - 28.5

        shape = page.new_shape()
        shape.draw_line(fitz.Point(left, rule_y), fitz.Point(right, rule_y))
        shape.finish(color=FOOTER_RULE, width=0.65)
        shape.commit()

        left_text = f"UDream AI  ·  {short_title}  ·  Dokumen Internal"
        page.insert_text(
            fitz.Point(left, text_y),
            left_text,
            fontname="segoe",
            fontfile=str(FONT_REG),
            fontsize=6.7,
            color=FOOTER_COLOR_LEFT,
        )

        page_label = f"{idx + 1:02d} / {total:02d}"
        label_w = FONT_SEMI_OBJ.text_length(page_label, fontsize=6.8)
        page.insert_text(
            fitz.Point(right - label_w, text_y),
            page_label,
            fontname="segoe-semibold",
            fontfile=str(FONT_SEMI),
            fontsize=6.8,
            color=FOOTER_COLOR_RIGHT,
        )

        if idx not in toc_pages:
            toc_text = "Daftar Isi ↑"
            toc_w = FONT_SEMI_OBJ.text_length(toc_text, fontsize=6.6)
            tx = right - label_w - 13 - toc_w
            page.insert_text(
                fitz.Point(tx, text_y),
                toc_text,
                fontname="segoe-semibold",
                fontfile=str(FONT_SEMI),
                fontsize=6.6,
                color=FOOTER_COLOR_RIGHT,
            )
            rect = fitz.Rect(tx - 1.5, text_y - 6.5, tx + toc_w + 1.5, text_y + 2.2)
            page.insert_link(
                {
                    "kind": fitz.LINK_GOTO,
                    "from": rect,
                    "page": 1,
                    "to": fitz.Point(0, 0),
                    "zoom": 0,
                }
            )
            added_links += 1
    return added_links


def finalize_pdf(
    pass_pdf: Path,
    final_path: Path,
    *,
    title: str,
    subject: str,
    keywords: str,
    short_title: str,
    toc_last_page: int,
    expected_outline: list[tuple[int, str]],
    prepend_outline: list[list],
) -> dict:
    final_path.parent.mkdir(parents=True, exist_ok=True)
    doc = fitz.open(pass_pdf)
    raw_outline = doc.get_toc(simple=True)
    outline = build_outline(raw_outline, expected_outline, prepend_outline)

    toc_pages = set(range(1, toc_last_page + 1))
    footer_links = stamp_footer(doc, short_title, toc_pages)

    now = datetime.now().strftime("D:%Y%m%d%H%M%S+07'00'")
    doc.set_metadata(
        {
            "title": title,
            "author": "UDream AI",
            "subject": subject,
            "keywords": keywords,
            "creator": "UDream AI",
            "producer": "UDream AI · Chromium Skia/PDF + PyMuPDF",
            "creationDate": now,
            "modDate": now,
        }
    )
    doc.set_toc(outline)

    tmp_out = BUILD_DIR / (final_path.stem + "-final.pdf")
    doc.save(tmp_out, garbage=4, deflate=True, deflate_images=True)
    doc.close()
    shutil.copyfile(tmp_out, final_path)

    # Verifikasi akhir
    check = fitz.open(final_path)
    n_pages = len(check)
    check_outline = check.get_toc(simple=True)
    all_links = []
    for page in check:
        all_links.extend(page.get_links())
    goto_links = [lnk for lnk in all_links if "page" in lnk and lnk.get("page", -1) >= 0]
    uri_links = [lnk for lnk in all_links if lnk.get("uri")]
    meta = check.metadata
    info = {
        "file": final_path.name,
        "pages": n_pages,
        "outline": len(check_outline),
        "goto_links": len(goto_links),
        "uri_links": len(uri_links),
        "footer_links": footer_links,
        "title": meta.get("title", ""),
    }
    check.close()
    return info


def build_individual(doc_cfg: dict) -> dict:
    md_text = (ROOT / doc_cfg["md_path"]).read_text(encoding="utf-8")
    converted = convert_markdown(md_text, doc_cfg["slug"])
    body = (
        cover_html(doc_cfg)
        + toc_page_html(doc_cfg, converted)
        + visual_page_html(doc_cfg, converted)
        + f'<div class="doc-body">{converted.body_html}</div>'
        + back_cover_html(doc_cfg)
    )
    base_html = wrap_html(doc_cfg["title"], body)
    anchors = [e.anchor for e in converted.toc]
    work_name = doc_cfg["slug"]
    pass_pdf, page_map, toc_last_page = render_multipass(base_html, anchors, work_name)

    expected_outline: list[tuple[int, str]] = []
    for entry in converted.toc:
        level = 1 if entry.level == 0 else 2
        title = f"{entry.num} {entry.title}".strip() if entry.num else entry.title
        expected_outline.append((level, title))
    visual_page = toc_last_page + 2  # 1-based: halaman setelah daftar isi
    prepend = [[1, "Daftar Isi", 2], [1, "Ringkasan Visual", visual_page]]

    final_path = OUT_DIR / doc_cfg["filename"]
    info = finalize_pdf(
        pass_pdf,
        final_path,
        title=f"{doc_cfg['title']} — UDream AI",
        subject=doc_cfg["subtitle"],
        keywords=f"UDream AI, {doc_cfg['short']}, {doc_cfg['eyebrow']}, 2026",
        short_title=doc_cfg["short"],
        toc_last_page=toc_last_page,
        expected_outline=expected_outline,
        prepend_outline=prepend,
    )
    info["toc_map"] = page_map
    info["toc_last_page"] = toc_last_page
    return info


def build_master(per_doc: list[tuple[dict, ConvertedDoc]]) -> dict:
    toc_anchors: list[str] = []
    for doc_cfg, converted in per_doc:
        toc_anchors.append(f"doc-{doc_cfg['slug']}")
        toc_anchors.extend(e.anchor for e in converted.toc if e.level == 0)

    parts = [cover_html(MASTER), master_toc_page_html([], per_doc)]
    expected_outline: list[tuple[int, str]] = []
    for doc_cfg, converted in per_doc:
        parts.append(divider_page_html(doc_cfg, converted))
        parts.append(visual_page_html(doc_cfg, converted))
        parts.append(f'<div class="doc-body">{converted.body_html}</div>')
        expected_outline.append((1, doc_cfg["title"]))
        for entry in converted.toc:
            level = 2 if entry.level == 0 else 3
            title = f"{entry.num} {entry.title}".strip() if entry.num else entry.title
            expected_outline.append((level, title))
    parts.append(back_cover_html(master=True))
    base_html = wrap_html(MASTER["title"], "".join(parts))

    pass_pdf, page_map, toc_last_page = render_multipass(
        base_html, toc_anchors, "company-pack"
    )
    final_path = OUT_DIR / MASTER["filename"]
    info = finalize_pdf(
        pass_pdf,
        final_path,
        title=f"{MASTER['title']} — UDream AI",
        subject=MASTER["subtitle"],
        keywords="UDream AI, company pack, SOP, modal, monetisasi, segmen target, 2026",
        short_title=MASTER["short"],
        toc_last_page=toc_last_page,
        expected_outline=expected_outline,
        prepend_outline=[[1, "Daftar Isi", 2]],
    )
    info["toc_map"] = page_map
    info["toc_last_page"] = toc_last_page
    return info


def main() -> None:
    BUILD_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    print(f"Chrome: {CHROME}")
    print(f"Output: {OUT_DIR}\n")

    per_doc: list[tuple[dict, ConvertedDoc]] = []
    results: list[dict] = []
    for doc_cfg in DOCS:
        md_text = (ROOT / doc_cfg["md_path"]).read_text(encoding="utf-8")
        per_doc.append((doc_cfg, convert_markdown(md_text, doc_cfg["slug"])))
        info = build_individual(doc_cfg)
        results.append(info)
        print(
            f"OK  {info['file']}: {info['pages']} hal · {info['outline']} bookmark · "
            f"{info['goto_links']} tautan internal · {info['uri_links']} tautan eksternal"
        )

    info = build_master(per_doc)
    results.append(info)
    print(
        f"OK  {info['file']}: {info['pages']} hal · {info['outline']} bookmark · "
        f"{info['goto_links']} tautan internal · {info['uri_links']} tautan eksternal"
    )
    print(f"\nSelesai {len(results)} PDF dokumen.")


if __name__ == "__main__":
    main()
