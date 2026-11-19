import Link from "next/link";
import { Logo } from "./logo";

const productLinks = [
  { href: "/opportunities", label: "Direktori peluang" },
  { href: "/reviewer", label: "Review dokumen" },
  { href: "/pricing", label: "Harga" },
  { href: "/assessment", label: "Cek kelayakan" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-500">
              Profil kelayakan, direktori terverifikasi, dan review dokumen
              untuk beasiswa serta pertukaran mahasiswa Indonesia.
            </p>
            <p className="mt-4 inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200">
              Prototipe frontend · data contoh
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Produk
            </p>
            <ul className="mt-3 space-y-2.5">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-600 transition-colors hover:text-slate-900"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-slate-500">
              Tentang data
            </p>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-600">
              <li>Setiap peluang punya tautan sumber dan tanggal verifikasi.</li>
              <li>Tanggal di prototipe ini adalah contoh, bukan pengumuman resmi.</li>
              <li>Tidak ada file yang dikirim ke server pada versi ini.</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-slate-100 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 Padu.ai. Prototipe untuk pengembangan produk.</p>
          <p>
            Selalu periksa pengumuman resmi di situs penyelenggara sebelum
            mendaftar.
          </p>
        </div>
      </div>
    </footer>
  );
}
