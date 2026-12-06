import type { MetadataRoute } from "next";

// Next.js 16 memerlukan konfigurasi statis eksplisit untuk metadata route
// saat `output: "export"`.
export const dynamic = "force-static";

// `??` tidak menolong bila variabel ada tapi kosong (mis. `NEXT_PUBLIC_SITE_URL=`),
// dan `new URL("")` akan melempar error saat build.
const siteUrl =
  (process.env.NEXT_PUBLIC_SITE_URL || "").trim() ||
  "https://udream-ai-swart.vercel.app";

// Halaman admin, API, dan callback auth tidak perlu diindeks.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin/", "/api/", "/auth/"],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
