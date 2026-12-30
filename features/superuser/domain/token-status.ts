export type TokenStatus = "active" | "used" | "invalid";

export interface TokenStatusInput {
  usedAt: Date | string | null;
  expiresAt: Date | string;
}

function toDate(value: Date | string): Date {
  return value instanceof Date ? value : new Date(value);
}

/**
 * Deriva o status de um token de acesso a partir das datas persistidas.
 * Usado tem prioridade sobre expirado: um token resgatado continua "usado"
 * mesmo depois que a janela de validade original terminou.
 */
export function getTokenStatus(input: TokenStatusInput, now: Date = new Date()): TokenStatus {
  if (input.usedAt) return "used";
  if (toDate(input.expiresAt).getTime() <= now.getTime()) return "invalid";
  return "active";
}
