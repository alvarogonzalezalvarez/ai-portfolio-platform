import type { Locale } from "../domain/routes.ts";

/** Interface texts. The type makes a missing translation fail `pnpm check:types`. */
interface UiTexts {
  /** Name of this language, written in this language. */
  languageName: string;
  languageSwitchLabel: string;
  mainNavLabel: string;
  homeLabel: string;
  blogLabel: string;
  profilesLabel: string;
  emailLabel: string;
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
    profilesLabel: "Public profiles",
    emailLabel: "e-mail",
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
    profilesLabel: "Perfiles públicos",
    emailLabel: "e-mail",
    notFound: {
      title: "Página no encontrada",
      message: "No hay ninguna página en esta dirección.",
      homeLink: "Ir a la página de inicio",
    },
  },
};
