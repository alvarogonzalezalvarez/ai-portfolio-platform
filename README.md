# ai-portfolio-platform

Source of the personal website, CV and technical portfolio of Álvaro González Álvarez, published at [alvarogonzalezalvarez.com](https://alvarogonzalezalvarez.com/). It is also a public lab for AI-assisted engineering: Spec-Driven Development, deterministic verification and human approval gates.

> **Status:** CV and blog in English and Spanish, with the URL, language and metadata rules checked by scripts. CI publishes a preview and, once the author approves it, production, which the domain serves. The copies on `workers.dev` are not indexed.

Architecture decisions are recorded in `docs/adr/`. The rules every coding agent follows are in [`AGENTS.md`](AGENTS.md).

## Development

Requires pnpm 12, which installs the pinned Node.js version.

```sh
pnpm install
pnpm dev     # local server
pnpm verify  # every check, the build and the tests
```

After `pnpm build`, the built site can be checked as a host serves it. All but `test:worker` need Docker.

```sh
docker compose up --build              # the site on http://127.0.0.1:8080
pnpm test:container                    # HTTP contract: redirects, status codes, headers
pnpm test:worker                       # the same on Cloudflare's runtime, without an account
BASE_URL=https://example.com pnpm test:http   # the same on any running address

pnpm exec playwright install chromium  # once, for the two checks below
pnpm test:browser                      # accessibility, design and widths
pnpm test:lighthouse                   # Lighthouse scores
```

The picture of the page headers, the LinkedIn cover and the pictures of the link previews are drawn by `scripts/header-art.ts`, which is run by hand only to change them.

## Adding an article

1. Write `content/articles/<id>/en.md` and `es.md`. The YAML block has the title, the description, which is also the introduction below the title, the publication date, the tags and the cover: a PNG or JPEG image in `public/blog/img/`, with its size and at least as wide as 16:9. The first paragraph starts with a capital letter of three lines, so it needs at least four lines on a wide window, or five if it starts with "¿".
2. Choose from one to five tags of `content/tags.json`, the same ones and in the same order in both languages. A new tag is a new entry in that file, with its name in each language. The filter of the blog and the feeds take it from there.
3. Add the URLs of the article to `PAGES` and its identifier to `ARTICLE_IDS`, in `src/domain/routes.ts`, and its texts to `src/pages/llms.txt.ts`. In `public/_redirects`, `public/_headers`, `Caddyfile` and `tests/contract/redirect-cases.ts`, repeat what the other articles have.
4. Run `pnpm exec node scripts/article-images.ts`, which writes the WebP copies of the images, and commit them with the originals.

The two articles with the newest publication dates appear on the home pages by themselves, without editing them.

The text is Markdown, with HTML for what Markdown lacks:

- **Images:** `<img src="/blog/img/name.png" alt="…" width="…" height="…" loading="lazy">`, with the real size of the file.
- **Tables:** `<table>` with a `<caption>`, a `<thead>` and `<th scope="col">` or `<th scope="row">`. Leave no blank line inside. A cell holds one line of text, without lists or paragraphs, and its code cannot have `\|`, which Markdown cannot write there.
- **Code:** a fenced block with its language, such as `ts`, `json`, `yaml`, `bash` or `css`.
- **Diagrams:** an SVG file in a `<figure>`, as an `<img>` with its alternative text and its size, followed by a `<figcaption>`. Draw it at most 640 units wide, with texts of 14 units or more and a `prefers-color-scheme` rule for its dark colours. `tests/samples/diagram.svg` is an example. If it has texts, draw one file for each language.

A wide table, a long line of code and a wide diagram scroll on their own. The build fails if a table or a diagram has no caption.

## Adding a personal project

Add an entry to `content/personal-projects.json`. Both home pages show the projects in the order of the file, each with its links in the same order: demo, article and repository. The build fails if an entry is not complete.

- **`id`:** a name for the entry, different from the others. The pages do not show it.
- **`name`:** the name in `en`, and in `es` only if it has one in Spanish. Without it, the page in Spanish shows the English name and declares it as English.
- **`text`:** one or two sentences, in `en` and `es`.
- **`keywords`:** a few technologies or practices, the same for both languages.
- **`repository`:** the address of its repository.
- **`demo`:** only if it has one: its address in `url`, and `inSpanish`, which is `true` or `false`. When it is `false`, the link of the page in Spanish says "Demo (en inglés)".
- **`article`:** only if this site has an article about it: its identifier in `ARTICLE_IDS`, in `src/domain/routes.ts`.

## Publishing

One build goes through the pipeline in `.github/workflows/ci.yml`: checks, preview (pull requests from this repository and `main`) and, for `main` only, production after approval in GitHub. The HTTP contract runs on each published address, and after production also on the domain. To go back to an earlier version, redeploy it.

The domain is connected to the production Worker by hand in the Cloudflare dashboard, not in `wrangler.jsonc`, so no deployment changes it. A rule of the zone redirects `www` to it.

## Visits

Cloudflare Web Analytics counts the visits to the domain, and no other copy of the site (ADR 0004). They are seen in the Cloudflare dashboard, under Web Analytics, in the site `alvarogonzalezalvarez.com`. The pages load the script themselves, so in "Manage site" the choice must stay **Enable with JS Snippet installation**: "Enable" and "Enable, excluding visitor data in the EU" are automatic modes, which change the HTML at the edge and could count each visit twice.

## License

Code is released under the [MIT License](LICENSE). Site content is excluded from it: all rights reserved. That is everything under `content/`, including the CV and the articles, and every image under `public/` and `design/`, including the portrait of the author and the pictures of the link previews. The fonts in `src/assets/fonts/` have their own licence, the SIL Open Font License.
