import { BUILD_ID_FILE } from "../../scripts/build-id.ts";
import { read } from "../contract/dist.ts";

export function baseUrl(): URL {
  const value = process.env["BASE_URL"];
  if (!value) {
    throw new Error(
      "BASE_URL is not set. Give the address of a running site, for example " +
        "BASE_URL=http://127.0.0.1:8080, or run `pnpm test:container` or `pnpm test:worker`.",
    );
  }
  return new URL(value);
}

/** Requests `path` of the host exactly as written, without following redirects. */
export function get(path: string, userAgent?: string) {
  return getUrl(baseUrl().origin + path, userAgent);
}

/**
 * Requests an address of any host, without following redirects. It always sends a user
 * agent, because workers.dev rejects some default ones of libraries.
 */
export async function getUrl(url: string, userAgent = "ai-portfolio-platform-contract") {
  const response = await fetch(url, {
    redirect: "manual",
    headers: { "User-Agent": userAgent },
  });
  const location = response.headers.get("location");
  const bytes = Buffer.from(await response.arrayBuffer());
  return {
    url,
    status: response.status,
    location: location === null ? null : new URL(location, url).href,
    robotsTag: response.headers.get("x-robots-tag"),
    contentType: response.headers.get("content-type"),
    link: response.headers.get("link"),
    isFromGitHub: response.headers.has("x-github-request-id"),
    cacheControl: response.headers.get("cache-control"),
    body: bytes.toString("utf8"),
    bytes,
  };
}

/**
 * True if the host answers with this build, for a file and for an unknown URL. Neither
 * depends on `_redirects` or `_headers`, so waiting for this cannot hide a broken rule.
 */
export async function servesThisBuild(): Promise<boolean> {
  try {
    // A new path each time, so that no cache answers for the host.
    const [id, unknown] = await Promise.all([
      get(`/${BUILD_ID_FILE}`),
      get(`/not-published-${Date.now()}`),
    ]);
    return id.body === read(BUILD_ID_FILE) && unknown.body === read("404.html");
  } catch {
    return false;
  }
}
