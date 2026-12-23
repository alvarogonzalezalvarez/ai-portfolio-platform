import type { Locale } from "./routes.ts";

const FORMATS: Record<Locale, Intl.DateTimeFormat> = {
  // The form the previous blog used.
  en: new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" }),
  es: new Intl.DateTimeFormat("es-ES", { dateStyle: "long", timeZone: "UTC" }),
};

export function formatDate(date: Date, locale: Locale): string {
  return FORMATS[locale].format(date);
}
