// Loads the comments of an article when its reader gets near them (ADR 0003). The only script of
// the site.
function load(into: HTMLElement, settings: DOMStringMap) {
  const script = document.createElement("script");
  script.src = "https://giscus.app/client.js";
  script.async = true;
  script.crossOrigin = "anonymous";
  Object.assign(script.dataset, settings);
  // giscus calls its frame "Comments" in every language.
  script.addEventListener("load", () => {
    const frame = into.querySelector("iframe");
    if (frame) frame.title = into.querySelector("h2")?.textContent ?? frame.title;
  });
  into.append(script);
}

/** Calls `reached` once, when the section is less than one window height below the window. */
function whenNear(element: Element, reached: () => void) {
  let observer: IntersectionObserver | undefined;
  const watch = () => {
    observer?.disconnect();
    observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        observer?.disconnect();
        removeEventListener("resize", watch);
        reached();
      },
      // In pixels: browsers do not agree on what a percentage here is a part of.
      { rootMargin: `0px 0px ${window.innerHeight}px` },
    );
    observer.observe(element);
  };
  addEventListener("resize", watch);
  watch();
}

export function loadCommentsWhenNear() {
  const section = document.querySelector<HTMLElement>(".comments");
  const container = section?.querySelector<HTMLElement>(".giscus");
  if (!section || !container) return;
  const start = () => load(section, container.dataset);
  // Back from signing in: giscus must take the session out of the address at once.
  if (new URLSearchParams(location.search).has("giscus")) start();
  else whenNear(section, start);
}
