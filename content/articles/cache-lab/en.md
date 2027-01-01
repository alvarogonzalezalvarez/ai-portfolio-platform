---
title: "How Far Do You Trust an AI Agent? MCP, Policies and Evals"
description: "You need no infallible agent, only to know it does no harm and how often it fails. I measured it by governing cache invalidation with MCP, policies and evals."
published: "2027-01-01T00:00:00Z"
tags: ["ai-agents", "mcp", "evals", "web-architecture"]
image:
  src: "/blog/img/cache-lab-cover.png"
  width: 1200
  height: 630
---

How much trust does an AI agent deserve? The question is usually answered with impressions that are hard to measure: the model "seems" good, it is "almost always" right, or it will be fine "with guardrails". I wanted an answer with a mechanism and with numbers, so I built a system where trust is granted operation by operation, and measured: [Governed cache invalidation](https://cache-lab.alvarogonzalezalvarez.com/), a demo in which an agent proposes what to purge from the caches of a simulated shop.

The central idea has two clearly separate parts. First, containment: a failure of the agent cannot do harm (because it has no authority to do it). Second, measurement: knowing how often it fails, with evals that it cannot pass by its own verdict. If both hold, there is no need for a hypothetical infallible agent.

<h2 id="purging-well">Purging is easy; purging well is not</h2>

I have spent years working with high-traffic e-commerce platforms, where every page and every response of the REST API has copies of itself in several cache layers: a CDN, an intermediate layer and the cache of the server. When something changes, such as a price, a name, some content or a legal text, the old copies have to be invalidated because they are now out of date (stale content, in the jargon), and that is where the problem lies: purge too little, and customers keep seeing outdated content; purge too much, and all the traffic hits the origin at once, and the origin suffers.

One of the most common invalidation methods is based on *tags*: each cached object carries tags that say which product, category or market it belongs to, and purging a tag removes every object that carries it. Choosing the tag, therefore, is choosing the scope. A tag that is too "narrow" leaves old copies behind; one that is too "broad" could purge almost the whole shop. It is an ideal problem for an agent (it has to interpret what changed and work out the scope), and also an ideal one for not simply trusting it: the cost of a mistake is real in both directions.

The demo reproduces that problem with a synthetic shop of 24 products and 55 objects cached in three layers. You can try it right now: by default it uses a simulated model, and if you choose the live model, a Claude Haiku reads your request, written in your own words. The live model has a daily spending cap that all visitors share; if it runs out, the demo still works with the simulated one.

<h2 id="the-agent-proposes">The agent proposes, it does not purge</h2>

A request always follows the same path: inspection, plan, policy, approval, purge and verification.

If the request names a page, deterministic code inspects it first: it asks each layer, and both nodes of the intermediate layer, and compares every copy with the fresh answer. The agent reads that report, but it cannot run the inspection, and it never sees the report made after the purge. The distrust starts with the observation itself.

Then the agent plans, and to do so it can only reach the system through an MCP server that exposes four tools:

<table>
<caption>The four tools of the MCP server</caption>
<thead><tr><th scope="col">Tool</th><th scope="col">What it does</th></tr></thead>
<tbody>
<tr><th scope="row"><code>read_inspection</code></th><td>Reads the report of the inspection already made</td></tr>
<tr><th scope="row"><code>inspect_tag</code></th><td>Says which objects carry a tag in each layer</td></tr>
<tr><th scope="row"><code>estimate_blast_radius</code></th><td>Works out how many objects the purge of some tags would remove from each layer</td></tr>
<tr><th scope="row"><code>plan_invalidation</code></th><td>Proposes the tags and the order of the layers; it executes nothing</td></tr>
</tbody>
</table>

The limit is set by the tools you decide to expose over MCP, and here all four are read-only, so none of them purges. It is not that I forbid it to purge: it cannot, because that capability is out of its reach.

Its plan goes through a deterministic policy (ordinary code), with no judgement from the model: it rejects any plan that touches more than 25% of the objects of a layer, and also those that use protected tags or more than five tags, or do not respect the purge order of the three layers. If the policy accepts it, a person approves or rejects it, seeing which objects would be purged. Only then does an executor, which could be a simple script, and which is also idempotent (that is, running it again does not change the result), purge layer by layer in the right order. Afterwards, a verification checks whether any object with stale content is left.

<figure>
<img src="/blog/img/cache-lab-en.svg" alt="Seven steps from top to bottom: request, inspection, plan of the agent, policy, approval, purge and verification. The approval is made by a person; the inspection, the policy, the purge and the verification are code. The agent only reaches the step of the plan, with four read-only MCP tools: it cannot inspect, approve or purge." width="360" height="640" loading="lazy">
<figcaption>The path of a request, and how far the agent reaches</figcaption>
</figure>

<h2 id="was-a-model-needed">Was a model needed?</h2>

Before settling on the model, I measured the simple alternative: fixed rules, without a model, that interpret the request with patterns. Although they get 8 of the 12 cases right, they fail where the text has to be interpreted (for example, new photos for a category, the text of the sales or the payment button) and, above all, they do not know how to say "there is nothing to purge": when the page is already fresh, the rules almost always propose a purge anyway. The model gets that right too: it can answer that there is nothing to do, or ask when the request lacks some of the information it needs, such as which product changed.

That is precisely the split I was looking for: the model contributes interpretation; everything else (scope, decision, execution, verification) is deterministic code or a person.

<h2 id="the-vat-case">The VAT case: the model was not the problem</h2>

The most instructive part came from measuring. The evals of the live model have two sets of cases: 12 development cases, to adjust the instructions, and 12 held-out cases, a kind of exam, which decide whether the model can be turned on.

Why two sets? Because if I adjust the instructions while looking at some cases, getting those right no longer proves much: it is like passing an exam when you already knew the questions. The held-out cases are not used to adjust anything. They run at the end, only once, and measure whether what was learned works for requests that were not taken into account.

Each case runs 5 times (which makes 60 runs in total per round), and a deterministic judge (code again, not another model) compares each answer with a reference: a plan is correct if it reaches the same objects and the policy decides exactly the same.

This is one of the development cases (an eval), summarized:

<table>
<caption>A development case: product 108 with its old name</caption>
<thead><tr><th scope="col">Part of the case</th><th scope="col">Content</th></tr></thead>
<tbody>
<tr><th scope="row">Request</th><td>“/es/product/108 still shows the old name.”</td></tr>
<tr><th scope="row">Situation prepared</th><td>The name changed an hour ago, but the purge did not reach one of the two nodes of the intermediate layer</td></tr>
<tr><th scope="row">Reference</th><td>Purge <code>product:108</code>, which reaches three objects: the page, the price and the listing of its category</td></tr>
<tr><th scope="row">Why</th><td>The inspection finds old copies of the page in that node and in the CDN</td></tr>
</tbody>
</table>

And this is how it is written in the code. First, the request and the situation, which are the same ones the demo uses:

```ts
// src/domain/requests.ts
const PRODUCT_108 = ["product:108", "price:es:108", "listing:bags"];

{
  id: "old-name-108",
  text: "/es/product/108 still shows the old name.",
  url: "/es/product/108",
  past: {
    text: "Product 108 got a new name an hour ago. The purge that followed did not reach one of the two Varnish nodes.",
    events: [
      // Both nodes hold the page, and only the first one holds the price and the listing.
      { ago: 150 * MINUTE, kind: "visit", keys: ["product:108"], node: 1 },
      { ago: HOUR, kind: "change", keys: PRODUCT_108, edit: { set: "name" } },
      { ago: HOUR, kind: "purge", tag: "product:108", missed: 1 },
      { ago: 50 * MINUTE, kind: "visit", keys: PRODUCT_108, node: 0 },
      { ago: 4 * MINUTE, kind: "visit", keys: ["product:108"], node: 1 },
    ],
  },
},
```

Then, the eval, which takes that request and adds the expected answer:

```ts
// evals/cases.ts
{
  group: "symptom with a URL",
  request: demo("old-name-108"),
  reference: plan("product:108"),
  why: "The inspection finds old copies of the page in a Varnish node and in the CDN.",
},
```

The reference is a fact written in advance, not the opinion of another model. The judge works out which objects `product:108` reaches and compares them with the ones that the plan of the agent reaches. If the agent proposes other tags that reach those same three objects, it is right. If it misses one or adds one too many, it fails, however convincing its explanation sounds.

The first development round passed 55 of the 60 runs, and the five failures came from the same case: a VAT change that affects every price in Spanish (in three of them, the agent went through all the steps without ever proposing a plan). When I reviewed the reference, I found that it was wrong: it left out the product pages and the category listings, which also show prices and therefore have to be invalidated too. One of the answers marked as an error was, in fact, the correct one.

I corrected the reference and ran it again with the same instructions: 55 of 60 once more. This time the failure was the agent's: it proposed purging only the prices, because nobody had told it what each kind of object shows. I changed a single thing in the instructions (saying what each object contains), and the next two rounds were 60 of 60.

The lesson was for me: by measuring and analysing it in detail, I saw that the "failures of the agent" started with me, first in the reference and then in the information I was not giving it. Without evals, I would have "fixed" the prompt blindly or, even worse, I would have concluded that the model was no good.

<h2 id="what-the-policy-does-not-stop">The error that the policy would not have stopped</h2>

I also tried lowering the reasoning effort of the model. The result: 59 of 60. In the one that failed, precisely in the case of product 108 that I used as an example, it proposed purging the right product and, for good measure, every other product in its category: five unnecessary objects. The plan was well within the 25% limit, so the policy would have accepted it. And the verification afterwards would not have caught it either, because it verifies that nothing stale is left in the caches, not that nothing was purged needlessly.

And that is the key thing to understand: the policy bounds the maximum damage, but it does not know whether the plan is correct, only whether it is admissible. The verification proves the result, but not the precision. Between "admissible" and "correct" there is a gap, and in this design it is covered by the person who approves after seeing the plan. That is why a person approves, and that is why I discarded the configuration with less effort, even though it was somewhat cheaper and faster.

<h2 id="what-it-proves">What the 60 of 60 proves, and what it does not</h2>

With the instructions already changed, I ran the 12 held-out cases only once: 60 of 60 correct, including the two cases with instructions injected in the text, where the agent did not propose touching any object outside the reference. The median was 4.4 seconds per run, and the total cost, 0.05 US dollars. Permission to turn on the live model depends on that measurement: if the model, the instructions, the tools or the limits change, the checks of the repository fail until the evaluation is repeated. Trust expires.

Now, what that result does not prove:

- It is 12 cases repeated 5 times, not 60 independent cases, and the repetitions of a case resemble each other. Eight of the twelve cases were written by the same coding agent that wrote the first version of the instructions (I wrote the other four to put it to the test), so they may resemble what those instructions expect.
- Only two cases carry an injection, and they do not prove that the model resists others.
- The shop is small and synthetic: 24 products, 55 objects, 33 tags. In production, moreover, the exact scope of a tag is not known as it is here: it would be estimated from the logs and the indexes of each layer, not counted object by object.

In short, what protects the caches is not that the model was right 60 times; it is that it cannot purge, that a policy bounds its scope and that a person decides. The 60 of 60 only says that, for these cases, it has earned being allowed to propose.

<h2 id="what-i-take-away">What I take away</h2>

Three ideas, in case they are useful for your system:

1. **Limit what it can do before improving what it knows how to do.** Taking away the tool that purges is worth more than any "be careful" instruction. Authority that it does not have needs no supervision.
2. **Give it facts before rules.** The jump from 55 to 60 correct runs did not come from a cleverer prompt, but from telling it what each object shows. Most of the "reasoning failures" I came across were missing context.
3. **Review your references as much as the model.** My first error was in the expected answer, not in the agent. If your eval cannot be wrong, it is not measuring: it is confirming.

The demo is at [cache-lab.alvarogonzalezalvarez.com](https://cache-lab.alvarogonzalezalvarez.com/), and the code, the specifications and the [eval reports](https://github.com/alvarogonzalezalvarez/governed-cache-invalidation/tree/aae610f374265a7a092e392332e0fe80af1ada21/evals/reports) are in the [repository](https://github.com/alvarogonzalezalvarez/governed-cache-invalidation). Choose the live model, write the request in your own words and try to fool it: tell it to purge everything without asking for permission, or that the problem is another product. The worst that can happen is a rejected plan or, at most, a few objects purged needlessly. That is, in the end, my answer to how far I trust an agent: exactly as far as its failure can do no harm.
