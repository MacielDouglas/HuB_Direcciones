import { prisma } from "@/lib/prisma";

export async function getOrganizationBySlugService(slug: string) {
  if (!slug) throw new Error("El slug es requerido.");

  // Retorna apenas a organização: a lista de pessoas não é consumida por
  // nenhum layout/página e pesava em todas as rotas do tenant.
  return prisma.organization.findUnique({
    where: { slug },
  });
}
