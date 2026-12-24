import { describe, expect, it } from "vitest";
import { document } from "./dist.ts";
import { homeEn, homeEs } from "./previous.ts";
import exceptions from "./text-exceptions.json" with { type: "json" };
import { compareTexts, normalize } from "./texts.ts";

const HOMES = [
  {
    locale: "en",
    file: "index.html",
    recorded: homeEn,
    blog: "/blog/",
    headings: [
      "About Me",
      "Resume",
      "Check out some of the projects I've worked on",
      "Get In Touch",
    ],
    resume: ["Work", "Certifications", "Education", "Skills"],
    navigation: ["Home", "About", "Resume", "Works", "Contact"],
  },
  {
    locale: "es",
    file: "es/index.html",
    recorded: homeEs,
    blog: "/es/blog/",
    headings: [
      "Sobre Mí",
      "CV",
      "Echa un vistazo a algunos de los proyectos en los que he trabajado",
      "Cómo Contactar",
    ],
    resume: ["CV", "Certificaciones", "Estudios", "Habilidades"],
    navigation: ["Inicio", "Sobre mi", "CV", "Proyectos", "Contacto"],
  },
] as const;

const SECTIONS = ["about", "resume", "portfolio", "contact"];

describe.each(HOMES)("home page in $locale", (home) => {
  const root = document(home.file);
  const links = root.querySelectorAll('nav a[href^="#"], nav a[href*="blog"]');

  it("keeps the texts of the previous site", () => {
    const own = exceptions.filter(({ page }) => page === `home-${home.locale}`);
    expect(compareTexts(home.recorded.texts, root, own)).toEqual([]);
  });

  it("keeps its title, description and h1", () => {
    expect(root.querySelector("title")?.text).toBe(home.recorded.title);
    expect(root.querySelector('meta[name="description"]')?.getAttribute("content")).toBe(
      home.recorded.meta.description,
    );
    expect(root.querySelector("h1")?.text).toBe(home.recorded.heading);
  });

  it("has the four sections in order, each with its heading", () => {
    const sections = root
      .querySelectorAll("main section")
      .filter((section) => SECTIONS.includes(section.id));
    expect(sections.map((section) => section.id)).toEqual(SECTIONS);
    expect(sections.map((section) => section.querySelector("h2")?.text)).toEqual(home.headings);
  });

  it("covers work, certifications, education and skills in the resume", () => {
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

  it("shows the projects of the previous site that still work, with name, type, image and link", () => {
    const { texts, links: recorded, images } = home.recorded;
    const start = texts.indexOf(home.headings[2]) + 1;
    const first = recorded.indexOf("https://feinaactiva.gencat.cat/web/guest/home");
    const pictures = images.filter(({ src }) => src.startsWith("/images/portfolio/"));
    const previous = pictures.map(({ src }, index) => ({
      name: texts[start + index * 2],
      type: texts[start + index * 2 + 1],
      src,
      href: recorded[first + index],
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
    expect(footer?.querySelectorAll("a")).toEqual([]);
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
