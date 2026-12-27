---
status: proposed
date: 2026-12-27
decision-makers: Álvaro González Álvarez
---

# Use giscus for the comments of the blog, loaded only near them

## Context and Problem Statement

Readers should be able to comment on the articles. The site is static, has no server or database, and until now has sent no script and made no request to another host. How do we add comments without losing that for those who only read, and without a service to run?

## Decision Drivers

- The article is complete without JavaScript, and fast.
- No server, database or accounts to maintain, and no cost.
- The author keeps the comments and can moderate them.
- Little exposure of readers to third parties.

## Considered Options

* giscus, on GitHub Discussions
* utterances, on GitHub Issues
* A service of our own, on Cloudflare Workers and D1
* A link to a discussion on GitHub, without comments on the page

## Decision Outcome

Chosen option: "giscus", because it is the only one that shows the comments on the page, supports threads and reactions, and leaves nothing to run. The comments are kept in the author's own repository, so leaving giscus does not lose them.

Rules for using it:

- Its script is loaded only when the reader is within one window height of the comments, or returns from signing in.
- It is only on the articles. The page always has a link to the comments on GitHub, which does not depend on it.
- This is not a general permission: another third-party script needs its own decision.

### Consequences

* Good, because a reader who does not get to the end of an article makes no request to a third party.
* Good, because there is no database, spam filter or login to maintain.
* Bad, because the script of giscus runs with full access to the article page, and it is published without a version, so its integrity cannot be pinned. The site has no accounts or private data, which limits the damage to the page itself.
* Bad, because readers who reach the comments give their IP address to giscus and to the hosts of what it shows. Its privacy policy says that it collects no data and uses no cookies.
* Bad, because giscus keeps the session of a signed-in reader, encrypted, in the local storage of this site, where any script of the site can read it.
* Bad, because only people with a GitHub account can comment. It suits the readers of a technical blog.

## Pros and Cons of the Options

### utterances

* Good, because it works in a similar way and also needs no server.
* Bad, because it uses Issues, which mixes comments with the work of the repository and has no threaded answers.

### A service of our own

* Good, because it has no third party, and could accept readers without a GitHub account.
* Bad, because it needs storage, moderation, protection against spam and the care of personal data, too much for a blog with two articles.

### A link to a discussion

* Good, because it needs no script at all.
* Bad, because comments are not seen with the article. It remains as what readers get without JavaScript.

## More Information

Sources, all accessed on 2026-12-27:

- [giscus](https://github.com/giscus/giscus), its [advanced usage](https://github.com/giscus/giscus/blob/main/ADVANCED-USAGE.md), its [privacy policy](https://github.com/giscus/giscus/blob/main/PRIVACY-POLICY.md) and its published [`client.js`](https://giscus.app/client.js)
- utterances was compared from general knowledge, without checking its documentation again.
