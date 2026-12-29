import { z } from "zod";

export const ACCESS_TOKEN_LENGTH = 9;
export const ACCESS_TOKEN_TTL_MS = 72 * 60 * 60 * 1000; // 72 horas

// Sem caracteres ambíguos (0/O, 1/I/L) para facilitar a leitura e digitação.
export const ACCESS_TOKEN_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

export const ACCESS_TOKEN_PATTERN = /^[A-Z0-9]{9}$/;

export function normalizeAccessToken(value: string): string {
  return value.trim().toUpperCase();
}

export const accessTokenSchema = z
  .string()
  .transform(normalizeAccessToken)
  .pipe(
    z
      .string()
      .regex(
        ACCESS_TOKEN_PATTERN,
        `O token deve ter exatamente ${ACCESS_TOKEN_LENGTH} caracteres alfanuméricos.`,
      ),
  );

type RandomIndex = (maxExclusive: number) => number;

const defaultRandomIndex: RandomIndex = (maxExclusive) => Math.floor(Math.random() * maxExclusive);

export function generateAccessToken(randomIndex: RandomIndex = defaultRandomIndex): string {
  let token = "";
  for (let index = 0; index < ACCESS_TOKEN_LENGTH; index += 1) {
    token += ACCESS_TOKEN_ALPHABET[randomIndex(ACCESS_TOKEN_ALPHABET.length)];
  }
  return token;
}

export function accessTokenExpiry(now: Date = new Date()): Date {
  return new Date(now.getTime() + ACCESS_TOKEN_TTL_MS);
}

export function isAccessTokenExpired(expiresAt: Date, now: Date = new Date()): boolean {
  return expiresAt.getTime() <= now.getTime();
}
