/** @type {import('next').NextConfig} */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

// Supabase diakses langsung dari browser (auth + RLS), jadi harus diizinkan
// eksplisit di connect-src. Nilai dibaca saat build; Vercel menyuntikkan env ini.
const supabaseUrl = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").trim();
const supabaseOrigins = supabaseUrl
  ? ` ${supabaseUrl} ${supabaseUrl.replace(/^https:/, "wss:")}`
  : "";

// `unsafe-inline` untuk script masih diperlukan: Next.js menyisipkan skrip
// hidrasi/flight-data secara inline dan kita belum memakai nonce per-request.
// Tanpa `unsafe-eval`; dev server ditangani terpisah di bawah.
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${
    process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""
  }`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  `connect-src 'self'${supabaseOrigins}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

// CSP ketat di dev akan memblokir HMR (websocket + eval). Hanya dipasang saat
// produksi supaya `npm run dev` tetap bisa dipakai.
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Content-Security-Policy", value: contentSecurityPolicy }]
    : []),
];

const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ["three"],
  // unpdf memuat build pdf.js serverless (wasm); mammoth memakai zip native.
  // Keduanya butuh require Node asli, bukan bundel Next.
  serverExternalPackages: ["unpdf", "mammoth"],
  output: process.env.STATIC_EXPORT === "1" ? "export" : undefined,
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  ...(basePath ? { basePath } : {}),
  ...(process.env.STATIC_EXPORT === "1"
    ? {}
    : {
        async headers() {
          return [
            {
              source: "/(.*)",
              headers: securityHeaders,
            },
          ];
        },
      }),
};

export default nextConfig;
