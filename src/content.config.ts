import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const text = z.string().trim().min(1);

const pages = defineCollection({
  loader: glob({ base: "./content/pages", pattern: "**/*.md" }),
  schema: z.strictObject({
    title: text,
    description: text,
    heading: text,
    introduction: text,
  }),
});

const person = defineCollection({
  loader: file("./content/person.json"),
  schema: z.strictObject({
    name: text,
    shortName: text,
    jobTitle: text,
    locality: text,
    country: text,
    profiles: z.array(z.url()).min(1),
  }),
});

export const collections = { pages, person };
