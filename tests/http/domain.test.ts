import { globSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { SITE_ORIGIN } from "../../src/domain/site.ts";
import { DIST } from "../contract/dist.ts";
import { baseUrl, get, getUrl } from "./host.ts";

// What the Cloudflare zone of the domain adds to the Worker: redirects, caching and rules
// about bots. No other host has a zone, so there is nothing to check on them.
const isDomain = baseUrl().origin === SITE_ORIGIN;

const { host } = new URL(SITE_ORIGIN);
const PATH = "/es/blog/?a=1";
const TARGET = SITE_ORIGIN + PATH;

const pages = globSync("**/index.html", { cwd: DIST })
  .map((file) => `/${file.replace(/index\.html$/, "")}`)
  .toSorted();

const BROWSER =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) " +
  "Chrome/140.0.0.0 Safari/537.36";
const CRAWLERS = ["Googlebot", "GPTBot", "ClaudeBot", "PerplexityBot", "CCBot"];

describe.skipIf(!isDomain)("domain", () => {
  describe("one address for each page", () => {
    it.each([`https://www.${host}`, `http://${host}`])(
      "redirects %s to the domain with a 301",
      async (origin) => {
        const { url, status, location } = await getUrl(origin + PATH);
        expect({ url, status, location }).toEqual({ url, status: 301, location: TARGET });
      },
    );

    // GitHub Pages redirects www too, so the answer alone does not show that the rule exists.
    it("redirects www with the rule of the zone, not with the previous host", async () => {
      const { url, isFromGitHub } = await getUrl(`https://www.${host}${PATH}`);
      expect({ url, isFromGitHub }).toEqual({ url, isFromGitHub: false });
    });

    it("leads http with www to the domain in two redirects at most, all of them 301", async () => {
      const first = await getUrl(`http://www.${host}${PATH}`);
      const hops = [first];
      if (first.location !== null && first.location !== TARGET) {
        hops.push(await getUrl(first.location));
      }
      const seen = hops.map(({ url, status, location }) => ({ url, status, location }));
      expect(seen).toEqual(seen.map((hop) => ({ ...hop, status: 301 })));
      expect(seen.at(-1)).toMatchObject({ location: TARGET });
    });
  });

  it.each(pages)("makes browsers check that %s is current", async (path) => {
    const { url, cacheControl } = await get(path);
    expect(cacheControl, url).toMatch(/\b(max-age=0|no-cache)\b/);
  });

  describe.each(CRAWLERS)("%s", (crawler) => {
    it.each(["/", "/robots.txt"])("gets %s as a browser does", async (path) => {
      const asBrowser = await get(path, BROWSER);
      const { url, status, body } = await get(path, `Mozilla/5.0 (compatible; ${crawler}/1.0)`);
      expect({ url, status }).toEqual({ url, status: 200 });
      expect(body === asBrowser.body, url).toBe(true);
    });
  });
});
