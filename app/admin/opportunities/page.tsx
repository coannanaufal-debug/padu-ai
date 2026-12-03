import type { Metadata } from "next";
import { AdminOpportunitiesClient } from "@/components/admin/admin-opportunities-client";

export const metadata: Metadata = {
  title: "Kelola peluang (Admin) — UDream AI",
  description: "Panel admin untuk mengelola data peluang dan riwayat verifikasi.",
};

export default function AdminOpportunitiesPage() {
  return <AdminOpportunitiesClient />;
}
