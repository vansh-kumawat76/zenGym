
import { getCurrentUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import DashboardLayout from "@/components/layout/DashboardLayout";

export const instant = false;

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();

  // User is not logged in
  if (!user) {
    redirect("/dashboard-login");
  }

  // Only Admin and Trainer can access dashboard
  if (!["admin", "trainer"].includes(user.role)) {
    redirect("/login");
  }

  return <DashboardLayout>{children}</DashboardLayout>;
}
