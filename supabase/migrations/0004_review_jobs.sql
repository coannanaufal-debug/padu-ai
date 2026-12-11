-- ---------------------------------------------------------------------------
-- 0004: job review dokumen yang tahan refresh
--
-- Alur lama mengembalikan hasil di dalam respons POST. Kalau pengguna menutup
-- atau me-refresh halaman saat model masih bekerja, hasilnya hilang tanpa
-- jejak. Sekarang setiap permintaan menjadi baris `review_orders` yang bisa
-- dibaca ulang lewat GET /api/review/[id].
--
-- Teks dokumen tidak disimpan di sini; hanya metadata pesanan dan laporan
-- akhir. `client_id` adalah id acak per browser, bukan identitas pengguna.
-- ---------------------------------------------------------------------------

-- Status baru "gagal" supaya kegagalan latar belakang tetap bisa ditampilkan.
alter table public.review_orders
  drop constraint if exists review_orders_status_check;

alter table public.review_orders
  add constraint review_orders_status_check
  check (status in ('menunggu', 'selesai', 'gagal'));

alter table public.review_orders
  add column if not exists client_id text;
alter table public.review_orders
  add column if not exists model text;
alter table public.review_orders
  add column if not exists error_code text;
alter table public.review_orders
  add column if not exists error_message text;
alter table public.review_orders
  add column if not exists updated_at timestamptz default now();

-- Membaca riwayat satu browser: urutkan yang terbaru lebih dulu.
create index if not exists review_orders_client_id_idx
  on public.review_orders (client_id, submitted_at desc);

comment on column public.review_orders.client_id is
  'ID acak per browser dari localStorage, untuk membaca ulang hasil review.';

-- Baris baru tidak lewat policy ini: route API memakai service role.
drop policy if exists "review_orders_service_all" on public.review_orders;

-- Hasil disimpan per order; payload sudah berbentuk ReviewReport.
comment on column public.review_results.payload is
  'ReviewReport yang dikirim ke klien, ditambah metadata model.';
