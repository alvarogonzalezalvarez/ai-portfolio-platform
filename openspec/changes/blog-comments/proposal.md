# Proposal

## Why

A reader of an article has no way to answer it on the site, ask about it or correct it. Comments give the blog that, and giscus does it without a database, a login or a server of our own: it keeps them in GitHub Discussions, where the author can moderate them.

## What Changes

- **Comments at the end of every article**, in both languages: a "Comments" section after the link to the home page and before the footer. It shows the comments and reactions, and lets a reader with a GitHub account write.
- **One thread per article:** the English and the Spanish version show the same comments. Only the interface of giscus changes its language.
- **Loaded only near the comments:** until the reader is within one window height of the section, the page makes no request to another site. A reader who comes back from signing in is the exception, because giscus returns the session in the URL and it has to be stored and removed from there at once.
- **Without JavaScript, or if giscus fails,** the section still says where the comments are and links to them on GitHub. The article does not change.
- **First script of the site:** a small one of our own on the article pages, which loads the one of giscus. No other page gets a script.
- **ADR 0003**, on using giscus and running its script. It is `proposed` until this change is approved.

Not included: comments in the feeds, the Markdown versions, the structured data or the blog list; a count of comments; a theme of our own for giscus; a list of allowed origins (`giscus.json`); a privacy page.

## Capabilities

### New Capabilities

- `comments`: the comments section of the articles, when it loads and what it shows if it cannot.

### Modified Capabilities

- `visual-design`: the scenario "No third party" of "Own fonts" now covers a page until its reader gets near the comments.

## Impact

- **Visitors:** a new section at the end of the articles. Those who get near it make requests to `giscus.app`, which therefore receives their IP address, as does any host whose pictures it shows, such as GitHub for the avatars. giscus says that it collects no data and sets no cookies. For a reader who signs in, it keeps an encrypted token in the local storage of this site.
- **Security:** the script of giscus runs with full access to the article page. The site has no accounts or private data, so the main risk is a changed page. ADR 0003 has the details.
- **URLs and search:** no address or metadata for search engines changes. Comments are in a frame, so they do not become content of the page.
- **Code:** `src/views/Article.astro`, a new component and its script, `src/i18n/ui.ts`, styles and tests.
- **Existing test:** "ships no client-side JavaScript" in `tests/contract/html.test.ts` has to allow the one script of the articles. It stays as strict for every other page.
- **Dependencies:** none in `package.json`. The site starts to depend on a free external service.

## For the author to approve

1. **Repository:** the comments go to this one, `alvarogonzalezalvarez/ai-portfolio-platform`. It is public, which giscus needs. The alternative is a separate repository only for comments.
2. **Loading on its own near the end**, as the roadmap says, and not after pressing a button. The button would send nothing to giscus without an action of the reader, at the cost of fewer comments. No legal assessment of either has been made: if you want the more cautious one for visitors from the EU, choose the button now, because it changes the specs.
3. **Texts of the section:**
   - "Comments" / "Comentarios"
   - "Comments are stored in GitHub Discussions, so you need a GitHub account to write one." / "Los comentarios se guardan en GitHub Discussions, así que para escribir uno necesitas una cuenta de GitHub."
   - "See them on GitHub" / "Verlos en GitHub"
4. **The 2016 article gets comments too.**
5. **Reactions are on**, and the box to write is above the comments.

## Before the implementation (Author)

On 2026-12-27 Discussions is off in the repository. These steps are done by hand:

1. Enable Discussions in the settings of the repository.
2. Create a category called `Comments` with the format "Announcement", so that only you and giscus can open threads. Anyone can still answer in them. The categories that GitHub creates by default can be deleted.
3. Install the [giscus app](https://github.com/apps/giscus) on this repository only.

The agent then reads the public identifiers of the repository and the category by itself.
