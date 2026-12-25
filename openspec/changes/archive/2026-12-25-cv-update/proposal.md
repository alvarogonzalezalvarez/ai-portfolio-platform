# Proposal

## Why

The home pages still describe the author as in 2018: another company name, WebSphere Commerce as the main skill, and nothing about AI. The author wants the site to present the current work, and to show an efficient and methodical use of AI, before the domain switches to it.

## What Changes

- New title, description, introduction and "about" texts, in Spanish and English.
- The current job has its present title, company name, description and technologies. The two older jobs keep their detail, with the corrections of the LinkedIn profile.
- A new block of the resume shows the two courses about AI.
- The skills start with the current ones.
- The job title in the structured data becomes "Software Architect".
- The texts of the previous site stop being the reference of the home pages.

The full texts are in `texts.md`. They are part of what the author approves.

Not included:

- Projects: the eight stay as they are. A section for personal projects is a later change.
- The blog and its article, which keep their texts and dates.
- URLs, design and section order.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `home-page`: the resume also covers courses, both languages state the same facts, no private data is shown, and the texts of the previous site are no longer kept.
- `seo-metadata`: the title and description of the home pages are no longer those of the previous site, and the job title in the structured data matches the resume.

## Impact

- **Content:** `content/pages/home/`, `content/resume/` and `content/person.json`.
- **Code:** the content schema and `src/views/Home.astro`, for the courses and for the list inside a job.
- **Tests:** `tests/contract/home.test.ts`, `seo.test.ts` and the home entries of `text-exceptions.json`, which lose their purpose with the removed requirements. The blog keeps its own.
- **Search:** the title and description of `/` and `/es/` change. Searches for WebSphere Commerce may bring fewer visits. The name of the author stays first in the title.

## For the author to approve

### Facts

Source: screenshots of the author's LinkedIn profile, sent by the author on 2026-12-25. They are not stored in the repository, because they show names of other people. The facts are the ones written in `texts.md`.

### Differences between LinkedIn and the site

| Topic | Site today | LinkedIn | Proposed |
|---|---|---|---|
| Company | atSistemas | knowmad mood | "knowmad mood (formerly atSistemas)" |
| End of the job for Privalia | June 2015 | July 2015 | July 2015 |
| Title of that job | Senior Software Developer | WebSphere Commerce Senior Developer | The one of LinkedIn |
| Brands of Inditex | Eight, with Uterqüe | Seven, without it | Eight: the author asked to keep Uterqüe in the resume |
| Front End of the current job | FreeMarker, jQuery, AngularJS | Not mentioned | Kept |

### Assumptions

1. knowmad mood is the present name of atSistemas. LinkedIn shows one company for both jobs, since June 2012.
2. Name, city, contact address, photo and public profiles are not "personal data" in the sense of the author's request. They are already on the site. The city leaves the visible texts, because it matters little with remote work, and stays only in the structured data, where it helps to tell the author from others with the same name. No phone, private address, birth date or name of another person is added.
3. The description of the work for Inditex can be published, because the author already does so on LinkedIn.
4. The English texts follow the English version of the profile, except "in real time", which the author replaced with "rapidly" and "in production", as in Spanish.
5. Skills not seen in the screenshots, whose list was cut, stay if the site already had them: Spring MVC, CSS and SQL.

### Decisions

1. Leave out the internship at González Byass (2007 to 2008). It was user support, and the site never had it.
2. Show only the two courses about AI. The other thirteen in the screenshots are about older or basic technologies, mostly from the first job, and what they taught is already in the jobs.
3. Say "more than 18 years", as in the LinkedIn profile: the author prefers its wording, and it stays true, although the number falls behind with time.
4. In Spanish, correct two texts of the previous site: "Sobre mi" in the menu becomes "Sobre mí", and the first block of the resume, called "CV" like its section, becomes "Experiencia".
