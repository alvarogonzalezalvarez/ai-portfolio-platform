# Design

## Context

The home pages are built from `content/`. Two contract tests compare them with the recorded texts of the previous site, and `text-exceptions.json` explains each difference. After this change almost every text differs, so that comparison would only be a long list of exceptions.

## Goals / Non-Goals

**Goals:** the approved texts in both languages, and checks that protect the new texts as the old ones protected the previous.

**Non-Goals:** a new look for the resume, or a section for personal projects.

## Decisions

### Retire the comparison instead of filling it with exceptions
Both requirements said "until a later change updates them". Their tests and the home entries of `text-exceptions.json` go with them. New tests check that every text of the content files reaches the page, and that both languages match. The comparison of the blog does not change.

### Two additions to the content schema
A job gets an optional `highlights` list, shown below its summary, and the resume gets `courses`. Alternatives: a single long paragraph, which is hard to read, or courses among the certifications, which would present them as something they are not.

### Reuse the present styles
Courses use the same entry as certifications, without a date. The highlights use the list style of the page. No new token or colour is needed.

## Risks / Trade-offs

- [A longer introduction reaches the art of the header] → The browser tests of the header art already check it at every width. The new one is about as long as the present one in Spanish, and shorter in English.
- [The current job becomes long on a phone] → Look at it at 320 and 412 pixels before finishing.
- [A fact is wrong or should not be public] → Every text is in `texts.md` and is approved before implementation.
- [Fewer visits from searches for WebSphere Commerce] → Accepted: it no longer describes the present work. The term stays in the resume.
