// A strict reader of the little XML that the feeds use: elements, attributes and text. It
// throws on anything that is not well formed, which an HTML parser would let through.

export interface Element {
  name: string;
  attributes: Record<string, string>;
  children: Element[];
  text: string;
}

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

function decode(raw: string): string {
  return raw.replace(/&([^;&]*;)?/g, (match, entity: string | undefined) => {
    const name = entity?.slice(0, -1) ?? "";
    const code = /^#x[0-9a-f]+$/i.test(name)
      ? Number.parseInt(name.slice(2), 16)
      : /^#\d+$/.test(name)
        ? Number(name.slice(1))
        : undefined;
    const decoded = code === undefined ? ENTITIES[name] : String.fromCodePoint(code);
    if (decoded === undefined) throw new Error(`Unescaped or unknown entity: ${match}`);
    return decoded;
  });
}

const TOKEN =
  /<\?[\s\S]*?\?>|<\/([\w:.-]+)\s*>|<([\w:.-]+)((?:\s+[\w:.-]+\s*=\s*"[^"<]*")*)\s*(\/?)>|([^<]+)/y;

export function parseXml(source: string): Element {
  const document: Element = { name: "", attributes: {}, children: [], text: "" };
  const open = [document];
  TOKEN.lastIndex = 0;

  while (TOKEN.lastIndex < source.length) {
    const at = TOKEN.lastIndex;
    const match = TOKEN.exec(source);
    if (!match) throw new Error(`Not well formed at character ${at}: ${source.slice(at, at + 40)}`);
    const [, closing, name, attributes = "", selfClosing, text] = match;
    const parent = open.at(-1) ?? document;

    if (text !== undefined) {
      if (parent === document && text.trim() !== "") throw new Error("Text outside the root");
      parent.text += decode(text);
    } else if (closing !== undefined) {
      if (closing !== parent.name) throw new Error(`</${closing}> closes <${parent.name}>`);
      open.pop();
    } else if (name !== undefined) {
      const element: Element = {
        name,
        attributes: Object.fromEntries(
          [...attributes.matchAll(/([\w:.-]+)\s*=\s*"([^"]*)"/g)].map(
            ([, key = "", value = ""]) => [key, decode(value)],
          ),
        ),
        children: [],
        text: "",
      };
      parent.children.push(element);
      if (selfClosing === "") open.push(element);
    }
  }

  const [root, ...others] = document.children;
  if (open.length !== 1 || !root || others.length > 0) throw new Error("Not one closed root");
  return root;
}

export function childrenOf(element: Element, name: string): Element[] {
  return element.children.filter((child) => child.name === name);
}

export function textOf(element: Element, name: string): string | undefined {
  return childrenOf(element, name)[0]?.text;
}

/** The data of a feed that must survive the migration, and each item's content. */
export function readFeed(source: string) {
  const root = parseXml(source);
  const [channel] = childrenOf(root, "channel");
  if (root.name !== "rss" || root.attributes["version"] !== "2.0" || !channel) {
    throw new Error("Not an RSS 2.0 feed");
  }
  return {
    channel: {
      title: textOf(channel, "title"),
      description: textOf(channel, "description"),
      link: textOf(channel, "link"),
      language: textOf(channel, "language"),
      self: childrenOf(channel, "atom:link")[0]?.attributes["href"],
    },
    items: childrenOf(channel, "item").map((item) => ({
      title: textOf(item, "title"),
      link: textOf(item, "link"),
      guid: textOf(item, "guid"),
      pubDate: textOf(item, "pubDate"),
      categories: childrenOf(item, "category").map((category) => category.text),
      content: textOf(item, "description") ?? "",
    })),
  };
}
