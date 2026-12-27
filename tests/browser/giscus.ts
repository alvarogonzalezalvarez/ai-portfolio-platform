// Answers for the other hosts, so that no test depends on them, writes in the real threads of the
// comments or counts as a visit. Every spec that opens an article takes its `test` from here.
import { test as base, type BrowserContext } from "@playwright/test";
import { BEACON } from "../../src/domain/analytics.ts";
import { SITE_ORIGIN } from "../../src/domain/site.ts";

export const GISCUS = "https://giscus.app";
export const CLIENT = `${GISCUS}/client.js`;

/** What the real script does that the site can see: it takes the session out of the address, and adds
 * its stylesheet and a frame in `.giscus`. */
const STAND_IN = `{
  const address = new URL(location.href);
  if (address.searchParams.has("giscus")) {
    address.searchParams.delete("giscus");
    history.replaceState(undefined, "", address);
  }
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

/** The hosts of the analytics: the one of its script and the one that receives its reports. */
export const ANALYTICS = [new URL(BEACON.src).host, "cloudflareinsights.com"];

/**
 * Serves the domain, and any `workers.dev` address, with the files of the host under test, and
 * answers for the other hosts. Nothing else leaves the machine.
 */
export async function answerForOthers(context: BrowserContext, baseURL: string): Promise<void> {
  const own = new URL(baseURL);
  await context.route(
    (url) => url.host !== own.host,
    async (route) => {
      const { href, host, hostname, origin, pathname, search } = new URL(route.request().url());
      if (origin === SITE_ORIGIN || hostname.endsWith(".workers.dev")) {
        const response = await context.request.get(new URL(pathname + search, own).href, {
          maxRedirects: 0,
        });
        return route.fulfill({ response });
      }
      if (href === BEACON.src) {
        return route.fulfill({ headers: HEADERS, contentType: "text/javascript", body: "" });
      }
      if (origin === GISCUS) {
        const css = pathname.endsWith(".css");
        return route.fulfill({
          headers: HEADERS,
          contentType: css ? "text/css" : "text/javascript",
          body: css ? STYLES : STAND_IN,
        });
      }
      return ANALYTICS.includes(host) ? route.fulfill({ headers: HEADERS }) : route.abort();
    },
  );
}

export const test = base.extend<{ standIn: undefined }>({
  standIn: [
    async ({ context, baseURL }, use) => {
      await answerForOthers(context, baseURL ?? "");
      await use(undefined);
    },
    { auto: true },
  ],
});
