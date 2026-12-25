import { expect, it } from "vitest";
import { articleGraph, profilePageGraph, serializeJsonLd } from "../../src/domain/jsonld.ts";

const author = {
  name: "Full Name",
  shortName: "Name",
  jobTitle: "Job",
  locality: "City",
  countryCode: "XX",
  employer: { name: "Employer", url: "https://example.com/employer" },
  university: { name: "University", url: "https://example.com/university" },
  topics: ["Topic"],
  profiles: ["https://example.com/profile"],
};
const skills = ["Skill"];

it("identifies the page by its URL and the author and website by the site root", () => {
  const url = "https://alvarogonzalezalvarez.com/es/";
  const graph = profilePageGraph({ author, skills, locale: "es", url, description: "Text" })[
    "@graph"
  ];
  expect(graph.map((node) => node["@id"])).toEqual([
    "https://alvarogonzalezalvarez.com/#person",
    "https://alvarogonzalezalvarez.com/#website",
    `${url}#webpage`,
  ]);
});

it("gives an article the same author node as the profile page", () => {
  const url = "https://alvarogonzalezalvarez.com/blog/post/";
  const article = articleGraph({
    author,
    skills,
    locale: "en",
    url,
    headline: "Headline",
    description: "Text",
    image: "https://alvarogonzalezalvarez.com/image.png",
    published: new Date("2016-01-21T18:13:05Z"),
  })["@graph"];
  const profile = profilePageGraph({ author, skills, locale: "en", url, description: "Text" })[
    "@graph"
  ];
  expect(article.slice(0, 2)).toEqual(profile.slice(0, 2));
  expect(article[2]).toMatchObject({
    "@type": "Article",
    author: { "@id": "https://alvarogonzalezalvarez.com/#person" },
    datePublished: "2016-01-21T18:13:05.000Z",
  });
});

it("cannot close the script element that holds it", () => {
  const text = "</script><script>alert(1)</script>";
  const serialized = serializeJsonLd({ text });
  expect(serialized).not.toContain("<");
  expect(JSON.parse(serialized)).toEqual({ text });
});
