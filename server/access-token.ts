import { randomInt } from "node:crypto";
import { generateAccessToken } from "@/features/invitations/domain/access-token";
import { prisma } from "@/lib/prisma";

/**
 * Gera um token alfanumérico de 9 caracteres garantindo ausência de colisão no banco.
 * Deve ser usado apenas no servidor (usa node:crypto e Prisma).
 */
export async function generateUniqueAccessToken(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const candidate = generateAccessToken((maxExclusive) => randomInt(maxExclusive));
    const existing = await prisma.inviteToken.findUnique({
      where: { token: candidate },
      select: { id: true },
    });
    if (!existing) return candidate;
  }
  throw new Error("No se pudo generar un token único. Intenta nuevamente.");
}
