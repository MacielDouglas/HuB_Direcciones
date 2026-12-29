import { describe, expect, it } from "bun:test";
import {
  ACCESS_TOKEN_ALPHABET,
  ACCESS_TOKEN_LENGTH,
  ACCESS_TOKEN_TTL_MS,
  accessTokenExpiry,
  accessTokenSchema,
  generateAccessToken,
  isAccessTokenExpired,
  normalizeAccessToken,
} from "../access-token";

describe("token de acesso â€” constantes", () => {
  it("tem 9 caracteres alfanumÃ©ricos e validade de 72 horas", () => {
    expect(ACCESS_TOKEN_LENGTH).toBe(9);
    expect(ACCESS_TOKEN_TTL_MS).toBe(72 * 60 * 60 * 1000);
  });

  it("alfabeto contÃ©m apenas letras maiÃºsculas e dÃ­gitos", () => {
    expect(ACCESS_TOKEN_ALPHABET).toMatch(/^[A-Z0-9]+$/);
    expect(new Set(ACCESS_TOKEN_ALPHABET).size).toBe(ACCESS_TOKEN_ALPHABET.length);
  });
});

describe("normalizeAccessToken", () => {
  it("remove espaÃ§os e converte para maiÃºsculas", () => {
    expect(normalizeAccessToken("  ab12cd3ef ")).toBe("AB12CD3EF");
  });
});

describe("accessTokenSchema", () => {
  it("aceita exatamente 9 caracteres alfanumÃ©ricos", () => {
    expect(accessTokenSchema.safeParse("AB12CD3EF").success).toBe(true);
  });

  it("normaliza letras minÃºsculas e espaÃ§os antes de validar", () => {
    const parsed = accessTokenSchema.safeParse("  ab12cd3ef  ");
    expect(parsed.success).toBe(true);
    if (parsed.success) expect(parsed.data).toBe("AB12CD3EF");
  });

  it("rejeita formato antigo de 6 dÃ­gitos numÃ©ricos", () => {
    expect(accessTokenSchema.safeParse("482913").success).toBe(false);
  });

  it("rejeita tamanhos errados", () => {
    expect(accessTokenSchema.safeParse("AB12CD3E").success).toBe(false);
    expect(accessTokenSchema.safeParse("AB12CD3EFG").success).toBe(false);
  });

  it("rejeita sÃ­mbolos, espaÃ§os internos e payloads maliciosos", () => {
    expect(accessTokenSchema.safeParse("AB12-CD3E").success).toBe(false);
    expect(accessTokenSchema.safeParse("AB12 CD3E").success).toBe(false);
    expect(accessTokenSchema.safeParse("<script>").success).toBe(false);
    expect(accessTokenSchema.safeParse("' OR 1=1--").success).toBe(false);
    expect(accessTokenSchema.safeParse("A".repeat(10_000)).success).toBe(false);
  });

  it("rejeita valores que nÃ£o sÃ£o string", () => {
    expect(accessTokenSchema.safeParse(null).success).toBe(false);
    expect(accessTokenSchema.safeParse(123456789).success).toBe(false);
  });
});

describe("generateAccessToken", () => {
  it("gera 9 caracteres pertencentes ao alfabeto", () => {
    const token = generateAccessToken();
    expect(token.length).toBe(9);
    expect(token).toMatch(/^[A-Z0-9]{9}$/);
    expect(accessTokenSchema.safeParse(token).success).toBe(true);
  });

  it("usa a fonte de Ã­ndice injetada (determinÃ­stico para teste)", () => {
    const token = generateAccessToken(() => 0);
    expect(token).toBe(ACCESS_TOKEN_ALPHABET[0].repeat(9));
  });
});

describe("expiraÃ§Ã£o de 72 horas", () => {
  const now = new Date("2026-01-01T12:00:00.000Z");

  it("calcula expiraÃ§Ã£o exatamente 72 horas depois", () => {
    expect(accessTokenExpiry(now).getTime() - now.getTime()).toBe(72 * 60 * 60 * 1000);
  });

  it("nÃ£o considera expirado antes do limite", () => {
    const expiry = accessTokenExpiry(now);
    expect(isAccessTokenExpired(expiry, new Date(now.getTime() + 71 * 60 * 60 * 1000))).toBe(false);
  });

  it("considera expirado no limite e depois", () => {
    const expiry = accessTokenExpiry(now);
    expect(isAccessTokenExpired(expiry, expiry)).toBe(true);
    expect(isAccessTokenExpired(expiry, new Date(expiry.getTime() + 1))).toBe(true);
  });
});
