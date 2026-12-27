// Answers for giscus, so that no test depends on it or writes in the real threads. Every spec that
// opens an article takes its `test` from here.
import { test as base } from "@playwright/test";

export const GISCUS = "https://giscus.app";
export const CLIENT = `${GISCUS}/client.js`;

/** What the real script does that the site can see: its stylesheet, and a frame in `.giscus`. */
const STAND_IN = `{
  const style = document.createElement("link");
  style.rel = "stylesheet";
  style.href = "${GISCUS}/default.css";
  document.head.prepend(style);
  const frame = document.createElement("iframe");
  frame.className = "giscus-frame";
  frame.title = "Comments";
  document.querySelector(".giscus").append(frame);
}`;
const STYLES = `.giscus, .giscus-frame { width: 100%; min-height: 150px; }
.giscus-frame { border: none; }`;
// The script is asked for as `crossorigin`, so its answer must allow it.
const HEADERS = { "access-control-allow-origin": "*" };

export const test = base.extend<{ standIn: undefined }>({
  standIn: [
    async ({ context, baseURL }, use) => {
      const own = new URL(baseURL ?? "").host;
      await context.route(
        (url) => url.host !== own,
        (route) => {
          const { origin, pathname } = new URL(route.request().url());
          if (origin !== GISCUS) return route.abort();
          const css = pathname.endsWith(".css");
          return route.fulfill({
            headers: HEADERS,
            contentType: css ? "text/css" : "text/javascript",
            body: css ? STYLES : STAND_IN,
          });
        },
      );
      await use(undefined);
    },
    { auto: true },
  ],
});
