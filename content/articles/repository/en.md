---
title: "Governing AI Agents with SDD: How I Built This Site"
description: "Spec-Driven Development in a real project: specs approved before the code, automated checks, and a reviewer with a clean context."
published: "2026-12-27T00:00:00Z"
tags: ["ai-agents", "spec-driven-development", "web-architecture", "web-technologies", "cloudflare"]
image:
  src: "/blog/img/repository-cover.png"
  width: 1200
  height: 630
---

The code of the site in front of you was written by AI agents. I wrote none of its features by hand, but I did approve every one of them. The first commit is from 21 December 2026, and on 26 December my domain started serving the new site.

You are probably thinking that I shipped the code without reviewing it and that it has no quality control of any kind, but nothing could be further from the truth: I decide what gets built, and scripts decide whether it is built right. The work the agents do sits right between those two phases.

In this article I explain the architecture and the workflow I designed, show the files that make it work, and go through some of the cases where it failed. You can check practically all of it, because [the repository](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform) is public.

<h2 id="what-had-to-be-built">What I wanted to build</h2>

This site, which I use as my personal portfolio, my online CV and a "lab" for trying things out, did not start from scratch: it replaces another one that I had had online for years. The main condition was that it kept ranking for my name in search engines as well as the previous one did, so losing none of its URLs was an essential requirement. Each one had to keep working, or redirect with a 301 to a page that works. If one is missing, the tests fail and say which.

There were two more conditions: every page is in English and in Spanish, and its content had to be served complete without JavaScript. That way, people, search engines and AI crawlers all get the same HTML.

<table>
<caption>The stack, and why</caption>
<thead><tr><th scope="col">Concern</th><th scope="col">Choice</th><th scope="col">Reason</th></tr></thead>
<tbody>
<tr><th scope="row">Framework</th><td>Astro, static output</td><td>It sends HTML with no JavaScript by default</td></tr>
<tr><th scope="row">Language</th><td>TypeScript 7, strictest settings</td><td>Strict types tell an agent at once that something is wrong</td></tr>
<tr><th scope="row">Content</th><td>Markdown and JSON in Git</td><td>One source of truth, checked against a schema in the build</td></tr>
<tr><th scope="row">Lint and format</th><td>Oxlint and Oxfmt</td><td>The usual alternative did not support TypeScript 7 yet</td></tr>
<tr><th scope="row">Tests</th><td>Vitest and Playwright</td><td>The HTTP contract can run against any host, and the pages in a real browser</td></tr>
<tr><th scope="row">Hosting</th><td>Cloudflare Workers</td><td>Requests for static files are free, and the headers are mine to set</td></tr>
</tbody>
</table>

I chose Astro because this site is content, and Astro starts from there: a static HTML response, no code for the browser unless you ask for it, and texts validated against typed schemas while the site is built. If a description is missing or a tag does not exist, the build stops, which prevents its deployment. The options I rejected, with the reasons, are in ADR (Architecture Decision Record) 0001, which holds [the record of the decision](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md).

<h2 id="specification-first">The specification comes first</h2>

What you ask an agent in a chat disappears with the chat. The next session does not know what decision was made, or why. That is the reason why a feature of any size starts as a written proposal in the repository, and the code comes after I approve it and ask for its implementation. This is what is known as Spec-Driven Development (SDD).

