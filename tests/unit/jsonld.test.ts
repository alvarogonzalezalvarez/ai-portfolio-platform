import { expect, it } from "vitest";
import { profilePageGraph, serializeJsonLd } from "../../src/domain/jsonld.ts";

const author = {
  name: "Full Name",
  shortName: "Name",
  jobTitle: "Job",
  locality: "City",
  country: "Country",
  profiles: ["https://example.com/profile"],
};

it("identifies the page by its URL and the author and website by the site root", () => {
  const url = "https://alvarogonzalezalvarez.com/es/";
  const graph = profilePageGraph({ author, locale: "es", url, description: "Text" })["@graph"];
  expect(graph.map((node) => node["@id"])).toEqual([
    "https://alvarogonzalezalvarez.com/#person",
    "https://alvarogonzalezalvarez.com/#website",
    `${url}#webpage`,
  ]);
});

it("cannot close the script element that holds it", () => {
  const text = "</script><script>alert(1)</script>";
  const serialized = serializeJsonLd({ text });
  expect(serialized).not.toContain("<");
  expect(JSON.parse(serialized)).toEqual({ text });
});
