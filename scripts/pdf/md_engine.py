"""Konversi Markdown dokumen UDream AI menjadi HTML untuk dirender ke PDF.

Hanya mendukung sintaks yang dipakai di docs/*.md: heading, paragraf, tabel,
daftar, task list, blockquote, blok kode, dan inline bold/code/link.
"""

from __future__ import annotations

import html
import re
from dataclasses import dataclass, field


@dataclass
class TocEntry:
    level: int  # 0 = h2, 1 = h3
    num: str
    title: str
    anchor: str


@dataclass
class ConvertedDoc:
    title: str
    metadata: list[tuple[str, str]]
    body_html: str
    toc: list[TocEntry] = field(default_factory=list)


SEPARATOR_RE = re.compile(r"^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$")
UL_RE = re.compile(r"^\s*[-*]\s+")
OL_RE = re.compile(r"^\s*\d+\.\s+")


def inline(text: str) -> str:
    """Render inline markdown (code, link, bold) ke HTML aman."""
    raw = text.strip()
    codes: list[str] = []

    def protect_code(match: re.Match[str]) -> str:
        codes.append(f"<code>{html.escape(match.group(1), quote=False)}</code>")
        return f"\x00CODE{len(codes) - 1}\x00"

    s = html.escape(raw, quote=True)
    s = re.sub(r"`([^`]+)`", protect_code, s)

    def link_repl(match: re.Match[str]) -> str:
        label, url = match.group(1), match.group(2)
        return (
            f'<a class="ext" href="{url}" target="_blank" rel="noopener">'
            f"{label}</a>"
        )

    s = re.sub(r"\[([^\]]+)\]\(([^)\s]+)\)", link_repl, s)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    for idx, code in enumerate(codes):
        s = s.replace(f"\x00CODE{idx}\x00", code)
    return s


def _split_row(line: str) -> list[str]:
    s = line.strip()
    if s.startswith("|"):
        s = s[1:]
    if s.endswith("|"):
        s = s[:-1]
    return [cell.strip() for cell in s.split("|")]


def _parse_table_block(lines: list[str]) -> tuple[list[str], list[list[str]], list[str]] | None:
    if len(lines) < 2:
        return None
    header = _split_row(lines[0])
    if not SEPARATOR_RE.match(lines[1]):
        return None
    sep_cells = _split_row(lines[1])
    aligns: list[str] = []
    for cell in sep_cells:
        c = cell.strip()
        if c.startswith(":") and c.endswith(":"):
            aligns.append("center")
        elif c.endswith(":"):
            aligns.append("right")
        else:
            aligns.append("left")
    while len(aligns) < len(header):
        aligns.append("left")
    rows: list[list[str]] = []
    for line in lines[2:]:
        cells = _split_row(line)
        if len(cells) < len(header):
            cells += [""] * (len(header) - len(cells))
        rows.append(cells[: len(header)])
    return header, rows, aligns


def split_frontmatter(md_text: str) -> tuple[str, list[tuple[str, str]], str]:
    """Ambil judul H1 dan tabel atribut pertama; kembalikan sisa markdown."""
    lines = md_text.splitlines()
    title = ""
    for idx, line in enumerate(lines):
        if line.startswith("# "):
            title = line[2:].strip()
            lines = lines[:idx] + lines[idx + 1 :]
            break
    while lines and not lines[0].strip():
        lines.pop(0)
    metadata: list[tuple[str, str]] = []
    if lines and lines[0].strip().startswith("|"):
        block: list[str] = []
        j = 0
        while j < len(lines) and lines[j].strip().startswith("|"):
            block.append(lines[j].strip())
            j += 1
        parsed = _parse_table_block(block)
        if parsed and parsed[0][0].strip().lower() == "atribut":
            for row in parsed[1]:
                if len(row) >= 2:
                    metadata.append((row[0].strip(), row[1].strip()))
            lines = lines[j:]
    while lines and not lines[0].strip():
        lines.pop(0)
    return title, metadata, "\n".join(lines)


def _render_table(block: list[str]) -> str:
    parsed = _parse_table_block(block)
    if not parsed:
        return ""
    header, rows, aligns = parsed
    ncols = len(header)
    size_class = "tbl-wide" if ncols >= 7 else ("tbl-6" if ncols == 6 else "")
    align_class = {"center": "ta-c", "right": "ta-r", "left": ""}
    out = [f'<div class="table-wrap"><table class="tbl {size_class}">']
    out.append("<thead><tr>")
    for idx, cell in enumerate(header):
        cls = align_class[aligns[idx]]
        cls_attr = f' class="{cls}"' if cls else ""
        out.append(f"<th{cls_attr}>{inline(cell)}</th>")
    out.append("</tr></thead><tbody>")
    for row in rows:
        out.append("<tr>")
        for idx, cell in enumerate(row):
            cls = align_class[aligns[idx]]
            cls_attr = f' class="{cls}"' if cls else ""
            out.append(f"<td{cls_attr}>{inline(cell)}</td>")
        out.append("</tr>")
    out.append("</tbody></table></div>")
    return "".join(out)


def _starts_block(line: str) -> bool:
    s = line.strip()
    return (
        not s
        or s.startswith("#")
        or s.startswith("```")
        or s.startswith("|")
        or s.startswith(">")
        or bool(UL_RE.match(line))
        or bool(OL_RE.match(line))
    )


