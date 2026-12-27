import { globSync } from "node:fs";
import { expect, it } from "vitest";
import { BEACON } from "../../src/domain/analytics.ts";
import { codeOf, DIST, document, htmlFiles, read, scriptsOf } from "./dist.ts";

const HOST = new URL(BEACON.src).host;

it("has the same script on every page, once, which loads the one of the service", () => {
  const found = htmlFiles.map((file) =>
    scriptsOf(document(file))
      .map(codeOf)
      .filter((code) => code.includes(BEACON.src)),
  );
  expect(found.map((codes) => codes.length)).toEqual(htmlFiles.map(() => 1));
  expect(new Set(found.flat()).size).toBe(1);
});

it.each(htmlFiles)("names the script of the service in no address of %s", (file) => {
  const addresses = document(file)
    .querySelectorAll("[src], [href]")
    .map((element) => element.getAttribute("src") ?? element.getAttribute("href") ?? "");
  expect(addresses.filter((address) => address.includes(HOST))).toEqual([]);
});

it("leaves the analytics out of the Markdown versions, the feeds and llms.txt", () => {
  const files = globSync("**/{*.md,feed.xml,llms.txt}", { cwd: DIST });
  expect(files).toEqual(expect.arrayContaining(["llms.txt", "blog/feed.xml", "es/blog/feed.xml"]));
  const token = /"token":"([0-9a-f]{32})"/.exec(BEACON.settings)?.[1] ?? "";
  expect(token).not.toBe("");
  for (const file of files) {
    expect(read(file), file).not.toContain(token);
    expect(read(file), file).not.toContain(HOST);
  }
});
