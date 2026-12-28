"""Bangun seluruh PDF interaktif UDream AI.

Menghasilkan:
- docs/pdf/00-UDream-AI-Company-Pack-2026.pdf
- docs/pdf/01-SOP-Verifikasi-Peluang.pdf
- docs/pdf/02-Analisis-Modal-Kampus.pdf
- docs/pdf/03-Strategi-Monetisasi.pdf
- docs/pdf/04-Profil-Segmen-Target.pdf
- docs/pdf/form/Form-Log-Bukti-Verifikasi.pdf
- docs/pdf/form/Form-Anggaran-Pilot.pdf
- docs/pdf/form/Form-Eksperimen-Monetisasi.pdf

Pemakaian:
    python scripts/build-pdfs.py            # dokumen + formulir
    python scripts/build-pdfs.py --docs     # dokumen saja
    python scripts/build-pdfs.py --forms    # formulir saja
"""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE / "pdf"))


def main() -> int:
    parser = argparse.ArgumentParser(description="Bangun PDF interaktif UDream AI.")
    parser.add_argument("--docs", action="store_true", help="Hanya bangun PDF dokumen (01–04 + Company Pack).")
    parser.add_argument("--forms", action="store_true", help="Hanya bangun formulir interaktif.")
    args = parser.parse_args()

    both = not args.docs and not args.forms
    if both or args.docs:
        import build_docs

        build_docs.main()
    if both or args.forms:
        import build_forms

        build_forms.main()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