def _render_list(lines: list[str], ordered: bool) -> str:
    items: list[str] = []
    pattern = OL_RE if ordered else UL_RE
    for line in lines:
        if pattern.match(line):
            items.append(pattern.sub("", line, count=1).strip())
        elif items and line.strip():
            items[-1] += " " + line.strip()
    tag = "ol" if ordered else "ul"
    out = [f"<{tag}>"]
    for item in items:
        if not ordered and item.startswith("[ ] "):
            out.append(
                f'<li class="task"><span class="cb" aria-hidden="true"></span>'
                f"{inline(item[4:])}</li>"
            )
        else:
            out.append(f"<li>{inline(item)}</li>")
    out.append(f"</{tag}>")
    return "".join(out)


def convert_markdown(md_text: str, slug: str, drop_h1: bool = True) -> ConvertedDoc:
    title, metadata, body_md = split_frontmatter(md_text)
    lines = body_md.splitlines()
    out: list[str] = []
    toc: list[TocEntry] = []
    h2_idx = 0
    h3_idx = 0
    i = 0
    n = len(lines)

    while i < n:
        line = lines[i]
        stripped = line.strip()

        if not stripped:
            i += 1
            continue

        # Heading H1 (biasanya sudah dibuang)
        if stripped.startswith("# ") and drop_h1:
            i += 1
            continue

        # Heading H2 / H3
        if stripped.startswith("### "):
            content = stripped[4:].strip()
            m = re.match(r"^(\d+(?:\.\d+)?)\.?\s+(.*)$", content)
            num, text = (m.group(1), m.group(2)) if m else ("", content)
            h3_idx += 1
            anchor = f"{slug}-sub-{h3_idx}"
            toc.append(TocEntry(1, num, text, anchor))
            num_html = f'<span class="sub-num">{html.escape(num)}</span>' if num else ""
            out.append(f'<h3 id="{anchor}">{num_html}{inline(text)}</h3>')
            i += 1
            continue

        if stripped.startswith("## "):
            content = stripped[3:].strip()
            m = re.match(r"^(\d+(?:\.\d+)?)\.?\s+(.*)$", content)
            num, text = (m.group(1), m.group(2)) if m else ("", content)
            h2_idx += 1
            anchor = f"{slug}-sec-{h2_idx}"
            toc.append(TocEntry(0, num, text, anchor))
            if num and num.isdigit():
                badge = num.zfill(2)
            else:
                badge = num
            num_html = f'<span class="sec-num">{html.escape(badge)}</span>' if badge else ""
            out.append(
                f'<h2 id="{anchor}">{num_html}<span class="sec-text">{inline(text)}</span></h2>'
            )
            i += 1
            continue

        # Fenced code block
        if stripped.startswith("```"):
            j = i + 1
            code_lines: list[str] = []
            while j < n and not lines[j].strip().startswith("```"):
                code_lines.append(lines[j])
                j += 1
            code_html = html.escape("\n".join(code_lines))
            out.append(f'<pre><code>{code_html}</code></pre>')
            i = j + 1
            continue

        # Tabel
        if stripped.startswith("|") and i + 1 < n and SEPARATOR_RE.match(lines[i + 1]):
            block: list[str] = []
            j = i
            while j < n and lines[j].strip().startswith("|"):
                block.append(lines[j].strip())
                j += 1
            out.append(_render_table(block))
            i = j
            continue

        # Blockquote / callout
        if stripped.startswith(">"):
            quote_lines: list[str] = []
            j = i
            while j < n and lines[j].strip().startswith(">"):
                q = re.sub(r"^\s*>\s?", "", lines[j]).strip()
                quote_lines.append(q)
                j += 1
            quote_text = " ".join(quote_lines).strip()
            out.append(f'<div class="callout"><p>{inline(quote_text)}</p></div>')
            i = j
            continue

        # Daftar tidak berurutan
        if UL_RE.match(line):
            j = i
            block_lines: list[str] = []
            while j < n:
                cur = lines[j]
                if UL_RE.match(cur):
                    block_lines.append(cur)
                    j += 1
                elif cur.strip() and not _starts_block(cur):
                    block_lines.append(cur)
                    j += 1
                else:
                    break
            out.append(_render_list(block_lines, ordered=False))
            i = j
            continue

        # Daftar berurutan
        if OL_RE.match(line):
            j = i
            block_lines = []
            while j < n:
                cur = lines[j]
                if OL_RE.match(cur):
                    block_lines.append(cur)
                    j += 1
                elif cur.strip() and not _starts_block(cur):
                    block_lines.append(cur)
                    j += 1
                else:
                    break
            out.append(_render_list(block_lines, ordered=True))
            i = j
            continue

        # Paragraf
        para: list[str] = []
        j = i
        while j < n and not _starts_block(lines[j]):
            para.append(lines[j].strip())
            j += 1
        if para:
            out.append(f"<p>{inline(' '.join(para))}</p>")
        else:
            # fallback agar tidak loop
            out.append(f"<p>{inline(stripped)}</p>")
            j = i + 1
        i = j

    return ConvertedDoc(title, metadata, "\n".join(out), toc)
