import type { MetadataRoute } from "next";

const baseUrl =
  (process.env.NEXT_PUBLIC_SITE_URL || "").trim() ||
  "https://udream-ai-swart.vercel.app";

// Rute statis saja. Id peluang berasal dari database, dan static export
// tidak boleh bergantung pada koneksi Supabase saat build.
// `trailingSlash: true` di next.config, jadi URL sitemap ikut memakai garis miring.
const routes = [
  "/",
  "/opportunities/",
  "/assessment/",
  "/dashboard/",
  "/pricing/",
  "/profile/",
  "/reviewer/",
];

// Diperlukan agar sitemap tetap dihasilkan saat output: "export".
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency: "weekly",
    priority: route === "/" ? 1 : 0.7,
  }));
}
