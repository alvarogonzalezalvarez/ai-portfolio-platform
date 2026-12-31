import { readFileSync } from "node:fs";
import type { HTMLElement } from "node-html-parser";
import { describe, expect, it } from "vitest";
import { parse as parseYaml } from "yaml";
import { document, read } from "./dist.ts";
import { homeEn, homeEs } from "./previous.ts";
import { normalize, privateData } from "./texts.ts";

const HOMES = [
  {
    locale: "en",
    file: "index.html",
    recorded: homeEn,
    blog: "/blog/",
    blogFile: "blog/index.html",
    allArticles: "See all articles",
    privacy: "/privacy/",
    headings: [
      "About Me",
      "Latest Article",
      "Resume",
      "Check out some of the websites I've worked on",
      "Get In Touch",
    ],
    /** The heading of the works on the previous site. */
    recordedWorks: "Check out some of the projects I've worked on",
    resume: ["Work", "Certifications", "Courses", "Education", "Skills"],
    navigation: ["Home", "About", "Resume", "Works", "Contact"],
  },
  {
    locale: "es",
    file: "es/index.html",
    recorded: homeEs,
    blog: "/es/blog/",
    blogFile: "es/blog/index.html",
    allArticles: "Ver todos los artículos",
    privacy: "/es/privacidad/",
    headings: [
      "Sobre Mí",
      "Último Artículo",
      "CV",
      "Echa un vistazo a algunas de las webs en las que he trabajado",
      "Cómo Contactar",
    ],
    recordedWorks: "Echa un vistazo a algunos de los proyectos en los que he trabajado",
    resume: ["Experiencia", "Certificaciones", "Cursos", "Estudios", "Habilidades"],
    navigation: ["Inicio", "Sobre mí", "CV", "Trabajos", "Contacto"],
  },
] as const;

const SECTIONS = ["about", "latest-article", "resume", "portfolio", "contact"];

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

  it("has the five sections in order, each with its heading", () => {
    const sections = root
      .querySelectorAll("main section")
      .filter((section) => SECTIONS.includes(section.id));
    expect(sections.map((section) => section.id)).toEqual(SECTIONS);
    expect(sections.map((section) => section.querySelector("h2")?.text)).toEqual(home.headings);
  });

  describe("latest article", () => {
    const section = root.querySelector("#latest-article");
    const first = document(home.blogFile).querySelector("article");

    it("is the first one of the blog page, and only that one", () => {
      expect(section?.querySelectorAll("article")).toHaveLength(1);
      const expected = summaryOf(first, ".summary");
      expect(Object.values(expected)).not.toContain("");
      expect(expected.href).toBeDefined();
      expect(summaryOf(section?.querySelector("article"), "h3 + p")).toEqual(expected);
    });

    it("is followed by a link to the blog page", () => {
      const after = section?.querySelectorAll("article ~ p a") ?? [];
      expect(after.map((a) => [a.text.trim(), a.getAttribute("href")])).toEqual([
        [home.allArticles, home.blog],
      ]);
    });

    it("has no image and no tags", () => {
      expect(section).not.toBeNull();
      expect(section?.querySelectorAll("img, picture, svg, .tags")).toEqual([]);
    });
  });

  it("covers work, certifications, courses, education and skills in the resume", () => {
    expect(root.querySelectorAll("#resume h3").map((heading) => heading.text)).toEqual(home.resume);
  });

  it.each(["home", "about", "resume", "portfolio", "contact", "footer"])("has #%s", (id) => {
    expect(root.querySelectorAll(`[id="${id}"]`)).toHaveLength(1);
  });

  it("has the section links of the previous site, then the blog", () => {
    expect(links.map((a) => [a.text.trim(), a.getAttribute("href")])).toEqual([
      ...["#home", "#about", "#resume", "#portfolio", "#contact"].map((href, index) => [
        home.navigation[index],
        href,
      ]),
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
