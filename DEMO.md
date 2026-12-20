# Catatan demo

Panduan singkat untuk mencoba UDream AI. Situs utama: https://udream-ai-swart.vercel.app

Alur ini memakai data prototipe. Tidak perlu akun untuk mulai.

## 1. Mulai sebagai tamu

Buka situs utama. Sesi tamu anonim dibuat otomatis, jadi evaluasi bisa langsung berjalan tanpa login. Profil dan checklist tersimpan di localStorage, lalu disinkronkan ke Supabase bila sesi tersedia.

## 2. Profil dan cek kelayakan

Buka `/assessment`, isi profil empat langkah, lalu lihat ringkasan di `/dashboard`. Kelayakan dipakai sebagai filter: peluang yang belum memenuhi syarat tetap tampil dengan alasannya. Skor kecocokan tidak ditampilkan sebagai persentase.

## 3. Direktori peluang

Buka `/opportunities`. Tersedia pencarian dan filter untuk lima kategori: Beasiswa Nasional, Beasiswa Internasional, Beasiswa Swasta, Exchange, dan Magang. Perhatikan tiga label:

- **Resmi** — punya tautan sumber dan tanggal verifikasi.
- **Data contoh** — ilustrasi prototipe, tanpa tanggal dan verifikasi.
- **Ditutup** — siklus sudah lampau; siklus berikutnya ditampilkan bila diketahui.

Buka satu halaman detail untuk melihat syarat per komponen, rencana belajar, checklist dokumen, dan tautan sumber.

## 4. PDF dan roadmap

Pilih satu program di dashboard lalu tekan **Kunci sebagai roadmap gratis** — itu satu-satunya roadmap yang terbuka tanpa pembayaran. Program lain baru terbuka setelah pembayaran review disimulasikan; tidak ada pembayaran terpisah untuk roadmap. Halaman detail peluang tetap menampilkan roadmap tanpa batasan.

Hasil review bisa diunduh sebagai PDF dari panel hasil, dan dari riwayat untuk review yang sudah selesai. PDF roadmap dan PDF review dibuat di browser memakai jsPDF; isinya tidak dikirim ke server atau disimpan di server.

## 5. Panel admin

Buka `/admin/opportunities` dengan akun admin. Di sini program dapat dikelola, label Resmi/Data contoh dan status siklus diatur. Setiap perubahan kolom tercatat di `verification_logs` sebagai audit per-field.

## 6. Batasan dan pertanyaan

Review dokumen berbasis AI dengan rubric program dan pembayaran masih simulasi; tidak ada model atau backend nyata, dan tidak ada transaksi nyata. File yang dipilih di halaman review tidak diunggah. Data contoh bukan pengumuman resmi; selalu cek tautan sumber penyelenggara. Tidak ada kanal kontak bawaan di prototipe ini, jadi pertanyaan dapat disampaikan langsung kepada tim proyek.
