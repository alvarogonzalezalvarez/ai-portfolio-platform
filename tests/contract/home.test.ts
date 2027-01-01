import { readFileSync } from "node:fs";
import { z } from "astro/zod";
import type { HTMLElement } from "node-html-parser";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import { ARTICLE_IDS, PAGES } from "../../src/domain/routes.ts";
import { document, read } from "./dist.ts";
import { homeEn, homeEs } from "./previous.ts";
import { normalize, privateData } from "./texts.ts";

const HOMES = [
  {
    locale: "en",
    file: "index.html",
    recorded: homeEn,
    projectLinks: {
      repository: "Repository",
      demo: "Demo",
      foreignDemo: "Demo",
      article: "Article",
    },
    blog: "/blog/",
    blogFile: "blog/index.html",
    allArticles: "See all articles",
    privacy: "/privacy/",
    headings: [
      "About Me",
      "Personal Projects",
      "Latest Articles",
      "Resume",
      "Check out some of the websites I've worked on",
      "Get In Touch",
    ],
    /** The heading of the works on the previous site. */
    recordedWorks: "Check out some of the projects I've worked on",
    resume: ["Work", "Certifications", "Courses", "Education", "Skills"],
    navigation: ["Home", "About", "Projects", "Resume", "Works", "Contact"],
  },
  {
    locale: "es",
    file: "es/index.html",
    recorded: homeEs,
    projectLinks: {
      repository: "Repositorio",
      demo: "Demo",
      foreignDemo: "Demo (en inglés)",
      article: "Artículo",
    },
    blog: "/es/blog/",
    blogFile: "es/blog/index.html",
    allArticles: "Ver todos los artículos",
    privacy: "/es/privacidad/",
    headings: [
      "Sobre Mí",
      "Proyectos personales",
      "Últimos Artículos",
      "CV",
      "Echa un vistazo a algunas de las webs en las que he trabajado",
      "Cómo Contactar",
    ],
    recordedWorks: "Echa un vistazo a algunos de los proyectos en los que he trabajado",
    resume: ["Experiencia", "Certificaciones", "Cursos", "Estudios", "Habilidades"],
    navigation: ["Inicio", "Sobre mí", "Proyectos", "CV", "Trabajos", "Contacto"],
  },
] as const;

const SECTIONS = ["about", "personal-projects", "latest-article", "resume", "portfolio", "contact"];

const PERSONAL_PROJECTS = z
  .array(
    z.object({
      name: z.object({ en: z.string(), es: z.string().optional() }),
      text: z.object({ en: z.string(), es: z.string() }),
      keywords: z.array(z.string()),
      repository: z.string(),
      demo: z.object({ url: z.string(), inSpanish: z.boolean() }).optional(),
      article: z.enum(ARTICLE_IDS).optional(),
    }),
  )
  .parse(JSON.parse(readFileSync("content/personal-projects.json", "utf8")));

/** What a home page shows of each personal project. */
function personalProjects(root: HTMLElement) {
  return root.querySelectorAll("#personal-projects article").map((project) => {
    const heading = project.querySelector("h3");
    return {
      name: heading?.text,
      nameLanguage: heading?.getAttribute("lang"),
      text: textsOf(project, "p"),
      keywords: textsOf(project, ".tags li"),
      links: project.querySelectorAll("a").map((link) => ({
        text: link.text.trim(),
        href: link.getAttribute("href"),
        label: link.getAttribute("aria-label"),
      })),
    };
  });
}

/** The texts and the resume that a home page is built from. */
function contentOf(locale: string): unknown[] {
  const [, frontMatter = ""] = readFileSync(`content/pages/home/${locale}.md`, "utf8").split(
    /^---$/m,
  );
  const resume: unknown = JSON.parse(readFileSync(`content/resume/${locale}.json`, "utf8"));
  return [parseYaml(frontMatter), resume];
}

function hasCourses(resume: unknown): resume is { courses: { subject: string }[] } {
  return typeof resume === "object" && resume !== null && "courses" in resume;
}

