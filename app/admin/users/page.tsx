import type { Metadata } from "next";
import { AdminUsersClient } from "@/components/admin/admin-users-client";

export const metadata: Metadata = {
  title: "Data user (Admin) — UDream AI",
  description: "Panel admin untuk melihat data user dan status pengisian profil.",
};

export default function AdminUsersPage() {
  return <AdminUsersClient />;
}
