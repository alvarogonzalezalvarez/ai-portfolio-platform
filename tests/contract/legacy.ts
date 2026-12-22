import { redirectFor, type Rule } from "./redirects.ts";

export interface LegacyUrl {
  url: string;
  /** Why the new site does not answer this URL yet. */
  pending?: string;
}

/** Returns one message for each listed URL that is not properly accounted for. */
export function auditLegacyUrls(
  entries: LegacyUrl[],
  rules: Rule[],
  isServed: (pathname: string) => boolean,
): string[] {
  return entries.flatMap(({ url, pending }) => {
    const redirect = redirectFor(rules, url);
    const answered = redirect ? redirect.status === 301 && isServed(redirect.to) : isServed(url);
    if (pending === undefined) {
      return answered ? [] : [`${url} is not served, redirected with a 301, or pending`];
    }
    if (pending.trim() === "") return [`${url} is pending without a reason`];
    return redirect || answered ? [`${url} is answered now: remove its pending mark`] : [];
  });
}
