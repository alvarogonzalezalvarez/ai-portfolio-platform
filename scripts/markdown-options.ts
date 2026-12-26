/** How the Markdown of the articles is read. The tests make their samples with it too. */
export const MARKDOWN = {
  // Prism writes classes, whose colours follow the light and dark schemes. A block without a
  // language stays as it is.
  syntaxHighlight: { type: "prism" as const, excludeLangs: ["plaintext"] },
  // The article has addresses that are examples: they must not become links.
  gfm: false,
};
