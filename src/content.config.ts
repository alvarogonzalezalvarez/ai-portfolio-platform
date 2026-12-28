import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { TAG_IDS } from "./domain/tags.ts";

const text = z.string().trim().min(1);

const home = defineCollection({
  loader: glob({ base: "./content/pages/home", pattern: "*.md" }),
  schema: z.strictObject({
    title: text,
    description: text,
    heading: text,
    introduction: text,
    nav: z.strictObject({
      home: text,
      about: text,
      resume: text,
      projects: text,
      contact: text,
    }),
    about: z.strictObject({ heading: text, paragraphs: z.array(text).min(1) }),
    latest: z.strictObject({ heading: text, all: text }),
    resume: z.strictObject({
      heading: text,
      work: text,
      certifications: text,
      courses: text,
      education: text,
      skills: text,
    }),
    projects: z.strictObject({ heading: text }),
    contact: z.strictObject({ heading: text, lead: text }),
  }),
});

const blog = defineCollection({
  loader: glob({ base: "./content/pages/blog", pattern: "*.md" }),
  schema: z.strictObject({
    title: text,
    description: text,
    heading: text,
    introduction: text,
    /** Title of the list of articles. */
    list: text,
    filter: z.strictObject({ legend: text, all: text }),
  }),
});

const privacy = defineCollection({
  loader: glob({ base: "./content/pages/privacy", pattern: "*.md" }),
  schema: z.strictObject({
    title: text,
    description: text,
    heading: text,
    introduction: text,
    /** What goes before the date of the last update. */
    updatedLabel: text,
    updated: z.coerce.date(),
  }),
});

const image = z.strictObject({
  src: z.string().startsWith("/"),
  width: z.int().positive(),
  height: z.int().positive(),
});

const articles = defineCollection({
  loader: glob({ base: "./content/articles", pattern: "*/*.md" }),
  schema: z.strictObject({
    title: text,
    description: text,
    published: z.coerce.date(),
    // The first one is the category that the English feed had on the previous site.
    tags: z
      .array(z.enum(TAG_IDS))
      .min(1)
      .max(5)
      .refine((tags) => new Set(tags).size === tags.length, "A tag is repeated"),
    // A phone shows the cover 176 pixels wide, and a higher one would push the title down.
    image: image.refine(
      ({ width, height }) => width / height >= 16 / 9,
      "The cover must be at least as wide as 16:9",
    ),
  }),
});

const resume = defineCollection({
  loader: glob({ base: "./content/resume", pattern: "*.json" }),
  schema: z.strictObject({
    jobs: z.array(
      z.strictObject({
        title: text,
        company: text,
        period: text,
        summary: text,
        highlights: z.array(text).min(1).optional(),
        websites: z.array(text),
        stack: z.array(z.strictObject({ title: text, items: z.array(text).min(1) })),
      }),
    ),
    certifications: z.array(z.strictObject({ title: text, issuer: text, date: text })),
    courses: z.array(z.strictObject({ title: text, subject: text, issuer: text, period: text })),
    education: z.array(
      z.strictObject({ institution: text, school: text, period: text, degree: text }),
    ),
    skills: z.array(text).min(1),
  }),
});

const projects = defineCollection({
  loader: file("./content/projects.json"),
  schema: z.strictObject({
    id: text,
    // Collections have no order of their own.
    order: z.int().nonnegative(),
    name: text,
    url: z.url(),
    image,
    type: z.strictObject({ en: text, es: text }),
  }),
});

const organization = z.strictObject({ name: text, url: z.url() });

const person = defineCollection({
  loader: file("./content/person.json"),
  schema: z.strictObject({
    name: text,
    shortName: text,
    jobTitle: text,
    locality: text,
    countryCode: z.string().regex(/^[A-Z]{2}$/),
    employer: organization,
    university: organization,
    topics: z.array(text).min(1),
    email: z.email(),
    profiles: z.array(z.url()).min(1),
  }),
});

export const collections = { home, blog, privacy, articles, resume, projects, person };
