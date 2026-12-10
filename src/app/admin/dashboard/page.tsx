import { redirect } from "next/navigation";
import { getAdminFromSessionCookie } from "@/lib/auth";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const admin = await getAdminFromSessionCookie();

  if (!admin) {
    redirect("/admin/login");
  }

  return (
    <AdminDashboardClient
      adminUser={{
        name: admin.name,
        email: admin.email,
      }}
    />
  );
}
