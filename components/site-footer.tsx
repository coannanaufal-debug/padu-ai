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
    <footer className="mt-16 border-t border-line bg-transparent sm:mt-24">
      <div className="container-page py-12 sm:py-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-muted">
              Profil kelayakan, direktori terverifikasi, dan review dokumen
              untuk beasiswa serta pertukaran siswa kelas 12 dan mahasiswa Indonesia.
            </p>
            <p className="mt-4 inline-flex rounded-full bg-warm-50 px-3 py-1 text-xs font-semibold text-warm-800 ring-1 ring-inset ring-warm-200">
              Prototipe frontend · data contoh
            </p>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">
              Produk
            </p>
            <ul className="mt-3 space-y-2.5">
              {productLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-ink-muted transition-colors hover:text-ink"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">
              Tentang data
            </p>
            <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-ink-muted">
              <li>Setiap peluang punya tautan sumber dan tanggal verifikasi.</li>
              <li>
                Tanggal di prototipe ini adalah contoh, bukan pengumuman resmi.
              </li>
              <li>
                Dokumen review diproses di server saat kamu mengirimnya, lalu
                teksnya tidak disimpan. Laporan hasil disimpan supaya bisa
                dibuka lagi setelah refresh, dan bisa dihapus dari halaman
                profil.
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-line pt-6 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 UDream AI. Prototipe untuk pengembangan produk.</p>
          <p>
            Selalu periksa pengumuman resmi di situs penyelenggara sebelum
            mendaftar.
          </p>
        </div>
      </div>
    </footer>
  );
}