function courseSubjects(locale: string): string[] {
  const resume: unknown = JSON.parse(readFileSync(`content/resume/${locale}.json`, "utf8"));
  if (!hasCourses(resume)) throw new Error(`content/resume/${locale}.json has no courses`);
  return resume.courses.map(({ subject }) => subject);
}

function strings(value: unknown): string[] {
  if (typeof value === "string") return [value];
  if (typeof value !== "object" || value === null) return [];
  return Object.values(value).flatMap(strings);
}

function textsOf(element: HTMLElement, selector: string): string[] {
  return element.querySelectorAll(selector).map((match) => match.text);
}

/** What a resume states that does not depend on its language. */
function facts(root: HTMLElement) {
  const blocks: unknown[] = [];
  let entries: unknown[] = [];
  for (const child of root.querySelectorAll("#resume .area-content > *")) {
    if (child.rawTagName === "h3") {
      entries = [];
      blocks.push(entries);
    } else if (child.rawTagName === "ul") {
      entries.push(...textsOf(child, "li"));
    } else {
      entries.push({
        years: textsOf(child, ".date").flatMap((date) => date.match(/\d{4}/g) ?? []),
        highlights: child.querySelectorAll(".details > ul:not([class]) li").length,
        websites: textsOf(child, ".websites li"),
        technologies: child.querySelectorAll(".stack > div").map((group) => textsOf(group, "li")),
      });
    }
  }
  return blocks;
}

/** The date, title, link and description of an article, however it is laid out. */
function summaryOf(article: HTMLElement | null | undefined, description: string) {
  const time = article?.querySelector("time");
  const link = article?.querySelector("h3 a");
  return {
    datetime: time?.getAttribute("datetime"),
    date: normalize(time?.text ?? ""),
    title: normalize(link?.text ?? ""),
    href: link?.getAttribute("href"),
    description: normalize(article?.querySelector(description)?.text ?? ""),
  };
}

it("states the same facts in both languages", () => {
  const english = facts(document("index.html"));
  expect(english).toHaveLength(5);
  expect(facts(document("es/index.html"))).toEqual(english);
  // The titles of the courses are translated, so their subjects tell their order.
  expect(courseSubjects("es")).toEqual(courseSubjects("en"));
});

it("shows the same personal projects in both languages", () => {
  const [english, spanish] = HOMES.map((home) =>
    personalProjects(document(home.file)).map(({ keywords, links }) => ({
      keywords,
      // An article has an address in each language.
      links: links.map(({ href }) => href).filter((href) => href?.startsWith("https://")),
    })),
  );
  expect(english).not.toHaveLength(0);
  expect(spanish).toEqual(english);
});

it("finds another address or a telephone link in a copy of a home page", () => {
  const copy = read("index.html").replace(
    "</main>",
    '<a href="tel:+34000000000">Call</a><p>other&#64;example.com</p></main>',
  );
  expect(privateData(copy)).toEqual(["other@example.com", "tel:+34000000000"]);
});

