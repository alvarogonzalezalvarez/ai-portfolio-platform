/** A link of `llms.txt`, named and described by its page. */
export interface LlmsLink {
  title: string;
  /** Absolute URL of the Markdown version. */
  url: string;
  description: string;
}

export interface LlmsIndex {
  name: string;
  summary: string;
  explanation: string;
  sections: { heading: string; links: LlmsLink[] }[];
}

/** An `llms.txt` file, as https://llmstxt.org/ describes it. */
export function llmsTxt({ name, summary, explanation, sections }: LlmsIndex): string {
  return [
    `# ${name}`,
    "",
    `> ${summary}`,
    "",
    explanation,
    ...sections.flatMap(({ heading, links }) => [
      "",
      `## ${heading}`,
      "",
      ...links.map(({ title, url, description }) => `- [${title}](${url}): ${description}`),
    ]),
    "",
  ].join("\n");
}
