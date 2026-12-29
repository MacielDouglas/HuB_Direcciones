import type { Locale } from "./types";

export const LOCALE_STORAGE_KEY = "direcciones.locale";
export const LOCALE_COOKIE_NAME = "direcciones.locale";

const ACCEPT_LANGUAGE_REGEX = /^(pt|es)(?:[-_]|$)/i;

/**
 * Resolve o idioma ativo: preferência explícita (cookie/banco) > Accept-Language > pt.
 */
export function resolveLocale(
  preferred: Locale | null | undefined,
  acceptLanguage?: string | null,
): Locale {
  if (preferred === "pt" || preferred === "es") return preferred;
  if (acceptLanguage && ACCEPT_LANGUAGE_REGEX.test(acceptLanguage)) {
    const detected = acceptLanguage.slice(0, 2).toLowerCase();
    if (detected === "pt" || detected === "es") return detected;
  }
  return "pt";
}
