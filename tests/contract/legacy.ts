import { redirectFor, type Rule } from "./redirects.ts";

export interface LegacyUrl {
  url: string;
  /** No longer accepted. Declared so that the audit can reject it. */
  pending?: unknown;
}

/** Returns one message for each listed URL that is not properly accounted for. */
export function auditLegacyUrls(
  entries: LegacyUrl[],
  rules: Rule[],
  isServed: (pathname: string) => boolean,
): string[] {
  return entries.flatMap(({ url, pending }) => {
    if (pending !== undefined) return [`${url} has a pending mark: no URL can be pending`];
    const redirect = redirectFor(rules, url);
    const answered = redirect ? redirect.status === 301 && isServed(redirect.to) : isServed(url);
    return answered ? [] : [`${url} is not served or redirected with a 301`];
  });
}