describe.each(HOMES)("home page in $locale", (home) => {
  const root = document(home.file);
  const links = root.querySelectorAll('nav a[href^="#"], nav a[href*="blog"]');

  it("shows every text of its content files", () => {
    // Only elements without others inside, so that each text of the page counts once.
    const shown = root
      .querySelectorAll("*")
      .filter((element) => element.querySelectorAll("*").length === 0)
      .map((element) => normalize(element.text));
    shown.push(
      normalize(root.querySelector('meta[name="description"]')?.getAttribute("content") ?? ""),
    );
    // A text written twice must be there twice.
    const missing = strings(contentOf(home.locale))
      .map(normalize)
      .filter((text) => {
        const at = shown.indexOf(text);
        if (at !== -1) shown.splice(at, 1);
        return at === -1;
      });
    expect(missing).toEqual([]);
  });

  it("starts the resume with the current job", () => {
    expect(root.querySelector("#resume article h4")?.text).toBe(
      "Software Architect | High-Scale Web & eCommerce",
    );
  });

  it("names atSistemas only as the former name of knowmad mood", () => {
    const html = read(home.file);
    const named = html.match(/atsistemas/gi) ?? [];
    const asFormer = html.match(/knowmad mood \((?:antes|formerly) atSistemas\)/g) ?? [];
    expect(asFormer).toHaveLength(named.length);
  });

  it("shows no contact data but the contact address", () => {
    expect(privateData(read(home.file))).toEqual([]);
  });

  it("has the six sections in order, each with its heading", () => {
    const sections = root
      .querySelectorAll("main section")
      .filter((section) => SECTIONS.includes(section.id));
    expect(sections.map((section) => section.id)).toEqual(SECTIONS);
    expect(sections.map((section) => section.querySelector("h2")?.text)).toEqual(home.headings);
  });

  describe("personal projects", () => {
    const shown = personalProjects(root);

    it("are those of the content file, in its order", () => {
      const labels = home.projectLinks;
      const expected = PERSONAL_PROJECTS.map((project) => {
        const name = project.name[home.locale] ?? project.name.en;
        const expectedLinks: { text: string; href: string }[] = [];
        if (project.demo) {
          const text = project.demo.inSpanish ? labels.demo : labels.foreignDemo;
          expectedLinks.push({ text, href: project.demo.url });
        }
        if (project.article) {
          expectedLinks.push({ text: labels.article, href: PAGES[project.article][home.locale] });
        }
        expectedLinks.push({ text: labels.repository, href: project.repository });
        return {
          name,
          nameLanguage: project.name[home.locale] === undefined ? "en" : undefined,
          text: [project.text[home.locale]],
          keywords: project.keywords,
          links: expectedLinks.map((link) => ({ ...link, label: `${link.text}: ${name}` })),
        };
      });
      expect(shown).toEqual(expected);
    });

    it("include governed cache invalidation, with a demo and its article", () => {
      const project = shown.find(({ name }) => name === "Governed cache invalidation");
      expect(project?.nameLanguage).toBe(home.locale === "es" ? "en" : undefined);
      expect(project?.links.map(({ text, href }) => [text, href])).toEqual([
        [home.projectLinks.foreignDemo, "https://cache-lab.alvarogonzalezalvarez.com/"],
        [home.projectLinks.article, PAGES["cache-lab"][home.locale]],
        [
          home.projectLinks.repository,
          "https://github.com/alvarogonzalezalvarez/governed-cache-invalidation",
        ],
      ]);
    });

    it("include this website, with an article and no demo", () => {
      const project = shown.find(({ name }) => name === "alvarogonzalezalvarez.com");
      expect(project?.nameLanguage).toBeUndefined();
      expect(project?.links.map(({ text, href }) => [text, href])).toEqual([
        [home.projectLinks.article, PAGES.repository[home.locale]],
        [
          home.projectLinks.repository,
          "https://github.com/alvarogonzalezalvarez/ai-portfolio-platform",
        ],
      ]);
    });

    it("have links that are told apart by their name", () => {
      const names = shown.flatMap(({ links: found }) => found.map(({ label }) => label));
      expect(names).not.toHaveLength(0);
      expect(new Set(names).size).toBe(names.length);
    });

    it("have no image", () => {
      const section = root.querySelector("#personal-projects");
      expect(section).not.toBeNull();
      expect(section?.querySelectorAll("img, picture, svg")).toEqual([]);
    });
  });

  describe("latest articles", () => {
    const section = root.querySelector("#latest-article");
    const newest = document(home.blogFile).querySelectorAll("article").slice(0, 2);

    it("are the first two of the blog page, in the same order, and only those two", () => {
      const expected = newest.map((article) => summaryOf(article, ".summary"));
      expect(expected).toHaveLength(2);
      for (const summary of expected) {
        expect(Object.values(summary)).not.toContain("");
        expect(summary.href).toBeDefined();
      }
      const shown = section?.querySelectorAll("article") ?? [];
      expect(shown.map((article) => summaryOf(article, "h3 + p"))).toEqual(expected);
    });

    it("are followed by a link to the blog page", () => {
      const after = section?.querySelectorAll("article + article ~ p a") ?? [];
      expect(after.map((a) => [a.text.trim(), a.getAttribute("href")])).toEqual([
        [home.allArticles, home.blog],
      ]);
    });

    it("have no image and no tags", () => {
      expect(section).not.toBeNull();
      expect(section?.querySelectorAll("img, picture, svg, .tags")).toEqual([]);
    });
  });

  it("covers work, certifications, courses, education and skills in the resume", () => {
    expect(root.querySelectorAll("#resume h3").map((heading) => heading.text)).toEqual(home.resume);
  });

  it.each(["home", "about", "personal-projects", "resume", "portfolio", "contact", "footer"])(
    "has #%s",
    (id) => {
      expect(root.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
    },
  );

  it("has the links to its sections, then the blog", () => {
    expect(links.map((a) => [a.text.trim(), a.getAttribute("href")])).toEqual([
      ...["#home", "#about", "#personal-projects", "#resume", "#portfolio", "#contact"].map(
        (href, index) => [home.navigation[index], href],
      ),
      ["Blog", home.blog],
    ]);
  });

  it("shows the works of the previous site that are still online, with name, type, image and link", () => {
    const { texts, links: recorded, images } = home.recorded;
    const start = texts.indexOf(home.recordedWorks) + 1;
    const first = recorded.indexOf("https://feinaactiva.gencat.cat/web/guest/home");
    const pictures = images.filter(({ src }) => src.startsWith("/images/portfolio/"));
    const previous = pictures.map(({ src }, index) => ({
      name: texts[start + index * 2],
      type: texts[start + index * 2 + 1],
      src,
      // The previous site linked to most of them over `http`.
      href: recorded[first + index]?.replace(/^http:/, "https:"),
    }));
    const shown = root.querySelectorAll("#portfolio li").map((item) => {
      const image = item.querySelector("img");
      expect(image?.getAttribute("alt")).toBe(item.querySelector("h3")?.text);
      return {
        name: item.querySelector("h3")?.text,
        type: item.querySelector("p")?.text,
        src: image?.getAttribute("src"),
        href: item.querySelector("a")?.getAttribute("href"),
      };
    });
    expect(previous).toHaveLength(10);
    const expected = previous.filter(({ name }) => !["Haburi", "Uterqüe"].includes(name ?? ""));
    expect(expected).toHaveLength(8);
    expect(shown).toEqual(expected);
  });

  it("offers the email address as a link, and no form", () => {
    const [mail] = root.querySelectorAll('#contact a[href^="mailto:"]');
    expect(mail?.getAttribute("href")).toBe("mailto:contact@alvarogonzalezalvarez.com");
    expect(mail?.text).toBe("contact@alvarogonzalezalvarez.com");
    expect(root.querySelectorAll("form")).toEqual([]);
  });

  it("does not repeat the contact details in the footer", () => {
    const footer = root.querySelector("#footer");
    expect(footer?.text).toContain("© Copyright");
    expect(footer?.querySelectorAll("a").map((a) => a.getAttribute("href"))).toEqual([
      home.privacy,
    ]);
  });

  it("links to every profile of its structured data, by name", () => {
    const data = root.querySelector('script[type="application/ld+json"]')?.rawText ?? "";
    const profiles = [...data.matchAll(/"sameAs":\[([^\]]*)\]/g)].flatMap(([, list = ""]) =>
      [...list.matchAll(/"([^"]+)"/g)].map(([, url = ""]) => url),
    );
    expect(profiles).not.toHaveLength(0);
    for (const profile of profiles) {
      const named = root.querySelectorAll(`a[href="${profile}"]`);
      expect(named.map((a) => normalize(a.text))).not.toContain("");
      expect(named).not.toHaveLength(0);
    }
  });
});
