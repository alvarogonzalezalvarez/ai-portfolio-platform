This text only exists in the tests. It has what no article has yet: a table, highlighted code and a diagram.

<h2 id="table">A table</h2>

<table>
<caption>Checks of each change</caption>
<thead><tr><th scope="col">Check</th><th scope="col">Command</th><th scope="col">When</th><th scope="col">Blocks the merge</th></tr></thead>
<tbody>
<tr><th scope="row">Formatting and types</th><td><code>pnpm check</code></td><td>Before every commit</td><td>Yes</td></tr>
<tr><th scope="row">Specifications</th><td><code>pnpm check:specs | tee specs.log</code></td><td>In every pull request</td><td>Yes</td></tr>
<tr><th scope="row">Performance</th><td><code>pnpm test:lighthouse</code></td><td>In every pull request | main</td><td>Yes, with the median of three runs</td></tr>
</tbody>
</table>

<h2 id="code">Highlighted code</h2>

```ts
// A pure function: the same list always gives the same order.
export function newestFirst<T>(articles: readonly T[], published: (article: T) => Date): T[] {
  const limit = 20;
  return articles.toSorted((a, b) => published(b).getTime() - published(a).getTime()).slice(0, limit);
}
```

```json
{ "name": "sample", "private": true, "retries": 3, "files": ["dist", null] }
```

```yaml
# The jobs of the pipeline
jobs:
  verify:
    runs-on: "ubuntu-latest"
    timeout-minutes: 10
```

```bash
# Build the site and check it
for page in "/" "/blog/"; do
  curl --silent "http://127.0.0.1:8080${page}" | grep -c "<h1" || exit 1
done
```

```css
.scroll { overflow-x: auto; color: #17201f; }
```

<h2 id="diagram">A diagram</h2>

<figure>
<img src="/blog/img/sample-diagram.svg" alt="A proposal is approved by the author, implemented by an agent and reviewed by another one before it is published." width="640" height="300" loading="lazy">
<figcaption>The way of a change, from its proposal to its publication</figcaption>
</figure>

The text goes on after the diagram.
