/** The redirects every host of the site must answer with a 301, as `[from, to]`. */
export const REDIRECTS = [
  ["/en", "/"],
  ["/es", "/es/"],
  ["/en/", "/"],
  ["/en/blog/", "/blog/"],
  ["/en/es/", "/es/"],
  ["/en//example.com", "/example.com"],
  ["/index.html", "/"],
  ["/es/index.html", "/es/"],
  ["/blog", "/blog/"],
  ["/blog/index.html", "/blog/"],
  ["/es/blog", "/es/blog/"],
  ["/es/blog/index.html", "/es/blog/"],
  [
    "/blog/how-far-do-you-trust-an-ai-agent-mcp-policies-and-evals",
    "/blog/how-far-do-you-trust-an-ai-agent-mcp-policies-and-evals/",
  ],
  [
    "/blog/how-far-do-you-trust-an-ai-agent-mcp-policies-and-evals/index.html",
    "/blog/how-far-do-you-trust-an-ai-agent-mcp-policies-and-evals/",
  ],
  [
    "/es/blog/cuanto-te-fias-de-un-agente-de-ia-mcp-politicas-y-evals",
    "/es/blog/cuanto-te-fias-de-un-agente-de-ia-mcp-politicas-y-evals/",
  ],
  [
    "/es/blog/cuanto-te-fias-de-un-agente-de-ia-mcp-politicas-y-evals/index.html",
    "/es/blog/cuanto-te-fias-de-un-agente-de-ia-mcp-politicas-y-evals/",
  ],
  [
    "/blog/governing-ai-agents-with-spec-driven-development",
    "/blog/governing-ai-agents-with-spec-driven-development/",
  ],
  [
    "/blog/governing-ai-agents-with-spec-driven-development/index.html",
    "/blog/governing-ai-agents-with-spec-driven-development/",
  ],
  [
    "/es/blog/gobernar-agentes-de-ia-con-spec-driven-development",
    "/es/blog/gobernar-agentes-de-ia-con-spec-driven-development/",
  ],
  [
    "/es/blog/gobernar-agentes-de-ia-con-spec-driven-development/index.html",
    "/es/blog/gobernar-agentes-de-ia-con-spec-driven-development/",
  ],
  [
    "/blog/github-pages-cloudflare-and-google-domains-epic-win",
    "/blog/github-pages-cloudflare-and-google-domains-epic-win/",
  ],
  [
    "/blog/github-pages-cloudflare-and-google-domains-epic-win/index.html",
    "/blog/github-pages-cloudflare-and-google-domains-epic-win/",
  ],
  [
    "/es/blog/github-pages-cloudflare-y-google-domains-epic-win",
    "/es/blog/github-pages-cloudflare-y-google-domains-epic-win/",
  ],
  [
    "/es/blog/github-pages-cloudflare-y-google-domains-epic-win/index.html",
    "/es/blog/github-pages-cloudflare-y-google-domains-epic-win/",
  ],
  ["/privacy", "/privacy/"],
  ["/privacy/index.html", "/privacy/"],
  ["/es/privacidad", "/es/privacidad/"],
  ["/es/privacidad/index.html", "/es/privacidad/"],
  ["/blog/java/", "/blog/"],
  ["/blog/java", "/blog/"],
  ["/blog/java/index.html", "/blog/"],
  ["/blog/javascript/", "/blog/"],
  ["/blog/javascript", "/blog/"],
  ["/blog/javascript/index.html", "/blog/"],
  ["/blog/web-technologies/", "/blog/"],
  ["/blog/web-technologies", "/blog/"],
  ["/blog/web-technologies/index.html", "/blog/"],
  ["/blog/websphere-commerce/", "/blog/"],
  ["/blog/websphere-commerce", "/blog/"],
  ["/blog/websphere-commerce/index.html", "/blog/"],
  ["/blog/image-animation-to-shopping-cart-using-dojo/", "/blog/"],
  ["/blog/image-animation-to-shopping-cart-using-dojo", "/blog/"],
  ["/blog/image-animation-to-shopping-cart-using-dojo/index.html", "/blog/"],
  ["/blog/deploying-a-jca-connector-in-websphere-commerce/", "/blog/"],
  ["/blog/deploying-a-jca-connector-in-websphere-commerce", "/blog/"],
  ["/blog/deploying-a-jca-connector-in-websphere-commerce/index.html", "/blog/"],
] as const;

/** Paths that look like the ones above and must not be redirected. */
export const NOT_REDIRECTED = ["/", "/es/", "/english/"] as const;
