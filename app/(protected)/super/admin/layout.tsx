import { SuperAdminShell } from "@/features/superuser/ui/SuperAdminShell";
import { getCurrentUser } from "@/server/users";
import { redirect } from "next/navigation";

export default async function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  const data = await getCurrentUser();
  if (!data) redirect("/login");
  if (!data.isSuperUser) redirect("/");

  return <SuperAdminShell email={data.user.email}>{children}</SuperAdminShell>;
}
