# Tasks

## 1. Resume

- [ ] 1.1 Add `highlights` and `courses` to the content schema and to `Home.astro`. Check: a contract test finds the five blocks of the resume in order, in both languages.
- [ ] 1.2 Write the jobs, courses and skills of `texts.md` in `content/resume/`. Check: new contract tests for "Current profile" and "Same facts in both languages". Confirm once that the second fails when a skill is missing in one language.

## 2. Page texts

- [ ] 2.1 Write the title, description, introduction, about and labels of `texts.md` in `content/pages/home/`, and the job title in `content/person.json`. Check: contract tests for "Home page describes the author" and "Job title matches the resume".
- [ ] 2.2 Remove the comparison of the home pages with the previous site and the home entries of `text-exceptions.json`. Check: the comparison of the blog, the test of the projects and their recorded texts are unchanged and pass.
- [ ] 2.3 Add the contract test for "No private data". Check: it fails with another address or a `tel:` link in a copy of the page.

## 3. Integration

- [ ] 3.1 Compare every text of the built pages with `texts.md`. Check: no difference.
- [ ] 3.2 Take screenshots of both home pages at 320, 412, 768 and 1280 pixels, with both colour schemes. Check: no text is cut or overlaps the art.
- [ ] 3.3 Run `pnpm verify`, `pnpm test:container`, `pnpm test:worker`, `pnpm test:browser` and `pnpm test:lighthouse`. Check: all pass, with the minimum scores unchanged.

## Workflow follow-up

- Review the change against its specs in a clean context.
- Archive the change and remove "CV and text update" from the roadmap. Add a section for personal projects to it.