In this particular case I use [OpenSpec](https://github.com/Fission-AI/OpenSpec), which has two clearly separate parts: the folder `openspec/specs/` is the contract (what the site does today), and the folder `openspec/changes/` holds the proposals (what somebody wants it to do). When a change is finished it is archived, and its specifications become part of the contract.

Every change with a proposal follows the same path:

<figure>
<img src="/blog/img/workflow-en.svg" alt="Eight steps from top to bottom: proposal, approval by the author, implementation in a new session, verification, review with a clean context, archive, merge by the author, and production, which the author approves." width="360" height="650" loading="lazy">
<figcaption>The path of a change, from the proposal to production</figcaption>
</figure>

A requirement is written as scenarios, and each scenario says what happens in one concrete case. As an example, this is what happens if you type a URL that starts with `/en/`:

```markdown
#### Scenario: Path below the prefix
- **WHEN** a client requests `/en/blog/`
- **THEN** the site answers with a 301 to `/blog/`
```

This scenario comes from [the contract of the URLs](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/openspec/specs/url-contract/spec.md), and what follows is the test that checks it (`REDIRECTS` is a list of pairs, and one of them is `/en/blog/` and `/blog/`):

```ts
it.each(REDIRECTS)("redirects %s to %s with a 301", async (from, to) => {
  const { url, status, location, link } = await get(from);
  expect({ url, status, location }).toEqual({ url, status: 301, location: new URL(to, base).href });
  expect(canonicalOf(link), url).toBeNull();
});
```

This test is in [the HTTP tests](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/tests/http/contract.test.ts). The two blocks say almost the same thing, and that is the point: a scenario is written so that a script can check it.

The third step may look counterproductive: the change is implemented by a new session, which reads the proposal and the files it needs, and knows nothing about the conversation that led there. That is precisely what makes it a check too: if the proposal depends on something that was only said in the chat, the new session does not have it. What is not written down is lost.

<h2 id="what-a-person-decides">What a person decides</h2>

There are five points where the agent has to ask me to step in (*human gates*). They are in [the decision record of the workflow](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0002-spec-driven-workflow-with-openspec.md), and not all of them are equally strong:

<table>
<caption>The five gates, and what holds each one</caption>
<thead><tr><th scope="col">Gate</th><th scope="col">What stops the agent</th><th scope="col">Strength</th></tr></thead>
<tbody>
<tr><th scope="row">The proposal, before any code</th><td>A rule in <code>AGENTS.md</code></td><td>Only an instruction</td></tr>
<tr><th scope="row">The merge to <code>main</code></th><td>A permission rule rejects <code>git push</code>, so I push and I merge</td><td>A tool, with gaps</td></tr>
<tr><th scope="row">The deployment to production</th><td>GitHub waits for my approval, and the pipeline fails if nobody has to give it</td><td>A tool</td></tr>
<tr><th scope="row">DNS and Cloudflare settings</th><td>A rule in <code>AGENTS.md</code>: I change them by hand</td><td>Only an instruction</td></tr>
<tr><th scope="row">Facts about me</th><td>A rule in <code>AGENTS.md</code>: ask, never infer</td><td>Only an instruction</td></tr>
</tbody>
</table>

Three of the five points depend on the agent doing what it is told, but for the others there is configuration, for example:

```json
{
  // …
  "permissions": {
    "deny": [
      // …
      "Bash(git push *)",
      "Bash(git push)",
      "Bash(git * --no-verify*)"
    ],
    // …
  },
  // …
  "hooks": {
    "Stop": [
      {
        "hooks": [{ "type": "command", "command": "pnpm check 1>&2 || exit 2", "timeout": 60 }]
      }
    ]
  }
}
```

The whole file is [`.claude/settings.json`](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/.claude/settings.json). The first part keeps the agent from pushing and from skipping the Git hooks. The second one runs the fast checks when the agent wants to end its turn. If they fail, it gets the errors back and has to go on working.

Neither is infallible, because the rules compare the text of the command. In fact, [the documentation](https://code.claude.com/docs/en/permissions) warns that `git -C . push`, for example, would get past the rule above. Besides, [the hook gives up](https://code.claude.com/docs/en/hooks) after stopping the agent eight times in a row. In short, they work for an agent that forgets a rule, not for one that looks for a way around it. Production, however, is different: the block is in GitHub, outside the machine where the agent works.

This site is also my CV, and an LLM can fill a gap in a CV with something that sounds right without any script being able to know that it is false. That is why the rule of the last gate is to ask me, and never to infer or make things up.

<h2 id="what-a-script-decides">What a script decides</h2>

The rest of the work belongs to the scripts and to continuous integration (CI): if a redirect is missing, a command has to say so, and not an agent that claims to have looked.

<table>
<caption>What is checked, with what and when</caption>
<thead><tr><th scope="col">Check</th><th scope="col">Tool</th><th scope="col">When</th></tr></thead>
<tbody>
<tr><th scope="row">Format, lint, styles and types</th><td>Oxfmt, Oxlint, Stylelint and TypeScript</td><td>End of each turn, each commit and CI</td></tr>
<tr><th scope="row">Format of the specifications</th><td>OpenSpec</td><td>End of a change and CI</td></tr>
<tr><th scope="row">Valid HTML</th><td>html-validate</td><td>End of a change and CI</td></tr>
<tr><th scope="row">Texts, links, metadata and old addresses</th><td>Vitest, on the built files</td><td>End of a change and CI</td></tr>
<tr><th scope="row">Redirects, status codes and headers</th><td>Vitest, on a running host</td><td>End of a change, CI and each publication</td></tr>
<tr><th scope="row">Accessibility, design and widths</th><td>Playwright and axe</td><td>End of a change and CI</td></tr>
<tr><th scope="row">Performance and SEO scores</th><td>Lighthouse</td><td>End of a change and CI</td></tr>
</tbody>
</table>

The order and the frequency of the checks depend on their "cost". That is, the fast checks run all the time, because an error that shows up within the same iteration is cheap to fix, but the ones that need to open a browser wait until there is something finished to look at.

In CI, the site is built only once. Every later step checks or publishes those same files, so what I approve is always what was tested.

<figure>
<img src="/blog/img/pipeline-en.svg" alt="One build goes through the checks on its files, then a container, a local Worker, a browser and Lighthouse. After that come the preview, the approval by the author, production and the domain. The HTTP contract runs on the container, the local Worker, the preview, production and the domain." width="360" height="636" loading="lazy">
<figcaption>The pipeline: one build, and the same HTTP contract five times</figcaption>
</figure>

The HTTP contract is the set of tests that ask a running server for every page, every redirect and every header. It runs in five places, and it looks repetitive until you think about who gives those answers. A redirect is not in the HTML; it is a line in a file that each server reads in its own way, so even if the files are perfect, the site could answer wrong (as you will see further on).

That is why the last step of the pipeline, with production already published, goes back to the start and checks it against the real domain:

```yaml
# The same Worker behind the zone, whose settings can alter its answers.
- name: Check the HTTP contract on the domain
  run: pnpm test:http
  env:
    BASE_URL: https://alvarogonzalezalvarez.com
```

It is the end of the `production` job in [`ci.yml`](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/.github/workflows/ci.yml).

<h2 id="what-it-caught">What it caught, and what it did not</h2>

Let me go through five cases that I came across during development. Notice that in three of them the problem was the checks themselves.

<h3 id="trusted-after-a-test">1. A new tool, trusted after a test</h3>

TypeScript 7.1 was four days old when I started working on the site, and the piece that lets it read Astro files was still at version 0.x. The decision was therefore conditional: before settling on it, errors were planted on purpose in 14 files, and its result was compared with that of TypeScript 6. Both found the same 15 errors in the same places, so it stayed. The test and its result are in [the same architecture decision record](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md), next to the tool that would have taken its place if it had missed one.

<h3 id="passed-locally">2. Right locally, wrong on Cloudflare</h3>

The site publishes a Markdown (md) version of each page. Cloudflare served those files without saying that their text is UTF-8, so a client reading them could display the accents wrongly, for example. Its local simulator does add that detail, so no local test could notice. [The fix](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/3b4f8c1196206dc759f975d136798eeedb80df9a) declares the type of each file, and a new test checks that declaration instead of trusting the simulator.

<h3 id="a-test-that-proved-nothing">3. A test that proved nothing</h3>

The picture that appears when you share the home page is different in each language. There was a test for that, and it always passed, because it compared the addresses of the two pictures and not the pictures themselves; with the same picture saved under two names, it would have passed too. [Now it compares the files](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/414af034a7bf5e23a08ac5432719824f2446673d).

<h3 id="right-answer-wrong-place">4. The right answer, from the one that should not have answered</h3>

When the domain changed servers, the address with `www` had to redirect to the one without it, through a new rule in Cloudflare. The problem was that the old server already did that same redirect; if I had forgotten the rule, everything would have looked right. [The test now looks at who answers](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commit/37029460b8613966b53021fb3b7118bd0da83818) (through a header that only the old server sends), and not only at the answer.

<h3 id="a-limit-that-changed-the-design">5. A limit that changed the design</h3>

The main content of the blog page took 1.7 seconds to appear on a simulated phone, and the redesign of the blog set a limit of 1.2 seconds as one more requirement. With the new header, the slowest element was the drawing in the background, so phones now get a lighter version of it. The limit is still there, and CI fails if any change goes over it. The whole story is in [the archived change](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/openspec/changes/archive/2026-12-26-blog-redesign/design.md).

Cases 2, 3 and 4 have something in common: a check could be green with the site wrong. A check only answers the question that somebody wrote, and in those three the question was not the right one.

<h2 id="what-it-costs">What it costs</h2>

Of the [141 commits there were when I wrote this article](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/commits/9b835c9dc974d474d4b276cd8470335b8aaaca8a), 79 are documentation (the ones that start with `docs`): specifications, plans and decisions. More than half of the history is not code.

And that is no small thing, especially since not every change goes through the whole path: a fix that restores what the contract already says, a change of tooling or a correction in a text needs no specification, and some small adjustments to the design had no proposal either (the agent changed the contract directly, in the commit before the implementation). Even so, some changes have more documentation than code. For a throwaway prototype or a proof of concept, this does not pay off; I would not use it there.

<h2 id="what-to-take">What you can take from it</h2>

Although I worked with Claude Code throughout the implementation, specifically with the Opus 5.6 and Sonnet 5.6 models, the skeleton of the application and the architecture I designed do not depend on them. At any point during the maintenance and evolution of this site I could switch to any other tool or family of agents if I decided to, without touching the specs or the checks. In other words, the application is completely tool-agnostic.

The files are Markdown, and the checks are commands that anyone can run. To start in another repository, I would go from the essential to the most complex:

1. **One command that checks everything.** If a person needs a list of steps to know whether the project is in good shape, an agent does too.
2. **A file of rules for the agents.** Short, with what they cannot infer from the code: what must never break, what they must not touch and when they must stop.
3. **A hook that runs the fast checks.** The agent finds its own errors before you do.
4. **A specification before each feature.** Written as cases that a script can check, and approved before the code.
5. **A reviewer with a clean context.** Another agent, which gets the specification and the code, and not the explanations of the one that wrote it.

After building the site this way, I am left with three conclusions that I consider key in software engineering with AI:

- The specification is worth its cost because it is where I decide, and reading a proposal takes me less than reading its code.
- A rule that a script can check should not be left to the instructions of the agent.
- And last but not least, a reviewer that has not seen how it was implemented finds what escapes the one that wrote the code and did the implementation.

If you want to see what it looks like inside, you can start here:

- [The repository](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform), with its whole history.
- [`AGENTS.md`](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/AGENTS.md), the rules that every agent follows.
- The decision records of [the stack](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0001-technology-stack.md) and of [the workflow](https://github.com/alvarogonzalezalvarez/ai-portfolio-platform/blob/9b835c9dc974d474d4b276cd8470335b8aaaca8a/docs/adr/0002-spec-driven-workflow-with-openspec.md).
