# Tasks

## 1. Data of the author

- [x] 1.1 In `content/person.json` and its schema, replace `country` with `countryCode` and add `employer` and `university`, with the values of `proposal.md`. Write `countryCode` as `addressCountry` in the JSON-LD. Check: contract test for the scenario "Country code".
- [x] 1.2 Add `worksFor` and `alumniOf` to the `Person`. Check: contract tests for "University", "Employer" and "Client is not an employer". Confirm once that the one for the employer fails when the first job names another company.
- [x] 1.3 Add `topics` to `content/person.json` and its schema, with the five of `proposal.md`. Add `knowsAbout`: the topics, then the skills of the resume passed by `Home.astro` and `Article.astro`. Check: contract test for "Topics and skills", and the existing tests that compare `Person` between languages and with the articles.
- [x] 1.4 Move the path of the portrait to `PORTRAIT` in `src/domain/site.ts` and add `image`. Check: contract test for "Portrait", and the existing tests of the portrait.

## 2. Website

- [x] 2.1 Add `publisher` to the `WebSite`. Check: contract test for "Publisher" on the home pages and the articles, and the existing one that resolves every reference.

## 3. Integration

- [x] 3.1 Compare the build with the one of `main`. Check: the only differences in the HTML are in the JSON-LD, and the Markdown versions, feeds, sitemap and `llms.txt` are identical.
- [x] 3.2 Run `pnpm verify` and `pnpm test:lighthouse`. Check: both pass, with the minimum scores unchanged.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change and remove "Richer structured data" from the roadmap.
- **Author, optional:** paste the JSON-LD of the home page in the Rich Results Test and the Schema Markup Validator.
