import RoleGuard from "@/components/RoleGuard";
import { getOrganizationBySlug } from "@/server/organization/organization.queries";
import { getCurrentUser, requireOrgAdminOrOwner } from "@/server/users";
import { notFound, redirect } from "next/navigation";

export default async function AdminLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ organizationSlug: string }>;
}) {
  const { organizationSlug } = await params;
  // Busca em paralelo: ambas são memoizadas por request.
  const [data, org] = await Promise.all([
    getCurrentUser(),
    getOrganizationBySlug(organizationSlug),
  ]);
  const role = data?.isSuperUser ? "superuser" : (data?.memberRole?.role ?? null);

  // Permissão validada na org da URL (não só na org ativa) —
  // admin da org A não abre /org/B/admin/... trocando o slug.
  if (!org) notFound();
  try {
    await requireOrgAdminOrOwner(org.id);
  } catch {
    redirect(`/org/${organizationSlug}/home`);
  }

  return (
    <RoleGuard minRole="admin" role={role}>
      {children}
    </RoleGuard>
  );
}
