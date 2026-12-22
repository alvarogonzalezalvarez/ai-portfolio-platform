import type { APIRoute } from "astro";
import { LOCALES, PAGES, absoluteUrl } from "../domain/routes.ts";

export const GET: APIRoute = () => {
  const urls = Object.values(PAGES).flatMap((paths) =>
    LOCALES.map((locale) => `  <url><loc>${absoluteUrl(paths[locale])}</loc></url>`),
  );
  return new Response(
    [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...urls,
      "</urlset>",
      "",
    ].join("\n"),
    { headers: { "Content-Type": "application/xml; charset=utf-8" } },
  );
};
