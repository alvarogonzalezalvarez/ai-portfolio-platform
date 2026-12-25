import { absoluteUrl, LOCALES, type Locale } from "./routes.ts";
import { PORTRAIT } from "./site.ts";

interface Organization {
  name: string;
  url: string;
}

export interface Author {
  name: string;
  shortName: string;
  jobTitle: string;
  locality: string;
  countryCode: string;
  employer: Organization;
  university: Organization;
  /** What the author specialises in, in the same words in every language. */
  topics: string[];
  profiles: string[];
}

export interface ProfilePageInput {
  author: Author;
  /** Skills of the resume. */
  skills: string[];
  locale: Locale;
  /** Canonical URL of the page. */
  url: string;
  description: string;
}

const home = absoluteUrl("/");
const personId = `${home}#person`;
const websiteId = `${home}#website`;

/**
 * The author and the website, the same on every page that names them. The `@id` values
 * are the ones the previous site published, so they keep naming the same things.
 */
function siteNodes(author: Author, skills: string[]) {
  return [
    {
      "@type": "Person",
      "@id": personId,
      name: author.name,
      alternateName: author.shortName,
      jobTitle: author.jobTitle,
      url: home,
      image: absoluteUrl(PORTRAIT),
      address: {
        "@type": "PostalAddress",
        addressLocality: author.locality,
        addressCountry: author.countryCode,
      },
      knowsAbout: [...author.topics, ...skills],
      alumniOf: { "@type": "CollegeOrUniversity", ...author.university },
      worksFor: { "@type": "Organization", ...author.employer },
      sameAs: author.profiles,
    },
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: home,
      name: author.name,
      alternateName: author.shortName,
      inLanguage: [...LOCALES],
      publisher: { "@id": personId },
    },
  ];
}

/** Structured data of a page about the author. */
export function profilePageGraph({ author, skills, locale, url, description }: ProfilePageInput) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...siteNodes(author, skills),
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

export interface ArticleInput {
  author: Author;
  /** Skills of the resume. */
  skills: string[];
  locale: Locale;
  /** Canonical URL of the article. */
  url: string;
  headline: string;
  description: string;
  /** Absolute URL of its image. */
  image: string;
  published: Date;
}

/** Structured data of an article. It has not changed since it was published. */
export function articleGraph({
  author,
  skills,
  locale,
  url,
  headline,
  description,
  image,
  published,
}: ArticleInput) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...siteNodes(author, skills),
      {
        "@type": "Article",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline,
        description,
        image,
        datePublished: published.toISOString(),
        dateModified: published.toISOString(),
        inLanguage: locale,
        isPartOf: { "@id": websiteId },
        author: { "@id": personId },
      },
    ],
  };
}

/** JSON that is safe inside a `<script>` element: no text can close it. */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data).replaceAll("<", "\\u003c");
}
