// Loads the script that counts the visits, once the page has loaded (ADR 0004).
import { BEACON } from "../domain/analytics.ts";
import { SITE_ORIGIN } from "../domain/site.ts";

function load() {
  const script = document.createElement("script");
  script.type = "module";
  script.src = BEACON.src;
  script.dataset["cfBeacon"] = BEACON.settings;
  document.head.append(script);
}

export function loadAnalytics() {
  // The same files are served by the preview and the local container, which are not counted.
  if (location.hostname !== new URL(SITE_ORIGIN).hostname) return;
  // Back from signing in to the comments, the address holds the session of the reader, and the
  // script sends the whole address. Read now: giscus takes it out as soon as it runs.
  if (new URLSearchParams(location.search).has("giscus")) return;
  if (document.readyState === "complete") load();
  else addEventListener("load", load, { once: true });
}
