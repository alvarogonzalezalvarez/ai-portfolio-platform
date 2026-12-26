# Outline of the article

What the article says, in order, and where each fact comes from. About 2,000 to 2,500 words in each language, without counting the code.

**Reader:** a developer or architect who already uses coding agents and does not fully trust the result.

**Main idea:** agents can write all the code of a project if a person decides what is built and scripts decide whether it is right.

**Voice:** first person, plain and concrete. Each language is written for its readers, not translated word by word. No claim that this is the best method, no comparison with teams or products that was not measured here, and no adjectives in place of figures.

**Figures** are those of commit `9b835c9`, and the article says so. Count them again with the commands of "Figures" before writing them.

## Sections

### Opening, without a heading
- The site you are reading was written by agents. The author wrote no feature by hand, and approved every one.
- What the article gives: the workflow, the files that make it work, and the cases where it failed.

### 1. What had to be built
- Replace a site online for years without losing its URLs: 39 known addresses, each one served or redirected with a 301. (`tests/contract/legacy-urls.json`)
- Static HTML in two languages, complete without JavaScript.
- **Table 1, the stack:** concern, choice and reason, for the framework, the language, the hosting, the content and the tests. Five or six rows from ADR-0001.
- Why Astro in one paragraph, with the reasons of ADR-0001. If its external benchmark is quoted, give its limits too.

### 2. The specification comes first
- What OpenSpec separates: the contract of today (`openspec/specs/`) and the changes proposed (`openspec/changes/`). A change that is archived updates the contract.
- 10 changes archived; the contract has 9 capabilities, 85 requirements and 198 scenarios.
- **Diagram 1, the path of a change:** proposal → approval by the author → implementation in a new session → verification → review with a clean context → archive → merge by the author → production approved by the author. The steps of the author stand out.
- **Code 1 (Markdown):** the scenario "Path below the prefix" of `openspec/specs/url-contract/spec.md`.
- **Code 2 (TypeScript):** the test "redirects %s to %s with a 301" of `tests/http/contract.test.ts`, which checks that scenario. The point: a scenario is written so that a script can check it.
- Why a new session implements: it reads the change and the files it needs, not the conversation that led there. What is not written down is lost, so it gets written down.

### 3. What only a person decides
- **Table 2, the gates:** the five of ADR-0002, with what stops an agent from skipping each one. Say plainly which are enforced by a tool and which are only an instruction.
- **Code 3 (JSON):** `deny` and `Stop` of `.claude/settings.json`: the agent cannot push, cannot skip the hooks, and cannot end its turn while the fast checks fail. Say the limits too, which the documentation of Claude Code gives: the rules compare the text of the command, so `git -C . push` is not matched, and the hook gives up after eight blocks in a row.
- Facts about a person are a gate too: an agent asks, and never infers them.

### 4. What a script decides
- **Table 3, the checks:** what is checked, with which tool and when (end of turn, commit, end of a change, CI). From `package.json`, `.claude/settings.json`, `.githooks/` and `ci.yml`.
- **Diagram 2, the pipeline:** one build → checks on the files → container, local Worker, browser and Lighthouse → preview → approval → production → the same HTTP contract on the domain.
- The same HTTP contract runs on the container, on a local Worker and on each published address. Why: redirects and headers are produced by the host, not by the files.
- **Code 4 (YAML):** the last step of the `production` job of `ci.yml`, which checks the domain.

### 5. What it caught, and what it did not
Five short cases, each one with what happened, how it was noticed and what changed:
1. **Trusted after a test:** TypeScript 7.1 was four days old. Before adopting it, errors were planted in 14 files, and it found the same 15 as the established tool. (ADR-0001)
2. **Passed locally, wrong in production:** Cloudflare sends text files without a charset, and its local simulator adds one, so no local run could notice. (`3b4f8c1`)
3. **A test that proved nothing:** the previews of both languages had to be different, and the test compared their addresses. The same picture in both files would have passed. (`414af03`)
4. **The right answer from the wrong place:** the old host already redirected `www`, so a missing rule in Cloudflare would have looked correct. The test now looks at who answers. (`3702946`)
5. **A limit that changed the design:** the main content of the blog took 1.7 s on a simulated phone. The limit of 1.2 s led to a lighter drawing for phones, and it is still checked. (archived change `blog-redesign`)

Say who noticed each one only if a commit or a document says it.

### 6. What it costs
- 79 of the 141 commits are documentation: specifications, plans and decisions.
- A small change goes through less: fixes, tooling and text edits need no specification. Some small design adjustments had no proposal: the contract was edited directly, and the code followed (for example `2394bc9` and `1c62666`).
- Opinion 4 of the proposal. No figure of time or money.

### 7. What to take from it
- A list of four or five steps to start in another repository, from the cheapest: one command that checks everything, a file of rules for the agents, a hook that runs the fast checks, a specification before each feature, a reviewer with a clean context.
- Opinions 1 to 3 of the proposal.
- Links to the repository, `AGENTS.md`, both ADRs and an archived change as an example.

## Figures

| Figure | Value at `9b835c9` | Command |
|---|---|---|
| Commits | 141 | `git rev-list --count 9b835c9` |
| Commits of documentation | 79 | `git log --format=%s 9b835c9 \| grep -c '^docs'` |
| Requirements | 85 | `git grep -h '^### Requirement' 9b835c9 -- openspec/specs \| wc -l` |
| Scenarios | 198 | `git grep -h '^#### Scenario' 9b835c9 -- openspec/specs \| wc -l` |
| Capabilities | 9 | `git ls-tree -d --name-only 9b835c9 openspec/specs/ \| wc -l` |
| Archived changes | 10 | `git ls-tree -d --name-only 9b835c9 openspec/changes/archive/ \| wc -l` |
| Addresses of the previous site | 39 | entries of `tests/contract/legacy-urls.json` |

## Limits

- No email, private address, account identifier or link to a session. Commit messages have links to sessions: do not quote them whole.
- Nothing about security settings beyond what the public files already say.
- Claims about a product of another company need a link to its documentation, read when writing the article.
