/** The part of the Cloudflare `_redirects` format that this site allows itself. */
export interface Rule {
  from: string;
  to: string;
  status: number;
}

export function parseRedirects(text: string): Rule[] {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line !== "" && !line.startsWith("#"))
    .map((line) => {
      const [from = "", to = "", status = "", ...conditions] = line.split(/\s+/);
      const exactOrSplat = /^\/[^*:]*\*?$/.test(from);
      if (!exactOrSplat || !to.startsWith("/") || status === "" || conditions.length > 0) {
        throw new Error(`Unsupported redirect rule: ${line}`);
      }
      return { from, to, status: Number(status) };
    });
}

export function redirectFor(rules: Rule[], pathname: string) {
  for (const { from, to, status } of rules) {
    const isSplat = from.endsWith("*");
    const prefix = isSplat ? from.slice(0, -1) : from;
    if (isSplat ? !pathname.startsWith(prefix) : pathname !== prefix) continue;
    // Cloudflare collapses repeated slashes, so a capture cannot name another host.
    const target = to.replace(":splat", pathname.slice(prefix.length)).replace(/[/\\]+/g, "/");
    return { to: target, status };
  }
  return undefined;
}
