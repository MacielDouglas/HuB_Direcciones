import { getUserLanguage } from "@/server/users";
import { cookies, headers } from "next/headers";
import { cache } from "react";
import { LOCALE_COOKIE_NAME, resolveLocale } from "./config";
import { dictionaries } from "./dictionaries";
import type { I18nDictionary, Locale } from "./types";

function isLocale(value: string | null | undefined): value is Locale {
  return value === "pt" || value === "es";
}

/**
 * Resolve o idioma ativo no servidor: cookie persistido > preferência no banco > Accept-Language > pt.
 * Server components não têm acesso ao contexto cliente, por isso leem cookie/banco.
 * Memoizado por request para evitar repetir cookies/headers/consulta ao banco.
 */
export const getServerLocale = cache(async (): Promise<Locale> => {
  const store = await cookies();
  const stored = store.get(LOCALE_COOKIE_NAME)?.value;
  if (isLocale(stored)) return stored;

  const fromDb = await getUserLanguage();
  if (fromDb) return fromDb;

  const acceptLanguage = (await headers()).get("accept-language");
  return resolveLocale(null, acceptLanguage);
});

/** Dicionário memoizado por request (o locale já é cacheado). */
export const getServerDictionary = cache(async (): Promise<I18nDictionary> => {
  const locale = await getServerLocale();
  return dictionaries[locale];
});
