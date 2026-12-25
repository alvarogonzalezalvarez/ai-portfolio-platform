# Proposal

## Why

The structured data says who the author is, but not what they know, where they studied or who they work for. Those facts are already visible in the resume. Stating them for machines helps search engines and AI assistants to tell the author from other people with the same name, and to describe them correctly.

## What Changes

The JSON-LD of the home pages and the articles gains:

| Property | Of | Value |
|---|---|---|
| `image` | `Person` | `https://alvarogonzalezalvarez.com/images/alvaro-gonzalez-alvarez-portrait.jpg`, the portrait of the home page |
| `knowsAbout` | `Person` | Five topics, "Software Architecture", "Web Scalability", "eCommerce", "CDN" and "AI Agents", then the 16 skills of the resume, in its order |
| `alumniOf` | `Person` | `CollegeOrUniversity`, "Universidad de Cádiz", `https://www.uca.es/` |
| `worksFor` | `Person` | `Organization`, "knowmad mood", `https://www.knowmadmood.com/` |
| `publisher` | `WebSite` | The author (`#person`) |

`addressCountry` changes from "Spain" to the ISO code "ES", the format that schema.org recommends.

Nothing visible changes: no text, URL or design.

Not included:

- Inditex as employer. It is a client of knowmad mood.
- Past jobs, certifications, courses and the degree.
- `publisher` in the articles, and dates in `ProfilePage`.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `seo-metadata`: the structured data also states the portrait, topics, skills, university, employer and country code of the author, and the publisher of the website.

## Impact

- **Content:** `content/person.json` and its schema gain the employer, the university and the topics, and the country becomes a code.
- **Code:** `src/domain/jsonld.ts`, and the two views that use it, `Home.astro` and `Article.astro`.
- **Tests:** `tests/unit/jsonld.test.ts` and `tests/contract/seo.test.ts`.
- **Search:** of these properties, Google documents only `image` for profile pages. The others are valid schema.org, but no visible effect in the results is promised.
- **Dependencies:** none.

## For the author to approve

### Facts

1. The employer is knowmad mood, not Inditex. Source: the roadmap and the resume.
2. The author studied at the Universidad de Cádiz. Source: the resume. `alumniOf` does not say which degree, or whether it was finished.
3. The official websites are `https://www.knowmadmood.com/` and `https://www.uca.es/`. Both were opened on 2026-12-25 and show those names.
4. The 16 skills are published as things that the author knows about, including the older ones, such as IBM WebSphere Commerce.
5. The five topics describe the speciality of the author, which the skills, mostly tools and languages, do not. The author approved them on 2026-12-25. They come from the resume: the title and summary of the current job, and its work with CDN and AI agents. "AI Agents" is used instead of "AI Engineering", which could suggest more than the resume says.

### Assumptions

1. The portrait can be named in the structured data, because the home page already shows it. This makes it easier for search engines to link the face with the name.
2. The name of the university is in Spanish in both languages, because the data of the author must be identical in both and that is its official name. The English page keeps "University of Cádiz" in its text.
