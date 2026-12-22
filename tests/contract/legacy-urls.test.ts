import { describe, expect, it } from "vitest";
import { isServed, read } from "./dist.ts";
import entries from "./legacy-urls.json" with { type: "json" };
import { auditLegacyUrls } from "./legacy.ts";
import { parseRedirects } from "./redirects.ts";

const rules = parseRedirects(read("_redirects"));

// The list comes from the live site and its repositories, read on 2026-12-21 and 2026-12-22.
it("accounts for every URL of the previous site", () => {
  expect(auditLegacyUrls(entries, rules, isServed)).toEqual([]);
});

const served = (pathname: string) => pathname === "/";

describe("the audit", () => {
  it("names a URL that nothing answers", () => {
    expect(auditLegacyUrls([{ url: "/lost/" }], [], served)).toEqual([
      expect.stringContaining("/lost/"),
    ]);
  });

  it.each([
    ["served", "/", []],
    ["redirected", "/old/", parseRedirects("/old/ / 301")],
  ])("asks to unmark a pending URL that is %s", (_, url, redirects) => {
    expect(auditLegacyUrls([{ url, pending: "later" }], redirects, served)).toEqual([
      expect.stringContaining("remove its pending mark"),
    ]);
  });

  it("rejects a redirect that is not a 301", () => {
    expect(auditLegacyUrls([{ url: "/old/" }], parseRedirects("/old/ / 302"), served)).toHaveLength(
      1,
    );
  });
});
