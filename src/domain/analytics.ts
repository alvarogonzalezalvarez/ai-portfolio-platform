// Visits, counted by Cloudflare Web Analytics (ADR 0004).

export const BEACON = {
  src: "https://static.cloudflareinsights.com/beacon.min.js",
  /**
   * What the script reads in `data-cf-beacon`. The token is not a secret: every visitor receives it.
   * With `spa` off, a jump to a section of the page is not a visit.
   */
  settings: JSON.stringify({ token: "f6166ada5fb94d1481fc3812a7d763af", spa: false }),
};
