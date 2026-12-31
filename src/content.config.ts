import { defineCollection } from "astro:content";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";
import { ARTICLE_IDS } from "./domain/routes.ts";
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
      personalProjects: text,
      resume: text,
      works: text,
      contact: text,
    }),
    about: z.strictObject({ heading: text, paragraphs: z.array(text).min(1) }),
    personalProjects: z.strictObject({ heading: text }),
    latest: z.strictObject({ heading: text, all: text }),
    resume: z.strictObject({
      heading: text,
      work: text,
      certifications: text,
      courses: text,
      education: text,
      skills: text,
    }),
    works: z.strictObject({ heading: text }),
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

const works = defineCollection({
  loader: file("./content/works.json"),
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

const personalProjects = defineCollection({
  loader: file("./content/personal-projects.json", {
    // The page follows the order of the file, which the collection would lose.
    parser: (content) =>
      z
        // Astro only leaves out an entry without `id`, and here it must fail the build.
        .array(z.looseObject({ id: text }))
        .parse(JSON.parse(content))
        .map((project, order) => ({ ...project, order })),
  }),
  schema: z.strictObject({
    id: text,
    order: z.int().nonnegative(),
    // Without a name in Spanish, the page in Spanish shows the English one and declares it so.
    name: z.strictObject({ en: text, es: text.optional() }),
    text: z.strictObject({ en: text, es: text }),
    /** Technologies and practices. */
    keywords: z.array(text).min(1),
    repository: z.url(),
    demo: z.strictObject({ url: z.url(), inSpanish: z.boolean() }).optional(),
    article: z.enum(ARTICLE_IDS).optional(),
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

export const collections = {
  home,
  blog,
  privacy,
  articles,
  resume,
  works,
  personalProjects,
  person,
};
