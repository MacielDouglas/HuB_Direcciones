import { redirect } from "next/navigation";

interface Props {
  params: Promise<{ organizationSlug: string }>;
}

/** Mantém links antigos funcionando: a home da organização agora vive em /home. */
export default async function OrgHomeRedirectPage({ params }: Props) {
  const { organizationSlug } = await params;
  redirect(`/org/${organizationSlug}/home`);
}
