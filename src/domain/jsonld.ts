import { absoluteUrl, LOCALES, type Locale } from "./routes.ts";

export interface Author {
  name: string;
  shortName: string;
  jobTitle: string;
  locality: string;
  country: string;
  profiles: string[];
}

export interface ProfilePageInput {
  author: Author;
  locale: Locale;
  /** Canonical URL of the page. */
  url: string;
  description: string;
}

/**
 * Structured data of a page about the author. The `@id` values are the ones the
 * previous site published, so they keep naming the same things.
 */
export function profilePageGraph({ author, locale, url, description }: ProfilePageInput) {
  const home = absoluteUrl("/");
  const personId = `${home}#person`;
  const websiteId = `${home}#website`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": personId,
        name: author.name,
        alternateName: author.shortName,
        jobTitle: author.jobTitle,
        url: home,
        address: {
          "@type": "PostalAddress",
          addressLocality: author.locality,
          addressCountry: author.country,
        },
        sameAs: author.profiles,
      },
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: home,
        name: author.name,
        alternateName: author.shortName,
        inLanguage: [...LOCALES],
      },
      {
        "@type": "ProfilePage",
        "@id": `${url}#webpage`,
        url,
        name: author.name,
        description,
        inLanguage: locale,
        isPartOf: { "@id": websiteId },
        mainEntity: { "@id": personId },
      },
    ],
  };
}

/** JSON that is safe inside a `<script>` element: no text can close it. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}
