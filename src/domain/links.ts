import { SITE_ORIGIN } from "./site.ts";

/** The element of each page with the notice that describes the links that open a new tab. */
export const NEW_TAB_NOTICE_ID = "new-tab-notice";

const SITE_HOST = new URL(SITE_ORIGIN).host;

/** The attributes of a link to `href`: it opens in a new tab only if it leads to another website. */
export function linkAttributes(href: string): Record<string, string> {
  const { protocol, host } = new URL(href, SITE_ORIGIN);
  if (!/^https?:$/.test(protocol) || host === SITE_HOST) return {};
  return { target: "_blank", "aria-describedby": NEW_TAB_NOTICE_ID };
}
