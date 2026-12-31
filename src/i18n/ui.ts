import type { AreaLabels } from "../domain/article-html.ts";
import type { Locale } from "../domain/routes.ts";

/** Interface texts. The type makes a missing translation fail `pnpm check:types`. */
interface UiTexts {
  /** Name of this language, written in this language. */
  languageName: string;
  languageSwitchLabel: string;
  mainNavLabel: string;
  homeLabel: string;
  blogLabel: string;
  /** Name of the link to the privacy page. */
  privacyLabel: string;
  profilesLabel: string;
  emailLabel: string;
  /** What a screen reader says of a link to another website. */
  newTabNotice: string;
  /** What each area of an article that can scroll has inside. */
  areas: AreaLabels;
  /** Names of the links of a personal project. */
  projectLinks: {
    repository: string;
    demo: string;
    /** A demo that is not in Spanish, which the page in Spanish warns about. */
    demoNotInSpanish: string;
    article: string;
  };
  comments: {
    title: string;
    /** Where the comments are and what writing one needs. */
    note: string;
    link: string;
  };
  notFound: {
    title: string;
    message: string;
    homeLink: string;
  };
}

export const ui: Record<Locale, UiTexts> = {
  en: {
    languageName: "English",
    languageSwitchLabel: "Language",
    mainNavLabel: "Main",
    homeLabel: "Home",
    blogLabel: "Blog",
    privacyLabel: "Privacy",
    profilesLabel: "Public profiles",
    emailLabel: "e-mail",
    newTabNotice: "Opens in a new tab",
    areas: { table: "Table", code: "Code", diagram: "Diagram" },
    projectLinks: {
      repository: "Repository",
      demo: "Demo",
      demoNotInSpanish: "Demo",
      article: "Article",
    },
    comments: {
      title: "Comments",
      note: "Comments are stored in GitHub Discussions, so you need a GitHub account to write one.",
      link: "See them on GitHub",
    },
    notFound: {
      title: "Page not found",
      message: "There is no page at this address.",
      homeLink: "Go to the home page",
    },
  },
  es: {
    languageName: "Español",
    languageSwitchLabel: "Idioma",
    mainNavLabel: "Principal",
    homeLabel: "Inicio",
    blogLabel: "Blog",
    privacyLabel: "Privacidad",
    profilesLabel: "Perfiles públicos",
    emailLabel: "e-mail",
    newTabNotice: "Se abre en una pestaña nueva",
    areas: { table: "Tabla", code: "Código", diagram: "Diagrama" },
    projectLinks: {
      repository: "Repositorio",
      demo: "Demo",
      demoNotInSpanish: "Demo (en inglés)",
      article: "Artículo",
    },
    comments: {
      title: "Comentarios",
      note: "Los comentarios se guardan en GitHub Discussions, así que para escribir uno necesitas una cuenta de GitHub.",
      link: "Verlos en GitHub",
    },
    notFound: {
      title: "Página no encontrada",
      message: "No hay ninguna página en esta dirección.",
      homeLink: "Ir a la página de inicio",
    },
  },
};
