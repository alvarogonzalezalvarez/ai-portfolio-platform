# Design

## Context

`src/domain/jsonld.ts` builds the `Person` and `WebSite` nodes once, in `siteNodes`, for the home pages and the articles. Its data comes from `content/person.json`. The current specs require both nodes to be identical in every language, and the `Person` of an article to be the one of the home page. See `proposal.md` for the motivation and the values.

## Goals / Non-Goals

**Goals:**

- One source for each fact, so that the resume and the structured data cannot drift apart unnoticed.

**Non-Goals:**

- Modelling the whole resume in schema.org.
- A library for JSON-LD or its types. The builder is small and the tests check its output.

## Decisions

### Skills come from the resume
Both views pass `resume.skills` to the builder as `skills`; `Article.astro` reads the resume of its language for it. The `home-page` spec already requires the same skills in both languages, so `Person` stays identical. *Alternative:* a list in `person.json`. It would be a copy to keep up to date.

### Topics go in `person.json`
A new list, `topics`, which the builder puts before the skills. They are written once, in English, because `Person` must be identical in both languages. *Alternative:* add them to the skills of the resume. That would change the visible page, which this change does not do.

### Employer and university go in `person.json`
Two more fields, `employer` and `university`, each with `name` and `url`. The resume cannot supply them: its company is "knowmad mood | Inditex", which mixes employer and client, and the name of the university changes with the language. Contract tests compare both with the visible resume, so a change of job that updates only one place fails. *Alternative:* split `company` into employer and client. It is cleaner, but changes the content model and the view for one property.

### Country as a code
`country` in `person.json` becomes `countryCode`, validated as two capital letters. Only the JSON-LD uses it.

### Portrait path as a constant
`PORTRAIT` in `src/domain/site.ts`, used by `Home.astro` and by the builder. Today the path is written in the view. It is 480 × 480, above the 50,000 pixels that Google recommends. The older pictures of the link previews are smaller and do not represent the author as well. *Alternative:* an `ImageObject` with sizes. A URL is enough for Google and simpler.

### Organizations are nested, without `@id`
Nothing else refers to them, and an identifier under this domain would claim things that belong to others. Their official `url` identifies them. *Alternative:* `sameAs` with Wikidata. It adds precision, but depends on entries that anyone can edit, and can be added later.

### The publisher is the author
It refers to `#person`. schema.org accepts a `Person`, and the site has no organization behind it. This does not repeat the `Organization` with the author's name of the previous site, which the content migration left out.

## Risks / Trade-offs

- [Data that a page does not show: articles carry the whole `Person`, but not the resume] → It is already so for the job title and the address. Every fact is visible on the home page, the `url` of the `Person`.
- [The topics are not checked against the resume, whose words differ] → They are few and general, and the author approved them. Review them when the current job changes.
- [The author changes job and only the resume is edited] → The contract test for the employer fails.
- [Each article grows by less than 1 KB before compression] → Accepted. The Lighthouse minimums stay.
- [The validators of Google and schema.org need a public address or pasted code] → The author can paste the built JSON-LD in them before the merge. It is not a condition to finish.
